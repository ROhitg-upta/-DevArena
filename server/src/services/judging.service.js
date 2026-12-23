import mongoose from 'mongoose';
import { Hackathon } from '../models/Hackathon.js';
import { JudgeAssignment } from '../models/JudgeAssignment.js';
import { Score, calculateWeightedTotal } from '../models/Score.js';
import { Submission } from '../models/Submission.js';
import { Team } from '../models/Team.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import {
  assertHackathonOrganizerOrAdmin,
  ensureRubricForHackathon,
  serializeRubric,
} from './rubric.service.js';
import { createNotification } from './notification.service.js';

const idOf = (value) => String(value?._id ?? value ?? '');

const escapeRegex = (value = '') =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const serializeJudgeUser = (userRaw, { includeEmail = false } = {}) => {
  if (!userRaw || typeof userRaw !== 'object' || !userRaw.name) {
    return idOf(userRaw);
  }
  return {
    id: idOf(userRaw),
    name: userRaw.name,
    ...(includeEmail ? { email: userRaw.email } : {}),
    avatar: {
      url: userRaw.avatar?.url ?? '',
      publicId: userRaw.avatar?.publicId ?? '',
    },
    college: userRaw.college ?? '',
    githubUsername: userRaw.githubUsername ?? '',
    role: userRaw.role,
  };
};

const getScoreModel = () => mongoose.models.Score || null;

const getAssignedSubmissionIds = (assignment, allHackathonSubmissions) => {
  const validIds = new Set(allHackathonSubmissions.map((s) => idOf(s._id)));
  if (assignment.assignAllSubmissions !== false) {
    return allHackathonSubmissions.map((s) => idOf(s._id));
  }
  return (assignment.assignedSubmissions || [])
    .map(idOf)
    .filter((id) => validIds.has(id));
};

export const listHackathonJudges = async (hackathonId, query = {}, user) => {
  await assertHackathonOrganizerOrAdmin(hackathonId, user);

  const Score = getScoreModel();
  const [assignmentDocs, submittedSubmissions, allScores] = await Promise.all([
    JudgeAssignment.find({ hackathon: hackathonId }).populate('judge'),
    Submission.find({ hackathon: hackathonId, status: 'submitted' }),
    Score ? Score.find({ hackathon: hackathonId }) : Promise.resolve([]),
  ]);

  const searchPattern = query.search ? new RegExp(escapeRegex(query.search), 'i') : null;

  const judges = assignmentDocs
    .map((assignment) => {
      const judgeProfile = serializeJudgeUser(assignment.judge, { includeEmail: true });
      const judgeId = typeof judgeProfile === 'object' ? judgeProfile.id : judgeProfile;
      const assignedIds = getAssignedSubmissionIds(assignment, submittedSubmissions);
      const assignedSet = new Set(assignedIds);

      const judgeScores = allScores.filter(
        (s) => idOf(s.judge) === judgeId && assignedSet.has(idOf(s.submission))
      );
      const scoredCount = judgeScores.filter((s) => s.status === 'submitted').length;
      const draftCount = judgeScores.filter((s) => s.status === 'draft').length;
      const totalAssigned = assignedIds.length;

      return {
        id: idOf(assignment),
        hackathon: idOf(assignment.hackathon),
        judge: judgeProfile,
        status: assignment.status,
        assignAllSubmissions: assignment.assignAllSubmissions !== false,
        assignedSubmissionIds:
          assignment.assignAllSubmissions === false
            ? (assignment.assignedSubmissions || []).map(idOf)
            : [],
        progress: {
          totalAssigned,
          scoredCount,
          draftCount,
          pendingCount: Math.max(0, totalAssigned - scoredCount - draftCount),
        },
        createdAt: assignment.createdAt ?? null,
      };
    })
    .filter((entry) => {
      if (!searchPattern) return true;
      const name = typeof entry.judge === 'object' ? entry.judge.name : '';
      const email = typeof entry.judge === 'object' ? entry.judge.email || '' : '';
      return searchPattern.test(name) || searchPattern.test(email);
    });

  return {
    judges,
    submissions: submittedSubmissions.map((s) => ({
      id: idOf(s),
      title: s.title,
      status: s.status,
    })),
  };
};

export const assignJudgeToHackathon = async (hackathonId, payload, user) => {
  const hackathon = await assertHackathonOrganizerOrAdmin(hackathonId, user);

  const judgeUser = payload.judgeId
    ? await User.findById(payload.judgeId)
    : await User.findOne({ email: payload.email });

  if (!judgeUser || !judgeUser.isActive) {
    throw ApiError.notFound('No active judge account found with the provided details');
  }

  if (judgeUser.role !== 'judge') {
    throw ApiError.badRequest('Only users with the "judge" role can be assigned to judge');
  }

  const existing = await JudgeAssignment.findOne({
    hackathon: hackathonId,
    judge: judgeUser._id,
  });
  if (existing) {
    throw ApiError.conflict('This judge is already assigned to this hackathon');
  }

  let assignAllSubmissions = true;
  let assignedSubmissions = [];

  if (Array.isArray(payload.submissionIds) && payload.submissionIds.length > 0) {
    const uniqueIds = [...new Set(payload.submissionIds)];
    const validSubs = await Submission.find({
      hackathon: hackathonId,
      _id: { $in: uniqueIds },
      status: 'submitted',
    });
    if (validSubs.length !== uniqueIds.length) {
      throw ApiError.badRequest(
        'All assigned submission IDs must be valid submitted projects for this hackathon'
      );
    }
    assignAllSubmissions = false;
    assignedSubmissions = uniqueIds;
  }

  let assignment;
  try {
    assignment = await JudgeAssignment.create({
      hackathon: hackathonId,
      judge: judgeUser._id,
      assignedBy: user.id,
      status: 'invited',
      assignAllSubmissions,
      assignedSubmissions,
    });
  } catch (error) {
    if (error?.code === 11000) {
      throw ApiError.conflict('This judge is already assigned to this hackathon');
    }
    throw error;
  }

  await Hackathon.updateOne(
    { _id: hackathon._id },
    { $addToSet: { judges: judgeUser._id } }
  );

  await createNotification({
    userId: idOf(judgeUser._id),
    type: 'system',
    title: `Assigned to judge ${hackathon.title}`,
    body: 'Open your Judge Dashboard to review assigned submissions.',
    link: '/judge',
  });

  await assignment.populate('judge');
  return {
    id: idOf(assignment),
    hackathon: idOf(assignment.hackathon),
    judge: serializeJudgeUser(assignment.judge, { includeEmail: true }),
    status: assignment.status,
    assignAllSubmissions: assignment.assignAllSubmissions !== false,
    assignedSubmissionIds: (assignment.assignedSubmissions || []).map(idOf),
    createdAt: assignment.createdAt ?? null,
  };
};

export const removeJudgeFromHackathon = async (hackathonId, judgeId, user) => {
  await assertHackathonOrganizerOrAdmin(hackathonId, user);

  const assignment = await JudgeAssignment.findOne({
    hackathon: hackathonId,
    judge: judgeId,
  });

  if (!assignment) {
    throw ApiError.notFound('Judge assignment not found for this hackathon');
  }

  const Score = getScoreModel();
  if (Score) {
    const submittedCount = await Score.countDocuments({
      hackathon: hackathonId,
      judge: judgeId,
      status: 'submitted',
    });
    if (submittedCount > 0) {
      throw ApiError.conflict(
        'Cannot remove a judge who has already submitted scores for this hackathon'
      );
    }
  }

  await assignment.deleteOne();
  await Hackathon.updateOne(
    { _id: hackathonId },
    { $pull: { judges: judgeId } }
  );
};

const serializeScore = (doc) => {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return {
    id: idOf(plain._id ?? plain.id),
    hackathon: idOf(plain.hackathon),
    submission: idOf(plain.submission),
    judge: idOf(plain.judge),
    scores: Array.isArray(plain.scores)
      ? plain.scores.map((entry) => ({
          criterionId: idOf(entry.criterionId),
          value: Number(entry.value),
          comment: entry.comment ?? '',
        }))
      : [],
    weightedTotal: Number(plain.weightedTotal ?? 0),
    feedback: plain.feedback ?? '',
    status: plain.status,
    submittedAt: plain.submittedAt ?? null,
    createdAt: plain.createdAt ?? null,
    updatedAt: plain.updatedAt ?? null,
  };
};

const isJudgeOnTeam = (team, judgeId) => {
  if (!team) return false;
  const target = idOf(judgeId);
  if (idOf(team.leader) === target) return true;
  return Array.isArray(team.members)
    ? team.members.some((member) => idOf(member.user) === target)
    : false;
};

const assertJudgeAssignmentForSubmission = async (submission, judgeUser) => {
  if (!submission) {
    throw ApiError.notFound('Submission not found');
  }
  if (submission.status === 'disqualified') {
    throw ApiError.forbidden('Disqualified submissions cannot be scored');
  }
  if (submission.status !== 'submitted') {
    throw ApiError.forbidden('Only submitted projects can be scored');
  }

  const assignment = await JudgeAssignment.findOne({
    hackathon: idOf(submission.hackathon),
    judge: judgeUser.id,
  });

  if (!assignment || assignment.status === 'declined') {
    throw ApiError.forbidden('You are not assigned to judge this hackathon');
  }

  if (assignment.assignAllSubmissions === false) {
    const allowed = new Set((assignment.assignedSubmissions || []).map(idOf));
    if (!allowed.has(idOf(submission._id))) {
      throw ApiError.forbidden('This submission is not assigned to you');
    }
  }

  const team = await Team.findById(idOf(submission.team));
  if (isJudgeOnTeam(team, judgeUser.id)) {
    throw ApiError.forbidden('Conflict of interest: you cannot score your own team');
  }

  return { assignment, team };
};

const validateScoreEntriesAgainstRubric = (criteria, scoreEntries, { requireAll = false } = {}) => {
  const criterionMap = new Map(criteria.map((c) => [idOf(c._id ?? c.id), c]));
  const seen = new Set();
  const normalized = [];

  for (const entry of scoreEntries) {
    const cid = idOf(entry.criterionId);
    const criterion = criterionMap.get(cid);
    if (!criterion) {
      throw ApiError.badRequest(`Unknown rubric criterion ID: ${cid}`);
    }
    if (seen.has(cid)) {
      throw ApiError.badRequest(`Duplicate score for criterion "${criterion.name}"`);
    }
    seen.add(cid);

    const value = Number(entry.value);
    if (Number.isNaN(value) || value < 0 || value > Number(criterion.maxScore)) {
      throw ApiError.badRequest(
        `Score for "${criterion.name}" must be between 0 and ${criterion.maxScore}`
      );
    }

    normalized.push({
      criterionId: cid,
      value,
      comment: String(entry.comment || '').trim(),
    });
  }

  if (requireAll && normalized.length !== criteria.length) {
    const missing = criteria
      .filter((c) => !seen.has(idOf(c._id ?? c.id)))
      .map((c) => c.name);
    throw ApiError.badRequest(
      `Score every rubric criterion before final submission. Missing: ${missing.join(', ')}`
    );
  }

  return normalized;
};

const serializeSubmissionForJudge = (submission, team, scoreDoc = null, conflict = false) => ({
  id: idOf(submission),
  title: submission.title,
  tagline: submission.tagline ?? '',
  description: submission.description ?? '',
  problemStatement: submission.problemStatement ?? '',
  solution: submission.solution ?? '',
  techStack: Array.isArray(submission.techStack) ? submission.techStack : [],
  githubUrl: submission.githubUrl ?? '',
  liveUrl: submission.liveUrl ?? '',
  videoUrl: submission.videoUrl ?? '',
  thumbnail: {
    url: submission.thumbnail?.url ?? '',
    publicId: submission.thumbnail?.publicId ?? '',
  },
  screenshots: Array.isArray(submission.screenshots)
    ? submission.screenshots.map((item) => ({
        url: item.url ?? '',
        publicId: item.publicId ?? '',
      }))
    : [],
  team: team
    ? {
        id: idOf(team),
        name: team.name,
        memberCount: Array.isArray(team.members) ? team.members.length : 0,
      }
    : idOf(submission.team),
  status: submission.status,
  submittedAt: submission.submittedAt ?? null,
  conflictOfInterest: conflict,
  score: serializeScore(scoreDoc),
  judgingStatus: scoreDoc ? scoreDoc.status : 'pending',
});

export const getJudgeAssignments = async (judgeUser) => {
  const assignments = await JudgeAssignment.find({ judge: judgeUser.id }).populate('hackathon');
  const activeAssignments = assignments.filter((a) => a.status !== 'declined');

  const results = [];
  for (const assignment of activeAssignments) {
    const hackathonId = idOf(assignment.hackathon);
    const hackathon =
      assignment.hackathon && typeof assignment.hackathon === 'object'
        ? assignment.hackathon
        : await Hackathon.findById(hackathonId);
    if (!hackathon) continue;

    const [submittedSubs, judgeScores, teams] = await Promise.all([
      Submission.find({ hackathon: hackathonId, status: 'submitted' }),
      Score.find({ hackathon: hackathonId, judge: judgeUser.id }),
      Team.find({ hackathon: hackathonId }),
    ]);

    const teamMap = new Map(teams.map((t) => [idOf(t), t]));
    const scoreMap = new Map(judgeScores.map((s) => [idOf(s.submission), s]));
    const allowedSet =
      assignment.assignAllSubmissions === false
        ? new Set((assignment.assignedSubmissions || []).map(idOf))
        : null;

    const assignedSubs = submittedSubs
      .filter((sub) => !allowedSet || allowedSet.has(idOf(sub)))
      .map((sub) => {
        const team = teamMap.get(idOf(sub.team)) || null;
        const conflict = isJudgeOnTeam(team, judgeUser.id);
        return serializeSubmissionForJudge(sub, team, scoreMap.get(idOf(sub)) || null, conflict);
      });

    const scorableSubs = assignedSubs.filter((s) => !s.conflictOfInterest);
    const completed = scorableSubs.filter((s) => s.judgingStatus === 'submitted').length;
    const inProgress = scorableSubs.filter((s) => s.judgingStatus === 'draft').length;
    const pending = scorableSubs.filter((s) => s.judgingStatus === 'pending').length;

    results.push({
      id: idOf(assignment),
      status: assignment.status,
      hackathon: {
        id: idOf(hackathon),
        title: hackathon.title,
        slug: hackathon.slug,
        theme: hackathon.theme,
        status: hackathon.status,
        endDate: hackathon.endDate,
        resultsPublished: Boolean(hackathon.resultsPublished),
      },
      summary: {
        total: scorableSubs.length,
        pending,
        inProgress,
        completed,
      },
      submissions: assignedSubs,
    });
  }

  return { assignments: results };
};

export const getJudgeSubmissionWorkspace = async (submissionId, judgeUser) => {
  const submission = await Submission.findById(submissionId);
  const { team } = await assertJudgeAssignmentForSubmission(submission, judgeUser);
  const hackathonId = idOf(submission.hackathon);

  const [hackathon, rubricDoc, existingScore] = await Promise.all([
    Hackathon.findById(hackathonId),
    ensureRubricForHackathon(hackathonId, idOf(judgeUser.id)),
    Score.findOne({ submission: idOf(submission), judge: judgeUser.id }),
  ]);

  const submittedCount = await Score.countDocuments({
    hackathon: hackathonId,
    status: 'submitted',
  });

  return {
    hackathon: hackathon
      ? {
          id: idOf(hackathon),
          title: hackathon.title,
          slug: hackathon.slug,
          theme: hackathon.theme,
          endDate: hackathon.endDate,
          status: hackathon.status,
        }
      : { id: hackathonId },
    rubric: serializeRubric(rubricDoc, {
      isLocked: submittedCount > 0,
      submittedScoreCount: submittedCount,
    }),
    submission: serializeSubmissionForJudge(submission, team, existingScore, false),
    score: serializeScore(existingScore),
  };
};

export const saveJudgeScore = async (submissionId, payload, judgeUser) => {
  const submission = await Submission.findById(submissionId);
  const { assignment } = await assertJudgeAssignmentForSubmission(submission, judgeUser);
  const hackathonId = idOf(submission.hackathon);

  const existing = await Score.findOne({
    submission: idOf(submission),
    judge: judgeUser.id,
  });
  if (existing && existing.status === 'submitted') {
    throw ApiError.conflict(
      'This score has already been submitted and is read-only unless reopened by an admin'
    );
  }

  const rubricDoc = await ensureRubricForHackathon(hackathonId, judgeUser.id);
  const normalizedScores = validateScoreEntriesAgainstRubric(
    rubricDoc.criteria,
    payload.scores,
    { requireAll: false }
  );
  const weightedTotal = calculateWeightedTotal(rubricDoc.criteria, normalizedScores);

  let scoreDoc;
  if (!existing) {
    try {
      scoreDoc = await Score.create({
        hackathon: hackathonId,
        submission: idOf(submission),
        judge: judgeUser.id,
        scores: normalizedScores,
        weightedTotal,
        feedback: payload.feedback ?? '',
        status: 'draft',
      });
    } catch (error) {
      if (error?.code === 11000) {
        throw ApiError.conflict('A score already exists for this submission');
      }
      throw error;
    }
  } else {
    existing.scores = normalizedScores;
    existing.weightedTotal = weightedTotal;
    existing.feedback = payload.feedback ?? '';
    await existing.save();
    scoreDoc = existing;
  }

  if (assignment.status === 'invited') {
    await JudgeAssignment.updateOne(
      { _id: assignment._id, status: 'invited' },
      { $set: { status: 'accepted' } }
    );
  }

  return serializeScore(scoreDoc);
};

export const submitJudgeScore = async (scoreId, judgeUser) => {
  const scoreDoc = await Score.findById(scoreId);
  if (!scoreDoc) {
    throw ApiError.notFound('Score draft not found');
  }

  if (idOf(scoreDoc.judge) !== idOf(judgeUser.id)) {
    throw ApiError.forbidden('You can only submit your own score');
  }
  if (scoreDoc.status === 'submitted') {
    throw ApiError.conflict('This score has already been submitted');
  }

  const submission = await Submission.findById(idOf(scoreDoc.submission));
  const { assignment } = await assertJudgeAssignmentForSubmission(submission, judgeUser);
  const hackathonId = idOf(scoreDoc.hackathon);

  const rubricDoc = await ensureRubricForHackathon(hackathonId, judgeUser.id);
  const validatedScores = validateScoreEntriesAgainstRubric(
    rubricDoc.criteria,
    scoreDoc.scores,
    { requireAll: true }
  );

  scoreDoc.scores = validatedScores;
  scoreDoc.weightedTotal = calculateWeightedTotal(rubricDoc.criteria, validatedScores);
  scoreDoc.status = 'submitted';
  scoreDoc.submittedAt = new Date();
  await scoreDoc.save();

  // Mark assignment completed if all assigned non-conflicted submitted projects are scored
  const [submittedSubs, judgeSubmittedScores, teams] = await Promise.all([
    Submission.find({ hackathon: hackathonId, status: 'submitted' }),
    Score.find({ hackathon: hackathonId, judge: judgeUser.id, status: 'submitted' }),
    Team.find({ hackathon: hackathonId }),
  ]);
  const teamMap = new Map(teams.map((t) => [idOf(t), t]));
  const allowedSet =
    assignment.assignAllSubmissions === false
      ? new Set((assignment.assignedSubmissions || []).map(idOf))
      : null;

  const scorableIds = submittedSubs
    .filter((sub) => (!allowedSet || allowedSet.has(idOf(sub))) && !isJudgeOnTeam(teamMap.get(idOf(sub.team)), judgeUser.id))
    .map(idOf);
  const scoredSet = new Set(judgeSubmittedScores.map((s) => idOf(s.submission)));

  if (scorableIds.length > 0 && scorableIds.every((id) => scoredSet.has(id))) {
    await JudgeAssignment.updateOne(
      { _id: assignment._id },
      { $set: { status: 'completed' } }
    );
  }

  return serializeScore(scoreDoc);
};

export const reopenJudgeScore = async (scoreId, user) => {
  if (user.role !== 'admin') {
    throw ApiError.forbidden('Only administrators can reopen submitted scores');
  }

  const scoreDoc = await Score.findById(scoreId);
  if (!scoreDoc) {
    throw ApiError.notFound('Score not found');
  }
  if (scoreDoc.status !== 'submitted') {
    throw ApiError.badRequest('Only submitted scores can be reopened');
  }

  scoreDoc.status = 'draft';
  scoreDoc.submittedAt = null;
  await scoreDoc.save();

  await JudgeAssignment.updateOne(
    { hackathon: idOf(scoreDoc.hackathon), judge: idOf(scoreDoc.judge), status: 'completed' },
    { $set: { status: 'accepted' } }
  );

  return serializeScore(scoreDoc);
};
