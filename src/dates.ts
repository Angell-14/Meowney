/** Local calendar days as YYYY-MM-DD. Never UTC maths for day keys. */
export type DayKey = string;

const pad = (n: number) => String(n).padStart(2, '0');
const fromParts = (y: number, m: number, d: number): DayKey => `${y}-${pad(m)}-${pad(d)}`;
function toDate(d: DayKey): Date {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y, m - 1, day, 12); // noon avoids DST edges
}
const fromDate = (dt: Date): DayKey => fromParts(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());

export const todayKey = (now: Date = new Date()): DayKey => fromDate(now);

export function addDays(d: DayKey, n: number): DayKey {
  const dt = toDate(d);
  dt.setDate(dt.getDate() + n);
  return fromDate(dt);
}

export const diffDays = (a: DayKey, b: DayKey): number => Math.round((toDate(b).getTime() - toDate(a).getTime()) / 86400000);

export function mondayOf(d: DayKey): DayKey {
  const wd = (toDate(d).getDay() + 6) % 7; // Monday = 0
  return addDays(d, -wd);
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export const dayOfMonthClamped = (year: number, month: number, day: number): DayKey =>
  fromParts(year, month, Math.min(day, daysInMonth(year, month)));

export function plannedEndFor(salaryDate: DayKey): DayKey {
  const [y, m] = salaryDate.split('-').map(Number);
  return m === 12 ? fromParts(y + 1, 1, 5) : fromParts(y, m + 1, 5);
}

const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const WDL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const weekdayShort = (d: DayKey) => WD[toDate(d).getDay()];
export const formatDayShort = (d: DayKey) => `${toDate(d).getDate()} ${MON[toDate(d).getMonth()]}`;
export const formatDayLong = (d: DayKey) => `${WDL[toDate(d).getDay()]}, ${formatDayShort(d)}`;
export const monthShort = (d: DayKey) => MON[toDate(d).getMonth()];

export function greeting(now: Date): 'Good morning' | 'Good afternoon' | 'Good evening' {
  const h = now.getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export const ymd = (d: DayKey) => d.split('-').map(Number) as [number, number, number];
