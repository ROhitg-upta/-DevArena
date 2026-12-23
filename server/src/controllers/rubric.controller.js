import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/apiResponse.js';
import {
  getHackathonRubric,
  upsertHackathonRubric,
} from '../services/rubric.service.js';

export const getRubric = asyncHandler(async (req, res) => {
  const result = await getHackathonRubric(req.validated.params.hackathonId, req.user);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: result.rubric ? 'Rubric retrieved successfully' : 'No custom rubric configured yet',
    data: result,
  });
});

export const upsertRubric = asyncHandler(async (req, res) => {
  const rubric = await upsertHackathonRubric(
    req.validated.params.hackathonId,
    req.validated.body,
    req.user
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Rubric saved successfully',
    data: { rubric },
  });
});
