import { z } from 'zod';
import { USER_ROLES } from '../models/User.js';
import { HACKATHON_STATUSES } from '../models/Hackathon.js';
import { AUDIT_ACTIONS } from '../models/AuditLog.js';

const objectIdSchema = (label = 'ID') =>
  z
    .string()
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, `Invalid ${label}`);

const paginationQuery = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
};

export const listAdminUsersSchema = z.object({
  query: z.object({
    search: z.string().trim().max(100).optional().default(''),
    role: z.enum(USER_ROLES).optional(),
    isActive: z.enum(['true', 'false']).optional(),
    ...paginationQuery,
  }),
});

export const updateUserRoleSchema = z.object({
  params: z.object({
    id: objectIdSchema('user ID'),
  }),
  body: z.object({
    role: z.enum(USER_ROLES),
    reason: z
      .string()
      .trim()
      .min(3, 'Please provide a brief reason (at least 3 characters)')
      .max(300, 'Reason must be at most 300 characters'),
  }),
});

export const updateUserStatusSchema = z.object({
  params: z.object({
    id: objectIdSchema('user ID'),
  }),
  body: z.object({
    isActive: z.boolean(),
    reason: z
      .string()
      .trim()
      .min(3, 'Please provide a brief reason (at least 3 characters)')
      .max(300, 'Reason must be at most 300 characters'),
  }),
});

export const listAdminHackathonsSchema = z.object({
  query: z.object({
    search: z.string().trim().max(100).optional().default(''),
    status: z.enum(HACKATHON_STATUSES).optional(),
    ...paginationQuery,
  }),
});

export const listAuditLogsSchema = z.object({
  query: z.object({
    action: z.enum(AUDIT_ACTIONS).optional(),
    actor: objectIdSchema('actor ID').optional(),
    ...paginationQuery,
  }),
});
