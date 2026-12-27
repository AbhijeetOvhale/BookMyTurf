// BookMyTurf/server/src/models/Organization.js
import mongoose from 'mongoose';
import { ORG_STATUS } from '../constants/roles.js';

const organizationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: { type: String, enum: Object.values(ORG_STATUS), default: ORG_STATUS.PENDING },
  },
  { timestamps: true }
);

export const Organization = mongoose.model('Organization', organizationSchema);