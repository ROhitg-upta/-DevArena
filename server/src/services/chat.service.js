import { tryGetIO } from '../config/socket.js';
import { Message } from '../models/Message.js';
import { Team } from '../models/Team.js';
import { ApiError } from '../utils/apiError.js';
import { teamRoom } from '../sockets/index.js';

const SENDER_PUBLIC_FIELDS = 'name avatar role';
const EDIT_WINDOW_MS = 10 * 60 * 1000;
const idOf = (value) => String(value?._id ?? value ?? '');

export const sanitizeMessageText = (raw = '') =>
  String(raw || '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();

export const serializeMessage = (doc) => {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  const senderRaw = plain.sender;
  const isDeleted = Boolean(plain.deletedAt);

  const sender =
    senderRaw && typeof senderRaw === 'object' && senderRaw.name
      ? {
          id: idOf(senderRaw),
          name: senderRaw.name,
          role: senderRaw.role,
          avatar: {
            url: senderRaw.avatar?.url ?? '',
            publicId: senderRaw.avatar?.publicId ?? '',
          },
        }
      : idOf(senderRaw);

  return {
    id: idOf(plain._id ?? plain.id),
    team: idOf(plain.team),
    sender,
    body: isDeleted ? '' : plain.body ?? '',
    editedAt: plain.editedAt ?? null,
    deletedAt: plain.deletedAt ?? null,
    isDeleted,
    createdAt: plain.createdAt ?? null,
    updatedAt: plain.updatedAt ?? null,
  };
};

export const assertCurrentTeamMember = async (teamId, user) => {
  const team = await Team.findById(teamId);
  if (!team) {
    throw ApiError.notFound('Team not found');
  }
  const userId = idOf(user?.id);
  const member =
    idOf(team.leader) === userId ||
    (Array.isArray(team.members) && team.members.some((m) => idOf(m.user) === userId));
  if (!member) {
    throw ApiError.forbidden('Only current team members can access team chat');
  }
  return team;
};

export const listTeamMessages = async (teamId, query = {}, user) => {
  await assertCurrentTeamMember(teamId, user);

  const limit = Math.min(50, Math.max(1, Number(query.limit) || 30));

  // Forward missed-message sync after reconnect
  if (query.after) {
    const anchor = await Message.findById(query.after);
    const filter = { team: teamId };
    if (anchor && idOf(anchor.team) === idOf(teamId)) {
      filter.createdAt = { $gt: anchor.createdAt };
    } else {
      filter._id = { $gt: query.after };
    }

    const docs = await Message.find(filter)
      .populate('sender', SENDER_PUBLIC_FIELDS)
      .sort({ createdAt: 1 })
      .limit(limit + 1);

    const hasMore = docs.length > limit;
    const sliced = hasMore ? docs.slice(0, limit) : docs;
    return {
      messages: sliced.map(serializeMessage),
      hasMore,
      nextCursor: sliced.length > 0 ? idOf(sliced[sliced.length - 1]._id) : null,
      mode: 'after',
    };
  }

  // Backward cursor pagination for loading older history
  const filter = { team: teamId };
  if (query.before) {
    const anchor = await Message.findById(query.before);
    if (anchor && idOf(anchor.team) === idOf(teamId)) {
      filter.createdAt = { $lt: anchor.createdAt };
    } else {
      filter._id = { $lt: query.before };
    }
  }

  const docs = await Message.find(filter)
    .populate('sender', SENDER_PUBLIC_FIELDS)
    .sort({ createdAt: -1 })
    .limit(limit + 1);

  const hasMore = docs.length > limit;
  const pageDocs = (hasMore ? docs.slice(0, limit) : docs).reverse();

  return {
    messages: pageDocs.map(serializeMessage),
    hasMore,
    nextCursor: pageDocs.length > 0 ? idOf(pageDocs[0]._id) : null,
    mode: 'before',
  };
};

export const createChatMessage = async (teamId, rawBody, user) => {
  await assertCurrentTeamMember(teamId, user);

  const body = sanitizeMessageText(rawBody);
  if (!body) {
    throw ApiError.badRequest('Message cannot be empty');
  }
  if (body.length > 1000) {
    throw ApiError.badRequest('Message must be at most 1000 characters');
  }

  const message = await Message.create({
    team: teamId,
    sender: user.id,
    body,
    editedAt: null,
    deletedAt: null,
  });

  await message.populate('sender', SENDER_PUBLIC_FIELDS);
  return serializeMessage(message);
};

export const editChatMessage = async (messageId, rawBody, user) => {
  const message = await Message.findById(messageId);
  if (!message) {
    throw ApiError.notFound('Message not found');
  }

  await assertCurrentTeamMember(idOf(message.team), user);

  if (idOf(message.sender) !== idOf(user.id)) {
    throw ApiError.forbidden('You can only edit your own messages');
  }
  if (message.deletedAt) {
    throw ApiError.badRequest('Deleted messages cannot be edited');
  }

  const ageMs = Date.now() - new Date(message.createdAt).getTime();
  if (ageMs > EDIT_WINDOW_MS) {
    throw ApiError.badRequest('Messages can only be edited within 10 minutes of sending');
  }

  const body = sanitizeMessageText(rawBody);
  if (!body || body.length > 1000) {
    throw ApiError.badRequest('Message must be between 1 and 1000 characters');
  }

  message.body = body;
  message.editedAt = new Date();
  await message.save();
  await message.populate('sender', SENDER_PUBLIC_FIELDS);
  const serialized = serializeMessage(message);

  const io = tryGetIO();
  if (io) {
    io.to(teamRoom(message.team)).emit('chat:message:updated', { message: serialized });
  }

  return serialized;
};

export const deleteChatMessage = async (messageId, user) => {
  const message = await Message.findById(messageId);
  if (!message) {
    throw ApiError.notFound('Message not found');
  }

  await assertCurrentTeamMember(idOf(message.team), user);

  if (idOf(message.sender) !== idOf(user.id)) {
    throw ApiError.forbidden('You can only delete your own messages');
  }

  if (!message.deletedAt) {
    message.body = '';
    message.deletedAt = new Date();
    await message.save();
  }

  await message.populate('sender', SENDER_PUBLIC_FIELDS);
  const serialized = serializeMessage(message);

  const io = tryGetIO();
  if (io) {
    io.to(teamRoom(message.team)).emit('chat:message:deleted', {
      id: serialized.id,
      teamId: serialized.team,
      deletedAt: serialized.deletedAt,
    });
  }

  return serialized;
};
