import { env } from '../config/env.js';
import { getDBStatus } from '../config/db.js';
import { isCloudinaryConfigured } from '../config/cloudinary.js';

export const getHealthStatus = async ({ verbose = false } = {}) => {
  const database = getDBStatus();
  const isDbHealthy = database === 'connected';
  const healthy = env.MONGODB_URI ? isDbHealthy : env.NODE_ENV !== 'production';

  const payload = {
    service: 'DevArena API',
    status: healthy ? 'ok' : 'degraded',
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    database,
    cloudinaryConfigured: isCloudinaryConfigured(),
  };

  if (verbose) {
    const memoryUsage = process.memoryUsage();
    payload.memory = {
      rssMB: Number((memoryUsage.rss / (1024 * 1024)).toFixed(2)),
      heapUsedMB: Number((memoryUsage.heapUsed / (1024 * 1024)).toFixed(2)),
      heapTotalMB: Number((memoryUsage.heapTotal / (1024 * 1024)).toFixed(2)),
    };
  }

  return { healthy, payload };
};
