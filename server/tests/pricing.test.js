// BookMyTurf/server/tests/pricing.test.js
import { describe, it, expect } from 'vitest';
import { getSlotPrice, overlaps, buildDaySlots } from '../src/services/pricingService.js';

const rules = [
  { dayType: 'WEEKDAY', startHour: 18, endHour: 22, pricePaise: 150000 },
  { dayType: 'WEEKEND', startHour: 6, endHour: 23, pricePaise: 180000 },
];
const price = (date, hour) => getSlotPrice({ basePricePaise: 100000, rules, date, hour });

describe('pricing', () => {
  it('applies weekday peak from start up to, not including, end', () => {
    expect(price('2027-01-04', 17)).toBe(100000);
    expect(price('2027-01-04', 18)).toBe(150000);
    expect(price('2027-01-04', 22)).toBe(100000);
  });

  it('applies the weekend price on Saturday', () => {
    expect(price('2027-01-02', 10)).toBe(180000);
  });

  it('allows touching rules but detects overlap', () => {
    expect(overlaps(rules[0], { startHour: 22, endHour: 23 })).toBe(false);
    expect(overlaps(rules[0], { startHour: 21, endHour: 23 })).toBe(true);
  });

  it('builds one slot per open hour', () => {
    const slots = buildDaySlots({ openHour: 6, closeHour: 10, basePricePaise: 100000, rules: [], date: '2027-01-04' });
    expect(slots).toHaveLength(4);
  });
});