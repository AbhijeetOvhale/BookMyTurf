// BookMyTurf/server/src/services/tokenService.js
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { RefreshToken } from '../models/RefreshToken.js';

const REFRESH_DAYS = 7;

export const REFRESH_COOKIE = 'refreshToken';

export const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/api/auth',
};

export const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

export async function issueTokens(res, user) {
  const accessToken = jwt.sign(
    { role: user.role, organizationId: user.organizationId },
    env.JWT_ACCESS_SECRET,
    { subject: String(user._id), expiresIn: '15m', algorithm: 'HS256' }
  );

  const refreshToken = crypto.randomBytes(48).toString('hex');
  const maxAge = REFRESH_DAYS * 24 * 60 * 60 * 1000;

  await RefreshToken.create({
    userId: user._id,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + maxAge),
  });

  res.cookie(REFRESH_COOKIE, refreshToken, { ...cookieOptions, maxAge });
  return accessToken;
}