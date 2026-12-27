// BookMyTurf/server/src/validators/authSchemas.js
import { z } from 'zod';
import { USER_ROLES } from '../constants/roles.js';

const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email'));

export const registerSchema = z
  .object({
    name: z.string().trim().min(2).max(60)
      .regex(/^[A-Za-z]+( [A-Za-z]+)*$/, 'Only letters and single spaces allowed'),
    email,
    phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
    password: z.string()
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{8,}$/, 'Password is not strong enough')
      .refine((value) => Buffer.byteLength(value) <= 72, 'Password is too long'),
    role: z.enum([USER_ROLES.PLAYER, USER_ROLES.TURF_OWNER]),
    organizationName: z.string().trim().min(2).max(80).optional(),
  })
  .refine((data) => data.role !== USER_ROLES.TURF_OWNER || data.organizationName, {
    message: 'Organization name is required',
    path: ['organizationName'],
  });

export const loginSchema = z.object({ email, password: z.string().min(1).max(200) });