import { z } from 'zod';
import { HACKATHON_MODES, HACKATHON_STATUSES } from '../models/Hackathon.js';

const stripControlChars = (val) => val.replace(/[\u0000-\u001F\u007F]/g, '').trim();

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid hackathon ID');

const dateSchema = z.coerce.date({
  error: 'Please provide a valid date',
});

const tagsSchema = z
  .array(
    z
      .string()
      .transform((val) => stripControlChars(val).toLowerCase())
      .pipe(
        z
          .string()
          .min(1, 'Tag cannot be empty')
          .max(30, 'Each tag must be at most 30 characters')
      )
  )
  .max(10, 'Tags cannot exceed 10 items')
  .transform((items) => [...new Set(items)]);

const rulesSchema = z
  .array(
    z
      .string()
      .transform(stripControlChars)
      .pipe(
        z
          .string()
          .min(3, 'Each rule must be at least 3 characters')
          .max(300, 'Each rule must be at most 300 characters')
      )
  )
  .max(20, 'Rules cannot exceed 20 items');

const baseHackathonFields = {
  title: z
    .string()
    .transform(stripControlChars)
    .pipe(
      z
        .string()
        .min(5, 'Title must be at least 5 characters')
        .max(100, 'Title must be at most 100 characters')
    ),
  description: z
    .string()
    .transform((val) => val.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim())
    .pipe(
      z
        .string()
        .min(50, 'Description must be at least 50 characters')
        .max(5000, 'Description must be at most 5000 characters')
    ),
  theme: z
    .string()
    .transform(stripControlChars)
    .pipe(
      z
        .string()
        .min(2, 'Theme must be at least 2 characters')
        .max(60, 'Theme must be at most 60 characters')
    ),
  mode: z.enum(HACKATHON_MODES, {
    error: 'Mode must be online, offline, or hybrid',
  }),
  venue: z
    .string()
    .transform(stripControlChars)
    .pipe(z.string().max(200, 'Venue must be at most 200 characters'))
    .default(''),
  startDate: dateSchema,
  endDate: dateSchema,
  registrationDeadline: dateSchema,
  minTeamSize: z.coerce.number().int().min(1).max(10).default(1),
  maxTeamSize: z.coerce.number().int().min(1).max(10).default(4),
  prizePool: z.coerce.number().min(0, 'Prize pool cannot be negative').default(0),
  rules: rulesSchema.default([]),
  tags: tagsSchema.default([]),
};

export const createHackathonSchema = z.object({
  body: z.object(baseHackathonFields).superRefine((data, ctx) => {
    if ((data.mode === 'offline' || data.mode === 'hybrid') && !data.venue.trim()) {
      ctx.addIssue({
        code: 'custom',
        path: ['venue'],
        message: 'Venue is required for offline and hybrid hackathons',
      });
    }
    if (data.registrationDeadline >= data.startDate) {
      ctx.addIssue({
        code: 'custom',
        path: ['registrationDeadline'],
        message: 'Registration deadline must be before start date',
      });
    }
    if (data.endDate <= data.startDate) {
      ctx.addIssue({
        code: 'custom',
        path: ['endDate'],
        message: 'End date must be after start date',
      });
    }
    if (data.minTeamSize > data.maxTeamSize) {
      ctx.addIssue({
        code: 'custom',
        path: ['minTeamSize'],
        message: 'Minimum team size cannot exceed maximum team size',
      });
    }
  }),
});

export const updateHackathonSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
  body: z
    .object({
      title: baseHackathonFields.title.optional(),
      description: baseHackathonFields.description.optional(),
      theme: baseHackathonFields.theme.optional(),
      mode: baseHackathonFields.mode.optional(),
      venue: z
        .string()
        .transform(stripControlChars)
        .pipe(z.string().max(200, 'Venue must be at most 200 characters'))
        .optional(),
      startDate: dateSchema.optional(),
      endDate: dateSchema.optional(),
      registrationDeadline: dateSchema.optional(),
      minTeamSize: z.coerce.number().int().min(1).max(10).optional(),
      maxTeamSize: z.coerce.number().int().min(1).max(10).optional(),
      prizePool: z.coerce.number().min(0, 'Prize pool cannot be negative').optional(),
      rules: rulesSchema.optional(),
      tags: tagsSchema.optional(),
    })
    .refine((data) => Object.keys(data).length > 0, 'Provide at least one field to update')
    .superRefine((data, ctx) => {
      if (data.registrationDeadline && data.startDate && data.registrationDeadline >= data.startDate) {
        ctx.addIssue({
          code: 'custom',
          path: ['registrationDeadline'],
          message: 'Registration deadline must be before start date',
        });
      }
      if (data.startDate && data.endDate && data.endDate <= data.startDate) {
        ctx.addIssue({
          code: 'custom',
          path: ['endDate'],
          message: 'End date must be after start date',
        });
      }
      if (
        data.minTeamSize !== undefined &&
        data.maxTeamSize !== undefined &&
        data.minTeamSize > data.maxTeamSize
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['minTeamSize'],
          message: 'Minimum team size cannot exceed maximum team size',
        });
      }
    }),
});

export const idParamSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
});

export const slugParamSchema = z.object({
  params: z.object({
    slug: z
      .string()
      .transform((val) => stripControlChars(val).toLowerCase())
      .pipe(z.string().min(1, 'Slug is required').max(160)),
  }),
});

const baseListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(24).default(12),
  search: z
    .string()
    .transform(stripControlChars)
    .pipe(z.string().max(100))
    .optional(),
  mode: z.enum(HACKATHON_MODES).optional(),
  status: z.enum(HACKATHON_STATUSES).optional(),
  timeframe: z.enum(['upcoming', 'live', 'past']).optional(),
  sort: z.enum(['newest', 'startDate', 'prizePool']).default('newest'),
});

export const listHackathonsSchema = z.object({
  query: baseListQuerySchema.optional(),
});
