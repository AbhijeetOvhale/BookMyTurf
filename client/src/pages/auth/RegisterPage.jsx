// BookMyTurf/client/src/pages/auth/RegisterPage.jsx
import { useState } from 'react';
import { Link } from 'react-router';
import FormField from '../../components/common/FormField.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { getErrorMessage } from '../../api/axiosClient.js';
import { PASSWORD_RULES, validateRegister } from '../../validators/authSchemas.js';

const INITIAL = {
  role: 'PLAYER', name: '', email: '', phone: '',
  organizationName: '', password: '', confirmPassword: '',
};

const CLEAN = {
  name: (v) => v.replace(/[^A-Za-z ]/g, '').replace(/ {2,}/g, ' '),
  phone: (v) => v.replace(/^\+91/, '').replace(/\D/g, '').slice(0, 10),
};

export default function RegisterPage() {
  const { register } = useAuth();
  const [values, setValues] = useState(INITIAL);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);
  const errors = validateRegister(values);

  const field = (name) => ({
    name,
    value: values[name],
    error: submitted || touched[name] ? errors[name] : undefined,
    onChange: (e) => setValues({ ...values, [name]: CLEAN[name]?.(e.target.value) ?? e.target.value }),
    onBlur: () => setTouched((t) => ({ ...t, [name]: true })),
  });

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    setServerError('');
    if (Object.keys(errors).length) return;

    const { confirmPassword, organizationName, ...payload } = values;
    if (values.role === 'TURF_OWNER') payload.organizationName = organizationName;

    setBusy(true);
    try {
      await register(payload);
    } catch (error) {
      setServerError(getErrorMessage(error));
      setBusy(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center p-4">
      <form onSubmit={onSubmit} noValidate
        className="w-full max-w-md space-y-4 rounded-xl border border-subtle bg-card p-6">
        <h1 className="text-2xl font-bold text-brand">Create your account</h1>
        {serverError && <p role="alert" className="rounded-lg bg-error-soft p-3 text-sm text-error">{serverError}</p>}

        <label className="block text-sm font-medium">
          I am a
          <select value={values.role} onChange={(e) => setValues({ ...values, role: e.target.value })}
            className="mt-1 w-full rounded-lg border border-subtle bg-card px-3 py-2.5 text-base">
            <option value="PLAYER">Player</option>
            <option value="TURF_OWNER">Turf owner</option>
          </select>
        </label>

        <FormField label="Full name" autoComplete="name" {...field('name')} />
        <FormField label="Email" type="email" autoComplete="email" {...field('email')} />
        <FormField label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel-national" {...field('phone')} />
        {values.role === 'TURF_OWNER' && <FormField label="Organization name" {...field('organizationName')} />}
        <FormField label="Password" type="password" autoComplete="new-password" {...field('password')} />
        <ul className="grid grid-cols-2 gap-x-2 text-xs">
          {PASSWORD_RULES.map(([text, rule]) => (
            <li key={text} className={rule.test(values.password) ? 'text-brand' : 'text-ink-secondary'}>
              {rule.test(values.password) ? '✓' : '○'} {text}
            </li>
          ))}
        </ul>
        <FormField label="Confirm password" type="password" autoComplete="new-password" {...field('confirmPassword')} />

        <button disabled={busy}
          className="w-full rounded-lg bg-brand py-2.5 font-semibold text-white hover:bg-brand-hover disabled:opacity-60">
          {busy ? 'Creating account...' : 'Register'}
        </button>
        <p className="text-center text-sm">
          Have an account? <Link to="/login" className="font-medium text-brand">Log in</Link>
        </p>
      </form>
    </main>
  );
}