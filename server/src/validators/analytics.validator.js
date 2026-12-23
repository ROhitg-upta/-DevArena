import { z } from 'zod';

const objectIdSchema = (label = 'ID') =>
  z
    .string()
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, `Invalid ${label}`);

const isoDateParam = z
  .string()
  .trim()
  .refine((val) => !Number.isNaN(Date.parse(val)), 'Invalid date format');

export const analyticsQuerySchema = z.object({
  params: z.object({
    id: objectIdSchema('hackathon ID'),
  }),
  query: z.object({
    range: z.enum(['7d', '30d', '90d', 'all']).optional().default('30d'),
    from: isoDateParam.optional(),
    to: isoDateParam.optional(),
  }),
});
