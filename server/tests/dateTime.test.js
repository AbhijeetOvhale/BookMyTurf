// BookMyTurf/server/tests/dateTime.test.js
import { describe, it, expect } from 'vitest';
import { getIstNow, addDays } from '../src/utils/dateTime.js';

describe('dateTime', () => {
  it('moves to the next day in IST', () => {
    expect(getIstNow(new Date('2027-01-01T20:00:00Z'))).toEqual({ date: '2027-01-02', hour: 1 });
  });

  it('adds days across a month end', () => {
    expect(addDays('2027-01-25', 14)).toBe('2027-02-08');
  });
});