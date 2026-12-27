// BookMyTurf/server/src/scripts/seedAdmin.js
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { z } from 'zod';
import { connectDb } from '../config/db.js';
import { User } from '../models/User.js';
import { USER_ROLES } from '../constants/roles.js';

const admin = z
  .object({ ADMIN_EMAIL: z.email(), ADMIN_PASSWORD: z.string().min(12).max(72) })
  .parse(process.env);

await connectDb();

const email = admin.ADMIN_EMAIL.toLowerCase();

if (await User.exists({ email })) {
  console.log('A user with this email already exists. Nothing changed.');
} else {
  await User.create({
    name: 'Super Admin',
    email,
    passwordHash: await bcrypt.hash(admin.ADMIN_PASSWORD, 12),
    role: USER_ROLES.SUPER_ADMIN,
  });
  console.log('Super admin created');
}

await mongoose.disconnect();