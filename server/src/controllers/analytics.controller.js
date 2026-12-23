import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/apiResponse.js';
import { getHackathonAnalytics } from '../services/analytics.service.js';

export const fetchHackathonAnalytics = asyncHandler(async (req, res) => {
  const data = await getHackathonAnalytics(
    req.validated.params.id,
    req.validated?.query || {},
    req.user
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Hackathon analytics retrieved successfully',
    data,
  });
});
