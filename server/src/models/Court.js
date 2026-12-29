// BookMyTurf/server/src/models/Court.js
import mongoose from 'mongoose';
import { SPORTS } from '../constants/sports.js';

const courtSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    venueId: { type: mongoose.Schema.Types.ObjectId, ref: 'Venue', required: true },
    name: { type: String, required: true, trim: true },
    sport: { type: String, enum: SPORTS, required: true },
    basePricePaise: { type: Number, required: true, min: 100 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

courtSchema.index({ venueId: 1, name: 1 }, { unique: true });

export const Court = mongoose.model('Court', courtSchema);