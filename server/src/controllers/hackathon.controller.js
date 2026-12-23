import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/apiResponse.js';
import {
  cancelHackathon,
  createHackathon,
  deleteHackathon,
  getHackathonBySlug,
  listMyHackathons,
  listPublicHackathons,
  publishHackathon,
  updateHackathon,
  updateHackathonBanner,
} from '../services/hackathon.service.js';
import { recordAuditLog } from '../services/audit.service.js';

export const create = asyncHandler(async (req, res) => {
  const hackathon = await createHackathon(req.validated.body, req.user);
  return sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Hackathon draft created successfully',
    data: { hackathon },
  });
});

export const listPublic = asyncHandler(async (req, res) => {
  const result = await listPublicHackathons(req.validated?.query || {});
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Hackathons retrieved successfully',
    data: result,
  });
});

export const listMine = asyncHandler(async (req, res) => {
  const result = await listMyHackathons(req.validated?.query || {}, req.user);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Your hackathons retrieved successfully',
    data: result,
  });
});

export const getBySlug = asyncHandler(async (req, res) => {
  const hackathon = await getHackathonBySlug(req.validated.params.slug, req.user);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Hackathon retrieved successfully',
    data: { hackathon },
  });
});

export const update = asyncHandler(async (req, res) => {
  const hackathon = await updateHackathon(
    req.validated.params.id,
    req.validated.body,
    req.user
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Hackathon updated successfully',
    data: { hackathon },
  });
});

export const publish = asyncHandler(async (req, res) => {
  const hackathon = await publishHackathon(req.validated.params.id, req.user);
  await recordAuditLog({
    actor: req.user.id,
    action: 'hackathon.published',
    entityType: 'hackathon',
    entityId: req.validated.params.id,
    metadata: { title: hackathon.title, slug: hackathon.slug },
    ip: req.ip || '',
  });
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Hackathon published successfully',
    data: { hackathon },
  });
});

export const cancel = asyncHandler(async (req, res) => {
  const hackathon = await cancelHackathon(req.validated.params.id, req.user);
  await recordAuditLog({
    actor: req.user.id,
    action: 'hackathon.cancelled',
    entityType: 'hackathon',
    entityId: req.validated.params.id,
    metadata: {
      title: hackathon.title,
      slug: hackathon.slug,
      reason: typeof req.body?.reason === 'string' ? req.body.reason.trim().slice(0, 300) : '',
    },
    ip: req.ip || '',
  });
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Hackathon cancelled successfully',
    data: { hackathon },
  });
});

export const remove = asyncHandler(async (req, res) => {
  await deleteHackathon(req.validated.params.id, req.user);
  await recordAuditLog({
    actor: req.user.id,
    action: 'hackathon.deleted',
    entityType: 'hackathon',
    entityId: req.validated.params.id,
    metadata: {
      reason: typeof req.body?.reason === 'string' ? req.body.reason.trim().slice(0, 300) : '',
    },
    ip: req.ip || '',
  });
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Hackathon deleted successfully',
    data: null,
  });
});

export const uploadBannerImage = asyncHandler(async (req, res) => {
  const hackathon = await updateHackathonBanner(
    req.validated.params.id,
    req.file,
    req.user
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Hackathon banner updated successfully',
    data: { hackathon },
  });
});
