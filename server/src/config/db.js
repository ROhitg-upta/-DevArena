import fs from 'node:fs';
import mongoose from 'mongoose';
import { env, serverEnvPath } from './env.js';
import { logger } from '../utils/logger.js';

const CONNECTION_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let listenersRegistered = false;

export const maskMongoSecrets = (message = '', uri = env.MONGODB_URI) => {
  let masked = String(message || '').replace(
    /(mongodb(?:\+srv)?:\/\/[^:@\s]+:)([^@\s]*)(@)/gi,
    '$1****$3'
  );
  if (uri) {
    const match = String(uri).match(/mongodb(?:\+srv)?:\/\/[^:@\s]+:([^@\s]+)@/i);
    const pwd = match?.[1];
    if (pwd && pwd.length >= 3) {
      masked = masked.split(pwd).join('****');
    }
  }
  return masked;
};

export const getDBStatus = () => CONNECTION_STATES[mongoose.connection.readyState] ?? 'unknown';

export const connectDB = async () => {
  if (!env.MONGODB_URI) {
    logger.warn('db_uri_missing', {
      envFileExists: fs.existsSync(serverEnvPath),
      expectedEnvPath: 'server/.env',
      message:
        'MONGODB_URI is not set. Create server/.env from server/.env.example and set MONGODB_URI.',
    });
    return null;
  }

  if (!listenersRegistered) {
    mongoose.connection.on('connected', () => {
      logger.info('db_connected', { name: mongoose.connection.name });
    });
    mongoose.connection.on('error', (err) => {
      logger.error('db_error', {
        name: err?.name || 'Error',
        code: err?.code ?? null,
        message: maskMongoSecrets(err?.message),
      });
    });
    mongoose.connection.on('disconnected', () => {
      logger.warn('db_disconnected');
    });
    listenersRegistered = true;
  }

  logger.info('db_connecting', {
    uri: maskMongoSecrets(env.MONGODB_URI),
  });

  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    return mongoose.connection;
  } catch (err) {
    logger.error('db_connect_failed', {
      name: err?.name || 'Error',
      code: err?.code ?? null,
      codeName: err?.codeName ?? null,
      message: maskMongoSecrets(err?.message),
    });
    throw err;
  }
};

export const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};
