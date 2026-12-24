import { Server } from 'socket.io';
import { allowedOrigins } from './env.js';

let ioInstance = null;

export const initSocket = (httpServer) => {
  ioInstance = new Server(httpServer, {
    transports: ['websocket', 'polling'],
    cors: {
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        const normalized = String(origin).replace(/\/+$/, '');
        if (allowedOrigins.includes(normalized)) {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
    },
    pingTimeout: 60000,
  });

  return ioInstance;
};

export const getIO = () => {
  if (!ioInstance) {
    throw new Error('Socket.io has not been initialized. Call initSocket(httpServer) first.');
  }
  return ioInstance;
};

export const tryGetIO = () => ioInstance;
