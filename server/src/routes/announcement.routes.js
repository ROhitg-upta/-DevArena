import { Router } from 'express';
import { optionalAuth, requireAuth } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  announcementIdParamSchema,
  createAnnouncementSchema,
  hackathonIdParamSchema,
  updateAnnouncementSchema,
} from '../validators/announcement.validator.js';
import { create, list, remove, update } from '../controllers/announcement.controller.js';

export const hackathonAnnouncementsRouter = Router();

hackathonAnnouncementsRouter.get(
  '/:hackathonId/announcements',
  optionalAuth,
  validate(hackathonIdParamSchema),
  list
);
hackathonAnnouncementsRouter.post(
  '/:hackathonId/announcements',
  requireAuth,
  requireRole('organizer'),
  validate(createAnnouncementSchema),
  create
);

const router = Router();

router.patch(
  '/:id',
  requireAuth,
  requireRole('organizer'),
  validate(updateAnnouncementSchema),
  update
);
router.delete(
  '/:id',
  requireAuth,
  requireRole('organizer'),
  validate(announcementIdParamSchema),
  remove
);

export default router;
