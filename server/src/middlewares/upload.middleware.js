import path from 'node:path';
import multer from 'multer';
import { ApiError } from '../utils/apiError.js';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

const storage = multer.memoryStorage();

const imageFileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!ALLOWED_MIME_TYPES.has(file.mimetype) || !ALLOWED_EXTENSIONS.has(ext)) {
    return cb(ApiError.badRequest('Only jpg, jpeg, png, and webp images are allowed'));
  }
  return cb(null, true);
};

export const uploadAvatar = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: MAX_AVATAR_BYTES,
    files: 1,
  },
}).single('avatar');
