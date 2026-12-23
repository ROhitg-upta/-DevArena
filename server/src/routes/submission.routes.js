import { Router } from 'express';
import { optionalAuth, requireAuth } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createSubmissionSchema,
  submissionIdParamSchema,
  updateSubmissionSchema,
} from '../validators/submission.validator.js';
import {
  create,
  getById,
  getMine,
  update,
} from '../controllers/submission.controller.js';

const router = Router();

router.get('/me', requireAuth, getMine);
router.post('/', requireAuth, validate(createSubmissionSchema), create);
router.get('/:id', optionalAuth, validate(submissionIdParamSchema), getById);
router.patch('/:id', requireAuth, validate(updateSubmissionSchema), update);

export default router;
