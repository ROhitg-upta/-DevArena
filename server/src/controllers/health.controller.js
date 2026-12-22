import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/apiResponse.js';
import { getHealthStatus } from '../services/health.service.js';

export const checkHealth = asyncHandler(async (req, res) => {
  const verbose = req.validated?.query?.verbose === 'true';
  const health = await getHealthStatus({ verbose });

  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'DevArena API is healthy',
    data: health,
  });
});
