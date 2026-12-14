/** Turns parsed statement lines into a reviewable import, then saves it. */
import type { AppData, Entry } from '../db/schema';
import type { Store } from '../app/store';
import { uid } from '../db/db';
import { addDays, diffDays, type DayKey } from '../dates';
import { derivePeriods } from '../budget/engine';
import type { Txn } from './parse';
import { categorize, merchantOf } from './categorize';

export interface ImportRow { id: string; txn: Txn; merchant: string; categoryId: string; isBill: boolean; include: boolean; dup: boolean }
export interface ImportPlan {
  rows: ImportRow[]; credits: number; future: number;
  /** The "Before Meowney" guess to delete on import (null = keep it). */
  replaceLump: string | null;
  /** Present when the statement overlaps the guess; gapFrom..gapTo are days the statement doesn't reach. */
  lump?: { id: string; amount: number; statementEnds: DayKey; gapFrom?: DayKey; gapTo?: DayKey };
  /** Imported spends that fall in the pay period running today (they count toward this month's budget). */
  thisPeriod: { from: DayKey; count: number; total: number } | null;
}

const isLump = (e: Entry) => e.type === 'expense' && !e.recurringId && /^Before (Meowney|Tally)$/.test(e.note);

/**
 * Only spending comes in (your salary and income are already in the app). Anything that matches a spend already in
 * the app (same amount within 2 days) is marked as a duplicate and left out. Dates after today are left out.
 */
export function buildImport(txns: Txn[], data: AppData, today: DayKey): ImportPlan {
  const cats = new Set(data.categories.filter((c) => !c.archived).map((c) => c.id));
  // Spends already in the app. Bills the app booked (recurring) can sit days away from the real payment
  // (e.g. "not paid yet" at setup is booked on the setup day), so they match within 10 days.
  const existing = data.entries.filter((e) => e.type === 'expense' && !isLump(e))
    .map((e) => ({ date: e.date, amount: e.amount, booked: !!e.recurringId, used: false }));
  const exact = (txn: Txn) => existing.find((x) => !x.used && x.amount === txn.amount && Math.abs(diffDays(x.date, txn.date)) <= (x.booked ? 10 : 2));
  const near = (txn: Txn) => existing.find((x) => !x.used && !x.booked && x.date === txn.date && Math.abs(x.amount - txn.amount) <= Math.max(100, txn.amount * 0.05));
  let credits = 0, future = 0;
  const rows: ImportRow[] = [];
  const sorted = [...txns].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  for (const txn of sorted) {
    if (txn.kind === 'credit') { credits++; continue; }
    if (txn.date > today) { future++; continue; }
    const g = categorize(txn.description);
    const match = exact(txn) ?? near(txn);
    if (match) match.used = true;
    const categoryId = g.categoryId === 'bills' || cats.has(g.categoryId) ? g.categoryId : 'other';
    rows.push({ id: uid(), txn, merchant: merchantOf(txn.description), categoryId, isBill: g.isBill, include: !match, dup: !!match });
  }

  // This pay period: these spends count toward this month's budget.
  const periods = derivePeriods(data.entries).filter((p) => p.start <= today);
  const cur = periods[periods.length - 1];
  let thisPeriod: ImportPlan['thisPeriod'] = null;
  if (cur) {
    const inP = rows.filter((r) => r.include && r.txn.date >= cur.start);
    thisPeriod = { from: cur.start, count: inP.length, total: inP.reduce((t, r) => t + r.txn.amount, 0) };
  }

  // Real spends replace the rough "Before Meowney" guess, but only automatically when the statement
  // reaches the day before you started; otherwise days would go missing, so it's your call.
  const lump = data.entries.find(isLump);
  const first = data.settings.firstUseDate;
  const ends = sorted.filter((t) => t.date <= today).reduce<DayKey | null>((m, t) => (!m || t.date > m ? t.date : m), null);
  let info: ImportPlan['lump'];
  let replaceLump: string | null = null;
  if (lump && ends && rows.some((r) => r.include && r.txn.date >= lump.date && (!first || r.txn.date < first))) {
    const lastNeeded = first ? addDays(first, -1) : today;
    if (ends >= lastNeeded) { replaceLump = lump.id; info = { id: lump.id, amount: lump.amount, statementEnds: ends }; }
    else info = { id: lump.id, amount: lump.amount, statementEnds: ends, gapFrom: addDays(ends, 1), gapTo: lastNeeded };
  }
  return { rows, credits, future, replaceLump, lump: info, thisPeriod };
}

/** Saves the included rows as entries (marked imported). Returns how many were added. */
export async function commitImport(store: Store, plan: ImportPlan): Promise<number> {
  const now = Date.now();
  const entries: Entry[] = plan.rows.filter((r) => r.include).map((r) => ({
    id: uid(), type: 'expense', amount: r.txn.amount, categoryId: r.categoryId, note: r.merchant, date: r.txn.date,
    isFixed: r.isBill, isSalary: false, imported: true, createdAt: now, updatedAt: now,
  }));
  await store.db.putEntries(entries);
  if (plan.replaceLump) await store.db.deleteEntry(plan.replaceLump);
  await store.load();
  return entries.length;
}
