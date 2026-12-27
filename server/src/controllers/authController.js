// BookMyTurf/server/src/controllers/authController.js
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { Organization } from '../models/Organization.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { USER_ROLES } from '../constants/roles.js';
import { ApiError } from '../utils/apiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { issueTokens, hashToken, cookieOptions, REFRESH_COOKIE } from '../services/tokenService.js';

const DUMMY_HASH = bcrypt.hashSync('dummy-password', 12);

const toPublicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email, 
  phone: user.phone,
  role: user.role,
  organizationId: user.organizationId,
});

export async function register(req, res) {
  const { name, email, phone, password, role, organizationName } = req.body;
  const userId = new mongoose.Types.ObjectId();
  const passwordHash = await bcrypt.hash(password, 12);
  const session = await mongoose.startSession();
  let user;

  try {
    await session.withTransaction(async () => {
      let organizationId = null;

      if (role === USER_ROLES.TURF_OWNER) {
        const [organization] = await Organization.create(
          [{ name: organizationName, ownerId: userId }],
          { session }
        );
        organizationId = organization._id;
      }

      [user] = await User.create(
        [{ _id: userId, name, email, phone, passwordHash, role, organizationId }],
        { session }
      );
    });
  } finally {
    await session.endSession();
  }

  const accessToken = await issueTokens(res, user);
  sendSuccess(res, {
    status: 201,
    message: 'Account created',
    data: { user: toPublicUser(user), accessToken },
  });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email })
    .select('name email phone role organizationId isActive passwordHash')
    .lean();

  const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !matches) throw new ApiError(401, 'Wrong email or password');
  if (!user.isActive) throw new ApiError(403, 'Account is disabled');

  const accessToken = await issueTokens(res, user);
  sendSuccess(res, { message: 'Logged in', data: { user: toPublicUser(user), accessToken } });
}

export async function refresh(req, res) {
  const token = req.cookies[REFRESH_COOKIE];
  if (!token) throw new ApiError(401, 'Login required');

  const stored = await RefreshToken.findOneAndDelete({
    tokenHash: hashToken(token),
    expiresAt: { $gt: new Date() },
  }).lean();
  if (!stored) throw new ApiError(401, 'Session expired');

  const user = await User.findById(stored.userId)
    .select('name email phone role organizationId isActive')
    .lean();
  if (!user?.isActive) throw new ApiError(401, 'Session expired');

  const accessToken = await issueTokens(res, user);
  sendSuccess(res, { message: 'Session renewed', data: { user: toPublicUser(user), accessToken } });
}

export async function logout(req, res) {
  const token = req.cookies[REFRESH_COOKIE];
  if (token) await RefreshToken.deleteOne({ tokenHash: hashToken(token) });
  res.clearCookie(REFRESH_COOKIE, cookieOptions);
  sendSuccess(res, { message: 'Logged out' });
}

export async function getMe(req, res) {
  const user = await User.findById(req.user.id)
    .select('name email phone role organizationId isActive')
    .lean();
  if (!user?.isActive) throw new ApiError(401, 'Login required');
  sendSuccess(res, { data: { user: toPublicUser(user) } });
}