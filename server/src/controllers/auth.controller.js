import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/apiResponse.js';
import {
  REFRESH_COOKIE_NAME,
  clearRefreshTokenCookie,
  setRefreshTokenCookie,
} from '../utils/cookie.js';
import { authenticateUser, registerUser } from '../services/auth.service.js';
import {
  issueTokenPair,
  revokeRefreshToken,
  rotateRefreshToken,
} from '../services/token.service.js';

const getRequestMeta = (req) => ({
  userAgent: req.get('user-agent') || '',
  ipAddress: req.ip || '',
});

export const register = asyncHandler(async (req, res) => {
  const user = await registerUser(req.validated.body);
  const { accessToken, refreshToken, expiresAt } = await issueTokenPair(user, getRequestMeta(req));

  setRefreshTokenCookie(res, refreshToken, expiresAt);

  return sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Account created successfully',
    data: { user, accessToken },
  });
});

export const login = asyncHandler(async (req, res) => {
  const user = await authenticateUser(req.validated.body);
  const { accessToken, refreshToken, expiresAt } = await issueTokenPair(user, getRequestMeta(req));

  setRefreshTokenCookie(res, refreshToken, expiresAt);

  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Logged in successfully',
    data: { user, accessToken },
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies?.[REFRESH_COOKIE_NAME];

  try {
    const { user, accessToken, refreshToken, expiresAt } = await rotateRefreshToken(
      incomingToken,
      getRequestMeta(req)
    );

    setRefreshTokenCookie(res, refreshToken, expiresAt);

    return sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Session refreshed successfully',
      data: { user, accessToken },
    });
  } catch (error) {
    clearRefreshTokenCookie(res);
    throw error;
  }
});

export const logout = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies?.[REFRESH_COOKIE_NAME];
  await revokeRefreshToken(incomingToken);
  clearRefreshTokenCookie(res);

  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Logged out successfully',
    data: null,
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Authenticated user retrieved',
    data: { user: req.user },
  });
});
