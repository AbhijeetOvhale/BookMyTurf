// BookMyTurf/server/src/utils/dateTime.js
const IST_OFFSET_MS = 330 * 60 * 1000;

export function getIstNow(now = new Date()) {
  const shifted = new Date(now.getTime() + IST_OFFSET_MS);
  return { date: shifted.toISOString().slice(0, 10), hour: shifted.getUTCHours() };
}

export function addDays(date, days) {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}