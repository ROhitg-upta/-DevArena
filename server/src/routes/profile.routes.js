import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { updateProfileSchema } from '../validators/profile.validator.js';
import { getMyProfile, updateMyProfile } from '../controllers/profile.controller.js';

const router = Router();

router.use(requireAuth);

router.get('/me', getMyProfile);
router.patch('/me', validate(updateProfileSchema), updateMyProfile);

export default router;
