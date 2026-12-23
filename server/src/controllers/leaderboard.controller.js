import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/apiResponse.js';
import {
  buildLeaderboardCsv,
  getHackathonLeaderboard,
  publishHackathonResults,
} from '../services/leaderboard.service.js';
import { recordAuditLog } from '../services/audit.service.js';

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

export const publishResults = asyncHandler(async (req, res) => {
  const data = await publishHackathonResults(
    req.validated.params.hackathonId,
    req.user
  );
  await recordAuditLog({
    actor: req.user.id,
    action: 'results.published',
    entityType: 'hackathon',
    entityId: req.validated.params.hackathonId,
    metadata: { resultsPublishedAt: data?.resultsPublishedAt ?? new Date().toISOString() },
    ip: req.ip || '',
  });
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Hackathon results published successfully',
    data,
  });
});

export const exportLeaderboardCsv = asyncHandler(async (req, res) => {
  const { filename, csv } = await buildLeaderboardCsv(
    req.validated.params.hackathonId,
    req.user
  );
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  return res.status(200).send(csv);
});
