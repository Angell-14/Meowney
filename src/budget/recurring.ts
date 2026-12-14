import type { Entry, Recurring } from '../db/schema';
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

export type NewEntry = Omit<Entry, 'id' | 'createdAt' | 'updatedAt'>;

/** Occurrences in [from, to] that have no entry yet and weren't deliberately deleted. */
export function dueOccurrences(rec: Recurring[], entries: Entry[], from: DayKey, to: DayKey): NewEntry[] {
  const have = new Set(entries.filter((e) => e.recurringId).map((e) => `${e.recurringId}|${e.date}`));
  const out: NewEntry[] = [];
  for (const r of rec) {
    for (const date of occurrenceDates(r, from, to)) {
      if (have.has(`${r.id}|${date}`) || r.skippedDates.includes(date)) continue;
      out.push({ type: r.type, amount: r.amount, categoryId: r.categoryId, note: r.note, date, isFixed: r.isFixed, isSalary: false, recurringId: r.id });
    }
  }
  return out;
}
