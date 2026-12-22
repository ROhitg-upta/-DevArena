import { z } from 'zod';
import { TEAM_STATUSES } from '../models/Team.js';

const stripControlChars = (val) => val.replace(/[\u0000-\u001F\u007F]/g, '').trim();

const objectIdSchema = (label = 'ID') =>
  z
    .string()
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, `Invalid ${label}`);

export const createTeamSchema = z.object({
  body: z.object({
    hackathonId: objectIdSchema('hackathon ID'),
    name: z
      .string()
      .transform(stripControlChars)
      .pipe(
        z
          .string()
          .min(3, 'Team name must be at least 3 characters')
          .max(40, 'Team name must be at most 40 characters')
      ),
  }),
});

export const joinTeamSchema = z.object({
  body: z.object({
    inviteCode: z
      .string()
      .transform((val) => stripControlChars(val).toUpperCase())
      .pipe(
        z
          .string()
          .regex(/^[A-Z0-9]{6}$/, 'Invite code must be 6 letters or numbers')
      ),
  }),
});

export const teamIdParamSchema = z.object({
  params: z.object({
    id: objectIdSchema('team ID'),
  }),
});

export const transferLeaderSchema = z.object({
  params: z.object({
    id: objectIdSchema('team ID'),
  }),
  body: z.object({
    newLeaderId: objectIdSchema('user ID'),
  }),
});

export const removeMemberSchema = z.object({
  params: z.object({
    id: objectIdSchema('team ID'),
    userId: objectIdSchema('user ID'),
  }),
});

export const listHackathonTeamsSchema = z.object({
  params: z.object({
    hackathonId: objectIdSchema('hackathon ID'),
  }),
  query: z
    .object({
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(50).default(10),
      search: z
        .string()
        .transform(stripControlChars)
        .pipe(z.string().max(60))
        .optional(),
      status: z.enum(TEAM_STATUSES).optional(),
    })
    .optional(),
});
