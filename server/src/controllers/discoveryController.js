// BookMyTurf/server/src/controllers/discoveryController.js
import mongoose from 'mongoose';
import { z } from 'zod';
import { Organization } from '../models/Organization.js';
import { Venue } from '../models/Venue.js';
import { Court } from '../models/Court.js';
import { PricingRule } from '../models/PricingRule.js';
import { ORG_STATUS } from '../constants/roles.js';
import { SPORTS } from '../constants/sports.js';
import { buildDaySlots } from '../services/pricingService.js';
import { getIstNow, addDays } from '../utils/dateTime.js';
import { ApiError } from '../utils/apiError.js';
import { sendSuccess } from '../utils/apiResponse.js';

const PAGE_SIZE = 9;
const BOOKING_DAYS = 14;

const searchSchema = z.object({
  city: z.string().trim().max(50).optional(),
  area: z.string().trim().max(50).optional(),
  sport: z.enum(SPORTS).optional(),
  page: z.coerce.number().int().min(1).default(1),
});

const startsWith = (value) => new RegExp(`^${value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i');
const verifiedOrgIds = () => Organization.distinct('_id', { status: ORG_STATUS.VERIFIED });

export async function searchTurfs(req, res) {
  const parsed = searchSchema.safeParse(req.query);
  if (!parsed.success) throw new ApiError(400, 'Invalid search');
  const { city, area, sport, page } = parsed.data;

  const courtFilter = { isActive: true, organizationId: { $in: await verifiedOrgIds() } };
  if (sport) courtFilter.sport = sport;

  const where = { _id: { $in: await Court.distinct('venueId', courtFilter) } };
  if (city) where.city = startsWith(city);
  if (area) where.area = startsWith(area);

  const [items, total] = await Promise.all([
    Venue.find(where).select('name city area address openHour closeHour')
      .sort({ name: 1, _id: 1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean(),
    Venue.countDocuments(where),
  ]);

  sendSuccess(res, { data: { items, page, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)) } });
}

export async function getTurfSlots(req, res) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) throw new ApiError(400, 'Invalid id');

  const now = getIstNow();
  const maxDate = addDays(now.date, BOOKING_DAYS);
  const parsed = z.iso.date().safeParse(req.query.date ?? now.date);
  if (!parsed.success || parsed.data < now.date || parsed.data > maxDate) {
    throw new ApiError(400, `Choose a date within the next ${BOOKING_DAYS} days`);
  }
  const date = parsed.data;

  const venue = await Venue.findById(req.params.id)
    .select('organizationId name city area address openHour closeHour').lean();
  const verified = venue
    && await Organization.exists({ _id: venue.organizationId, status: ORG_STATUS.VERIFIED });
  if (!verified) throw new ApiError(404, 'Turf not found');

  const courts = await Court.find({ venueId: venue._id, isActive: true })
    .select('name sport basePricePaise').sort({ name: 1 }).lean();
  const rules = await PricingRule.find({ courtId: { $in: courts.map((c) => c._id) } })
    .select('courtId dayType startHour endHour pricePaise').lean();

  const data = courts.map((court) => ({
    _id: court._id,
    name: court.name,
    sport: court.sport,
    slots: buildDaySlots({
      openHour: venue.openHour,
      closeHour: venue.closeHour,
      basePricePaise: court.basePricePaise,
      rules: rules.filter((r) => String(r.courtId) === String(court._id)),
      date,
    })
      .filter((slot) => date > now.date || slot.hour > now.hour)
      .map((slot) => ({ ...slot, status: 'AVAILABLE' })),
  }));

  const { organizationId, ...publicVenue } = venue;
  sendSuccess(res, { data: { venue: publicVenue, courts: data, date, minDate: now.date, maxDate } });
}