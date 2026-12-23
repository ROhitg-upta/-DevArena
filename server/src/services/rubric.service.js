import mongoose from 'mongoose';
import { Hackathon } from '../models/Hackathon.js';
import { DEFAULT_RUBRIC_CRITERIA, Rubric } from '../models/Rubric.js';
import { ApiError } from '../utils/apiError.js';

const idOf = (value) => String(value?._id ?? value ?? '');

const countSubmittedScoresForHackathon = async (hackathonId) => {
  const Score = mongoose.models.Score;
  if (!Score) return 0;
  return Score.countDocuments({
    hackathon: hackathonId,
    status: 'submitted',
  });
};

export const serializeRubric = (doc, { isLocked = false, submittedScoreCount = 0 } = {}) => {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  const criteria = Array.isArray(plain.criteria)
    ? plain.criteria.map((c) => ({
        id: idOf(c._id ?? c.id),
        name: c.name,
        description: c.description ?? '',
        maxScore: Number(c.maxScore),
        weight: Number(c.weight),
      }))
    : [];

  const totalWeight = Number(
    criteria.reduce((sum, item) => sum + item.weight, 0).toFixed(2)
  );

  return {
    id: idOf(plain._id ?? plain.id),
    hackathon: idOf(plain.hackathon),
    criteria,
    totalWeight,
    isPublished: Boolean(plain.isPublished),
    publishedAt: plain.publishedAt ?? null,
    isLocked: Boolean(isLocked),
    submittedScoreCount,
    createdBy: plain.createdBy ? idOf(plain.createdBy) : null,
    createdAt: plain.createdAt ?? null,
    updatedAt: plain.updatedAt ?? null,
  };
};

export const assertHackathonOrganizerOrAdmin = async (hackathonId, user) => {
  const hackathon = await Hackathon.findById(hackathonId);
  if (!hackathon) {
    throw ApiError.notFound('Hackathon not found');
  }
  const isAdmin = user?.role === 'admin';
  const isOwner = user && idOf(hackathon.organizer) === idOf(user.id);
  if (!isAdmin && !isOwner) {
    throw ApiError.forbidden('Only the hackathon organizer or an admin can perform this action');
  }
  return hackathon;
};

export const getHackathonRubric = async (hackathonId, viewer = null) => {
  const hackathon = await Hackathon.findById(hackathonId);
  if (!hackathon) {
    throw ApiError.notFound('Hackathon not found');
  }

  const isAdmin = viewer?.role === 'admin';
  const isOwner = viewer && idOf(hackathon.organizer) === idOf(viewer.id);
  const isJudge = viewer?.role === 'judge';

  if (hackathon.status === 'draft' && !isAdmin && !isOwner) {
    throw ApiError.notFound('Hackathon not found');
  }

  const [rubric, submittedScoreCount] = await Promise.all([
    Rubric.findOne({ hackathon: hackathonId }),
    countSubmittedScoresForHackathon(hackathonId),
  ]);

  const isLocked = submittedScoreCount > 0;

  if (!rubric) {
    return {
      rubric: null,
      defaults: DEFAULT_RUBRIC_CRITERIA.map((item) => ({ ...item })),
      isLocked,
      submittedScoreCount,
    };
  }

  if (!rubric.isPublished && !isAdmin && !isOwner && !isJudge) {
    return {
      rubric: null,
      defaults: DEFAULT_RUBRIC_CRITERIA.map((item) => ({ ...item })),
      isLocked,
      submittedScoreCount,
    };
  }

  return {
    rubric: serializeRubric(rubric, { isLocked, submittedScoreCount }),
    defaults: DEFAULT_RUBRIC_CRITERIA.map((item) => ({ ...item })),
    isLocked,
    submittedScoreCount,
  };
};

export const upsertHackathonRubric = async (hackathonId, payload, user) => {
  await assertHackathonOrganizerOrAdmin(hackathonId, user);

  const submittedScoreCount = await countSubmittedScoresForHackathon(hackathonId);
  if (submittedScoreCount > 0) {
    throw ApiError.conflict(
      'Rubric is locked because at least one judge score has already been submitted'
    );
  }

  const normalizedCriteria = payload.criteria.map((item) => {
    const entry = {
      name: item.name,
      description: item.description ?? '',
      maxScore: Number(item.maxScore),
      weight: Number(item.weight),
    };
    const existingId = item._id || item.id;
    if (existingId && mongoose.Types.ObjectId.isValid(existingId)) {
      entry._id = new mongoose.Types.ObjectId(existingId);
    }
    return entry;
  });

  let rubric = await Rubric.findOne({ hackathon: hackathonId });
  if (!rubric) {
    rubric = await Rubric.create({
      hackathon: hackathonId,
      criteria: normalizedCriteria,
      isPublished: Boolean(payload.isPublished),
      publishedAt: payload.isPublished ? new Date() : null,
      createdBy: user.id,
    });
  } else {
    rubric.criteria = normalizedCriteria;
    if (payload.isPublished !== undefined) {
      rubric.isPublished = payload.isPublished;
      if (payload.isPublished && !rubric.publishedAt) {
        rubric.publishedAt = new Date();
      }
    }
    await rubric.save();
  }

  return serializeRubric(rubric, { isLocked: false, submittedScoreCount: 0 });
};

export const ensureRubricForHackathon = async (hackathonId, actorUserId) => {
  let rubric = await Rubric.findOne({ hackathon: hackathonId });
  if (!rubric) {
    rubric = await Rubric.create({
      hackathon: hackathonId,
      criteria: DEFAULT_RUBRIC_CRITERIA.map((item) => ({ ...item })),
      isPublished: false,
      createdBy: actorUserId,
    });
  }
  return rubric;
};
