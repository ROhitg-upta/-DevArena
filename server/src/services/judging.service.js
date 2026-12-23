import mongoose from 'mongoose';
import { Hackathon } from '../models/Hackathon.js';
import { JudgeAssignment } from '../models/JudgeAssignment.js';
import { Submission } from '../models/Submission.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { assertHackathonOrganizerOrAdmin } from './rubric.service.js';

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
