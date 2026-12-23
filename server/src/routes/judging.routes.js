import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import { judgeScoreRateLimiter } from '../middlewares/rateLimit.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  assignJudgeSchema,
  hackathonIdParamSchema,
  removeJudgeParamSchema,
  saveScoreSchema,
  scoreIdParamSchema,
  submissionIdParamSchema,
} from '../validators/judging.validator.js';
import {
  assignJudge,
  getMyAssignments,
  getSubmissionWorkspace,
  listJudges,
  removeJudge,
  reopenScore,
  saveScore,
  submitScore,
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

router.get('/assignments', requireAuth, requireRole('judge'), getMyAssignments);
router.get(
  '/submissions/:submissionId',
  requireAuth,
  requireRole('judge'),
  validate(submissionIdParamSchema),
  getSubmissionWorkspace
);
router.post(
  '/submissions/:submissionId/score',
  judgeScoreRateLimiter,
  requireAuth,
  requireRole('judge'),
  validate(saveScoreSchema),
  saveScore
);
router.patch(
  '/scores/:scoreId/submit',
  judgeScoreRateLimiter,
  requireAuth,
  requireRole('judge'),
  validate(scoreIdParamSchema),
  submitScore
);
router.patch(
  '/scores/:scoreId/reopen',
  requireAuth,
  requireRole('admin'),
  validate(scoreIdParamSchema),
  reopenScore
);

export default router;
