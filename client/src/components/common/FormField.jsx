// BookMyTurf/client/src/components/common/FormField.jsx
import { useState } from 'react';

export default function FormField({ label, name, type = 'text', error, ...props }) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';

  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium">{label}</label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={isPassword && visible ? 'text' : type}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          className={`w-full rounded-lg border bg-card px-3 py-2.5 text-base outline-brand ${
            error ? 'border-error' : 'border-subtle'
          } ${isPassword ? 'pr-16' : ''}`}
          {...props}
        />
        {isPassword && (
          <button type="button" onClick={() => setVisible(!visible)}
            className="absolute inset-y-0 right-0 px-3 text-sm text-brand">
            {visible ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {error && <p id={`${name}-error`} className="mt-1 text-sm text-error">{error}</p>}
    </div>
  );
}