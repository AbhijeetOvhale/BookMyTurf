// BookMyTurf/client/src/pages/player/TurfDetailPage.jsx
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import SlotGrid from '../../components/slots/SlotGrid.jsx';
import { api, getErrorMessage } from '../../api/axiosClient.js';

export default function TurfDetailPage() {
  const { venueId } = useParams();
  const [date, setDate] = useState('');
  const [result, setResult] = useState({});
  const key = `${venueId}-${date}`;
  const loading = result.key !== key;

  useEffect(() => {
    let ignore = false;
    api.get(`/turfs/${venueId}/slots`, { params: { date: date || undefined } })
      .then(({ data }) => !ignore && setResult({ key, data: data.data }))
      .catch((err) => !ignore && setResult((old) => ({ key, data: old.data, error: getErrorMessage(err) })));
    return () => { ignore = true; };
  }, [venueId, date, key]);

  const { data, error } = result;

  return (
    <main className="mx-auto max-w-4xl space-y-4 p-4">
      <Link to="/turfs" className="text-brand">← All turfs</Link>
      {loading && <p>Loading...</p>}
      {!loading && error && <p role="alert" className="text-error">{error}</p>}

      {data && (
        <>
          <h1 className="break-words text-2xl font-bold text-brand">{data.venue.name}</h1>
          <p className="break-words text-ink-secondary">
            {data.venue.address}, {data.venue.area}, {data.venue.city}
          </p>
          <label className="block font-medium">
            Date
            <input type="date" value={date || data.date} min={data.minDate} max={data.maxDate}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1 block rounded-lg border border-subtle bg-card px-3 py-2" />
          </label>
          {!loading && !error && data.courts.map((court) => (
            <section key={court._id} className="space-y-2">
              <h2 className="font-semibold">{court.name} · {court.sport}</h2>
              <SlotGrid slots={court.slots} />
            </section>
          ))}
        </>
      )}
    </main>
  );
}