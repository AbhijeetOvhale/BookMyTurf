// BookMyTurf/client/src/components/common/EntityForm.jsx
import { useState } from 'react';
import FormField from './FormField.jsx';
import { getErrorMessage } from '../../api/axiosClient.js';

export default function EntityForm({ fields, initial, onSubmit, onCancel }) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const change = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSubmit(values);
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-lg bg-muted p-3">
      {error && <p role="alert" className="text-sm text-error">{error}</p>}
      {fields.map(({ options, ...field }) => options ? (
        <label key={field.name} className="block text-sm font-medium">
          {field.label}
          <select name={field.name} value={values[field.name]} onChange={change}
            className="mt-1 w-full rounded-lg border border-subtle bg-card px-3 py-2.5 text-base">
            {options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      ) : (
        <FormField key={field.name} required {...field} value={values[field.name]} onChange={change} />
      ))}
      <div className="flex gap-2">
        <button disabled={busy} className="rounded-lg bg-brand px-4 py-2 font-semibold text-white disabled:opacity-60">
          {busy ? 'Saving...' : 'Save'}
        </button>
        <button type="button" onClick={onCancel} className="rounded-lg border border-subtle bg-card px-4 py-2">
          Cancel
        </button>
      </div>
    </form>
  );
}