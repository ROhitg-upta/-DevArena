import { z } from 'zod';

const objectIdSchema = (label = 'ID') =>
  z
    .string()
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, `Invalid ${label}`);

export const listNotificationsSchema = z.object({
  query: z
    .object({
      unread: z.enum(['true', 'false']).optional(),
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(50).default(15),
    })
    .optional(),
});

export const notificationIdParamSchema = z.object({
  params: z.object({
    id: objectIdSchema('notification ID'),
  }),
});
