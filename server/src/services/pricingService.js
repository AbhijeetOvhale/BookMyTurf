// BookMyTurf/server/src/services/pricingService.js
export function getDayType(date) {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  return day === 0 || day === 6 ? 'WEEKEND' : 'WEEKDAY';
}

export const overlaps = (a, b) => a.startHour < b.endHour && b.startHour < a.endHour;

export function getSlotPrice({ basePricePaise, rules, date, hour }) {
  const dayType = getDayType(date);
  const rule = rules.find((r) => r.dayType === dayType && hour >= r.startHour && hour < r.endHour);
  return rule ? rule.pricePaise : basePricePaise;
}

export function buildDaySlots({ openHour, closeHour, basePricePaise, rules, date }) {
  return Array.from({ length: closeHour - openHour }, (_, index) => {
    const hour = openHour + index;
    return { hour, pricePaise: getSlotPrice({ basePricePaise, rules, date, hour }) };
  });
}