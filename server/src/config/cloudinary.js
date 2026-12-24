import { v2 as cloudinary } from 'cloudinary';
import { env } from './env.js';

export const isCloudinaryConfigured = () =>
  Boolean(
    String(env.CLOUDINARY_CLOUD_NAME || '').trim() &&
      String(env.CLOUDINARY_API_KEY || '').trim() &&
      String(env.CLOUDINARY_API_SECRET || '').trim()
  );

export const configureCloudinary = () => {
  if (!isCloudinaryConfigured()) {
    return false;
  }

  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME.trim(),
    api_key: env.CLOUDINARY_API_KEY.trim(),
    api_secret: env.CLOUDINARY_API_SECRET.trim(),
    secure: true,
  });

  return true;
};

export { cloudinary };
