// BookMyTurf/client/src/validators/authSchemas.js
import { z } from 'zod';

export const PASSWORD_RULES = [
  ['8+ characters', /.{8,}/],
  ['One capital letter', /[A-Z]/],
  ['One small letter', /[a-z]/],
  ['One digit', /\d/],
  ['One special symbol', /[^A-Za-z0-9\s]/],
  ['No spaces', /^\S+$/],
];

const email = z.string().trim().pipe(z.email('Enter a valid email'));

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(60)
    .regex(/^[A-Za-z]+( [A-Za-z]+)*$/, 'Only letters and single spaces allowed'),
  email,
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  password: z.string().max(72, 'Password is too long')
    .refine((v) => PASSWORD_RULES.every(([, rule]) => rule.test(v)), 'Password is not strong enough'),
});

const loginSchema = z.object({ email, password: z.string().min(1, 'Enter your password') });

function collect(schema, values) {
  const errors = {};
  for (const issue of schema.safeParse(values).error?.issues ?? []) {
    errors[issue.path[0]] ??= issue.message;
  }
  return errors;
}

export const validateLogin = (values) => collect(loginSchema, values);

export function validateRegister(values) {
  const errors = collect(registerSchema, values);
  if (values.role === 'TURF_OWNER' && values.organizationName.trim().length < 2) {
    errors.organizationName = 'Enter your organization name';
  }
  if (values.password !== values.confirmPassword) errors.confirmPassword = 'Passwords do not match';
  return errors;
}