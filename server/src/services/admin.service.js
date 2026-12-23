import { AuditLog } from '../models/AuditLog.js';
import { Hackathon } from '../models/Hackathon.js';
import { JudgeAssignment } from '../models/JudgeAssignment.js';
import { Registration } from '../models/Registration.js';
import { Submission } from '../models/Submission.js';
import { Team } from '../models/Team.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { sanitizeUser } from './auth.service.js';
import { recordAuditLog } from './audit.service.js';
import { revokeAllUserSessions } from './token.service.js';

const idOf = (value) => String(value?._id ?? value ?? '');
const escapeRegex = (value = '') => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const serializeAuditLog = (doc) => {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  const actorRaw = plain.actor;

  const actor =
    actorRaw && typeof actorRaw === 'object' && actorRaw.name
      ? {
          id: idOf(actorRaw),
          name: actorRaw.name,
          email: actorRaw.email ?? '',
          role: actorRaw.role ?? '',
        }
      : idOf(actorRaw);

  return {
    id: idOf(plain._id ?? plain.id),
    actor,
    action: plain.action,
    entityType: plain.entityType,
    entityId: plain.entityId ?? '',
    metadata: plain.metadata ?? {},
    ip: plain.ip ?? '',
    createdAt: plain.createdAt ?? null,
  };
};

export const getAdminStats = async () => {
  const [
    totalUsers,
    activeUsers,
    totalHackathons,
    publishedHackathons,
    totalTeams,
    totalSubmissions,
    activeJudgeIds,
    recentLogs,
  ] = await Promise.all([
    User.countDocuments({}),
    User.countDocuments({ isActive: true }),
    Hackathon.countDocuments({}),
    Hackathon.countDocuments({ status: 'published' }),
    Team.countDocuments({}),
    Submission.countDocuments({}),
    JudgeAssignment.distinct('judge', { status: { $ne: 'declined' } }),
    AuditLog.find({})
      .populate('actor', 'name email role')
      .sort({ createdAt: -1 })
      .limit(8),
  ]);

  return {
    stats: {
      totalUsers,
      activeUsers,
      totalHackathons,
      publishedHackathons,
      totalTeams,
      totalSubmissions,
      activeJudges: Array.isArray(activeJudgeIds) ? activeJudgeIds.length : 0,
    },
    recentActivity: recentLogs.map(serializeAuditLog),
  };
};

export const listAdminUsers = async (query = {}) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));
  const skip = (page - 1) * limit;

  const filter = {};
  if (query.role) {
    filter.role = query.role;
  }
  if (query.isActive === 'true') {
    filter.isActive = true;
  } else if (query.isActive === 'false') {
    filter.isActive = false;
  }
  if (query.search) {
    const safePattern = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [{ name: safePattern }, { email: safePattern }];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  return {
    users: users.map(sanitizeUser),
    pagination: {
      total,
      page,
      limit,
      totalPages: total === 0 ? 0 : Math.ceil(total / limit),
    },
  };
};

export const updateUserRole = async (targetUserId, { role, reason }, actor, ip = '') => {
  const target = await User.findById(targetUserId);
  if (!target) {
    throw ApiError.notFound('User not found');
  }

  if (target.role === role) {
    throw ApiError.badRequest(`User already has the ${role} role`);
  }

  if (target.role === 'admin' && role !== 'admin') {
    const activeAdmins = await User.countDocuments({ role: 'admin', isActive: true });
    if (target.isActive && activeAdmins <= 1) {
      throw ApiError.badRequest('Cannot demote the last active administrator');
    }
  }

  const fromRole = target.role;
  target.role = role;
  await target.save({ validateModifiedOnly: true });

  await recordAuditLog({
    actor: actor.id,
    action: 'user.role_changed',
    entityType: 'user',
    entityId: idOf(target),
    metadata: {
      fromRole,
      toRole: role,
      reason,
      targetEmail: target.email,
      targetName: target.name,
    },
    ip,
  });

  return sanitizeUser(target);
};

export const updateUserStatus = async (targetUserId, { isActive, reason }, actor, ip = '') => {
  const target = await User.findById(targetUserId);
  if (!target) {
    throw ApiError.notFound('User not found');
  }

  if (idOf(target) === idOf(actor.id) && !isActive) {
    throw ApiError.badRequest('You cannot deactivate your own account');
  }

  if (target.isActive === isActive) {
    throw ApiError.badRequest(`User is already ${isActive ? 'active' : 'inactive'}`);
  }

  if (!isActive && target.role === 'admin') {
    const activeAdmins = await User.countDocuments({ role: 'admin', isActive: true });
    if (activeAdmins <= 1) {
      throw ApiError.badRequest('Cannot deactivate the last active administrator');
    }
  }

  target.isActive = isActive;
  await target.save({ validateModifiedOnly: true });

  if (!isActive) {
    await revokeAllUserSessions(target._id);
  }

  await recordAuditLog({
    actor: actor.id,
    action: isActive ? 'user.activated' : 'user.deactivated',
    entityType: 'user',
    entityId: idOf(target),
    metadata: {
      reason,
      targetEmail: target.email,
      targetName: target.name,
    },
    ip,
  });

  return sanitizeUser(target);
};

export const listAdminHackathons = async (query = {}) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));
  const skip = (page - 1) * limit;

  const filter = {};
  if (query.status) {
    filter.status = query.status;
  }
  if (query.search) {
    const safePattern = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [{ title: safePattern }, { theme: safePattern }, { slug: safePattern }];
  }

  const [docs, total] = await Promise.all([
    Hackathon.find(filter)
      .populate('organizer', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Hackathon.countDocuments(filter),
  ]);

  const hackathons = await Promise.all(
    docs.map(async (doc) => {
      const [registrationCount, submissionCount] = await Promise.all([
        Registration.countDocuments({ hackathon: doc._id, status: { $ne: 'cancelled' } }),
        Submission.countDocuments({ hackathon: doc._id }),
      ]);
      const org = doc.organizer;
      return {
        id: idOf(doc),
        title: doc.title,
        slug: doc.slug,
        theme: doc.theme,
        mode: doc.mode,
        status: doc.status,
        startDate: doc.startDate,
        endDate: doc.endDate,
        resultsPublished: Boolean(doc.resultsPublished),
        registrationCount,
        submissionCount,
        organizer:
          org && typeof org === 'object' && org.name
            ? { id: idOf(org), name: org.name, email: org.email ?? '' }
            : idOf(org),
        createdAt: doc.createdAt ?? null,
      };
    })
  );

  return {
    hackathons,
    pagination: {
      total,
      page,
      limit,
      totalPages: total === 0 ? 0 : Math.ceil(total / limit),
    },
  };
};

export const listAuditLogs = async (query = {}) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));
  const skip = (page - 1) * limit;

  const filter = {};
  if (query.action) {
    filter.action = query.action;
  }
  if (query.actor) {
    filter.actor = query.actor;
  }

  const [docs, total] = await Promise.all([
    AuditLog.find(filter)
      .populate('actor', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    AuditLog.countDocuments(filter),
  ]);

  return {
    logs: docs.map(serializeAuditLog),
    pagination: {
      total,
      page,
      limit,
      totalPages: total === 0 ? 0 : Math.ceil(total / limit),
    },
  };
};
