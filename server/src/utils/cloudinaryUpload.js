import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { ApiError } from './apiError.js';

export const hasValidImageSignature = (buffer) => {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false;
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng =
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a;
  const isWebp =
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';
  return isJpeg || isPng || isWebp;
};

export const assertValidImageFile = (file, label = 'Image') => {
  if (!file || !file.buffer) {
    throw ApiError.badRequest(`${label} file is required`);
  }
  if (!hasValidImageSignature(file.buffer)) {
    throw ApiError.badRequest(
      `Invalid image file. Upload a valid jpg, jpeg, png, or webp ${label.toLowerCase()}.`
    );
  }
  if (!isCloudinaryConfigured()) {
    throw new ApiError(503, `${label} uploads are not configured on this server`);
  }
};

export const uploadImageBuffer = (buffer, options = {}) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: 'image', ...options },
      (error, result) => {
        if (error) return reject(error);
        return resolve(result);
      }
    );
    stream.end(buffer);
  });

export const destroyImageSafely = async (publicId, label = 'image') => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  } catch (error) {
    console.warn(`[Cloudinary] Failed to delete ${label}:`, publicId, error?.message || error);
  }
};
