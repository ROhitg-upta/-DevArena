import { Notification } from '../models/Notification.js';
import { ApiError } from '../utils/apiError.js';
import {
  emitNotificationToUser,
  emitUnreadCountToUser,
} from '../sockets/notifications.js';

const idOf = (value) => String(value?._id ?? value ?? '');

const sanitizeRelativeLink = (raw = '') => {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  // Allow only safe app-relative paths to prevent javascript: or open redirect phishing links
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed.slice(0, 300);
  }
  return '';
};

export const serializeNotification = (doc) => {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return {
    id: idOf(plain._id ?? plain.id),
    user: idOf(plain.user),
    type: plain.type,
    title: plain.title,
    body: plain.body ?? '',
    link: plain.link ?? '',
    readAt: plain.readAt ?? null,
    isRead: Boolean(plain.readAt),
    createdAt: plain.createdAt ?? null,
  };
};

export const getUnreadNotificationCount = async (userId) => {
  return Notification.countDocuments({ user: userId, readAt: null });
};

export const createNotification = async ({
  userId,
  type = 'system',
  title,
  body = '',
  link = '',
}) => {
  if (!userId || !title) return null;

  try {
    const doc = await Notification.create({
      user: userId,
      type,
      title: String(title).trim().slice(0, 120),
      body: String(body || '').trim().slice(0, 500),
      link: sanitizeRelativeLink(link),
      readAt: null,
      createdAt: new Date(),
    });
    const serialized = serializeNotification(doc);
    const unreadCount = await getUnreadNotificationCount(userId);
    emitNotificationToUser(userId, serialized, unreadCount);
    return serialized;
  } catch (error) {
    console.warn('[Notification] Failed to create notification:', error?.message || error);
    return null;
  }
};

export const createNotificationsBulk = async (userIds = [], payload) => {
  const uniqueIds = [...new Set(userIds.filter(Boolean).map(String))];
  if (uniqueIds.length === 0) return [];

  const results = await Promise.all(
    uniqueIds.map((userId) => createNotification({ userId, ...payload }))
  );
  return results.filter(Boolean);
};

export const listNotifications = async (userId, query = {}) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 15));
  const skip = (page - 1) * limit;

  const filter = { user: userId };
  if (query.unread === 'true') {
    filter.readAt = null;
  } else if (query.unread === 'false') {
    filter.readAt = { $ne: null };
  }

  const [docs, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments(filter),
    getUnreadNotificationCount(userId),
  ]);

  return {
    notifications: docs.map(serializeNotification),
    unreadCount,
    pagination: {
      total,
      page,
      limit,
      totalPages: total === 0 ? 0 : Math.ceil(total / limit),
    },
  };
};

export const markNotificationRead = async (notificationId, userId) => {
  const notification = await Notification.findById(notificationId);
  if (!notification || idOf(notification.user) !== idOf(userId)) {
    throw ApiError.notFound('Notification not found');
  }

  if (!notification.readAt) {
    notification.readAt = new Date();
    await notification.save();
  }

  const unreadCount = await getUnreadNotificationCount(userId);
  emitUnreadCountToUser(userId, unreadCount);

  return {
    notification: serializeNotification(notification),
    unreadCount,
  };
};

export const markAllNotificationsRead = async (userId) => {
  await Notification.updateMany(
    { user: userId, readAt: null },
    { $set: { readAt: new Date() } }
  );
  emitUnreadCountToUser(userId, 0);
  return { unreadCount: 0 };
};
