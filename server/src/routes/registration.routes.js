import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { hackathonIdParamSchema } from '../validators/registration.validator.js';
import {
  cancel,
  getMine,
  register,
} from '../controllers/registration.controller.js';

const router = Router();

router.post(
  '/:hackathonId/register',
  requireAuth,
  validate(hackathonIdParamSchema),
  register
);
router.delete(
  '/:hackathonId/register',
  requireAuth,
  validate(hackathonIdParamSchema),
  cancel
);
router.get(
  '/:hackathonId/registrations/me',
  requireAuth,
  validate(hackathonIdParamSchema),
  getMine
);

export default router;
