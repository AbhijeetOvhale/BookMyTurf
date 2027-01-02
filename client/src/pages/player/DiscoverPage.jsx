// BookMyTurf/client/src/pages/player/DiscoverPage.jsx
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { api, getErrorMessage } from '../../api/axiosClient.js';

const INPUT = 'rounded-lg border border-subtle bg-card px-3 py-2.5 text-base';

export default function DiscoverPage() {
  const [params, setParams] = useSearchParams();
  const [result, setResult] = useState({});
  const query = params.toString();
  const page = Number(params.get('page')) || 1;
  const loading = result.query !== query;

  useEffect(() => {
    let ignore = false;
    api.get(`/turfs?${query}`)
      .then(({ data }) => !ignore && setResult({ query, ...data.data }))
      .catch((err) => !ignore && setResult({ query, items: [], error: getErrorMessage(err) }));
    return () => { ignore = true; };
  }, [query]);

  const search = (e) => {
    e.preventDefault();
    const entries = [...new FormData(e.target)].filter(([, value]) => value.trim());
    setParams(new URLSearchParams(entries));
  };

  const goTo = (next) => setParams({ ...Object.fromEntries(params), page: String(next) });

  return (
    <main className="mx-auto max-w-4xl space-y-4 p-4">
      <Link to="/" className="text-brand">← Home</Link>
      <h1 className="text-2xl font-bold text-brand">Find a turf</h1>

      <form key={query} onSubmit={search} className="grid gap-2 sm:grid-cols-4">
        <input name="city" aria-label="City" placeholder="City" maxLength={50}
          defaultValue={params.get('city') ?? ''} className={INPUT} />
        <input name="area" aria-label="Area" placeholder="Area" maxLength={50}
          defaultValue={params.get('area') ?? ''} className={INPUT} />
        <select name="sport" aria-label="Sport" defaultValue={params.get('sport') ?? ''} className={INPUT}>
          <option value="">All sports</option>
          <option value="FOOTBALL">Football</option>
          <option value="CRICKET">Cricket</option>
          <option value="BADMINTON">Badminton</option>
          <option value="TENNIS">Tennis</option>
        </select>
        <button className="rounded-lg bg-brand py-2.5 font-semibold text-white">Search</button>
      </form>

      {loading && <p>Loading...</p>}
      {!loading && result.error && <p role="alert" className="text-error">{result.error}</p>}
      {!loading && !result.error && result.items.length === 0 && <p>No turfs found.</p>}

      <div className="grid gap-3 sm:grid-cols-2">
        {!loading && result.items.map((turf) => (
          <Link key={turf._id} to={`/turfs/${turf._id}`}
            className="break-words rounded-xl border border-subtle bg-card p-4">
            <h2 className="text-lg font-semibold">{turf.name}</h2>
            <p className="text-sm text-ink-secondary">{turf.area}, {turf.city}</p>
          </Link>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <button disabled={page <= 1} onClick={() => goTo(page - 1)} className="p-2 disabled:opacity-40">Previous</button>
        <span>Page {page} of {result.totalPages ?? 1}</span>
        <button disabled={page >= (result.totalPages ?? 1)} onClick={() => goTo(page + 1)} className="p-2 disabled:opacity-40">Next</button>
      </div>
    </main>
  );
}