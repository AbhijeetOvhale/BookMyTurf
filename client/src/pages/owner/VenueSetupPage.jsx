// BookMyTurf/client/src/pages/owner/VenueSetupPage.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import EntityForm from '../../components/common/EntityForm.jsx';
import { api, getErrorMessage } from '../../api/axiosClient.js';

const time = (hour) => `${String(hour).padStart(2, '0')}:00`;
const hours = (from, to) =>
  Array.from({ length: to - from + 1 }, (_, i) => [String(from + i), time(from + i)]);

const VENUE_FIELDS = [
  { name: 'name', label: 'Turf name', minLength: 2, maxLength: 80 },
  { name: 'city', label: 'City', minLength: 2, maxLength: 50 },
  { name: 'area', label: 'Area', minLength: 2, maxLength: 50 },
  { name: 'address', label: 'Address', minLength: 5, maxLength: 200 },
  { name: 'openHour', label: 'Opens at', options: hours(0, 23) },
  { name: 'closeHour', label: 'Closes at', options: hours(1, 24) },
];

const COURT_FIELDS = [
  { name: 'name', label: 'Court name', maxLength: 40 },
  { name: 'sport', label: 'Sport', options: [
    ['FOOTBALL', 'Football'], ['CRICKET', 'Cricket'], ['BADMINTON', 'Badminton'], ['TENNIS', 'Tennis'],
  ] },
  { name: 'price', label: 'Base price per hour (₹)', type: 'number', min: 1, max: 100000, step: '0.01' },
  { name: 'isActive', label: 'Status', options: [['true', 'Active'], ['false', 'Inactive']] },
];

const venueValues = (v) => ({
  name: v?.name ?? '', city: v?.city ?? '', area: v?.area ?? '', address: v?.address ?? '',
  openHour: String(v?.openHour ?? 6), closeHour: String(v?.closeHour ?? 23),
});

const courtValues = (c) => ({
  name: c?.name ?? '', sport: c?.sport ?? 'FOOTBALL',
  price: c ? String(c.basePricePaise / 100) : '', isActive: String(c?.isActive ?? true),
});

const toVenue = (v) => ({ ...v, openHour: Number(v.openHour), closeHour: Number(v.closeHour) });
const toCourt = ({ price, isActive, ...rest }) => ({
  ...rest, basePricePaise: Math.round(Number(price) * 100), isActive: isActive === 'true',
});

export default function VenueSetupPage() {
  const [venues, setVenues] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let ignore = false;
    api.get('/venues')
      .then(({ data }) => !ignore && setVenues(data.data))
      .catch((err) => !ignore && setError(getErrorMessage(err)));
    return () => { ignore = true; };
  }, [version]);

  const save = async (method, url, body) => {
    await api[method](url, body);
    setEditing('');
    setVersion((v) => v + 1);
  };

  const form = (key, fields, initial, onSubmit) => editing === key && (
    <EntityForm key={key} fields={fields} initial={initial} onSubmit={onSubmit} onCancel={() => setEditing('')} />
  );

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <Link to="/" className="text-brand">← Home</Link>
      <h1 className="text-2xl font-bold text-brand">My turfs</h1>
      {error && <p role="alert" className="rounded-lg bg-error-soft p-3 text-error">{error}</p>}
      {!error && !venues && <p>Loading...</p>}

      {venues && (
        <>
          <button onClick={() => setEditing('new')} className="rounded-lg bg-brand px-4 py-2 font-semibold text-white">
            Add turf
          </button>
          {form('new', VENUE_FIELDS, venueValues(), (v) => save('post', '/venues', toVenue(v)))}
          {venues.length === 0 && <p>No turfs yet.</p>}
        </>
      )}

      {venues?.map((venue) => (
        <article key={venue._id} className="space-y-3 rounded-xl border border-subtle bg-card p-4">
          <h2 className="break-words text-lg font-semibold">{venue.name}</h2>
          <p className="break-words text-sm text-ink-secondary">
            {venue.address}, {venue.area}, {venue.city} · {time(venue.openHour)}–{time(venue.closeHour)}
          </p>
          <div className="flex gap-4 font-medium text-brand">
            <button onClick={() => setEditing(venue._id)}>Edit turf</button>
            <button onClick={() => setEditing(`add-${venue._id}`)}>Add court</button>
          </div>
          {form(venue._id, VENUE_FIELDS, venueValues(venue), (v) => save('put', `/venues/${venue._id}`, toVenue(v)))}
          {form(`add-${venue._id}`, COURT_FIELDS, courtValues(),
            (v) => save('post', `/venues/${venue._id}/courts`, toCourt(v)))}
          {venue.courts.map((court) => (
            <div key={court._id} className="space-y-2 border-t border-subtle pt-2">
              <div className="flex justify-between gap-2">
                <p className="min-w-0 break-words">
                  {court.name} · {court.sport} · ₹{court.basePricePaise / 100}/hr
                  {!court.isActive && ' · Inactive'}
                </p>
                <Link to={`/owner/courts/${court._id}/pricing`} className="font-medium text-brand">Pricing</Link>
                <button onClick={() => setEditing(court._id)} className="font-medium text-brand">Edit</button>
              </div>
              {form(court._id, COURT_FIELDS, courtValues(court),
                (v) => save('put', `/venues/courts/${court._id}`, toCourt(v)))}
            </div>
          ))}
        </article>
      ))}
    </main>
  );
}