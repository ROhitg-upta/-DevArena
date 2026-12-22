import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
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
