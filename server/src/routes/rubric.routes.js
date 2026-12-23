import { Router } from 'express';
import { optionalAuth, requireAuth } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  hackathonIdParamSchema,
  upsertRubricSchema,
} from '../validators/rubric.validator.js';
import { getRubric, upsertRubric } from '../controllers/rubric.controller.js';

const router = Router();

router.get(
  '/:hackathonId/rubric',
  optionalAuth,
  validate(hackathonIdParamSchema),
  getRubric
);

router.put(
  '/:hackathonId/rubric',
  requireAuth,
  requireRole('organizer'),
  validate(upsertRubricSchema),
  upsertRubric
);

export default router;
