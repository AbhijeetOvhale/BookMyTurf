// BookMyTurf/server/src/middlewares/tenantScope.js
import { User } from '../models/User.js';
import { Organization } from '../models/Organization.js';
import { ORG_STATUS } from '../constants/roles.js';
import { ApiError } from '../utils/apiError.js';

export async function requireVerifiedOrg(req, res, next) {
  const user = await User.findById(req.user.id).select('isActive organizationId').lean();
  if (!user?.isActive) throw new ApiError(401, 'Login required');

  const org = await Organization.findById(user.organizationId).select('status').lean();
  if (org?.status !== ORG_STATUS.VERIFIED) {
    throw new ApiError(403, org?.status === ORG_STATUS.SUSPENDED
      ? 'Your organization is suspended'
      : 'Your organization is waiting for approval');
  }

  req.organizationId = org._id;
  next();
}