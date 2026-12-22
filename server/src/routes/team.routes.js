import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import { teamWriteRateLimiter } from '../middlewares/rateLimit.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createTeamSchema,
  joinTeamSchema,
  listHackathonTeamsSchema,
  removeMemberSchema,
  teamIdParamSchema,
  transferLeaderSchema,
} from '../validators/team.validator.js';
import {
  create,
  getById,
  getMine,
  join,
  leave,
  listForHackathon,
  lock,
  regenerateInvite,
  removeMember,
  transferLeader,
} from '../controllers/team.controller.js';

const router = Router();

router.get('/me', requireAuth, getMine);
router.post('/join', teamWriteRateLimiter, requireAuth, validate(joinTeamSchema), join);
router.post('/', teamWriteRateLimiter, requireAuth, validate(createTeamSchema), create);
router.get('/:id', requireAuth, validate(teamIdParamSchema), getById);
router.post('/:id/leave', teamWriteRateLimiter, requireAuth, validate(teamIdParamSchema), leave);
router.patch('/:id/lock', teamWriteRateLimiter, requireAuth, validate(teamIdParamSchema), lock);
router.patch(
  '/:id/transfer-leader',
  teamWriteRateLimiter,
  requireAuth,
  validate(transferLeaderSchema),
  transferLeader
);
router.delete(
  '/:id/members/:userId',
  teamWriteRateLimiter,
  requireAuth,
  validate(removeMemberSchema),
  removeMember
);
router.post(
  '/:id/regenerate-invite',
  teamWriteRateLimiter,
  requireAuth,
  validate(teamIdParamSchema),
  regenerateInvite
);

export const hackathonTeamsRouter = Router();
hackathonTeamsRouter.get(
  '/:hackathonId/teams',
  requireAuth,
  requireRole('organizer'),
  validate(listHackathonTeamsSchema),
  listForHackathon
);

export default router;
