// BookMyTurf/client/src/App.jsx
import { useEffect, useState } from 'react';

export default function App() {
  const [status, setStatus] = useState('Checking server...');

  useEffect(() => {
    fetch('/api/health')
      .then((res) => {
        if (!res.ok) throw new Error('Health check failed');
        return res.json();
      })
      .then((body) => setStatus(`${body.message}. Database: ${body.data.database}`))
      .catch(() => setStatus('Server not reachable'));
  }, []);

  return (
    <main className="min-h-screen grid place-items-center p-4">
      <section className="w-full max-w-md rounded-xl border border-subtle bg-card p-6 text-center">
        <h1 className="text-2xl font-bold text-brand">BookMyTurf</h1>
        <p className="mt-2 text-ink-secondary">{status}</p>
      </section>
    </main>
  );
}