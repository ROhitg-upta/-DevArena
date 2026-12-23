import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/apiResponse.js';
import { getAdminStats } from '../services/admin.service.js';

export const fetchAdminStats = asyncHandler(async (_req, res) => {
  const data = await getAdminStats();
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Admin stats retrieved successfully',
    data,
  });
});
