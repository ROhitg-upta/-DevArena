import { z } from 'zod';
import { SUBMISSION_STATUSES } from '../models/Submission.js';

const stripControlChars = (val) => val.replace(/[\u0000-\u001F\u007F]/g, '').trim();
const stripUnsafeCharsPreserveNewlines = (val) =>
  val.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();

const objectIdSchema = (label = 'ID') =>
  z
    .string()
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, `Invalid ${label}`);

const RESERVED_GITHUB_SEGMENTS = new Set([
  'settings',
  'explore',
  'topics',
  'orgs',
  'users',
  'marketplace',
  'pricing',
  'features',
  'login',
  'signup',
  'notifications',
  'pulls',
  'issues',
  'sponsors',
  'about',
  'enterprise',
]);

export const isValidGithubRepoUrl = (raw) => {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    if (host !== 'github.com' && host !== 'www.github.com') return false;
    const parts = parsed.pathname.split('/').filter(Boolean);
    if (parts.length !== 2) return false;
    const [owner, repo] = parts;
    if (RESERVED_GITHUB_SEGMENTS.has(owner.toLowerCase())) return false;
    if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(owner)) return false;
    const cleanRepo = repo.replace(/\.git$/i, '');
    if (!/^[A-Za-z0-9._-]{1,100}$/.test(cleanRepo)) return false;
    if (cleanRepo === '.' || cleanRepo === '..') return false;
    return true;
  } catch {
    return false;
  }
};

export const isValidHttpUrl = (raw) => {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

export const isValidDemoVideoUrl = (raw) => {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    const isYoutube =
      host === 'youtube.com' ||
      host === 'www.youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'youtu.be';
    const isLoom = host === 'loom.com' || host === 'www.loom.com';
    return (isYoutube || isLoom) && parsed.pathname.length > 1;
  } catch {
    return false;
  }
};

const optionalGithubUrl = z
  .string()
  .transform(stripControlChars)
  .refine(
    (val) => val === '' || isValidGithubRepoUrl(val),
    'GitHub URL must point to a valid repository (e.g. https://github.com/owner/repo)'
  );

const optionalLiveUrl = z
  .string()
  .transform(stripControlChars)
  .refine(
    (val) => val === '' || isValidHttpUrl(val),
    'Live URL must be a valid http or https link'
  );

const optionalVideoUrl = z
  .string()
  .transform(stripControlChars)
  .refine(
    (val) => val === '' || isValidDemoVideoUrl(val),
    'Video URL must be a valid YouTube or Loom link'
  );

const techStackSchema = z
  .array(
    z
      .string()
      .transform(stripControlChars)
      .pipe(z.string().min(1, 'Tech item cannot be empty').max(40, 'Max 40 characters per item'))
  )
  .max(15, 'Tech stack cannot exceed 15 items')
  .transform((items) => [...new Set(items)]);

const draftContentFields = {
  title: z
    .string()
    .transform(stripControlChars)
    .pipe(
      z
        .string()
        .min(3, 'Title must be at least 3 characters')
        .max(100, 'Title must be at most 100 characters')
    ),
  tagline: z
    .string()
    .transform(stripControlChars)
    .pipe(z.string().max(120, 'Tagline must be at most 120 characters')),
  description: z
    .string()
    .transform(stripUnsafeCharsPreserveNewlines)
    .pipe(z.string().max(5000, 'Description must be at most 5000 characters')),
  problemStatement: z
    .string()
    .transform(stripUnsafeCharsPreserveNewlines)
    .pipe(z.string().max(1000, 'Problem statement must be at most 1000 characters')),
  solution: z
    .string()
    .transform(stripUnsafeCharsPreserveNewlines)
    .pipe(z.string().max(2000, 'Solution must be at most 2000 characters')),
  techStack: techStackSchema,
  githubUrl: optionalGithubUrl,
  liveUrl: optionalLiveUrl,
  videoUrl: optionalVideoUrl,
};

export const createSubmissionSchema = z.object({
  body: z.object({
    hackathonId: objectIdSchema('hackathon ID'),
    teamId: objectIdSchema('team ID'),
    title: draftContentFields.title,
    tagline: draftContentFields.tagline.default(''),
    description: draftContentFields.description.default(''),
    problemStatement: draftContentFields.problemStatement.default(''),
    solution: draftContentFields.solution.default(''),
    techStack: draftContentFields.techStack.default([]),
    githubUrl: draftContentFields.githubUrl.default(''),
    liveUrl: draftContentFields.liveUrl.default(''),
    videoUrl: draftContentFields.videoUrl.default(''),
  }),
});

export const updateSubmissionSchema = z.object({
  params: z.object({
    id: objectIdSchema('submission ID'),
  }),
  body: z
    .object({
      title: draftContentFields.title.optional(),
      tagline: draftContentFields.tagline.optional(),
      description: draftContentFields.description.optional(),
      problemStatement: draftContentFields.problemStatement.optional(),
      solution: draftContentFields.solution.optional(),
      techStack: draftContentFields.techStack.optional(),
      githubUrl: draftContentFields.githubUrl.optional(),
      liveUrl: draftContentFields.liveUrl.optional(),
      videoUrl: draftContentFields.videoUrl.optional(),
      screenshotOrder: z
        .array(
          z
            .string()
            .trim()
            .regex(/^[A-Za-z0-9_/-]{1,200}$/, 'Invalid screenshot identifier')
        )
        .max(5)
        .optional(),
    })
    .refine((data) => Object.keys(data).length > 0, 'Provide at least one field to update'),
});

export const submissionIdParamSchema = z.object({
  params: z.object({
    id: objectIdSchema('submission ID'),
  }),
});

export const removeScreenshotParamSchema = z.object({
  params: z.object({
    id: objectIdSchema('submission ID'),
    publicId: z
      .string()
      .transform((val) => decodeURIComponent(val).trim())
      .refine(
        (val) =>
          val.length >= 1 &&
          val.length <= 200 &&
          /^[A-Za-z0-9_/-]+$/.test(val) &&
          !val.includes('..'),
        'Invalid screenshot identifier'
      ),
  }),
});

export const listHackathonSubmissionsSchema = z.object({
  params: z.object({
    hackathonId: objectIdSchema('hackathon ID'),
  }),
  query: z
    .object({
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(24).default(12),
      search: z
        .string()
        .transform(stripControlChars)
        .pipe(z.string().max(100))
        .optional(),
      status: z.enum(SUBMISSION_STATUSES).optional(),
    })
    .optional(),
});

export const disqualifySubmissionSchema = z.object({
  params: z.object({
    id: objectIdSchema('submission ID'),
  }),
  body: z.object({
    reason: z
      .string()
      .transform(stripControlChars)
      .pipe(
        z
          .string()
          .min(10, 'Disqualification reason must be at least 10 characters')
          .max(500, 'Disqualification reason must be at most 500 characters')
      ),
  }),
});
