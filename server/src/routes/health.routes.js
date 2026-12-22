import { Router } from 'express';
import { validate } from '../middlewares/validate.middleware.js';
import { healthQuerySchema } from '../validators/health.validator.js';
import { checkHealth } from '../controllers/health.controller.js';

const router = Router();

router.get('/', validate(healthQuerySchema), checkHealth);

export default router;
