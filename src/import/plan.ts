/** Turns parsed statement lines into a reviewable import, then saves it. */
import type { AppData, Entry } from '../db/schema';
import type { Store } from '../app/store';
import { uid } from '../db/db';
import { diffDays, type DayKey } from '../dates';
import type { Txn } from './parse';
import { categorize, merchantOf } from './categorize';

export interface ImportRow { id: string; txn: Txn; merchant: string; categoryId: string; isBill: boolean; include: boolean; dup: boolean }
export interface ImportPlan { rows: ImportRow[]; credits: number; future: number; replaceLump: string | null }

const isLump = (e: Entry) => e.type === 'expense' && !e.recurringId && /^Before (Meowney|Tally)$/.test(e.note);

/**
 * Only spending comes in (your salary and income are already in the app). Anything that matches a spend already in
 * the app (same amount within 2 days) is marked as a duplicate and left out. Dates after today are left out.
 */
export function buildImport(txns: Txn[], data: AppData, today: DayKey): ImportPlan {
  const cats = new Set(data.categories.filter((c) => !c.archived).map((c) => c.id));
  const existing = data.entries.filter((e) => e.type === 'expense' && !isLump(e)).map((e) => ({ date: e.date, amount: e.amount, used: false }));
  let credits = 0, future = 0;
  const rows: ImportRow[] = [];
  for (const txn of [...txns].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))) {
    if (txn.kind === 'credit') { credits++; continue; }
    if (txn.date > today) { future++; continue; }
    const g = categorize(txn.description);
    const match = existing.find((x) => !x.used && x.amount === txn.amount && Math.abs(diffDays(x.date, txn.date)) <= 2);
    if (match) match.used = true;
    const categoryId = g.categoryId === 'bills' || cats.has(g.categoryId) ? g.categoryId : 'other';
    rows.push({ id: uid(), txn, merchant: merchantOf(txn.description), categoryId, isBill: g.isBill, include: !match, dup: !!match });
  }
  // Real spends from before you started replace the rough "Before Meowney" guess.
  const lump = data.entries.find(isLump);
  const first = data.settings.firstUseDate;
  const covers = !!lump && rows.some((r) => r.include && r.txn.date >= lump.date && (!first || r.txn.date < first));
  return { rows, credits, future, replaceLump: covers ? lump!.id : null };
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
