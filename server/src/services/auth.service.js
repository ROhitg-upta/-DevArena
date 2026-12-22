import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { User, SELF_REGISTER_ROLES } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';

let dummyPasswordHashPromise = null;

const getDummyPasswordHash = () => {
  if (!dummyPasswordHashPromise) {
    dummyPasswordHashPromise = bcrypt.hash(crypto.randomBytes(32).toString('hex'), 12);
  }
  return dummyPasswordHashPromise;
};

export const sanitizeUser = (user) => {
  if (!user) return null;
  const plain = typeof user.toObject === 'function' ? user.toObject() : user;

  return {
    id: String(plain._id ?? plain.id),
    name: plain.name,
    email: plain.email,
    role: plain.role,
    avatar: {
      url: plain.avatar?.url ?? '',
      publicId: plain.avatar?.publicId ?? '',
    },
    bio: plain.bio ?? '',
    college: plain.college ?? '',
    githubUsername: plain.githubUsername ?? '',
    isVerified: Boolean(plain.isVerified),
    isActive: Boolean(plain.isActive),
    lastLoginAt: plain.lastLoginAt ?? null,
    createdAt: plain.createdAt ?? null,
    updatedAt: plain.updatedAt ?? null,
  };
};

export const registerUser = async ({ name, email, password, role = 'participant' }) => {
  const safeRole = SELF_REGISTER_ROLES.includes(role) ? role : 'participant';

  const existing = await User.exists({ email });
  if (existing) {
    throw ApiError.conflict('Unable to create account with the provided details');
  }

  let user;
  try {
    user = await User.create({
      name,
      email,
      password,
      role: safeRole,
      lastLoginAt: new Date(),
    });
  } catch (error) {
    if (error?.code === 11000) {
      throw ApiError.conflict('Unable to create account with the provided details');
    }
    throw error;
  }

  return sanitizeUser(user);
};

export const authenticateUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');

  const hashToCompare = user ? user.password : await getDummyPasswordHash();
  const isPasswordValid = await bcrypt.compare(password, hashToCompare);

  if (!user || !isPasswordValid || !user.isActive) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  user.lastLoginAt = new Date();
  await user.save({ validateModifiedOnly: true });

  return sanitizeUser(user);
};

export const getUserById = async (userId) => {
  const user = await User.findById(userId);
  if (!user || !user.isActive) {
    throw ApiError.unauthorized('Account not found or inactive');
  }
  return sanitizeUser(user);
};
