import { Router } from 'express';
import { validate } from '../middlewares/validate.middleware.js';
import { authRateLimiter } from '../middlewares/rateLimit.middleware.js';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { loginSchema, registerSchema } from '../validators/auth.validator.js';
import {
  getCurrentUser,
  login,
  logout,
  refresh,
  register,
} from '../controllers/auth.controller.js';

const router = Router();

router.post('/register', authRateLimiter, validate(registerSchema), register);
router.post('/login', authRateLimiter, validate(loginSchema), login);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.get('/me', requireAuth, getCurrentUser);

export default router;
