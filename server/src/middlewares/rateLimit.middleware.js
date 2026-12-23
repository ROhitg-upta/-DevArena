import { rateLimit } from 'express-rate-limit';
import { sendResponse } from '../utils/apiResponse.js';

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (_req, res) =>
    sendResponse(res, {
      statusCode: 429,
      success: false,
      message: 'Too many authentication attempts. Please try again later.',
      data: null,
    }),
});

export const hackathonWriteRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (_req, res) =>
    sendResponse(res, {
      statusCode: 429,
      success: false,
      message: 'Too many hackathon write requests. Please try again later.',
      data: null,
    }),
});

export const teamWriteRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (_req, res) =>
    sendResponse(res, {
      statusCode: 429,
      success: false,
      message: 'Too many team requests. Please try again later.',
      data: null,
    }),
});

export const judgeScoreRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (_req, res) =>
    sendResponse(res, {
      statusCode: 429,
      success: false,
      message: 'Too many scoring requests. Please try again shortly.',
      data: null,
    }),
});
