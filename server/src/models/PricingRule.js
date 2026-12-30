// BookMyTurf/server/src/models/PricingRule.js
import mongoose from 'mongoose';

const pricingRuleSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    courtId: { type: mongoose.Schema.Types.ObjectId, ref: 'Court', required: true },
    dayType: { type: String, enum: ['WEEKDAY', 'WEEKEND'], required: true },
    startHour: { type: Number, required: true, min: 0, max: 23 },
    endHour: { type: Number, required: true, min: 1, max: 24 },
    pricePaise: { type: Number, required: true, min: 100 },
  },
  { timestamps: true }
);

pricingRuleSchema.index({ courtId: 1, dayType: 1, startHour: 1 }, { unique: true });

export const PricingRule = mongoose.model('PricingRule', pricingRuleSchema);