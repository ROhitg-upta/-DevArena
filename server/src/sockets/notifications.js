import { tryGetIO } from '../config/socket.js';

export const emitNotificationToUser = (userId, notification, unreadCount = null) => {
  const io = tryGetIO();
  if (!io || !userId || !notification) return;

  io.to(`user:${String(userId)}`).emit('notification:new', {
    notification,
    ...(typeof unreadCount === 'number' ? { unreadCount } : {}),
  });
};

export const emitUnreadCountToUser = (userId, unreadCount) => {
  const io = tryGetIO();
  if (!io || !userId) return;

  io.to(`user:${String(userId)}`).emit('notification:unread_count', { unreadCount });
};
