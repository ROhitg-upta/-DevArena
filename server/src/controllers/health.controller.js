import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/apiResponse.js';
import { getHealthStatus } from '../services/health.service.js';

export const checkHealth = asyncHandler(async (req, res) => {
  const verbose = req.validated?.query?.verbose === 'true';
  const { healthy, payload } = await getHealthStatus({ verbose });

  return sendResponse(res, {
    statusCode: healthy ? 200 : 503,
    success: healthy,
    message: healthy ? 'DevArena API is healthy' : 'DevArena API database connection is unhealthy',
    data: payload,
  });
});
