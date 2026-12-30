// BookMyTurf/client/src/pages/owner/PricingPage.jsx
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import EntityForm from '../../components/common/EntityForm.jsx';
import { api, getErrorMessage } from '../../api/axiosClient.js';

const time = (hour) => `${String(hour).padStart(2, '0')}:00`;
const hours = (from, to) =>
  Array.from({ length: to - from + 1 }, (_, i) => [String(from + i), time(from + i)]);

const FIELDS = [
  { name: 'dayType', label: 'Days', options: [['WEEKDAY', 'Weekdays'], ['WEEKEND', 'Weekends']] },
  { name: 'startHour', label: 'From', options: hours(0, 23) },
  { name: 'endHour', label: 'To', options: hours(1, 24) },
  { name: 'price', label: 'Price per hour (₹)', type: 'number', min: 1, max: 100000, step: '0.01' },
];

const INITIAL = { dayType: 'WEEKDAY', startHour: '18', endHour: '22', price: '' };

export default function PricingPage() {
  const { courtId } = useParams();
  const [date, setDate] = useState(() => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }));
  const [version, setVersion] = useState(0);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const url = `/venues/courts/${courtId}/pricing`;
  const reload = () => setVersion((v) => v + 1);

  useEffect(() => {
    if (!date) return;
    let ignore = false;
    api.get(url, { params: { date } })
      .then((res) => { if (!ignore) { setData(res.data.data); setError(''); } })
      .catch((err) => !ignore && setError(getErrorMessage(err)));
    return () => { ignore = true; };
  }, [url, date, version]);

  const addRule = async ({ dayType, startHour, endHour, price }) => {
    await api.post(url, {
      dayType,
      startHour: Number(startHour),
      endHour: Number(endHour),
      pricePaise: Math.round(Number(price) * 100),
    });
    reload();
  };

  const removeRule = async (id) => {
    if (!window.confirm('Delete this price rule?')) return;
    try {
      await api.delete(`/venues/pricing-rules/${id}`);
      reload();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <Link to="/owner/turfs" className="text-brand">← My turfs</Link>
      <h1 className="text-2xl font-bold text-brand">Pricing{data && ` · ${data.court.name}`}</h1>
      {error && <p role="alert" className="rounded-lg bg-error-soft p-3 text-error">{error}</p>}
      {!data && !error && <p>Loading...</p>}

      {data && (
        <>
          <p>Base price: ₹{data.court.basePricePaise / 100}/hr</p>
          <EntityForm key={version} fields={FIELDS} initial={INITIAL} onSubmit={addRule} onCancel={reload} />

          {data.rules.map((rule) => (
            <div key={rule._id} className="flex justify-between gap-2 rounded-lg border border-subtle bg-card p-3">
              <p>
                {rule.dayType === 'WEEKEND' ? 'Weekends' : 'Weekdays'} · {time(rule.startHour)}–{time(rule.endHour)} · ₹{rule.pricePaise / 100}
              </p>
              <button onClick={() => removeRule(rule._id)} className="text-error">Delete</button>
            </div>
          ))}

          <label className="block font-medium">
            Preview prices for
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
              className="mt-1 block rounded-lg border border-subtle bg-card px-3 py-2" />
          </label>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {data.slots.map((slot) => (
              <div key={slot.hour} className="rounded-lg border border-subtle bg-card p-2 text-center">
                <p className="font-semibold">{time(slot.hour)}</p>
                <p className="text-sm">₹{slot.pricePaise / 100}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}