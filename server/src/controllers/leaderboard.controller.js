import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/apiResponse.js';
import { getHackathonLeaderboard } from '../services/leaderboard.service.js';

export const getLeaderboard = asyncHandler(async (req, res) => {
  const data = await getHackathonLeaderboard(
    req.validated.params.hackathonId,
    req.user
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Leaderboard retrieved successfully',
    data,
  });
});
