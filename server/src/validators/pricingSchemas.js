// BookMyTurf/server/src/validators/pricingSchemas.js
import { z } from 'zod';

export const pricingRuleSchema = z
  .object({
    dayType: z.enum(['WEEKDAY', 'WEEKEND']),
    startHour: z.number().int().min(0).max(23),
    endHour: z.number().int().min(1).max(24),
    pricePaise: z.number().int().min(100).max(10000000),
  })
  .refine((rule) => rule.endHour > rule.startHour, {
    message: 'End time must be after start time',
    path: ['endHour'],
  });

export const dateSchema = z.iso.date();