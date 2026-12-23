import { AuditLog } from '../models/AuditLog.js';
import { Hackathon } from '../models/Hackathon.js';
import { JudgeAssignment } from '../models/JudgeAssignment.js';
import { Submission } from '../models/Submission.js';
import { Team } from '../models/Team.js';
import { User } from '../models/User.js';

const idOf = (value) => String(value?._id ?? value ?? '');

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
