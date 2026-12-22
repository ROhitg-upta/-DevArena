import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/apiResponse.js';
import { getProfile, updateAvatar, updateProfile } from '../services/profile.service.js';

export const getMyProfile = asyncHandler(async (req, res) => {
  const user = await getProfile(req.user.id);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Profile retrieved successfully',
    data: { user },
  });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const user = await updateProfile(req.user.id, req.validated.body);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Profile updated successfully',
    data: { user },
  });
});

export const updateMyAvatar = asyncHandler(async (req, res) => {
  const user = await updateAvatar(req.user.id, req.file);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Avatar updated successfully',
    data: { user },
  });
});
