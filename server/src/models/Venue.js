// BookMyTurf/server/src/models/Venue.js
import mongoose from 'mongoose';

const venueSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    name: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    area: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    openHour: { type: Number, required: true, min: 0, max: 23 },
    closeHour: { type: Number, required: true, min: 1, max: 24 },
  },
  { timestamps: true }
);

venueSchema.index({ organizationId: 1, name: 1 }, { unique: true });
venueSchema.index({ city: 1, area: 1 });

export const Venue = mongoose.model('Venue', venueSchema);