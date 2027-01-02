// BookMyTurf/client/src/pages/auth/LoginPage.jsx
import { useState } from 'react';
import { Link } from 'react-router';
import FormField from '../../components/common/FormField.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { getErrorMessage } from '../../api/axiosClient.js';
import { validateLogin } from '../../validators/authSchemas.js';

export default function LoginPage() {
  const { login } = useAuth();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  const onChange = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validateLogin(values);
    setErrors(found);
    setServerError('');
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      await login(values);
    } catch (error) {
      setServerError(getErrorMessage(error));
      setBusy(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center p-4">
      <form onSubmit={onSubmit} noValidate
        className="w-full max-w-md space-y-4 rounded-xl border border-subtle bg-card p-6">
        <h1 className="text-2xl font-bold text-brand">Log in to BookMyTurf</h1>
        {serverError && <p role="alert" className="rounded-lg bg-error-soft p-3 text-sm text-error">{serverError}</p>}
        <FormField label="Email" name="email" type="email" autoComplete="email"
          value={values.email} onChange={onChange} error={errors.email} />
        <FormField label="Password" name="password" type="password" autoComplete="current-password"
          value={values.password} onChange={onChange} error={errors.password} />
        <button disabled={busy}
          className="w-full rounded-lg bg-brand py-2.5 font-semibold text-white hover:bg-brand-hover disabled:opacity-60">
          {busy ? 'Logging in...' : 'Log in'}
        </button>
        <Link to="/turfs" className="mt-4 block text-center font-medium text-brand">Browse turfs</Link>
        <p className="text-center text-sm">
          New here? <Link to="/register" className="font-medium text-brand">Create an account</Link>
        </p>
      </form>
    </main>
  );
}