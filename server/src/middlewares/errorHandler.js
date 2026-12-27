// BookMyTurf/server/src/middlewares/errorHandler.js
import { ApiError } from '../utils/apiError.js';

export function notFound(req, res, next) {
  next(new ApiError(404, 'Route not found'));
}

const DUPLICATE_MESSAGES = {
  email: 'This email is already registered',
  phone: 'This mobile number is already registered',
};

export function errorHandler(err, req, res, next) {
  const isDuplicate = err.code === 11000;
  const status = isDuplicate ? 409 : err.status || 500;
  if (status >= 500) console.error(err);

  let message = err.message;
  if (isDuplicate) {
    message = DUPLICATE_MESSAGES[Object.keys(err.keyPattern ?? {})[0]] ?? 'This record already exists';
  }
  if (status >= 500) message = 'Something went wrong';

  res.status(status).json({ success: false, message, data: null });
}