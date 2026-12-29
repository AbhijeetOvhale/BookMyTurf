// BookMyTurf/server/src/controllers/venueController.js
import mongoose from 'mongoose';
import { Venue } from '../models/Venue.js';
import { Court } from '../models/Court.js';
import { ApiError } from '../utils/apiError.js';
import { sendSuccess } from '../utils/apiResponse.js';

function checkId(id) {
  if (!mongoose.isObjectIdOrHexString(id)) throw new ApiError(400, 'Invalid id');
  return id;
}

const updateOptions = { returnDocument: 'after', runValidators: true };

export async function listVenues(req, res) {
  const where = { organizationId: req.organizationId };
  const [venues, courts] = await Promise.all([
    Venue.find(where).select('name city area address openHour closeHour').sort({ name: 1 }).lean(),
    Court.find(where).select('venueId name sport basePricePaise isActive').sort({ name: 1 }).lean(),
  ]);
  const data = venues.map((venue) => ({
    ...venue,
    courts: courts.filter((court) => String(court.venueId) === String(venue._id)),
  }));
  sendSuccess(res, { data });
}

export async function createVenue(req, res) {
  const venue = await Venue.create({ ...req.body, organizationId: req.organizationId });
  sendSuccess(res, { status: 201, message: 'Turf added', data: { id: venue._id } });
}

export async function updateVenue(req, res) {
  const venue = await Venue.findOneAndUpdate(
    { _id: checkId(req.params.id), organizationId: req.organizationId },
    req.body,
    updateOptions
  ).select('_id').lean();
  if (!venue) throw new ApiError(404, 'Turf not found');
  sendSuccess(res, { message: 'Turf updated' });
}

export async function createCourt(req, res) {
  const venue = await Venue.exists({ _id: checkId(req.params.id), organizationId: req.organizationId });
  if (!venue) throw new ApiError(404, 'Turf not found');
  const court = await Court.create({ ...req.body, venueId: venue._id, organizationId: req.organizationId });
  sendSuccess(res, { status: 201, message: 'Court added', data: { id: court._id } });
}

export async function updateCourt(req, res) {
  const court = await Court.findOneAndUpdate(
    { _id: checkId(req.params.id), organizationId: req.organizationId },
    req.body,
    updateOptions
  ).select('_id').lean();
  if (!court) throw new ApiError(404, 'Court not found');
  sendSuccess(res, { message: 'Court updated' });
}