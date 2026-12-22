import mongoose from 'mongoose';
import { env } from './env.js';

const CONNECTION_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let listenersRegistered = false;

export const getDBStatus = () => CONNECTION_STATES[mongoose.connection.readyState] ?? 'unknown';

export const connectDB = async () => {
  if (!env.MONGODB_URI) {
    console.warn(
      '[DB] MONGODB_URI is not set. Starting server without database connection (set it in server/.env).'
    );
    return null;
  }

  if (!listenersRegistered) {
    mongoose.connection.on('connected', () => {
      console.log(`[DB] Connected to MongoDB (${mongoose.connection.name})`);
    });
    mongoose.connection.on('error', (err) => {
      console.error('[DB] MongoDB connection error:', err.message);
    });
    mongoose.connection.on('disconnected', () => {
      console.warn('[DB] MongoDB disconnected');
    });
    listenersRegistered = true;
  }

  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
  });

  return mongoose.connection;
};

export const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};
