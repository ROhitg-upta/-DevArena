import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  listAdminUsersSchema,
  updateUserRoleSchema,
  updateUserStatusSchema,
} from '../validators/admin.validator.js';
import {
  changeUserRole,
  changeUserStatus,
  fetchAdminStats,
  fetchAdminUsers,
} from '../controllers/admin.controller.js';

const router = Router();

router.use(requireAuth, requireRole('admin'));

router.get('/stats', fetchAdminStats);
router.get('/users', validate(listAdminUsersSchema), fetchAdminUsers);
router.patch('/users/:id/role', validate(updateUserRoleSchema), changeUserRole);
router.patch('/users/:id/status', validate(updateUserStatusSchema), changeUserStatus);

export default router;
