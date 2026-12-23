import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/apiResponse.js';
import {
  getAdminStats,
  listAdminHackathons,
  listAdminUsers,
  listAuditLogs,
  updateUserRole,
  updateUserStatus,
} from '../services/admin.service.js';

export const fetchAdminStats = asyncHandler(async (_req, res) => {
  const data = await getAdminStats();
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Admin stats retrieved successfully',
    data,
  });
});

export const fetchAdminUsers = asyncHandler(async (req, res) => {
  const data = await listAdminUsers(req.validated?.query || {});
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Users retrieved successfully',
    data,
  });
});

export const changeUserRole = asyncHandler(async (req, res) => {
  const user = await updateUserRole(
    req.validated.params.id,
    req.validated.body,
    req.user,
    req.ip || ''
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'User role updated successfully',
    data: { user },
  });
});

export const changeUserStatus = asyncHandler(async (req, res) => {
  const user = await updateUserStatus(
    req.validated.params.id,
    req.validated.body,
    req.user,
    req.ip || ''
  );
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: user.isActive
      ? 'User account activated successfully'
      : 'User account deactivated and sessions revoked',
    data: { user },
  });
});

export const fetchAdminHackathons = asyncHandler(async (req, res) => {
  const data = await listAdminHackathons(req.validated?.query || {});
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Moderation hackathons retrieved successfully',
    data,
  });
});

export const fetchAuditLogs = asyncHandler(async (req, res) => {
  const data = await listAuditLogs(req.validated?.query || {});
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Audit logs retrieved successfully',
    data,
  });
});
