// BookMyTurf/client/src/components/slots/SlotGrid.jsx
const time = (hour) => `${String(hour).padStart(2, '0')}:00`;

export default function SlotGrid({ slots }) {
  if (!slots.length) return <p className="text-ink-secondary">No slots left for this date.</p>;

  return (
    <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
      {slots.map((slot) => (
        <li key={slot.hour} className="rounded-lg border-2 border-slot-available bg-card p-2 text-center">
          <p className="font-semibold">{time(slot.hour)}</p>
          <p className="text-sm">₹{slot.pricePaise / 100}</p>
          <p className="text-xs text-brand">Available</p>
        </li>
      ))}
    </ul>
  );
}