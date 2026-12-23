const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const isPlainObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date);

const sanitizeInPlace = (target) => {
  if (Array.isArray(target)) {
    for (const item of target) {
      sanitizeInPlace(item);
    }
    return target;
  }

  if (!isPlainObject(target)) {
    return target;
  }

  for (const key of Object.keys(target)) {
    if (FORBIDDEN_KEYS.has(key) || key.startsWith('$') || key.includes('.')) {
      delete target[key];
      continue;
    }
    sanitizeInPlace(target[key]);
  }

  return target;
};

// Express 5 defines req.query as a read-only getter, so we mutate nested properties in place.
export const sanitizeRequest = (req, _res, next) => {
  if (req.body) sanitizeInPlace(req.body);
  if (req.params) sanitizeInPlace(req.params);
  if (req.query) sanitizeInPlace(req.query);
  return next();
};
