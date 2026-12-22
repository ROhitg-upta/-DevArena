import { ApiError } from '../utils/apiError.js';

export const requireRole = (...allowedRoles) => {
  const roles = allowedRoles.flat();

  return (req, _res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentication required'));
    }

    if (req.user.role === 'admin') {
      return next();
    }

    if (!roles.includes(req.user.role)) {
      return next(ApiError.forbidden('You do not have permission to access this resource'));
    }

    return next();
  };
};
