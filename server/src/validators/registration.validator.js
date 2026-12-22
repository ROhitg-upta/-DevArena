import { z } from 'zod';

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid hackathon ID');

export const hackathonIdParamSchema = z.object({
  params: z.object({
    hackathonId: objectIdSchema,
  }),
});
