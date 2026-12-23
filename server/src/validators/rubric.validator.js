import { z } from 'zod';

const stripControlChars = (val) => val.replace(/[\u0000-\u001F\u007F]/g, '').trim();

const objectIdSchema = (label = 'ID') =>
  z
    .string()
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, `Invalid ${label}`);

const criterionInputSchema = z.object({
  _id: objectIdSchema('criterion ID').optional(),
  id: objectIdSchema('criterion ID').optional(),
  name: z
    .string()
    .transform(stripControlChars)
    .pipe(
      z
        .string()
        .min(2, 'Criterion name must be at least 2 characters')
        .max(60, 'Criterion name must be at most 60 characters')
    ),
  description: z
    .string()
    .transform(stripControlChars)
    .pipe(z.string().max(300, 'Criterion description must be at most 300 characters'))
    .default(''),
  maxScore: z.coerce
    .number({ error: 'Max score must be a number' })
    .int('Max score must be a whole number')
    .min(1, 'Max score must be at least 1')
    .max(100, 'Max score must be at most 100')
    .default(10),
  weight: z.coerce
    .number({ error: 'Weight must be a number' })
    .min(1, 'Weight must be at least 1')
    .max(100, 'Weight must be at most 100'),
});

export const hackathonIdParamSchema = z.object({
  params: z.object({
    hackathonId: objectIdSchema('hackathon ID'),
  }),
});

export const upsertRubricSchema = z.object({
  params: z.object({
    hackathonId: objectIdSchema('hackathon ID'),
  }),
  body: z.object({
    criteria: z
      .array(criterionInputSchema)
      .min(1, 'Provide at least one judging criterion')
      .max(15, 'Rubric cannot exceed 15 criteria')
      .superRefine((criteria, ctx) => {
        const total = criteria.reduce((sum, item) => sum + Number(item.weight || 0), 0);
        if (Math.abs(total - 100) >= 0.001) {
          ctx.addIssue({
            code: 'custom',
            message: `Criteria weights must sum to 100 (currently ${Number(total.toFixed(2))})`,
          });
        }
        const names = new Set();
        criteria.forEach((item, index) => {
          const key = item.name.toLowerCase();
          if (names.has(key)) {
            ctx.addIssue({
              code: 'custom',
              path: [index, 'name'],
              message: `Duplicate criterion name: "${item.name}"`,
            });
          }
          names.add(key);
        });
      }),
    isPublished: z.boolean().optional(),
  }),
});
