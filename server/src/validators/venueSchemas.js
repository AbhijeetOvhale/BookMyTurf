// BookMyTurf/server/src/validators/venueSchemas.js
import { z } from 'zod';
import { SPORTS } from '../constants/sports.js';

const text = (min, max) => z.string().trim().min(min).max(max);

export const venueSchema = z
  .object({
    name: text(2, 80),
    city: text(2, 50),
    area: text(2, 50),
    address: text(5, 200),
    openHour: z.number().int().min(0).max(23),
    closeHour: z.number().int().min(1).max(24),
  })
  .refine((v) => v.closeHour > v.openHour, {
    message: 'Closing time must be after opening time',
    path: ['closeHour'],
  });

export const courtSchema = z.object({
  name: text(1, 40),
  sport: z.enum(SPORTS),
  basePricePaise: z.number().int().min(100).max(10000000),
  isActive: z.boolean().default(true),
});