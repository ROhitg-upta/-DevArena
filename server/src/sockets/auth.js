import mongoose from 'mongoose';
import { Hackathon } from '../models/Hackathon.js';
import { JudgeAssignment } from '../models/JudgeAssignment.js';
import { Registration } from '../models/Registration.js';
import { Team } from '../models/Team.js';
import { verifyAccessToken } from '../services/token.service.js';
import { getUserById } from '../services/auth.service.js';

const idOf = (value) => String(value?._id ?? value ?? '');

const isValidObjectId = (value) =>
  typeof value === 'string' && mongoose.Types.ObjectId.isValid(value);

const extractHandshakeToken = (socket) => {
  const authToken = socket.handshake?.auth?.token;
  if (typeof authToken === 'string' && authToken.trim()) {
    return authToken.trim();
  }
  const authHeader = socket.handshake?.headers?.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return '';
};

export const socketAuthMiddleware = async (socket, next) => {
  try {
    const token = extractHandshakeToken(socket);
    if (!token) {
      const err = new Error('AUTH_REQUIRED: Access token missing');
      err.data = { code: 'AUTH_REQUIRED' };
      return next(err);
    }

    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch (error) {
      const code = error?.name === 'TokenExpiredError' ? 'TOKEN_EXPIRED' : 'TOKEN_INVALID';
      const err = new Error(`${code}: Invalid or expired access token`);
      err.data = { code };
      return next(err);
    }

    const user = await getUserById(decoded.sub);
    socket.data.user = {
      id: user.id,
      name: user.name,
      role: user.role,
      avatar: user.avatar,
      college: user.college,
      githubUsername: user.githubUsername,
    };

    return next();
  } catch {
    const err = new Error('AUTH_FAILED: Authentication failed');
    err.data = { code: 'AUTH_FAILED' };
    return next(err);
  }
};

export const isTeamMember = async (teamId, userId) => {
  if (!isValidObjectId(teamId) || !userId) return false;
  const team = await Team.findById(teamId);
  if (!team) return false;
  const target = idOf(userId);
  if (idOf(team.leader) === target) return true;
  return Array.isArray(team.members)
    ? team.members.some((member) => idOf(member.user) === target)
    : false;
};

export const canJoinTeamRoom = async (teamId, user) => {
  if (!user || !isValidObjectId(teamId)) return false;
  return isTeamMember(teamId, user.id);
};

export const canJoinHackathonRoom = async (hackathonId, user) => {
  if (!user || !isValidObjectId(hackathonId)) return false;
  if (user.role === 'admin') return true;

  const hackathon = await Hackathon.findById(hackathonId);
  if (!hackathon) return false;

  if (idOf(hackathon.organizer) === idOf(user.id)) return true;

  const [registration, judgeAssignment] = await Promise.all([
    Registration.findOne({
      hackathon: hackathonId,
      user: user.id,
      status: { $ne: 'cancelled' },
    }),
    JudgeAssignment.findOne({
      hackathon: hackathonId,
      judge: user.id,
      status: { $ne: 'declined' },
    }),
  ]);

  return Boolean(registration || judgeAssignment);
};
