import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { sanitizeUser } from './auth.service.js';

const ALLOWED_PROFILE_FIELDS = ['name', 'bio', 'college', 'githubUsername'];

const hasValidImageSignature = (buffer) => {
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

const uploadAvatarBuffer = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'devarena/avatars',
        resource_type: 'image',
        transformation: [
          { width: 512, height: 512, crop: 'fill', gravity: 'face' },
          { quality: 'auto', fetch_format: 'auto' },
        ],
      },
      (error, result) => {
        if (error) return reject(error);
        return resolve(result);
      }
    );
    stream.end(buffer);
  });

const destroyAvatarSafely = async (publicId) => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  } catch (error) {
    console.warn('[Cloudinary] Failed to delete avatar:', publicId, error?.message || error);
  }
};

export const getProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user || !user.isActive) {
    throw ApiError.notFound('User profile not found');
  }
  return sanitizeUser(user);
};

export const updateProfile = async (userId, payload) => {
  const updates = {};
  for (const field of ALLOWED_PROFILE_FIELDS) {
    if (payload[field] !== undefined) {
      updates[field] = payload[field];
    }
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  );

  if (!user || !user.isActive) {
    throw ApiError.notFound('User profile not found');
  }

  return sanitizeUser(user);
};

export const updateAvatar = async (userId, file) => {
  if (!file || !file.buffer) {
    throw ApiError.badRequest('Avatar image file is required');
  }

  if (!hasValidImageSignature(file.buffer)) {
    throw ApiError.badRequest('Invalid image file. Upload a valid jpg, jpeg, png, or webp image.');
  }

  if (!isCloudinaryConfigured()) {
    throw new ApiError(503, 'Avatar uploads are not configured on this server');
  }

  const user = await User.findById(userId);
  if (!user || !user.isActive) {
    throw ApiError.notFound('User profile not found');
  }

  const oldPublicId = user.avatar?.publicId || '';
  const uploaded = await uploadAvatarBuffer(file.buffer);
  const newAvatar = {
    url: uploaded.secure_url,
    publicId: uploaded.public_id,
  };

  if (oldPublicId) {
    await destroyAvatarSafely(oldPublicId);
  }

  try {
    user.avatar = newAvatar;
    await user.save({ validateModifiedOnly: true });
  } catch (error) {
    await destroyAvatarSafely(newAvatar.publicId);
    throw error;
  }

  return sanitizeUser(user);
};
