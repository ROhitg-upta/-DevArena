import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { sanitizeUser } from './auth.service.js';

const DEFAULT_REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const assertJwtSecrets = () => {
  if (!env.JWT_ACCESS_SECRET || !env.JWT_REFRESH_SECRET) {
    throw ApiError.internal('JWT secrets are not configured in environment variables');
  }
};

export const hashToken = (token) =>
  crypto.createHash('sha256').update(String(token)).digest('hex');

const getExpiryDate = (token) => {
  const decoded = jwt.decode(token);
  if (decoded && typeof decoded === 'object' && typeof decoded.exp === 'number') {
    return new Date(decoded.exp * 1000);
  }
  return new Date(Date.now() + DEFAULT_REFRESH_TTL_MS);
};

export const signAccessToken = (user) => {
  assertJwtSecrets();
  return jwt.sign(
    {
      sub: String(user.id ?? user._id),
      role: user.role,
      type: 'access',
    },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN || '15m' }
  );
};

export const verifyAccessToken = (token) => {
  assertJwtSecrets();
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
  if (!decoded || typeof decoded !== 'object' || decoded.type !== 'access' || !decoded.sub) {
    throw ApiError.unauthorized('Invalid authentication token');
  }
  return decoded;
};

const signRefreshToken = (user, familyId) => {
  assertJwtSecrets();
  return jwt.sign(
    {
      sub: String(user.id ?? user._id),
      familyId,
      jti: crypto.randomUUID(),
      type: 'refresh',
    },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );
};

export const verifyRefreshToken = (token) => {
  assertJwtSecrets();
  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);
  if (
    !decoded ||
    typeof decoded !== 'object' ||
    decoded.type !== 'refresh' ||
    !decoded.sub ||
    !decoded.familyId
  ) {
    throw ApiError.unauthorized('Invalid refresh token');
  }
  return decoded;
};

export const revokeAllUserSessions = async (userId) => {
  await RefreshToken.updateMany(
    { user: userId, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );
};

export const issueTokenPair = async (user, { familyId, userAgent = '', ipAddress = '' } = {}) => {
  const tokenFamilyId = familyId || crypto.randomUUID();
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user, tokenFamilyId);
  const expiresAt = getExpiryDate(refreshToken);

  await RefreshToken.create({
    user: user.id ?? user._id,
    tokenHash: hashToken(refreshToken),
    familyId: tokenFamilyId,
    expiresAt,
    userAgent: String(userAgent || '').slice(0, 512),
    ipAddress: String(ipAddress || '').slice(0, 128),
  });

  return { accessToken, refreshToken, expiresAt };
};

export const rotateRefreshToken = async (
  rawRefreshToken,
  { userAgent = '', ipAddress = '' } = {}
) => {
  if (!rawRefreshToken) {
    throw ApiError.unauthorized('Refresh token missing');
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(rawRefreshToken);
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }

  const incomingHash = hashToken(rawRefreshToken);
  const stored = await RefreshToken.findOne({ tokenHash: incomingHash });

  if (!stored) {
    await revokeAllUserSessions(decoded.sub);
    throw ApiError.unauthorized('Session is no longer valid. Please log in again.');
  }

  if (stored.revokedAt !== null) {
    await revokeAllUserSessions(stored.user);
    throw ApiError.unauthorized('Refresh token reuse detected. All sessions have been revoked.');
  }

  if (stored.expiresAt <= new Date()) {
    stored.revokedAt = new Date();
    await stored.save();
    throw ApiError.unauthorized('Refresh token has expired. Please log in again.');
  }

  const user = await User.findById(stored.user);
  if (!user || !user.isActive) {
    await revokeAllUserSessions(stored.user);
    throw ApiError.unauthorized('Account not found or inactive');
  }

  const safeUser = sanitizeUser(user);
  const accessToken = signAccessToken(safeUser);
  const newRefreshToken = signRefreshToken(safeUser, stored.familyId);
  const newTokenHash = hashToken(newRefreshToken);
  const newExpiresAt = getExpiryDate(newRefreshToken);

  const revokedOld = await RefreshToken.findOneAndUpdate(
    { _id: stored._id, revokedAt: null },
    {
      $set: {
        revokedAt: new Date(),
        replacedByHash: newTokenHash,
      },
    },
    { returnDocument: 'after' }
  );

  if (!revokedOld) {
    await revokeAllUserSessions(stored.user);
    throw ApiError.unauthorized('Refresh token reuse detected. All sessions have been revoked.');
  }

  await RefreshToken.create({
    user: user._id,
    tokenHash: newTokenHash,
    familyId: stored.familyId,
    expiresAt: newExpiresAt,
    userAgent: String(userAgent || '').slice(0, 512),
    ipAddress: String(ipAddress || '').slice(0, 128),
  });

  return {
    user: safeUser,
    accessToken,
    refreshToken: newRefreshToken,
    expiresAt: newExpiresAt,
  };
};

export const revokeRefreshToken = async (rawRefreshToken) => {
  if (!rawRefreshToken) return;
  const tokenHash = hashToken(rawRefreshToken);
  await RefreshToken.updateOne(
    { tokenHash, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );
};
