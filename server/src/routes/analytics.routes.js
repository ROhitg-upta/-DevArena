import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { analyticsQuerySchema } from '../validators/analytics.validator.js';
import { fetchHackathonAnalytics } from '../controllers/analytics.controller.js';

const router = Router();

router.get(
  '/:id/analytics',
  requireAuth,
  requireRole('organizer'),
  validate(analyticsQuerySchema),
  fetchHackathonAnalytics
);

export default router;
