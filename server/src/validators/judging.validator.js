import { z } from 'zod';

const stripControlChars = (val) => val.replace(/[\u0000-\u001F\u007F]/g, '').trim();
const stripUnsafeCharsPreserveNewlines = (val) =>
  val.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();

const objectIdSchema = (label = 'ID') =>
  z
    .string()
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, `Invalid ${label}`);

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, 'Email is too long')
  .pipe(z.email('Please provide a valid email address'));

export const hackathonIdParamSchema = z.object({
  params: z.object({
    hackathonId: objectIdSchema('hackathon ID'),
  }),
  query: z
    .object({
      search: z
        .string()
        .transform(stripControlChars)
        .pipe(z.string().max(100))
        .optional(),
    })
    .optional(),
});

export const assignJudgeSchema = z.object({
  params: z.object({
    hackathonId: objectIdSchema('hackathon ID'),
  }),
  body: z
    .object({
      judgeId: objectIdSchema('judge ID').optional(),
      email: emailSchema.optional(),
      submissionIds: z.array(objectIdSchema('submission ID')).max(200).optional(),
    })
    .refine(
      (data) => Boolean(data.judgeId || data.email),
      'Provide either judgeId or email to assign a judge'
    ),
});

export const removeJudgeParamSchema = z.object({
  params: z.object({
    hackathonId: objectIdSchema('hackathon ID'),
    judgeId: objectIdSchema('judge ID'),
  }),
});

export const submissionIdParamSchema = z.object({
  params: z.object({
    submissionId: objectIdSchema('submission ID'),
  }),
});

export const scoreIdParamSchema = z.object({
  params: z.object({
    scoreId: objectIdSchema('score ID'),
  }),
});

export const saveScoreSchema = z.object({
  params: z.object({
    submissionId: objectIdSchema('submission ID'),
  }),
  body: z.object({
    scores: z
      .array(
        z.object({
          criterionId: objectIdSchema('criterion ID'),
          value: z.coerce
            .number({ error: 'Score value must be a number' })
            .min(0, 'Score cannot be negative')
            .max(100, 'Score cannot exceed 100'),
          comment: z
            .string()
            .transform(stripUnsafeCharsPreserveNewlines)
            .pipe(z.string().max(500, 'Criterion feedback must be at most 500 characters'))
            .default(''),
        })
      )
      .min(1, 'Provide at least one criterion score')
      .max(15, 'Too many criterion scores'),
    feedback: z
      .string()
      .transform(stripUnsafeCharsPreserveNewlines)
      .pipe(z.string().max(1000, 'Overall feedback must be at most 1000 characters'))
      .default(''),
  }),
});
