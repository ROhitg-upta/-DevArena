import { z } from 'zod';
import { SELF_REGISTER_ROLES } from '../models/User.js';

const stripControlChars = (val) => val.replace(/[\u0000-\u001F\u007F]/g, '').trim();

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, 'Email is too long')
  .pipe(z.email('Please provide a valid email address'));

export const registerSchema = z.object({
  body: z.object({
    name: z
      .string()
      .transform(stripControlChars)
      .pipe(
        z
          .string()
          .min(2, 'Name must be at least 2 characters')
          .max(50, 'Name must be at most 50 characters')
      ),
    email: emailSchema,
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password must be at most 128 characters')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    role: z.enum(SELF_REGISTER_ROLES).default('participant'),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: emailSchema,
    password: z
      .string()
      .min(1, 'Password is required')
      .max(128, 'Invalid email or password'),
  }),
});
