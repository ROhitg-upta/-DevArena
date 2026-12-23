import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/apiResponse.js';
import {
  assignJudgeToHackathon,
  getJudgeAssignments,
  getJudgeSubmissionWorkspace,
  listHackathonJudges,
  removeJudgeFromHackathon,
  reopenJudgeScore,
  saveJudgeScore,
  submitJudgeScore,
} from '../services/judging.service.js';
import { recordAuditLog } from '../services/audit.service.js';

export const listJudges = asyncHandler(async (req, res) => {
  const result = await listHackathonJudges(
    req.validated.params.hackathonId,
    req.validated?.query || {},
    req.user
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Judges retrieved successfully',
    data: result,
  });
});

export const assignJudge = asyncHandler(async (req, res) => {
  const assignment = await assignJudgeToHackathon(
    req.validated.params.hackathonId,
    req.validated.body,
    req.user
  );
  return sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Judge assigned successfully',
    data: { assignment },
  });
});

export const removeJudge = asyncHandler(async (req, res) => {
  await removeJudgeFromHackathon(
    req.validated.params.hackathonId,
    req.validated.params.judgeId,
    req.user
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Judge removed from hackathon',
    data: null,
  });
});

export const getMyAssignments = asyncHandler(async (req, res) => {
  const result = await getJudgeAssignments(req.user);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Judge assignments retrieved successfully',
    data: result,
  });
});

export const getSubmissionWorkspace = asyncHandler(async (req, res) => {
  const workspace = await getJudgeSubmissionWorkspace(
    req.validated.params.submissionId,
    req.user
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Judging workspace retrieved successfully',
    data: workspace,
  });
});

export const saveScore = asyncHandler(async (req, res) => {
  const score = await saveJudgeScore(
    req.validated.params.submissionId,
    req.validated.body,
    req.user
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Score draft saved successfully',
    data: { score },
  });
});

export const submitScore = asyncHandler(async (req, res) => {
  const score = await submitJudgeScore(req.validated.params.scoreId, req.user);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Final score submitted successfully',
    data: { score },
  });
});

export const reopenScore = asyncHandler(async (req, res) => {
  const score = await reopenJudgeScore(req.validated.params.scoreId, req.user);
  await recordAuditLog({
    actor: req.user.id,
    action: 'score.reopened',
    entityType: 'score',
    entityId: req.validated.params.scoreId,
    metadata: { submissionId: score?.submission, judgeId: score?.judge },
    ip: req.ip || '',
  });
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Score reopened for editing',
    data: { score },
  });
});
