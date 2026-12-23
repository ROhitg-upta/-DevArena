import path from 'node:path';
import multer from 'multer';
import { ApiError } from '../utils/apiError.js';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const MAX_BANNER_BYTES = 3 * 1024 * 1024;
const MAX_PROJECT_IMAGE_BYTES = 3 * 1024 * 1024;
const MAX_SCREENSHOTS_COUNT = 5;

const storage = multer.memoryStorage();

const imageFileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!ALLOWED_MIME_TYPES.has(file.mimetype) || !ALLOWED_EXTENSIONS.has(ext)) {
    return cb(ApiError.badRequest('Only jpg, jpeg, png, and webp images are allowed'));
  }
  return cb(null, true);
};

export const createImageUpload = ({ fieldName, maxBytes }) =>
  multer({
    storage,
    fileFilter: imageFileFilter,
    limits: {
      fileSize: maxBytes,
      files: 1,
    },
  }).single(fieldName);

export const createMultiImageUpload = ({ fieldName, maxBytes, maxCount }) =>
  multer({
    storage,
    fileFilter: imageFileFilter,
    limits: {
      fileSize: maxBytes,
      files: maxCount,
    },
  }).array(fieldName, maxCount);

export const uploadAvatar = createImageUpload({
  fieldName: 'avatar',
  maxBytes: MAX_AVATAR_BYTES,
});

export const uploadBanner = createImageUpload({
  fieldName: 'banner',
  maxBytes: MAX_BANNER_BYTES,
});

export const uploadThumbnail = createImageUpload({
  fieldName: 'thumbnail',
  maxBytes: MAX_PROJECT_IMAGE_BYTES,
});

export const uploadScreenshots = createMultiImageUpload({
  fieldName: 'screenshots',
  maxBytes: MAX_PROJECT_IMAGE_BYTES,
  maxCount: MAX_SCREENSHOTS_COUNT,
});
