// BookMyTurf/server/src/utils/apiResponse.js
export function sendSuccess(res, { status = 200, message = 'OK', data = null } = {}) {
  return res.status(status).json({ success: true, message, data });
}