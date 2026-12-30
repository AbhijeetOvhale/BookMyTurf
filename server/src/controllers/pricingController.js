// BookMyTurf/server/src/controllers/pricingController.js
import mongoose from 'mongoose';
import { Court } from '../models/Court.js';
import { Venue } from '../models/Venue.js';
import { PricingRule } from '../models/PricingRule.js';
import { buildDaySlots, overlaps } from '../services/pricingService.js';
import { dateSchema } from '../validators/pricingSchemas.js';
import { ApiError } from '../utils/apiError.js';
import { sendSuccess } from '../utils/apiResponse.js';

function checkId(id) {
  if (!mongoose.isObjectIdOrHexString(id)) throw new ApiError(400, 'Invalid id');
  return id;
}

export async function getPricing(req, res) {
  const date = dateSchema.safeParse(req.query.date);
  if (!date.success) throw new ApiError(400, 'Choose a valid date');

  const court = await Court.findOne({ _id: checkId(req.params.id), organizationId: req.organizationId })
    .select('name venueId basePricePaise')
    .lean();
  if (!court) throw new ApiError(404, 'Court not found');

  const [venue, rules] = await Promise.all([
    Venue.findById(court.venueId).select('openHour closeHour').lean(),
    PricingRule.find({ courtId: court._id })
      .select('dayType startHour endHour pricePaise')
      .sort({ dayType: 1, startHour: 1 })
      .lean(),
  ]);

  const slots = buildDaySlots({ ...venue, basePricePaise: court.basePricePaise, rules, date: date.data });
  sendSuccess(res, { data: { court, rules, slots } });
}

export async function createRule(req, res) {
  const courtId = checkId(req.params.id);
  const { organizationId } = req;
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      // Writing to the court first makes parallel rule requests conflict and retry
      const court = await Court.findOneAndUpdate(
        { _id: courtId, organizationId },
        { $set: { updatedAt: new Date() } },
        { session }
      ).select('venueId').lean();
      if (!court) throw new ApiError(404, 'Court not found');

      const venue = await Venue.findById(court.venueId).select('openHour closeHour').session(session).lean();
      if (req.body.startHour < venue.openHour || req.body.endHour > venue.closeHour) {
        throw new ApiError(400, 'Rule must be within turf opening hours');
      }

      const existing = await PricingRule.find({ courtId, dayType: req.body.dayType })
        .select('startHour endHour')
        .session(session)
        .lean();
      if (existing.some((rule) => overlaps(rule, req.body))) {
        throw new ApiError(409, 'This overlaps another rule');
      }

      await PricingRule.create([{ ...req.body, courtId, organizationId }], { session });
    });
  } finally {
    await session.endSession();
  }

  sendSuccess(res, { status: 201, message: 'Price rule added' });
}

export async function deleteRule(req, res) {
  const rule = await PricingRule.findOneAndDelete({
    _id: checkId(req.params.id),
    organizationId: req.organizationId,
  }).lean();
  if (!rule) throw new ApiError(404, 'Rule not found');
  sendSuccess(res, { message: 'Price rule deleted' });
}