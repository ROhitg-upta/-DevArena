import { env } from '../config/env.js';

export const REFRESH_COOKIE_NAME = 'refreshToken';

const isProduction = () => env.NODE_ENV === 'production';

export const getRefreshCookieOptions = (expiresAt) => ({
  httpOnly: true,
  secure: isProduction(),
  sameSite: isProduction() ? 'none' : 'lax',
  path: '/api/v1/auth',
  ...(expiresAt ? { expires: expiresAt } : { maxAge: 7 * 24 * 60 * 60 * 1000 }),
});

export const setRefreshTokenCookie = (res, token, expiresAt) => {
  res.cookie(REFRESH_COOKIE_NAME, token, getRefreshCookieOptions(expiresAt));
};

export const clearRefreshTokenCookie = (res) => {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: isProduction(),
    sameSite: isProduction() ? 'none' : 'lax',
    path: '/api/v1/auth',
  });
};
