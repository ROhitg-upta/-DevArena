import { createChatMessage, listTeamMessages } from '../services/chat.service.js';
import { isTeamMember } from './auth.js';

const CHAT_WINDOW_MS = 10 * 1000;
const CHAT_MAX_MESSAGES = 10;
const TYPING_THROTTLE_MS = 1500;

const messageTimestampsByUser = new Map();
const typingTimestampsByKey = new Map();

const teamRoomName = (teamId) => `team:${String(teamId)}`;

const safeAck = (ack, payload) => {
  if (typeof ack === 'function') {
    ack(payload);
  }
};

export const checkChatRateLimit = (userId) => {
  const key = String(userId);
  const now = Date.now();
  const windowStart = now - CHAT_WINDOW_MS;
  const recent = (messageTimestampsByUser.get(key) || []).filter((ts) => ts > windowStart);

  if (recent.length >= CHAT_MAX_MESSAGES) {
    messageTimestampsByUser.set(key, recent);
    return false;
  }

  recent.push(now);
  messageTimestampsByUser.set(key, recent);
  return true;
};

export const emitTeamPresence = async (io, teamId) => {
  if (!io || !teamId) return;
  const room = teamRoomName(teamId);
  try {
    const sockets = await io.in(room).fetchSockets();
    const onlineUsersMap = new Map();
    for (const sock of sockets) {
      const u = sock.data?.user;
      if (u?.id && !onlineUsersMap.has(String(u.id))) {
        onlineUsersMap.set(String(u.id), {
          id: String(u.id),
          name: u.name,
        });
      }
    }
    io.to(room).emit('team:presence', {
      teamId: String(teamId),
      onlineUsers: [...onlineUsersMap.values()],
      onlineUserIds: [...onlineUsersMap.keys()],
    });
  } catch (error) {
    console.warn('[Socket] Presence broadcast failed:', error?.message || error);
  }
};

export const registerChatHandlers = (io, socket) => {
  const user = socket.data.user;

  socket.on('chat:send', async (payload = {}, ack) => {
    const teamId = String(payload.teamId || '').trim();
    const rawBody = typeof payload.body === 'string' ? payload.body : '';

    if (!teamId) {
      return safeAck(ack, {
        ok: false,
        code: 'VALIDATION_ERROR',
        error: 'Team ID is required',
      });
    }

    try {
      const isMember = await isTeamMember(teamId, user.id);
      if (!isMember) {
        await socket.leave(teamRoomName(teamId));
        return safeAck(ack, {
          ok: false,
          code: 'FORBIDDEN',
          error: 'You are no longer a member of this team',
        });
      }

      if (!checkChatRateLimit(user.id)) {
        return safeAck(ack, {
          ok: false,
          code: 'RATE_LIMITED',
          error: 'Slow down — limit is 10 messages per 10 seconds',
        });
      }

      // Sender always derived strictly from authenticated socket context
      const message = await createChatMessage(teamId, rawBody, user);
      io.to(teamRoomName(teamId)).emit('chat:message', {
        message,
        clientMessageId: payload.clientMessageId || null,
      });

      return safeAck(ack, {
        ok: true,
        message,
        clientMessageId: payload.clientMessageId || null,
      });
    } catch (error) {
      const code = error?.statusCode === 403 ? 'FORBIDDEN' : error?.statusCode === 400 ? 'VALIDATION_ERROR' : 'SERVER_ERROR';
      return safeAck(ack, {
        ok: false,
        code,
        error: error?.message || 'Failed to send message',
      });
    }
  });

  socket.on('chat:typing', async (payload = {}) => {
    const teamId = String(payload.teamId || '').trim();
    if (!teamId) return;

    const isTyping = Boolean(payload.isTyping);
    const key = `${user.id}:${teamId}`;
    const now = Date.now();
    const last = typingTimestampsByKey.get(key) || 0;

    if (isTyping && now - last < TYPING_THROTTLE_MS) {
      return;
    }
    typingTimestampsByKey.set(key, now);

    const member = await isTeamMember(teamId, user.id);
    if (!member) {
      await socket.leave(teamRoomName(teamId));
      return;
    }

    socket.to(teamRoomName(teamId)).emit('chat:typing', {
      teamId,
      userId: user.id,
      name: user.name,
      isTyping,
    });
  });

  socket.on('chat:sync', async (payload = {}, ack) => {
    const teamId = String(payload.teamId || '').trim();
    const after = typeof payload.after === 'string' ? payload.after.trim() : '';
    if (!teamId) {
      return safeAck(ack, { ok: false, code: 'VALIDATION_ERROR', error: 'Team ID is required' });
    }

    try {
      const data = await listTeamMessages(teamId, { after: after || undefined, limit: 50 }, user);
      return safeAck(ack, { ok: true, ...data });
    } catch (error) {
      const code = error?.statusCode === 403 ? 'FORBIDDEN' : 'SERVER_ERROR';
      return safeAck(ack, { ok: false, code, error: error?.message || 'Sync failed' });
    }
  });

  socket.on('disconnecting', () => {
    for (const room of socket.rooms) {
      if (room.startsWith('team:')) {
        const teamId = room.slice(5);
        // Defer slightly so disconnecting socket is excluded from fetchSockets()
        setTimeout(() => {
          emitTeamPresence(io, teamId);
        }, 10);
      }
    }
  });
};
