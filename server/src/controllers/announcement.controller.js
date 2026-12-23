import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/apiResponse.js';
import {
  createAnnouncement,
  deleteAnnouncement,
  listHackathonAnnouncements,
  updateAnnouncement,
} from '../services/announcement.service.js';

export const list = asyncHandler(async (req, res) => {
  const announcements = await listHackathonAnnouncements(
    req.validated.params.hackathonId,
    req.user
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Announcements retrieved successfully',
    data: { announcements },
  });
});

export const create = asyncHandler(async (req, res) => {
  const announcement = await createAnnouncement(
    req.validated.params.hackathonId,
    req.validated.body,
    req.user
  );
  return sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Announcement posted successfully',
    data: { announcement },
  });
});

export const update = asyncHandler(async (req, res) => {
  const announcement = await updateAnnouncement(
    req.validated.params.id,
    req.validated.body,
    req.user
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Announcement updated successfully',
    data: { announcement },
  });
});

export const remove = asyncHandler(async (req, res) => {
  await deleteAnnouncement(req.validated.params.id, req.user);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Announcement deleted successfully',
    data: null,
  });
});
