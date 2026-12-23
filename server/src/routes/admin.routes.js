import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  listAdminHackathonsSchema,
  listAdminUsersSchema,
  listAuditLogsSchema,
  updateUserRoleSchema,
  updateUserStatusSchema,
} from '../validators/admin.validator.js';
import {
  changeUserRole,
  changeUserStatus,
  fetchAdminHackathons,
  fetchAdminStats,
  fetchAdminUsers,
  fetchAuditLogs,
} from '../controllers/admin.controller.js';

const router = Router();

router.use(requireAuth, requireRole('admin'));

router.get('/stats', fetchAdminStats);
router.get('/users', validate(listAdminUsersSchema), fetchAdminUsers);
router.patch('/users/:id/role', validate(updateUserRoleSchema), changeUserRole);
router.patch('/users/:id/status', validate(updateUserStatusSchema), changeUserStatus);
router.get('/hackathons', validate(listAdminHackathonsSchema), fetchAdminHackathons);
router.get('/audit-logs', validate(listAuditLogsSchema), fetchAuditLogs);

export default router;
