import crypto from 'node:crypto';
import { Hackathon } from '../models/Hackathon.js';
import { Registration } from '../models/Registration.js';
import { Team } from '../models/Team.js';
import { ApiError } from '../utils/apiError.js';
import { kickUserFromTeamRoom } from '../sockets/index.js';
import {
  createNotification,
  createNotificationsBulk,
} from './notification.service.js';

const INVITE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const INVITE_LENGTH = 6;
const MAX_CODE_RETRIES = 10;

const MEMBER_PUBLIC_FIELDS = 'name avatar college githubUsername';
const HACKATHON_SUMMARY_FIELDS =
  'title slug mode status startDate endDate registrationDeadline minTeamSize maxTeamSize organizer banner';

const escapeRegex = (value = '') =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const generateInviteCode = () => {
  const bytes = crypto.randomBytes(INVITE_LENGTH);
  let code = '';
  for (let i = 0; i < INVITE_LENGTH; i += 1) {
    code += INVITE_ALPHABET[bytes[i] % INVITE_ALPHABET.length];
  }
  return code;
};

const generateUniqueInviteCode = async (excludeCode = '') => {
  for (let attempt = 0; attempt < MAX_CODE_RETRIES; attempt += 1) {
    const candidate = generateInviteCode();
    if (candidate === excludeCode) continue;
    const exists = await Team.exists({ inviteCode: candidate });
    if (!exists) return candidate;
  }
  throw ApiError.internal('Unable to generate a unique invite code. Please retry.');
};

const serializeMemberProfile = (userRaw) => {
  if (!userRaw || typeof userRaw !== 'object' || !userRaw.name) {
    return String(userRaw?._id ?? userRaw ?? '');
  }
  return {
    id: String(userRaw._id ?? userRaw.id),
    name: userRaw.name,
    avatar: {
      url: userRaw.avatar?.url ?? '',
      publicId: userRaw.avatar?.publicId ?? '',
    },
    college: userRaw.college ?? '',
    githubUsername: userRaw.githubUsername ?? '',
  };
};

export const serializeTeam = (doc, { includeInviteCode = false } = {}) => {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  const hackathonRaw = plain.hackathon;

  const hackathon =
    hackathonRaw && typeof hackathonRaw === 'object' && hackathonRaw.title
      ? {
          id: String(hackathonRaw._id ?? hackathonRaw.id),
          title: hackathonRaw.title,
          slug: hackathonRaw.slug,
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
      : String(hackathonRaw?._id ?? hackathonRaw ?? '');

  const leaderId = String(plain.leader?._id ?? plain.leader ?? '');

  return {
    id: String(plain._id ?? plain.id),
    name: plain.name,
    hackathon,
    leader: serializeMemberProfile(plain.leader),
    leaderId,
    members: Array.isArray(plain.members)
      ? plain.members.map((member) => {
          const profile = serializeMemberProfile(member.user);
          const userId = typeof profile === 'object' ? profile.id : profile;
          return {
            user: profile,
            joinedAt: member.joinedAt,
            role: member.role,
            isLeader: userId === leaderId,
          };
        })
      : [],
    memberCount: Array.isArray(plain.members) ? plain.members.length : 0,
    maxSize: plain.maxSize,
    status: plain.status,
    ...(includeInviteCode ? { inviteCode: plain.inviteCode } : {}),
    createdAt: plain.createdAt ?? null,
    updatedAt: plain.updatedAt ?? null,
  };
};

const populateTeam = (team) =>
  team.populate([
    { path: 'hackathon', select: HACKATHON_SUMMARY_FIELDS },
    { path: 'leader', select: MEMBER_PUBLIC_FIELDS },
    { path: 'members.user', select: MEMBER_PUBLIC_FIELDS },
  ]);

const assertHackathonAcceptsTeamChanges = (hackathon) => {
  if (!hackathon) {
    throw ApiError.notFound('Hackathon not found');
  }
  if (hackathon.status === 'cancelled') {
    throw ApiError.badRequest('This hackathon has been cancelled');
  }
  if (hackathon.status !== 'published') {
    throw ApiError.badRequest('Teams can only be formed for published hackathons');
  }
  if (new Date() > new Date(hackathon.endDate)) {
    throw ApiError.badRequest('This hackathon has already ended');
  }
};

const assertParticipantRegistered = async (hackathonId, userId) => {
  const reg = await Registration.findOne({
    hackathon: hackathonId,
    user: userId,
    status: 'registered',
  });
  if (!reg) {
    throw ApiError.badRequest('Register for this hackathon before creating or joining a team');
  }
  return reg;
};

const assertTeamLeaderOrAdmin = (team, user) => {
  if (user.role === 'admin') return;
  const leaderId = String(team.leader?._id ?? team.leader);
  if (leaderId !== String(user.id)) {
    throw ApiError.forbidden('Only the team leader can perform this action');
  }
};

export const createTeam = async ({ hackathonId, name }, user) => {
  const hackathon = await Hackathon.findById(hackathonId);
  assertHackathonAcceptsTeamChanges(hackathon);
  await assertParticipantRegistered(hackathonId, user.id);

  const alreadyInTeam = await Team.exists({
    hackathon: hackathonId,
    'members.user': user.id,
  });
  if (alreadyInTeam) {
    throw ApiError.conflict('You are already in a team for this hackathon');
  }

  const maxSize = hackathon.maxTeamSize;
  const initialStatus = maxSize === 1 ? 'complete' : 'forming';
  let team = null;

  for (let attempt = 0; attempt < MAX_CODE_RETRIES; attempt += 1) {
    const inviteCode = await generateUniqueInviteCode();
    try {
      team = await Team.create({
        name,
        nameLower: name.trim().toLowerCase(),
        hackathon: hackathonId,
        leader: user.id,
        members: [{ user: user.id, joinedAt: new Date(), role: 'member' }],
        inviteCode,
        maxSize,
        status: initialStatus,
      });
      break;
    } catch (error) {
      if (error?.code === 11000) {
        if (error?.keyPattern?.inviteCode && attempt < MAX_CODE_RETRIES - 1) {
          continue;
        }
        if (error?.keyPattern?.nameLower || error?.keyPattern?.hackathon) {
          throw ApiError.conflict('A team with this name already exists in this hackathon');
        }
      }
      throw error;
    }
  }

  await Registration.updateOne(
    { hackathon: hackathonId, user: user.id, status: 'registered' },
    { $set: { team: team._id } }
  );

  await populateTeam(team);
  return serializeTeam(team, { includeInviteCode: true });
};

export const joinTeamByInviteCode = async (inviteCode, user) => {
  const code = String(inviteCode || '').trim().toUpperCase();
  const team = await Team.findOne({ inviteCode: code });
  if (!team) {
    throw ApiError.notFound('Invalid invite code');
  }

  const hackathon = await Hackathon.findById(team.hackathon);
  assertHackathonAcceptsTeamChanges(hackathon);
  await assertParticipantRegistered(team.hackathon, user.id);

  const alreadyInHackathonTeam = await Team.exists({
    hackathon: team.hackathon,
    'members.user': user.id,
  });
  if (alreadyInHackathonTeam) {
    throw ApiError.conflict('You are already in a team for this hackathon');
  }

  if (team.status === 'locked') {
    throw ApiError.badRequest('This team is locked and no longer accepting new members');
  }

  // Atomic conditional push prevents exceeding maxSize under concurrent joins
  const updated = await Team.findOneAndUpdate(
    {
      _id: team._id,
      status: { $ne: 'locked' },
      'members.user': { $ne: user.id },
      $expr: { $lt: [{ $size: '$members' }, '$maxSize'] },
    },
    {
      $push: {
        members: { user: user.id, joinedAt: new Date(), role: 'member' },
      },
    },
    { returnDocument: 'after' }
  );

  if (!updated) {
    const latest = await Team.findById(team._id);
    if (!latest) throw ApiError.notFound('Team no longer exists');
    if (latest.status === 'locked') {
      throw ApiError.badRequest('This team is locked and no longer accepting new members');
    }
    if (latest.members.some((m) => String(m.user) === String(user.id))) {
      throw ApiError.conflict('You are already a member of this team');
    }
    throw ApiError.conflict('This team is already full');
  }

  if (updated.members.length >= updated.maxSize && updated.status === 'forming') {
    await Team.updateOne(
      { _id: updated._id, status: 'forming' },
      { $set: { status: 'complete' } }
    );
    updated.status = 'complete';
  }

  await Registration.updateOne(
    { hackathon: team.hackathon, user: user.id, status: 'registered' },
    { $set: { team: updated._id } }
  );

  const existingMemberIds = updated.members
    .map((m) => String(m.user?._id ?? m.user))
    .filter((id) => id !== String(user.id));
  await createNotificationsBulk(existingMemberIds, {
    type: 'member_joined',
    title: `${user.name} joined ${updated.name}`,
    body: 'Your team roster has been updated.',
    link: '/teams',
  });

  await populateTeam(updated);
  return serializeTeam(updated, { includeInviteCode: true });
};

export const getMyTeams = async (user) => {
  const teams = await Team.find({ 'members.user': user.id })
    .populate([
      { path: 'hackathon', select: HACKATHON_SUMMARY_FIELDS },
      { path: 'leader', select: MEMBER_PUBLIC_FIELDS },
      { path: 'members.user', select: MEMBER_PUBLIC_FIELDS },
    ])
    .sort({ createdAt: -1 });

  return teams.map((team) => serializeTeam(team, { includeInviteCode: true }));
};

export const getTeamById = async (teamId, user) => {
  const team = await Team.findById(teamId).populate([
    { path: 'hackathon', select: HACKATHON_SUMMARY_FIELDS },
    { path: 'leader', select: MEMBER_PUBLIC_FIELDS },
    { path: 'members.user', select: MEMBER_PUBLIC_FIELDS },
  ]);

  if (!team) {
    throw ApiError.notFound('Team not found');
  }

  const isMember = team.members.some(
    (m) => String(m.user?._id ?? m.user) === String(user.id)
  );
  const isAdmin = user.role === 'admin';
  const isOrganizer =
    team.hackathon &&
    typeof team.hackathon === 'object' &&
    String(team.hackathon.organizer) === String(user.id);

  if (!isMember && !isAdmin && !isOrganizer) {
    throw ApiError.forbidden('You do not have permission to view this team');
  }

  return serializeTeam(team, { includeInviteCode: isMember || isAdmin });
};

export const leaveTeam = async (teamId, user) => {
  const team = await Team.findById(teamId);
  if (!team) {
    throw ApiError.notFound('Team not found');
  }

  const isMember = team.members.some((m) => String(m.user) === String(user.id));
  if (!isMember) {
    throw ApiError.forbidden('You are not a member of this team');
  }

  const isLeader = String(team.leader) === String(user.id);
  if (isLeader && team.members.length > 1) {
    throw ApiError.badRequest('Transfer leadership before leaving the team');
  }

  const hackathon = await Hackathon.findById(team.hackathon);
  if (
    team.status === 'locked' &&
    hackathon &&
    team.members.length > 1 &&
    team.members.length - 1 < hackathon.minTeamSize
  ) {
    throw ApiError.badRequest('Cannot leave a locked team below the minimum team size');
  }

  if (team.members.length <= 1) {
    await team.deleteOne();
    await Registration.updateOne(
      { hackathon: team.hackathon, user: user.id },
      { $set: { team: null } }
    );
    return { disbanded: true, team: null };
  }

  const updated = await Team.findOneAndUpdate(
    { _id: team._id, 'members.user': user.id },
    { $pull: { members: { user: user.id } } },
    { returnDocument: 'after' }
  );

  if (updated.status === 'complete' && updated.members.length < updated.maxSize) {
    await Team.updateOne(
      { _id: updated._id, status: 'complete' },
      { $set: { status: 'forming' } }
    );
    updated.status = 'forming';
  }

  await Registration.updateOne(
    { hackathon: team.hackathon, user: user.id },
    { $set: { team: null } }
  );

  await kickUserFromTeamRoom(team._id, user.id, 'left_team');

  const remainingIds = updated.members.map((m) => String(m.user?._id ?? m.user));
  await createNotificationsBulk(remainingIds, {
    type: 'member_left',
    title: `${user.name} left ${team.name}`,
    body: 'A member has left your team.',
    link: '/teams',
  });

  await populateTeam(updated);
  return { disbanded: false, team: serializeTeam(updated, { includeInviteCode: false }) };
};

export const lockTeam = async (teamId, user) => {
  const team = await Team.findById(teamId);
  if (!team) {
    throw ApiError.notFound('Team not found');
  }
  assertTeamLeaderOrAdmin(team, user);

  if (team.status === 'locked') {
    throw ApiError.badRequest('Team is already locked');
  }

  const hackathon = await Hackathon.findById(team.hackathon);
  if (!hackathon) {
    throw ApiError.notFound('Hackathon not found');
  }
  if (team.members.length < hackathon.minTeamSize) {
    throw ApiError.badRequest(
      `Team must have at least ${hackathon.minTeamSize} member(s) before locking`
    );
  }

  team.status = 'locked';
  await team.save();
  await populateTeam(team);
  return serializeTeam(team, { includeInviteCode: true });
};

export const transferLeadership = async (teamId, newLeaderId, user) => {
  const team = await Team.findById(teamId);
  if (!team) {
    throw ApiError.notFound('Team not found');
  }
  assertTeamLeaderOrAdmin(team, user);

  if (String(team.leader) === String(newLeaderId)) {
    throw ApiError.badRequest('This user is already the team leader');
  }

  const isTargetMember = team.members.some(
    (m) => String(m.user) === String(newLeaderId)
  );
  if (!isTargetMember) {
    throw ApiError.badRequest('New leader must be a current member of the team');
  }

  team.leader = newLeaderId;
  await team.save();
  await createNotification({
    userId: newLeaderId,
    type: 'system',
    title: `You are now the leader of ${team.name}`,
    body: 'You can now manage roster members, invite codes, and project submissions.',
    link: '/teams',
  });
  await populateTeam(team);
  return serializeTeam(team, { includeInviteCode: true });
};

export const removeTeamMember = async (teamId, targetUserId, user) => {
  const team = await Team.findById(teamId);
  if (!team) {
    throw ApiError.notFound('Team not found');
  }
  assertTeamLeaderOrAdmin(team, user);

  if (String(team.leader) === String(targetUserId)) {
    throw ApiError.badRequest('Transfer leadership before removing the team leader');
  }

  const exists = team.members.some((m) => String(m.user) === String(targetUserId));
  if (!exists) {
    throw ApiError.notFound('Member not found in this team');
  }

  const hackathon = await Hackathon.findById(team.hackathon);
  if (
    team.status === 'locked' &&
    hackathon &&
    team.members.length - 1 < hackathon.minTeamSize
  ) {
    throw ApiError.badRequest('Cannot reduce a locked team below the minimum team size');
  }

  const updated = await Team.findOneAndUpdate(
    { _id: team._id, 'members.user': targetUserId },
    { $pull: { members: { user: targetUserId } } },
    { returnDocument: 'after' }
  );

  if (updated.status === 'complete' && updated.members.length < updated.maxSize) {
    await Team.updateOne(
      { _id: updated._id, status: 'complete' },
      { $set: { status: 'forming' } }
    );
    updated.status = 'forming';
  }

  await Registration.updateOne(
    { hackathon: team.hackathon, user: targetUserId },
    { $set: { team: null } }
  );

  await kickUserFromTeamRoom(team._id, targetUserId, 'removed_from_team');

  await createNotification({
    userId: targetUserId,
    type: 'member_left',
    title: `Removed from ${team.name}`,
    body: 'The team leader removed you from the team roster. You remain registered for the hackathon.',
    link: '/teams',
  });

  await populateTeam(updated);
  return serializeTeam(updated, { includeInviteCode: true });
};

export const regenerateInviteCode = async (teamId, user) => {
  const team = await Team.findById(teamId);
  if (!team) {
    throw ApiError.notFound('Team not found');
  }
  assertTeamLeaderOrAdmin(team, user);

  const oldCode = team.inviteCode;
  for (let attempt = 0; attempt < MAX_CODE_RETRIES; attempt += 1) {
    team.inviteCode = await generateUniqueInviteCode(oldCode);
    try {
      await team.save();
      break;
    } catch (error) {
      if (error?.code === 11000 && error?.keyPattern?.inviteCode && attempt < MAX_CODE_RETRIES - 1) {
        continue;
      }
      throw error;
    }
  }

  await populateTeam(team);
  return serializeTeam(team, { includeInviteCode: true });
};

export const listHackathonTeamsForOrganizer = async (hackathonId, query = {}, user) => {
  const hackathon = await Hackathon.findById(hackathonId);
  if (!hackathon) {
    throw ApiError.notFound('Hackathon not found');
  }

  const isAdmin = user.role === 'admin';
  const isOwner = String(hackathon.organizer) === String(user.id);
  if (!isAdmin && !isOwner) {
    throw ApiError.forbidden('You do not have permission to view teams for this hackathon');
  }

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
  const skip = (page - 1) * limit;

  const filter = { hackathon: hackathonId };
  if (query.status) {
    filter.status = query.status;
  }
  if (query.search) {
    filter.name = new RegExp(escapeRegex(query.search), 'i');
  }

  const [docs, total] = await Promise.all([
    Team.find(filter)
      .populate([
        { path: 'leader', select: MEMBER_PUBLIC_FIELDS },
        { path: 'members.user', select: MEMBER_PUBLIC_FIELDS },
      ])
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Team.countDocuments(filter),
  ]);

  return {
    hackathon: {
      id: String(hackathon._id),
      title: hackathon.title,
      slug: hackathon.slug,
      minTeamSize: hackathon.minTeamSize,
      maxTeamSize: hackathon.maxTeamSize,
      status: hackathon.status,
    },
    teams: docs.map((team) => serializeTeam(team, { includeInviteCode: false })),
    pagination: {
      total,
      page,
      limit,
      totalPages: total === 0 ? 0 : Math.ceil(total / limit),
    },
  };
};
