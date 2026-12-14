/** Turns parsed statement lines into a reviewable import, then saves it. */
import type { AppData, Entry } from '../db/schema';
import type { Store } from '../app/store';
import { uid } from '../db/db';
import { addDays, diffDays, type DayKey } from '../dates';
import { derivePeriods } from '../budget/engine';
import type { Txn } from './parse';
import { categorize, merchantOf } from './categorize';

export interface ImportRow { id: string; txn: Txn; merchant: string; categoryId: string; isBill: boolean; include: boolean; dup: boolean }
/** What a money-in line becomes: a refund (lowers spending), income (adds to the budget), or nothing. */
export type MoneyAs = 'refund' | 'income' | 'skip';
export interface MoneyRow { id: string; txn: Txn; merchant: string; as: MoneyAs; categoryId: string; dup: boolean; why?: 'salary' | 'transfer' }
export interface ImportPlan {
  rows: ImportRow[]; money: MoneyRow[]; future: number;
  /** The "Before Meowney" guess to delete on import (null = keep it). */
  replaceLump: string | null;
  /** Present when the statement overlaps the guess; gapFrom..gapTo are days the statement doesn't reach. */
  lump?: { id: string; amount: number; statementEnds: DayKey; gapFrom?: DayKey; gapTo?: DayKey };
  /** Imported spends that fall in the pay period running today (they count toward this month's budget). */
  thisPeriod: { from: DayKey; count: number; total: number; moneyIn: number } | null;
}

const TRANSFER = /\bself\b|own\s*a\/?c|sweep|\bfd\b|fixed\s*deposit|transfer\s*from|from\s*savings/i;
const SALARY = /salary|\bsal\b|payroll|wages|stipend/i;
const REFUND = /refund|reversal|reversed|cash\s*back|chargeback|rfnd|\brev\b/i;
const INTEREST = /\bint\.?\s*(pd|cr|paid)\b|interest/i;

const isLump = (e: Entry) => e.type === 'expense' && !e.recurringId && /^Before (Meowney|Tally)$/.test(e.note);

/**
 * Spending comes in as expenses. Money in is sorted: refunds lower spending, money from people and interest
 * count as income, and salary or own-account transfers are skipped. Anything already in the app is a duplicate
 * and left out. Dates after today are left out.
 */
export function buildImport(txns: Txn[], data: AppData, today: DayKey): ImportPlan {
  const cats = new Set(data.categories.filter((c) => !c.archived).map((c) => c.id));
  // Spends already in the app. Bills the app booked (recurring) can sit days away from the real payment
  // (e.g. "not paid yet" at setup is booked on the setup day), so they match within 10 days.
  const existing = data.entries.filter((e) => e.type === 'expense' && !isLump(e))
    .map((e) => ({ date: e.date, amount: e.amount, booked: !!e.recurringId, used: false }));
  const exact = (txn: Txn) => existing.find((x) => !x.used && x.amount === txn.amount && Math.abs(diffDays(x.date, txn.date)) <= (x.booked ? 10 : 2));
  const near = (txn: Txn) => existing.find((x) => !x.used && !x.booked && x.date === txn.date && Math.abs(x.amount - txn.amount) <= Math.max(100, txn.amount * 0.05));
  const salaries = data.entries.filter((e) => e.type === 'income' && e.isSalary).map((e) => ({ date: e.date, amount: e.amount, used: false }));
  const incomes = data.entries.filter((e) => e.type === 'income' && !e.isSalary).map((e) => ({ date: e.date, amount: e.amount, used: false }));
  let future = 0;
  const rows: ImportRow[] = [];
  const money: MoneyRow[] = [];
  const moneyRow = (txn: Txn): MoneyRow => {
    const d = txn.description;
    const base = { id: uid(), txn, categoryId: 'income', dup: false };
    if (TRANSFER.test(d)) return { ...base, merchant: 'Own account transfer', as: 'skip', why: 'transfer' };
    if (SALARY.test(d)) {
      // your salary is already in the app; older salaries aren't needed for budgets
      const m = salaries.find((x) => !x.used && Math.abs(x.amount - txn.amount) <= x.amount * 0.02 && Math.abs(diffDays(x.date, txn.date)) <= 5);
      if (m) m.used = true;
      return { ...base, merchant: 'Salary', as: 'skip', dup: !!m, why: 'salary' };
    }
    const m = incomes.find((x) => !x.used && x.amount === txn.amount && Math.abs(diffDays(x.date, txn.date)) <= 2);
    if (m) { m.used = true; return { ...base, merchant: merchantOf(d), as: 'skip', dup: true }; }
    if (REFUND.test(d)) {
      const g = categorize(d).categoryId;
      return { ...base, merchant: merchantOf(d), as: 'refund', categoryId: g === 'bills' || cats.has(g) ? g : 'other' };
    }
    if (INTEREST.test(d)) return { ...base, merchant: 'Interest', as: 'income' };
    return { ...base, merchant: merchantOf(d), as: 'income' };
  };
  const sorted = [...txns].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  for (const txn of sorted) {
    if (txn.date > today) { future++; continue; }
    if (txn.kind === 'credit') { money.push(moneyRow(txn)); continue; }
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
    const moneyIn = money.filter((r) => r.as !== 'skip' && r.txn.date >= cur.start).reduce((t, r) => t + r.txn.amount, 0);
    thisPeriod = { from: cur.start, count: inP.length, total: inP.reduce((t, r) => t + r.txn.amount, 0), moneyIn };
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
  return { rows, money, future, replaceLump, lump: info, thisPeriod };
}

/** Saves the included spends and money in as entries (marked imported). Returns how many were added. */
export async function commitImport(store: Store, plan: ImportPlan): Promise<number> {
  const now = Date.now();
  const entries: Entry[] = plan.rows.filter((r) => r.include).map((r) => ({
    id: uid(), type: 'expense', amount: r.txn.amount, categoryId: r.categoryId, note: r.merchant, date: r.txn.date,
    isFixed: r.isBill, isSalary: false, imported: true, createdAt: now, updatedAt: now,
  }));
  for (const r of plan.money) {
    if (r.as === 'skip') continue;
    entries.push({
      id: uid(), type: 'income', amount: r.txn.amount, categoryId: r.as === 'refund' ? r.categoryId : 'income', note: r.merchant, date: r.txn.date,
      isFixed: false, isSalary: false, imported: true, ...(r.as === 'refund' ? { refund: true } : {}), createdAt: now, updatedAt: now,
    });
  }
  await store.db.putEntries(entries);
  if (plan.replaceLump) await store.db.deleteEntry(plan.replaceLump);
  await store.load();
  return entries.length;
}
