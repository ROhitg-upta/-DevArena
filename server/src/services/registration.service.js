import { Hackathon } from '../models/Hackathon.js';
import { Registration } from '../models/Registration.js';
import { Team } from '../models/Team.js';
import { ApiError } from '../utils/apiError.js';

const TEAM_SUMMARY_FIELDS = 'name inviteCode maxSize status leader members';

export const serializeRegistration = (doc, includeInviteCode = true) => {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  const teamRaw = plain.team;

  let team = null;
  if (teamRaw && typeof teamRaw === 'object' && teamRaw.name) {
    team = {
      id: String(teamRaw._id ?? teamRaw.id),
      name: teamRaw.name,
      maxSize: teamRaw.maxSize,
      memberCount: Array.isArray(teamRaw.members) ? teamRaw.members.length : 0,
      status: teamRaw.status,
      leader: String(teamRaw.leader?._id ?? teamRaw.leader ?? ''),
      ...(includeInviteCode ? { inviteCode: teamRaw.inviteCode } : {}),
    };
  } else if (teamRaw) {
    team = String(teamRaw);
  }

  return {
    id: String(plain._id ?? plain.id),
    user: String(plain.user?._id ?? plain.user),
    hackathon: String(plain.hackathon?._id ?? plain.hackathon),
    team,
    status: plain.status,
    registeredAt: plain.registeredAt,
    createdAt: plain.createdAt ?? null,
    updatedAt: plain.updatedAt ?? null,
  };
};

export const registerForHackathon = async (hackathonId, user) => {
  const hackathon = await Hackathon.findById(hackathonId);
  if (!hackathon) {
    throw ApiError.notFound('Hackathon not found');
  }

  if (hackathon.status === 'cancelled') {
    throw ApiError.badRequest('Registration is closed because this hackathon has been cancelled');
  }
  if (hackathon.status !== 'published') {
    throw ApiError.badRequest('Registration is only open for published hackathons');
  }
  if (new Date() > new Date(hackathon.registrationDeadline)) {
    throw ApiError.badRequest('Registration deadline has passed');
  }

  const existing = await Registration.findOne({ hackathon: hackathonId, user: user.id });
  if (existing) {
    if (existing.status !== 'cancelled') {
      throw ApiError.conflict('You are already registered for this hackathon');
    }
    existing.status = 'registered';
    existing.team = null;
    existing.registeredAt = new Date();
    await existing.save();
    return serializeRegistration(existing);
  }

  try {
    const registration = await Registration.create({
      user: user.id,
      hackathon: hackathonId,
      team: null,
      status: 'registered',
      registeredAt: new Date(),
    });
    return serializeRegistration(registration);
  } catch (error) {
    if (error?.code === 11000) {
      throw ApiError.conflict('You are already registered for this hackathon');
    }
    throw error;
  }
};

export const cancelRegistration = async (hackathonId, user) => {
  const registration = await Registration.findOne({
    hackathon: hackathonId,
    user: user.id,
    status: { $ne: 'cancelled' },
  });

  if (!registration) {
    throw ApiError.notFound('Active registration not found for this hackathon');
  }

  const hackathon = await Hackathon.findById(hackathonId);

  if (registration.team) {
    const team = await Team.findById(registration.team);
    if (team) {
      const isLeader = String(team.leader) === String(user.id);
      if (isLeader && team.members.length > 1) {
        throw ApiError.badRequest(
          'Transfer team leadership before cancelling your registration'
        );
      }

      if (
        team.status === 'locked' &&
        hackathon &&
        team.members.length - 1 < hackathon.minTeamSize &&
        team.members.length > 1
      ) {
        throw ApiError.badRequest(
          'Cannot cancel registration while your locked team is at minimum size'
        );
      }

      if (team.members.length <= 1) {
        await team.deleteOne();
      } else {
        const updatedTeam = await Team.findOneAndUpdate(
          { _id: team._id, 'members.user': user.id },
          { $pull: { members: { user: user.id } } },
          { returnDocument: 'after' }
        );
        if (
          updatedTeam &&
          updatedTeam.status === 'complete' &&
          updatedTeam.members.length < updatedTeam.maxSize
        ) {
          await Team.updateOne(
            { _id: updatedTeam._id, status: 'complete' },
            { $set: { status: 'forming' } }
          );
        }
      }
    }
  }

  registration.status = 'cancelled';
  registration.team = null;
  await registration.save();

  return serializeRegistration(registration);
};

export const getMyRegistration = async (hackathonId, user) => {
  const registration = await Registration.findOne({
    hackathon: hackathonId,
    user: user.id,
  }).populate('team', TEAM_SUMMARY_FIELDS);

  if (!registration || registration.status === 'cancelled') {
    return null;
  }

  return serializeRegistration(registration, true);
};
