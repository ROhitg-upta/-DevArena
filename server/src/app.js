import express from 'express';
import compression from 'compression';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import { allowedOrigins, env } from './config/env.js';
import apiRouter from './routes/index.js';
import { globalErrorHandler, notFoundHandler } from './middlewares/error.middleware.js';
import { requestIdMiddleware } from './middlewares/requestId.middleware.js';
import { sanitizeRequest } from './middlewares/sanitize.middleware.js';
import { ApiError } from './utils/apiError.js';
import { sendResponse } from './utils/apiResponse.js';

const app = express();

app.set('trust proxy', 1);

app.use(requestIdMiddleware);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https://res.cloudinary.com'],
        connectSrc: ["'self'", ...allowedOrigins, 'ws:', 'wss:'],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        baseUri: ["'self'"],
      },
    },
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }
      const normalized = String(origin).replace(/\/+$/, '');
      if (allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(ApiError.forbidden('Origin not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(compression());

const apiLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: (req) => req.path === '/v1/health' || req.path === '/v1/health/',
  handler: (_req, res) =>
    sendResponse(res, {
      statusCode: 429,
      success: false,
      message: 'Too many requests. Please try again later.',
      data: null,
    }),
});

app.use('/api', apiLimiter);
app.use(cookieParser());
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(sanitizeRequest);

if (env.NODE_ENV !== 'test') {
  app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

app.use('/api/v1', apiRouter);

app.use(notFoundHandler);
app.use(globalErrorHandler);

export default app;
