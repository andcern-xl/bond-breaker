// Dates are whole days in UTC, so daylight saving and time zones never shift a count.
const DAY = 864e5;

// Singapore public holidays that fall on a weekday, including the Monday after a Sunday holiday.
// Source: mom.gov.sg/employment-practices/public-holidays, read 26 Dec 2026. MOM has published up to 2027.
export const HOLIDAYS_FROM = "2025-01-01";
export const HOLIDAYS_TO = "2027-12-31";
const HOLIDAYS = new Set([
  "2025-01-01", "2025-01-29", "2025-01-30", "2025-03-31", "2025-04-18", "2025-05-01", "2025-05-12", "2025-10-20", "2025-12-25",
  "2026-01-01", "2026-02-17", "2026-02-18", "2026-04-03", "2026-05-01", "2026-05-27", "2026-06-01", "2026-08-10", "2026-11-09", "2026-12-25",
  "2027-01-01", "2027-02-08", "2027-03-10", "2027-03-26", "2027-05-17", "2027-05-20", "2027-08-09", "2027-10-28",
]);

export function parseDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s || "")) return null;
  const t = Date.parse(s + "T00:00:00Z");
  if (Number.isNaN(t) || iso(t) !== s) return null;
  const y = +s.slice(0, 4);
  return y >= 1990 && y <= 2100 ? t : null;
}
export const iso = (t) => new Date(t).toISOString().slice(0, 10);

export function parseAmount(s) {
  const c = String(s ?? "").trim().replace(/^S?\$/i, "").replace(/[\s,]/g, "");
  return /^(\d+\.?\d*|\.\d+)$/.test(c) ? Number(c) : null;
}

export function addMonths(t, n) {
  const d = new Date(t), day = d.getUTCDate();
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n + 1, 0)).getUTCDate();
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, Math.min(day, last));
}

export function timeBetween(from, to) {
  if (to <= from) return { years: 0, months: 0, days: 0 };
  let n = 0;
  while (addMonths(from, n + 1) <= to) n++;
  return { years: Math.floor(n / 12), months: n % 12, days: Math.round((to - addMonths(from, n)) / DAY) };
}

// Counts the days after `from`, up to and including `to`.
export function workingDays(from, to) {
  let n = 0;
  for (let t = from + DAY; t <= to; t += DAY) {
    const w = new Date(t).getUTCDay();
    if (w !== 0 && w !== 6 && !HOLIDAYS.has(iso(t))) n++;
  }
  return n;
}

export function owedOn(amount, start, end, date) {
  const share = Math.min(1, Math.max(0, (end - date) / (end - start)));
  return amount * share;
}

// How far the money raised goes towards what is owed. Amounts are in whole cents, so nothing is lost to rounding.
export function funding(owed, raised) {
  const goal = Math.round(owed * 100), got = Math.round(raised * 100);
  const left = Math.max(0, goal - got);
  return {
    left: left / 100,
    extra: Math.max(0, got - goal) / 100,
    pct: goal === 0 ? 100 : left === 0 ? 100 : Math.min(99.9, (got / goal) * 100),
    people: [50, 100, 500].map((each) => ({ each, count: Math.ceil(left / (each * 100)) })),
  };
}

export function calculate({ amount, start, end, leaving, leavePerYear = 0, otherLeave = 0 }) {
  const total = Math.round((end - start) / DAY);
  const from = Math.max(start, leaving);
  const daysLeft = Math.max(0, Math.round((end - from) / DAY));
  const work = workingDays(from, end);
  const leave = Math.min(work, Math.round((leavePerYear * daysLeft) / 365.25) + otherLeave);
  return {
    status: leaving >= end ? "done" : leaving < start ? "before" : "serving",
    owed: owedOn(amount, start, end, leaving),
    perDay: amount / total,
    servedPct: ((total - daysLeft) / total) * 100,
    daysLeft,
    left: timeBetween(from, end),
    workingDays: work,
    leave,
    afterLeave: work - leave,
    holidaysMissing: iso(end) > HOLIDAYS_TO || iso(from) < HOLIDAYS_FROM,
    later: [3, 6, 12]
      .map((months) => ({ months, date: addMonths(from, months) }))
      .filter((r) => leaving >= start && r.date < end)
      .map((r) => ({ ...r, owed: owedOn(amount, start, end, r.date) })),
  };
}
