import { z } from 'zod';

const stripUnsafeCharsPreserveNewlines = (val) =>
  val.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();

const objectIdSchema = (label = 'ID') =>
  z
    .string()
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, `Invalid ${label}`);

export const listMessagesSchema = z.object({
  params: z.object({
    teamId: objectIdSchema('team ID'),
  }),
  query: z
    .object({
      before: objectIdSchema('cursor ID').optional(),
      after: objectIdSchema('cursor ID').optional(),
      limit: z.coerce.number().int().min(1).max(50).default(30),
    })
    .optional(),
});

export const messageIdParamSchema = z.object({
  params: z.object({
    id: objectIdSchema('message ID'),
  }),
});

export const messageBodySchema = z
  .string()
  .transform(stripUnsafeCharsPreserveNewlines)
  .pipe(
    z
      .string()
      .min(1, 'Message cannot be empty')
      .max(1000, 'Message must be at most 1000 characters')
  );

export const updateMessageSchema = z.object({
  params: z.object({
    id: objectIdSchema('message ID'),
  }),
  body: z.object({
    body: messageBodySchema,
  }),
});
