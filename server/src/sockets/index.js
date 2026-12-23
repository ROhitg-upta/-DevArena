import { tryGetIO } from '../config/socket.js';
import {
  canJoinHackathonRoom,
  canJoinTeamRoom,
  socketAuthMiddleware,
} from './auth.js';
import { emitTeamPresence, registerChatHandlers } from './chat.js';

export const userRoom = (userId) => `user:${String(userId)}`;
export const teamRoom = (teamId) => `team:${String(teamId)}`;
export const hackathonRoom = (hackathonId) => `hackathon:${String(hackathonId)}`;

const safeAck = (ack, payload) => {
  if (typeof ack === 'function') {
    ack(payload);
  }
};

export const kickUserFromTeamRoom = async (teamId, userId, reason = 'removed_from_team') => {
  const io = tryGetIO();
  if (!io) return;

  const room = teamRoom(teamId);
  const targetUserId = String(userId);

  try {
    const sockets = await io.in(room).fetchSockets();
    for (const sock of sockets) {
      if (String(sock.data?.user?.id) === targetUserId) {
        sock.emit('team:removed', { teamId: String(teamId), reason });
        sock.leave(room);
      }
    }
    io.to(room).emit('team:member_removed', {
      teamId: String(teamId),
      userId: targetUserId,
    });
    await emitTeamPresence(io, teamId);
  } catch (error) {
    console.warn('[Socket] Failed to remove user from team room:', error?.message || error);
  }
};

export const registerSocketHandlers = (io, { onConnection = [] } = {}) => {
  io.use(socketAuthMiddleware);

  io.on('connection', (socket) => {
    const user = socket.data.user;
    socket.join(userRoom(user.id));

    socket.on('hackathon:join', async ({ hackathonId } = {}, ack) => {
      try {
        const allowed = await canJoinHackathonRoom(String(hackathonId || ''), user);
        if (!allowed) {
          return safeAck(ack, {
            ok: false,
            code: 'FORBIDDEN',
            error: 'You do not have access to this hackathon room',
          });
        }
        await socket.join(hackathonRoom(hackathonId));
        return safeAck(ack, { ok: true, room: hackathonRoom(hackathonId) });
      } catch {
        return safeAck(ack, {
          ok: false,
          code: 'SERVER_ERROR',
          error: 'Could not join hackathon room',
        });
      }
    });

    socket.on('hackathon:leave', async ({ hackathonId } = {}, ack) => {
      if (hackathonId) {
        await socket.leave(hackathonRoom(hackathonId));
      }
      safeAck(ack, { ok: true });
    });

    socket.on('team:join', async ({ teamId } = {}, ack) => {
      try {
        const allowed = await canJoinTeamRoom(String(teamId || ''), user);
        if (!allowed) {
          return safeAck(ack, {
            ok: false,
            code: 'FORBIDDEN',
            error: 'Only current team members can join this room',
          });
        }
        await socket.join(teamRoom(teamId));
        await emitTeamPresence(io, teamId);
        return safeAck(ack, { ok: true, room: teamRoom(teamId) });
      } catch {
        return safeAck(ack, {
          ok: false,
          code: 'SERVER_ERROR',
          error: 'Could not join team room',
        });
      }
    });

    socket.on('team:leave', async ({ teamId } = {}, ack) => {
      if (teamId) {
        await socket.leave(teamRoom(teamId));
        await emitTeamPresence(io, teamId);
      }
      safeAck(ack, { ok: true });
    });

    registerChatHandlers(io, socket);

    for (const register of onConnection) {
      register(io, socket);
    }

    socket.on('disconnect', () => {});
  });
};
