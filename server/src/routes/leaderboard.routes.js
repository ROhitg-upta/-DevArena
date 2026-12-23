import { Router } from 'express';
import { optionalAuth } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { hackathonIdParamSchema } from '../validators/rubric.validator.js';
import { getLeaderboard } from '../controllers/leaderboard.controller.js';

const router = Router();

router.get(
  '/:hackathonId/leaderboard',
  optionalAuth,
  validate(hackathonIdParamSchema),
  getLeaderboard
);

export default router;
