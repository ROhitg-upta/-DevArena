import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/apiResponse.js';
import { getProfile, updateProfile } from '../services/profile.service.js';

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
