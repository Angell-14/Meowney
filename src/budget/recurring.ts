import type { Recurring } from '../db/schema';
import { dayOfMonthClamped, ymd, type DayKey } from '../dates';

/** Dates (inclusive range) on which an active recurring item falls, clamped to month length. */
export function occurrenceDates(rec: Recurring, from: DayKey, to: DayKey): DayKey[] {
  if (!rec.active) return [];
  const lo = from > rec.startDate ? from : rec.startDate;
  if (lo > to) return [];
  const out: DayKey[] = [];
  let [y, m] = ymd(lo);
  const [ty, tm] = ymd(to);
  while (y < ty || (y === ty && m <= tm)) {
    const d = dayOfMonthClamped(y, m, rec.dayOfMonth);
    if (d >= lo && d <= to) out.push(d);
    m += 1;
    if (m > 12) { m = 1; y += 1; }
  }
  return out;
}
