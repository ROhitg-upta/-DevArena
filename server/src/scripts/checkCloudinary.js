import { cloudinary, configureCloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { env } from '../config/env.js';

const maskSecrets = (text = '') => {
  let out = String(text || '');
  for (const secret of [env.CLOUDINARY_API_KEY, env.CLOUDINARY_API_SECRET]) {
    if (secret && secret.length >= 3) {
      out = out.split(secret).join('****');
    }
  }
  return out;
};

const missingVars = [
  ['CLOUDINARY_CLOUD_NAME', env.CLOUDINARY_CLOUD_NAME],
  ['CLOUDINARY_API_KEY', env.CLOUDINARY_API_KEY],
  ['CLOUDINARY_API_SECRET', env.CLOUDINARY_API_SECRET],
]
  .filter(([, value]) => !String(value || '').trim())
  .map(([key]) => key);

if (missingVars.length > 0 || !isCloudinaryConfigured()) {
  process.stderr.write(`Cloudinary check failed: missing ${missingVars.join(', ')}\n`);
  process.exit(1);
}

configureCloudinary();

try {
  const response = await cloudinary.api.ping();
  if (response?.status === 'ok') {
    process.stdout.write('Cloudinary OK\n');
    process.exit(0);
  }
  process.stderr.write(`Cloudinary check failed: unexpected ping status\n`);
  process.exit(1);
} catch (error) {
  const message =
    error?.error?.message || error?.message || 'Cloudinary ping failed';
  process.stderr.write(`Cloudinary check failed: ${maskSecrets(message)}\n`);
  process.exit(1);
}
