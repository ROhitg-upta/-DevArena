import multer from 'multer';
import { ZodError } from 'zod';
import { env } from '../config/env.js';
import { ApiError } from '../utils/apiError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { logger } from '../utils/logger.js';

export const notFoundHandler = (req, _res, next) => {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
};

export const globalErrorHandler = (err, req, res, _next) => {
  let statusCode = 500;
  let message = 'Internal server error';
  let data = null;

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    data = err.data ?? null;
  } else if (err instanceof ZodError) {
    statusCode = 400;
    message = 'Validation failed';
    data = {
      errors: err.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    };
  } else if (err?.name === 'ValidationError' && err?.errors) {
    statusCode = 400;
    message = 'Validation failed';
    data = {
      errors: Object.values(err.errors).map((e) => ({
        field: e.path,
        message: e.message,
      })),
    };
  } else if (err?.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  } else if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || 'field';
    statusCode = 409;
    message = `Duplicate value for ${field}`;
  } else if (err?.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token';
  } else if (err?.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authentication token has expired';
  } else if (err instanceof multer.MulterError) {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message =
        err.field === 'avatar'
          ? 'Avatar image must be 2MB or smaller'
          : 'Image must be 3MB or smaller';
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      message = 'You can upload at most 5 screenshots at a time';
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      message = 'Unexpected file field in upload request';
    } else {
      message = err.message || 'File upload failed';
    }
  } else if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Malformed JSON payload';
  }

  if (statusCode >= 500 && env.NODE_ENV !== 'test') {
    logger.error('unhandled_error', {
      requestId: req?.requestId || '',
      method: req?.method || '',
      path: req?.originalUrl || '',
      statusCode,
      message: err?.message || 'Internal server error',
      ...(env.NODE_ENV !== 'production' && err?.stack ? { stack: err.stack } : {}),
    });
  }

  if (statusCode >= 500 && env.NODE_ENV === 'development' && !data) {
    data = { stack: err?.stack, requestId: req?.requestId || '' };
  }

  return sendResponse(res, {
    statusCode,
    success: false,
    message,
    data,
  });
};
