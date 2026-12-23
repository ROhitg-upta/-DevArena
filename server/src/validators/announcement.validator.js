import { z } from 'zod';

const stripControlChars = (val) => val.replace(/[\u0000-\u001F\u007F]/g, '').trim();
const stripUnsafeCharsPreserveNewlines = (val) =>
  val.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();

const objectIdSchema = (label = 'ID') =>
  z
    .string()
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, `Invalid ${label}`);

export const hackathonIdParamSchema = z.object({
  params: z.object({
    hackathonId: objectIdSchema('hackathon ID'),
  }),
});

export const announcementIdParamSchema = z.object({
  params: z.object({
    id: objectIdSchema('announcement ID'),
  }),
});

export const createAnnouncementSchema = z.object({
  params: z.object({
    hackathonId: objectIdSchema('hackathon ID'),
  }),
  body: z.object({
    title: z
      .string()
      .transform(stripControlChars)
      .pipe(
        z
          .string()
          .min(3, 'Title must be at least 3 characters')
          .max(120, 'Title must be at most 120 characters')
      ),
    body: z
      .string()
      .transform(stripUnsafeCharsPreserveNewlines)
      .pipe(
        z
          .string()
          .min(5, 'Announcement body must be at least 5 characters')
          .max(2000, 'Announcement body must be at most 2000 characters')
      ),
    pinned: z.boolean().default(false),
  }),
});

export const updateAnnouncementSchema = z.object({
  params: z.object({
    id: objectIdSchema('announcement ID'),
  }),
  body: z
    .object({
      title: z
        .string()
        .transform(stripControlChars)
        .pipe(
          z
            .string()
            .min(3, 'Title must be at least 3 characters')
            .max(120, 'Title must be at most 120 characters')
        )
        .optional(),
      body: z
        .string()
        .transform(stripUnsafeCharsPreserveNewlines)
        .pipe(
          z
            .string()
            .min(5, 'Announcement body must be at least 5 characters')
            .max(2000, 'Announcement body must be at most 2000 characters')
        )
        .optional(),
      pinned: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, 'Provide at least one field to update'),
});
