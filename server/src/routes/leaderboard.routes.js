import { Router } from 'express';
import { optionalAuth, requireAuth } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { hackathonIdParamSchema } from '../validators/rubric.validator.js';
import {
  exportLeaderboardCsv,
  getLeaderboard,
  publishResults,
} from '../controllers/leaderboard.controller.js';

const router = Router();

router.get(
  '/:hackathonId/leaderboard',
  optionalAuth,
  validate(hackathonIdParamSchema),
  getLeaderboard
);
router.patch(
  '/:hackathonId/results/publish',
  requireAuth,
  requireRole('organizer'),
  validate(hackathonIdParamSchema),
  publishResults
);
router.get(
  '/:hackathonId/leaderboard/export',
  requireAuth,
  requireRole('organizer'),
  validate(hackathonIdParamSchema),
  exportLeaderboardCsv
);

export default router;
