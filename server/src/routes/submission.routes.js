import { Router } from 'express';
import { optionalAuth, requireAuth } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import { uploadScreenshots, uploadThumbnail } from '../middlewares/upload.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createSubmissionSchema,
  disqualifySubmissionSchema,
  listHackathonSubmissionsSchema,
  removeScreenshotParamSchema,
  submissionIdParamSchema,
  updateSubmissionSchema,
} from '../validators/submission.validator.js';
import {
  create,
  deleteScreenshotHandler,
  disqualify,
  getById,
  getMine,
  listForHackathon,
  submit,
  update,
  uploadScreenshotsHandler,
  uploadThumbnailHandler,
} from '../controllers/submission.controller.js';

const router = Router();

router.get('/me', requireAuth, getMine);
router.post('/', requireAuth, validate(createSubmissionSchema), create);
router.get('/:id', optionalAuth, validate(submissionIdParamSchema), getById);
router.patch('/:id', requireAuth, validate(updateSubmissionSchema), update);
router.post('/:id/submit', requireAuth, validate(submissionIdParamSchema), submit);
router.post(
  '/:id/thumbnail',
  requireAuth,
  validate(submissionIdParamSchema),
  uploadThumbnail,
  uploadThumbnailHandler
);
router.post(
  '/:id/screenshots',
  requireAuth,
  validate(submissionIdParamSchema),
  uploadScreenshots,
  uploadScreenshotsHandler
);
router.delete(
  '/:id/screenshots/:publicId',
  requireAuth,
  validate(removeScreenshotParamSchema),
  deleteScreenshotHandler
);
router.patch(
  '/:id/disqualify',
  requireAuth,
  requireRole('admin'),
  validate(disqualifySubmissionSchema),
  disqualify
);

export const hackathonSubmissionsRouter = Router();
hackathonSubmissionsRouter.get(
  '/:hackathonId/submissions',
  requireAuth,
  requireRole('organizer'),
  validate(listHackathonSubmissionsSchema),
  listForHackathon
);

export default router;
