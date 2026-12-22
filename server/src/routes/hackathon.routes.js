import { Router } from 'express';
import { optionalAuth, requireAuth } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import { hackathonWriteRateLimiter } from '../middlewares/rateLimit.middleware.js';
import { uploadBanner } from '../middlewares/upload.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createHackathonSchema,
  idParamSchema,
  listHackathonsSchema,
  slugParamSchema,
  updateHackathonSchema,
} from '../validators/hackathon.validator.js';
import {
  cancel,
  create,
  getBySlug,
  listMine,
  listPublic,
  publish,
  remove,
  update,
  uploadBannerImage,
} from '../controllers/hackathon.controller.js';

const router = Router();

router.get('/mine', requireAuth, requireRole('organizer'), validate(listHackathonsSchema), listMine);
router.get('/', validate(listHackathonsSchema), listPublic);
router.get('/:slug', optionalAuth, validate(slugParamSchema), getBySlug);

router.post(
  '/',
  hackathonWriteRateLimiter,
  requireAuth,
  requireRole('organizer'),
  validate(createHackathonSchema),
  create
);
router.patch(
  '/:id',
  hackathonWriteRateLimiter,
  requireAuth,
  requireRole('organizer'),
  validate(updateHackathonSchema),
  update
);
router.patch(
  '/:id/publish',
  hackathonWriteRateLimiter,
  requireAuth,
  requireRole('organizer'),
  validate(idParamSchema),
  publish
);
router.patch(
  '/:id/cancel',
  hackathonWriteRateLimiter,
  requireAuth,
  requireRole('organizer'),
  validate(idParamSchema),
  cancel
);
router.patch(
  '/:id/banner',
  hackathonWriteRateLimiter,
  requireAuth,
  requireRole('organizer'),
  validate(idParamSchema),
  uploadBanner,
  uploadBannerImage
);
router.delete(
  '/:id',
  hackathonWriteRateLimiter,
  requireAuth,
  requireRole('organizer'),
  validate(idParamSchema),
  remove
);

export default router;
