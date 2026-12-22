import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import {
  assertValidImageFile,
  destroyImageSafely,
  uploadImageBuffer,
} from '../utils/cloudinaryUpload.js';
import { sanitizeUser } from './auth.service.js';

const ALLOWED_PROFILE_FIELDS = ['name', 'bio', 'college', 'githubUsername'];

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
  assertValidImageFile(file, 'Avatar image');

  const user = await User.findById(userId);
  if (!user || !user.isActive) {
    throw ApiError.notFound('User profile not found');
  }

  const oldPublicId = user.avatar?.publicId || '';
  const uploaded = await uploadImageBuffer(file.buffer, {
    folder: 'devarena/avatars',
    transformation: [
      { width: 512, height: 512, crop: 'fill', gravity: 'face' },
      { quality: 'auto', fetch_format: 'auto' },
    ],
  });
  const newAvatar = {
    url: uploaded.secure_url,
    publicId: uploaded.public_id,
  };

  if (oldPublicId) {
    await destroyImageSafely(oldPublicId, 'avatar');
  }

  try {
    user.avatar = newAvatar;
    await user.save({ validateModifiedOnly: true });
  } catch (error) {
    await destroyImageSafely(newAvatar.publicId, 'avatar');
    throw error;
  }

  return sanitizeUser(user);
};
