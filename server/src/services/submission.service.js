import { Hackathon } from '../models/Hackathon.js';
import { Registration } from '../models/Registration.js';
import { Submission } from '../models/Submission.js';
import { Team } from '../models/Team.js';
import { ApiError } from '../utils/apiError.js';
import {
  assertValidImageFile,
  destroyImageSafely,
  uploadImageBuffer,
} from '../utils/cloudinaryUpload.js';
import { createNotificationsBulk } from './notification.service.js';
import {
  isValidDemoVideoUrl,
  isValidGithubRepoUrl,
  isValidHttpUrl,
} from '../validators/submission.validator.js';

const MEMBER_PUBLIC_FIELDS = 'name avatar college githubUsername';
const HACKATHON_FIELDS =
  'title slug theme mode status startDate endDate registrationDeadline minTeamSize maxTeamSize organizer banner';

const idOf = (value) => String(value?._id ?? value ?? '');

const serializePublicUser = (userRaw) => {
  if (!userRaw || typeof userRaw !== 'object' || !userRaw.name) {
    return idOf(userRaw);
  }
  return {
    id: idOf(userRaw),
    name: userRaw.name,
    avatar: {
      url: userRaw.avatar?.url ?? '',
      publicId: userRaw.avatar?.publicId ?? '',
    },
    college: userRaw.college ?? '',
    githubUsername: userRaw.githubUsername ?? '',
  };
};

export const computeSubmissionChecklist = (submission, team = null, hackathon = null) => {
  const memberCount = Array.isArray(team?.members) ? team.members.length : 0;
  const minTeamSize = hackathon?.minTeamSize ?? 1;

  const checks = [
    {
      key: 'title',
      label: 'Project title (3–100 chars)',
      complete:
        typeof submission.title === 'string' &&
        submission.title.trim().length >= 3 &&
        submission.title.trim().length <= 100,
    },
    {
      key: 'tagline',
      label: 'Short tagline (max 120 chars)',
      complete:
        typeof submission.tagline === 'string' &&
        submission.tagline.trim().length > 0 &&
        submission.tagline.trim().length <= 120,
    },
    {
      key: 'description',
      label: 'Description (100–5000 chars)',
      complete:
        typeof submission.description === 'string' &&
        submission.description.trim().length >= 100 &&
        submission.description.trim().length <= 5000,
    },
    {
      key: 'problemStatement',
      label: 'Problem statement',
      complete:
        typeof submission.problemStatement === 'string' &&
        submission.problemStatement.trim().length > 0 &&
        submission.problemStatement.trim().length <= 1000,
    },
    {
      key: 'solution',
      label: 'Solution overview',
      complete:
        typeof submission.solution === 'string' &&
        submission.solution.trim().length > 0 &&
        submission.solution.trim().length <= 2000,
    },
    {
      key: 'techStack',
      label: 'Tech stack (1–15 items)',
      complete:
        Array.isArray(submission.techStack) &&
        submission.techStack.length >= 1 &&
        submission.techStack.length <= 15,
    },
    {
      key: 'githubUrl',
      label: 'Valid GitHub repository URL',
      complete: isValidGithubRepoUrl(submission.githubUrl || ''),
    },
    {
      key: 'liveUrl',
      label: 'Valid live demo URL (http/https)',
      complete: isValidHttpUrl(submission.liveUrl || ''),
    },
    {
      key: 'videoUrl',
      label: 'Valid demo video URL (optional)',
      optional: true,
      complete: !submission.videoUrl || isValidDemoVideoUrl(submission.videoUrl),
    },
    ...(team && hackathon
      ? [
          {
            key: 'teamSize',
            label: `Team meets minimum size (${minTeamSize})`,
            complete: memberCount >= minTeamSize,
          },
        ]
      : []),
  ];

  const requiredChecks = checks.filter((item) => !item.optional);
  const completedRequired = requiredChecks.filter((item) => item.complete).length;
  const percent =
    requiredChecks.length > 0
      ? Math.round((completedRequired / requiredChecks.length) * 100)
      : 0;

  return {
    percent,
    isReady: checks.every((item) => item.complete),
    checks,
    missing: checks.filter((item) => !item.complete).map((item) => item.label),
  };
};

export const serializeSubmission = (
  doc,
  { includePrivate = false, teamDoc = null, hackathonDoc = null } = {}
) => {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  const hackathonRaw = plain.hackathon;
  const teamRaw = plain.team;

  const hackathon =
    hackathonRaw && typeof hackathonRaw === 'object' && hackathonRaw.title
      ? {
          id: idOf(hackathonRaw),
          title: hackathonRaw.title,
          slug: hackathonRaw.slug,
          theme: hackathonRaw.theme,
          mode: hackathonRaw.mode,
          status: hackathonRaw.status,
          startDate: hackathonRaw.startDate,
          endDate: hackathonRaw.endDate,
          registrationDeadline: hackathonRaw.registrationDeadline,
          minTeamSize: hackathonRaw.minTeamSize,
          maxTeamSize: hackathonRaw.maxTeamSize,
          banner: {
            url: hackathonRaw.banner?.url ?? '',
            publicId: hackathonRaw.banner?.publicId ?? '',
          },
        }
      : idOf(hackathonRaw);

  const team =
    teamRaw && typeof teamRaw === 'object' && teamRaw.name
      ? {
          id: idOf(teamRaw),
          name: teamRaw.name,
          leaderId: idOf(teamRaw.leader),
          status: teamRaw.status,
          memberCount: Array.isArray(teamRaw.members) ? teamRaw.members.length : 0,
          members: Array.isArray(teamRaw.members)
            ? teamRaw.members.map((member) => ({
                user: serializePublicUser(member.user),
                isLeader: idOf(member.user) === idOf(teamRaw.leader),
              }))
            : [],
        }
      : idOf(teamRaw);

  const deadlinePassed =
    hackathonRaw &&
    typeof hackathonRaw === 'object' &&
    hackathonRaw.endDate &&
    new Date() > new Date(hackathonRaw.endDate);

  const result = {
    id: idOf(plain),
    hackathon,
    team,
    submittedBy: serializePublicUser(plain.submittedBy),
    title: plain.title,
    tagline: plain.tagline ?? '',
    description: plain.description ?? '',
    problemStatement: plain.problemStatement ?? '',
    solution: plain.solution ?? '',
    techStack: Array.isArray(plain.techStack) ? plain.techStack : [],
    githubUrl: plain.githubUrl ?? '',
    liveUrl: plain.liveUrl ?? '',
    videoUrl: plain.videoUrl ?? '',
    thumbnail: {
      url: plain.thumbnail?.url ?? '',
      publicId: plain.thumbnail?.publicId ?? '',
    },
    screenshots: Array.isArray(plain.screenshots)
      ? plain.screenshots.map((item) => ({
          url: item.url ?? '',
          publicId: item.publicId ?? '',
        }))
      : [],
    status: plain.status,
    submittedAt: plain.submittedAt ?? null,
    isReadOnly:
      Boolean(deadlinePassed) ||
      plain.status === 'disqualified' ||
      hackathonRaw?.status === 'cancelled' ||
      hackathonRaw?.status === 'completed',
    checklist: computeSubmissionChecklist(
      plain,
      teamDoc || (typeof teamRaw === 'object' ? teamRaw : null),
      hackathonDoc || (typeof hackathonRaw === 'object' ? hackathonRaw : null)
    ),
    createdAt: plain.createdAt ?? null,
    updatedAt: plain.updatedAt ?? null,
  };

  if (includePrivate || plain.status === 'disqualified') {
    result.disqualificationReason = plain.disqualificationReason ?? '';
    result.disqualifiedAt = plain.disqualifiedAt ?? null;
  }

  return result;
};

const populateSubmission = (doc) =>
  doc.populate([
    { path: 'hackathon', select: HACKATHON_FIELDS },
    {
      path: 'team',
      select: 'name leader status members',
      populate: { path: 'members.user', select: MEMBER_PUBLIC_FIELDS },
    },
    { path: 'submittedBy', select: MEMBER_PUBLIC_FIELDS },
  ]);

const assertLeaderOnly = (team, user) => {
  if (idOf(team.leader) !== idOf(user.id)) {
    throw ApiError.forbidden('Only the team leader can create, edit, or submit this project');
  }
};

const assertBeforeSubmissionDeadline = (hackathon) => {
  if (!hackathon) {
    throw ApiError.notFound('Hackathon not found');
  }
  if (hackathon.status === 'cancelled') {
    throw ApiError.badRequest('Submissions are closed because this hackathon has been cancelled');
  }
  if (hackathon.status !== 'published') {
    throw ApiError.badRequest('Submissions are only open for published hackathons');
  }
  if (new Date() > new Date(hackathon.endDate)) {
    throw ApiError.badRequest('Submission deadline has passed. This submission is read-only.');
  }
};

const assertTeamRegisteredForHackathon = async (team, hackathonId) => {
  const leaderReg = await Registration.findOne({
    hackathon: hackathonId,
    user: idOf(team.leader),
    status: 'registered',
  });
  if (!leaderReg) {
    throw ApiError.badRequest('Team must be registered for this hackathon before submitting');
  }
};

export const createDraftSubmission = async ({ hackathonId, teamId, ...fields }, user) => {
  const [hackathon, team] = await Promise.all([
    Hackathon.findById(hackathonId),
    Team.findById(teamId),
  ]);

  assertBeforeSubmissionDeadline(hackathon);

  if (!team) {
    throw ApiError.notFound('Team not found');
  }
  if (idOf(team.hackathon) !== idOf(hackathonId)) {
    throw ApiError.badRequest('Team does not belong to this hackathon');
  }

  assertLeaderOnly(team, user);
  await assertTeamRegisteredForHackathon(team, hackathonId);

  const duplicate = await Submission.exists({ team: teamId, hackathon: hackathonId });
  if (duplicate) {
    throw ApiError.conflict('A submission already exists for this team in this hackathon');
  }

  let submission;
  try {
    submission = await Submission.create({
      hackathon: hackathonId,
      team: teamId,
      submittedBy: user.id,
      title: fields.title,
      tagline: fields.tagline ?? '',
      description: fields.description ?? '',
      problemStatement: fields.problemStatement ?? '',
      solution: fields.solution ?? '',
      techStack: fields.techStack ?? [],
      githubUrl: fields.githubUrl ?? '',
      liveUrl: fields.liveUrl ?? '',
      videoUrl: fields.videoUrl ?? '',
      status: 'draft',
    });
  } catch (error) {
    if (error?.code === 11000) {
      throw ApiError.conflict('A submission already exists for this team in this hackathon');
    }
    throw error;
  }

  await populateSubmission(submission);
  return serializeSubmission(submission, {
    includePrivate: true,
    teamDoc: team,
    hackathonDoc: hackathon,
  });
};

export const getMySubmissions = async (user) => {
  const teams = await Team.find({ 'members.user': user.id });
  const teamIds = teams.map((team) => team._id);
  if (teamIds.length === 0) return [];

  const submissions = await Submission.find({ team: { $in: teamIds } })
    .populate([
      { path: 'hackathon', select: HACKATHON_FIELDS },
      {
        path: 'team',
        select: 'name leader status members',
        populate: { path: 'members.user', select: MEMBER_PUBLIC_FIELDS },
      },
      { path: 'submittedBy', select: MEMBER_PUBLIC_FIELDS },
    ])
    .sort({ updatedAt: -1 });

  return submissions.map((doc) => serializeSubmission(doc, { includePrivate: true }));
};

export const getSubmissionById = async (submissionId, viewer = null) => {
  const submission = await Submission.findById(submissionId).populate([
    { path: 'hackathon', select: HACKATHON_FIELDS },
    {
      path: 'team',
      select: 'name leader status members',
      populate: { path: 'members.user', select: MEMBER_PUBLIC_FIELDS },
    },
    { path: 'submittedBy', select: MEMBER_PUBLIC_FIELDS },
  ]);

  if (!submission) {
    throw ApiError.notFound('Submission not found');
  }

  const isAdmin = viewer?.role === 'admin';
  const isOrganizer =
    viewer &&
    submission.hackathon &&
    typeof submission.hackathon === 'object' &&
    idOf(submission.hackathon.organizer) === idOf(viewer.id);
  const isTeamMember =
    viewer &&
    submission.team &&
    typeof submission.team === 'object' &&
    Array.isArray(submission.team.members) &&
    submission.team.members.some((member) => idOf(member.user) === idOf(viewer.id));

  const hasPrivateAccess = Boolean(isAdmin || isOrganizer || isTeamMember);

  if (submission.status !== 'submitted' && !hasPrivateAccess) {
    throw ApiError.notFound('Submission not found');
  }

  return serializeSubmission(submission, { includePrivate: hasPrivateAccess });
};

const EDITABLE_SUBMISSION_FIELDS = [
  'title',
  'tagline',
  'description',
  'problemStatement',
  'solution',
  'techStack',
  'githubUrl',
  'liveUrl',
  'videoUrl',
];

const loadSubmissionForLeaderWrite = async (submissionId, user) => {
  const submission = await Submission.findById(submissionId);
  if (!submission) {
    throw ApiError.notFound('Submission not found');
  }
  const [hackathon, team] = await Promise.all([
    Hackathon.findById(submission.hackathon),
    Team.findById(submission.team),
  ]);
  if (!team) {
    throw ApiError.notFound('Team not found');
  }
  assertLeaderOnly(team, user);
  assertBeforeSubmissionDeadline(hackathon);
  await assertTeamRegisteredForHackathon(team, submission.hackathon);

  if (submission.status === 'disqualified') {
    throw ApiError.badRequest('Disqualified submissions are read-only and cannot be modified');
  }

  return { submission, hackathon, team };
};

export const updateSubmission = async (submissionId, payload, user) => {
  const { submission, hackathon, team } = await loadSubmissionForLeaderWrite(submissionId, user);

  for (const field of EDITABLE_SUBMISSION_FIELDS) {
    if (payload[field] !== undefined) {
      submission[field] = payload[field];
    }
  }

  if (payload.screenshotOrder !== undefined) {
    const existingMap = new Map(
      (submission.screenshots || []).map((item) => [item.publicId, item])
    );
    const requested = payload.screenshotOrder;
    if (
      requested.length !== existingMap.size ||
      new Set(requested).size !== existingMap.size ||
      requested.some((pid) => !existingMap.has(pid))
    ) {
      throw ApiError.badRequest(
        'screenshotOrder must include every existing screenshot publicId exactly once'
      );
    }
    submission.screenshots = requested.map((pid) => existingMap.get(pid));
  }

  // Already-submitted projects must stay valid against the full checklist
  if (submission.status === 'submitted') {
    const checklist = computeSubmissionChecklist(submission, team, hackathon);
    if (!checklist.isReady) {
      throw ApiError.badRequest(
        `Submitted project must remain complete. Missing or invalid: ${checklist.missing.join(', ')}.`,
        { missing: checklist.missing }
      );
    }
  }

  await submission.save();
  await populateSubmission(submission);
  return serializeSubmission(submission, {
    includePrivate: true,
    teamDoc: team,
    hackathonDoc: hackathon,
  });
};

export const submitProject = async (submissionId, user) => {
  const { submission, hackathon, team } = await loadSubmissionForLeaderWrite(submissionId, user);

  if (submission.status === 'submitted') {
    throw ApiError.badRequest('This project has already been submitted');
  }

  const checklist = computeSubmissionChecklist(submission, team, hackathon);
  if (!checklist.isReady) {
    throw ApiError.badRequest(
      `Cannot submit project yet. Missing or invalid: ${checklist.missing.join(', ')}.`,
      { checklist }
    );
  }

  submission.status = 'submitted';
  submission.submittedAt = new Date();
  await submission.save();
  await populateSubmission(submission);

  const teamMemberIds = (team.members || []).map((m) => idOf(m.user));
  const organizerId = hackathon?.organizer ? idOf(hackathon.organizer) : '';
  await createNotificationsBulk([...teamMemberIds, organizerId].filter(Boolean), {
    type: 'submission_status',
    title: `Project submitted: ${submission.title}`,
    body: `Team ${team.name} submitted their final project for ${hackathon.title}.`,
    link: `/projects/${idOf(submission)}`,
  });

  return serializeSubmission(submission, {
    includePrivate: true,
    teamDoc: team,
    hackathonDoc: hackathon,
  });
};

export const updateSubmissionThumbnail = async (submissionId, file, user) => {
  assertValidImageFile(file, 'Thumbnail image');

  const { submission, hackathon, team } = await loadSubmissionForLeaderWrite(submissionId, user);
  const oldPublicId = submission.thumbnail?.publicId || '';

  const uploaded = await uploadImageBuffer(file.buffer, {
    folder: 'devarena/submissions/thumbnails',
    transformation: [
      { width: 1200, height: 675, crop: 'limit' },
      { quality: 'auto', fetch_format: 'auto' },
    ],
  });

  const newThumbnail = {
    url: uploaded.secure_url,
    publicId: uploaded.public_id,
  };

  try {
    submission.thumbnail = newThumbnail;
    await submission.save();
  } catch (error) {
    await destroyImageSafely(newThumbnail.publicId, 'submission thumbnail');
    throw error;
  }

  if (oldPublicId) {
    await destroyImageSafely(oldPublicId, 'submission thumbnail');
  }

  await populateSubmission(submission);
  return serializeSubmission(submission, {
    includePrivate: true,
    teamDoc: team,
    hackathonDoc: hackathon,
  });
};

const MAX_SCREENSHOTS = 5;

export const addSubmissionScreenshots = async (submissionId, files, user) => {
  if (!Array.isArray(files) || files.length === 0) {
    throw ApiError.badRequest('Upload at least one screenshot image');
  }

  for (const file of files) {
    assertValidImageFile(file, 'Screenshot');
  }

  const { submission, hackathon, team } = await loadSubmissionForLeaderWrite(submissionId, user);
  const currentCount = Array.isArray(submission.screenshots) ? submission.screenshots.length : 0;

  if (currentCount + files.length > MAX_SCREENSHOTS) {
    const remaining = Math.max(0, MAX_SCREENSHOTS - currentCount);
    throw ApiError.badRequest(
      remaining === 0
        ? 'Maximum of 5 screenshots already uploaded. Remove one first.'
        : `You can only add ${remaining} more screenshot${remaining === 1 ? '' : 's'} (max 5).`
    );
  }

  const uploadedAssets = [];
  try {
    for (const file of files) {
      const uploaded = await uploadImageBuffer(file.buffer, {
        folder: 'devarena/submissions/screenshots',
        transformation: [
          { width: 1600, height: 1000, crop: 'limit' },
          { quality: 'auto', fetch_format: 'auto' },
        ],
      });
      uploadedAssets.push({
        url: uploaded.secure_url,
        publicId: uploaded.public_id,
      });
    }

    submission.screenshots = [...(submission.screenshots || []), ...uploadedAssets];
    await submission.save();
  } catch (error) {
    await Promise.all(
      uploadedAssets.map((asset) => destroyImageSafely(asset.publicId, 'submission screenshot'))
    );
    throw error;
  }

  await populateSubmission(submission);
  return serializeSubmission(submission, {
    includePrivate: true,
    teamDoc: team,
    hackathonDoc: hackathon,
  });
};

export const removeSubmissionScreenshot = async (submissionId, publicId, user) => {
  const { submission, hackathon, team } = await loadSubmissionForLeaderWrite(submissionId, user);
  const existing = Array.isArray(submission.screenshots) ? submission.screenshots : [];
  const exists = existing.some((item) => item.publicId === publicId);

  if (!exists) {
    throw ApiError.notFound('Screenshot not found on this submission');
  }

  submission.screenshots = existing.filter((item) => item.publicId !== publicId);
  await submission.save();
  await destroyImageSafely(publicId, 'submission screenshot');

  await populateSubmission(submission);
  return serializeSubmission(submission, {
    includePrivate: true,
    teamDoc: team,
    hackathonDoc: hackathon,
  });
};

const escapeRegex = (value = '') =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const listHackathonSubmissions = async (hackathonId, query = {}, user) => {
  const hackathon = await Hackathon.findById(hackathonId);
  if (!hackathon) {
    throw ApiError.notFound('Hackathon not found');
  }

  const isAdmin = user.role === 'admin';
  const isOwner = idOf(hackathon.organizer) === idOf(user.id);
  if (!isAdmin && !isOwner) {
    throw ApiError.forbidden('You do not have permission to view submissions for this hackathon');
  }

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(24, Math.max(1, Number(query.limit) || 12));
  const skip = (page - 1) * limit;

  const filter = { hackathon: hackathonId };
  if (query.status) {
    filter.status = query.status;
  }
  if (query.search) {
    const safePattern = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [
      { title: safePattern },
      { tagline: safePattern },
      { techStack: safePattern },
    ];
  }

  const [docs, total] = await Promise.all([
    Submission.find(filter)
      .populate([
        { path: 'hackathon', select: HACKATHON_FIELDS },
        {
          path: 'team',
          select: 'name leader status members',
          populate: { path: 'members.user', select: MEMBER_PUBLIC_FIELDS },
        },
        { path: 'submittedBy', select: MEMBER_PUBLIC_FIELDS },
      ])
      .sort({ submittedAt: -1, updatedAt: -1 })
      .skip(skip)
      .limit(limit),
    Submission.countDocuments(filter),
  ]);

  return {
    hackathon: {
      id: idOf(hackathon),
      title: hackathon.title,
      slug: hackathon.slug,
      status: hackathon.status,
      endDate: hackathon.endDate,
    },
    submissions: docs.map((doc) => serializeSubmission(doc, { includePrivate: true })),
    pagination: {
      total,
      page,
      limit,
      totalPages: total === 0 ? 0 : Math.ceil(total / limit),
    },
  };
};

export const disqualifySubmission = async (submissionId, reason, user) => {
  if (user.role !== 'admin') {
    throw ApiError.forbidden('Only administrators can disqualify submissions');
  }

  const submission = await Submission.findById(submissionId);
  if (!submission) {
    throw ApiError.notFound('Submission not found');
  }

  if (submission.status === 'disqualified') {
    throw ApiError.badRequest('Submission is already disqualified');
  }

  submission.status = 'disqualified';
  submission.disqualificationReason = reason;
  submission.disqualifiedAt = new Date();
  submission.disqualifiedBy = user.id;
  await submission.save();
  await populateSubmission(submission);

  const disqMemberIds =
    submission.team && Array.isArray(submission.team.members)
      ? submission.team.members.map((m) => idOf(m.user))
      : [];
  await createNotificationsBulk(disqMemberIds, {
    type: 'disqualified',
    title: `Submission disqualified: ${submission.title}`,
    body: `Reason: ${reason}`.slice(0, 200),
    link: `/submissions/${idOf(submission)}/edit`,
  });

  return serializeSubmission(submission, { includePrivate: true });
};
