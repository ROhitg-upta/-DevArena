import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { uploadAvatar } from '../middlewares/upload.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { updateProfileSchema } from '../validators/profile.validator.js';
import {
  getMyProfile,
  updateMyAvatar,
  updateMyProfile,
} from '../controllers/profile.controller.js';

const router = Router();

router.use(requireAuth);

router.get('/me', getMyProfile);
router.patch('/me', validate(updateProfileSchema), updateMyProfile);
router.patch('/me/avatar', uploadAvatar, updateMyAvatar);

export default router;
