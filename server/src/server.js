import http from 'node:http';
import app from './app.js';
import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { configureCloudinary } from './config/cloudinary.js';
import { initSocket } from './config/socket.js';
import { registerSocketHandlers } from './sockets/index.js';

let server;

const startServer = async () => {
  try {
    configureCloudinary();
    await connectDB();

    server = http.createServer(app);
    const io = initSocket(server);
    registerSocketHandlers(io);

    server.listen(env.PORT, () => {
      console.log(`[Server] DevArena API running in ${env.NODE_ENV} mode on port ${env.PORT}`);
    });
  } catch (error) {
    console.error('[Server] Failed to start:', error.message);
    process.exit(1);
  }
};

const shutdown = (signal) => {
  console.log(`\n[Server] Received ${signal}. Shutting down gracefully...`);
  if (!server) {
    process.exit(0);
  }

  server.close(async () => {
    try {
      await disconnectDB();
      console.log('[Server] Shutdown complete.');
      process.exit(0);
    } catch (error) {
      console.error('[Server] Error during shutdown:', error.message);
      process.exit(1);
    }
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  console.error('[Process] Unhandled Rejection:', reason);
  shutdown('unhandledRejection');
});

process.on('uncaughtException', (error) => {
  console.error('[Process] Uncaught Exception:', error);
  process.exit(1);
});

startServer();
