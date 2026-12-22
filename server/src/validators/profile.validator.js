import { z } from 'zod';

const stripControlChars = (val) => val.replace(/[\u0000-\u001F\u007F]/g, '').trim();

const GITHUB_USERNAME_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;

export const updateProfileSchema = z.object({
  body: z
    .object({
      name: z
        .string()
        .transform(stripControlChars)
        .pipe(
          z
            .string()
            .min(2, 'Name must be at least 2 characters')
            .max(50, 'Name must be at most 50 characters')
        )
        .optional(),
      bio: z
        .string()
        .transform(stripControlChars)
        .pipe(z.string().max(200, 'Bio must be at most 200 characters'))
        .optional(),
      college: z
        .string()
        .transform(stripControlChars)
        .pipe(z.string().max(100, 'College must be at most 100 characters'))
        .optional(),
      githubUsername: z
        .string()
        .transform((val) => stripControlChars(val).replace(/^@/, ''))
        .refine(
          (val) => val === '' || GITHUB_USERNAME_REGEX.test(val),
          'Invalid GitHub username format'
        )
        .optional(),
    })
    .refine(
      (data) => Object.keys(data).length > 0,
      'Provide at least one profile field to update'
    ),
});
