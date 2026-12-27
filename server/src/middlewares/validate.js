// BookMyTurf/server/src/middlewares/validate.js
import { ApiError } from '../utils/apiError.js';

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) {
    const issue = result.error.issues[0];
    return next(new ApiError(400, `${issue.path.join('.') || 'body'}: ${issue.message}`));
  }
  req.body = result.data;
  next();
};