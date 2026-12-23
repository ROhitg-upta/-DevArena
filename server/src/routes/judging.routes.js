import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  assignJudgeSchema,
  hackathonIdParamSchema,
  removeJudgeParamSchema,
} from '../validators/judging.validator.js';
import {
  assignJudge,
  listJudges,
  removeJudge,
} from '../controllers/judging.controller.js';

export const hackathonJudgesRouter = Router();

hackathonJudgesRouter.get(
  '/:hackathonId/judges',
  requireAuth,
  requireRole('organizer'),
  validate(hackathonIdParamSchema),
  listJudges
);
hackathonJudgesRouter.post(
  '/:hackathonId/judges',
  requireAuth,
  requireRole('organizer'),
  validate(assignJudgeSchema),
  assignJudge
);
hackathonJudgesRouter.delete(
  '/:hackathonId/judges/:judgeId',
  requireAuth,
  requireRole('organizer'),
  validate(removeJudgeParamSchema),
  removeJudge
);

const router = Router();
export default router;
