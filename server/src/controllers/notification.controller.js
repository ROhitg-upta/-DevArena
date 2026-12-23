import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/apiResponse.js';
import {
  getUnreadNotificationCount,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notification.service.js';

export const list = asyncHandler(async (req, res) => {
  const data = await listNotifications(req.user.id, req.validated?.query || {});
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Notifications retrieved successfully',
    data,
  });
});

export const unreadCount = asyncHandler(async (req, res) => {
  const count = await getUnreadNotificationCount(req.user.id);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Unread count retrieved successfully',
    data: { unreadCount: count },
  });
});

export const markRead = asyncHandler(async (req, res) => {
  const data = await markNotificationRead(req.validated.params.id, req.user.id);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Notification marked as read',
    data,
  });
});

export const markAllRead = asyncHandler(async (req, res) => {
  const data = await markAllNotificationsRead(req.user.id);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'All notifications marked as read',
    data,
  });
});
