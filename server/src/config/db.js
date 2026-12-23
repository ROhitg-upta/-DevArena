import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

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
    logger.warn('db_uri_missing', {
      message: 'MONGODB_URI is not set. Starting server without database connection.',
    });
    return null;
  }

  if (!listenersRegistered) {
    mongoose.connection.on('connected', () => {
      logger.info('db_connected', { name: mongoose.connection.name });
    });
    mongoose.connection.on('error', (err) => {
      logger.error('db_error', { message: err.message });
    });
    mongoose.connection.on('disconnected', () => {
      logger.warn('db_disconnected');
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
