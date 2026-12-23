import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/apiResponse.js';
import {
  addSubmissionScreenshots,
  createDraftSubmission,
  disqualifySubmission,
  getMySubmissions,
  getSubmissionById,
  listHackathonSubmissions,
  removeSubmissionScreenshot,
  submitProject,
  updateSubmission,
  updateSubmissionThumbnail,
} from '../services/submission.service.js';
import { recordAuditLog } from '../services/audit.service.js';

export const create = asyncHandler(async (req, res) => {
  const submission = await createDraftSubmission(req.validated.body, req.user);
  return sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Submission draft created successfully',
    data: { submission },
  });
});

export const getMine = asyncHandler(async (req, res) => {
  const submissions = await getMySubmissions(req.user);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Your submissions retrieved successfully',
    data: { submissions },
  });
});

export const getById = asyncHandler(async (req, res) => {
  const submission = await getSubmissionById(req.validated.params.id, req.user);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Submission retrieved successfully',
    data: { submission },
  });
});

export const update = asyncHandler(async (req, res) => {
  const submission = await updateSubmission(
    req.validated.params.id,
    req.validated.body,
    req.user
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Submission saved successfully',
    data: { submission },
  });
});

export const submit = asyncHandler(async (req, res) => {
  const submission = await submitProject(req.validated.params.id, req.user);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Project submitted successfully',
    data: { submission },
  });
});

export const uploadThumbnailHandler = asyncHandler(async (req, res) => {
  const submission = await updateSubmissionThumbnail(
    req.validated.params.id,
    req.file,
    req.user
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Project thumbnail updated successfully',
    data: { submission },
  });
});

export const uploadScreenshotsHandler = asyncHandler(async (req, res) => {
  const submission = await addSubmissionScreenshots(
    req.validated.params.id,
    req.files,
    req.user
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Screenshots uploaded successfully',
    data: { submission },
  });
});

export const deleteScreenshotHandler = asyncHandler(async (req, res) => {
  const submission = await removeSubmissionScreenshot(
    req.validated.params.id,
    req.validated.params.publicId,
    req.user
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Screenshot removed successfully',
    data: { submission },
  });
});

export const listForHackathon = asyncHandler(async (req, res) => {
  const result = await listHackathonSubmissions(
    req.validated.params.hackathonId,
    req.validated?.query || {},
    req.user
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Hackathon submissions retrieved successfully',
    data: result,
  });
});

export const disqualify = asyncHandler(async (req, res) => {
  const submission = await disqualifySubmission(
    req.validated.params.id,
    req.validated.body.reason,
    req.user
  );
  await recordAuditLog({
    actor: req.user.id,
    action: 'submission.disqualified',
    entityType: 'submission',
    entityId: req.validated.params.id,
    metadata: {
      reason: req.validated.body.reason,
      title: submission.title,
      hackathonId: typeof submission.hackathon === 'object' ? submission.hackathon?.id : submission.hackathon,
    },
    ip: req.ip || '',
  });
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Submission disqualified',
    data: { submission },
  });
});
