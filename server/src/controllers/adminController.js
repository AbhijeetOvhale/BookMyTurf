// BookMyTurf/server/src/controllers/adminController.js
import { z } from 'zod';
import { User } from '../models/User.js';
import { Organization } from '../models/Organization.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { USER_ROLES, ORG_STATUS } from '../constants/roles.js';
import { ApiError } from '../utils/apiError.js';
import { sendSuccess } from '../utils/apiResponse.js';

const PAGE_SIZE = 10;
const page = z.coerce.number().int().min(1).default(1);
const orgQuery = z.object({ page, filter: z.enum(Object.values(ORG_STATUS)).optional() });
const userQuery = z.object({
  page,
  filter: z.enum([USER_ROLES.TURF_OWNER, USER_ROLES.PLAYER]).optional(),
});

function parse(schema, value) {
  const result = schema.safeParse(value);
  if (!result.success) throw new ApiError(400, 'Invalid request');
  return result.data;
}

const parseId = (id) => parse(z.string().regex(/^[a-f\d]{24}$/i), id);

async function paginate(res, query, countQuery, currentPage) {
  const [items, total] = await Promise.all([
    query.sort({ createdAt: -1 }).skip((currentPage - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean(),
    countQuery,
  ]);
  sendSuccess(res, {
    data: { items, total, page: currentPage, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)) },
  });
}

export async function listOrganizations(req, res) {
  const { page: currentPage, filter } = parse(orgQuery, req.query);
  const where = filter ? { status: filter } : {};
  const query = Organization.find(where)
    .select('name status ownerId createdAt')
    .populate('ownerId', 'name email phone');
  await paginate(res, query, Organization.countDocuments(where), currentPage);
}

export async function updateOrganizationStatus(req, res) {
  const { status } = parse(
    z.object({ status: z.enum([ORG_STATUS.VERIFIED, ORG_STATUS.SUSPENDED]) }),
    req.body
  );
  const updated = await Organization.findByIdAndUpdate(
    parseId(req.params.id),
    { status },
    { returnDocument: 'after', runValidators: true }
  ).select('name status').lean();
  if (!updated) throw new ApiError(404, 'Organization not found');
  sendSuccess(res, { message: 'Organization updated', data: updated });
}

export async function listUsers(req, res) {
  const { page: currentPage, filter } = parse(userQuery, req.query);
  const where = { role: filter ?? { $in: [USER_ROLES.TURF_OWNER, USER_ROLES.PLAYER] } };
  const query = User.find(where).select('name email phone role isActive createdAt');
  await paginate(res, query, User.countDocuments(where), currentPage);
}

export async function updateUserStatus(req, res) {
  const { isActive } = parse(z.object({ isActive: z.boolean() }), req.body);
  const updated = await User.findOneAndUpdate(
    { _id: parseId(req.params.id), role: { $ne: USER_ROLES.SUPER_ADMIN } },
    { isActive },
    { returnDocument: 'after' }
  ).select('name isActive').lean();
  if (!updated) throw new ApiError(404, 'User not found');
  if (!isActive) await RefreshToken.deleteMany({ userId: updated._id });
  sendSuccess(res, { message: 'User updated', data: updated });
}