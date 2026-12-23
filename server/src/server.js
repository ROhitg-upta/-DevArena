import http from 'node:http';
import app from './app.js';
import { env } from './config/env.js';
import { connectDB, disconnectDB, maskMongoSecrets } from './config/db.js';
import { configureCloudinary } from './config/cloudinary.js';
import { initSocket } from './config/socket.js';
import { registerSocketHandlers } from './sockets/index.js';
import { logger } from './utils/logger.js';

let server;
let io;
let shuttingDown = false;

const startServer = async () => {
  try {
    configureCloudinary();
    await connectDB();

    server = http.createServer(app);
    io = initSocket(server);
    registerSocketHandlers(io);

    server.listen(env.PORT, () => {
      logger.info('server_started', {
        mode: env.NODE_ENV,
        port: env.PORT,
      });
    });
  } catch (error) {
    logger.error('server_start_failed', {
      name: error?.name || 'Error',
      message: maskMongoSecrets(error?.message),
    });
    process.exit(1);
  }
};

const closeSocketServer = () =>
  new Promise((resolve) => {
    if (!io) return resolve();
    io.close(() => resolve());
  });

const closeHttpServer = () =>
  new Promise((resolve) => {
    if (!server) return resolve();
    server.close(() => resolve());
  });

const shutdown = async (signal) => {
  if (shuttingDown) return;
  shuttingDown = true;

  logger.info('server_shutdown_started', { signal });

  const forceExitTimer = setTimeout(() => {
    logger.error('server_shutdown_timeout', { signal });
    process.exit(1);
  }, 10000);
  forceExitTimer.unref?.();

  try {
    await closeSocketServer();
    await closeHttpServer();
    await disconnectDB();
    clearTimeout(forceExitTimer);
    logger.info('server_shutdown_complete', { signal });
    process.exit(0);
  } catch (error) {
    clearTimeout(forceExitTimer);
    logger.error('server_shutdown_error', { signal, message: error.message });
    process.exit(1);
  }
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  logger.error('unhandled_rejection', {
    message: reason instanceof Error ? reason.message : String(reason),
  });
  shutdown('unhandledRejection');
});

process.on('uncaughtException', (error) => {
  logger.error('uncaught_exception', { message: error.message });
  process.exit(1);
});

startServer();
