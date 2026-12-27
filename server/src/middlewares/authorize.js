// BookMyTurf/server/src/middlewares/authorize.js
import { ApiError } from '../utils/apiError.js';

export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.role)) return next(new ApiError(403, 'Access denied'));
  next();
};