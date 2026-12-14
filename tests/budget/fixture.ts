import type { AppData, Entry, Recurring, Category } from '../../src/db/schema';
import { DEFAULT_SETTINGS } from '../../src/db/schema';
import { occurrenceDates } from '../../src/budget/recurring';

let n = 0;
export function entry(p: Partial<Entry> & Pick<Entry, 'amount' | 'date'>): Entry {
  return { id: `e${++n}`, type: 'expense', categoryId: 'groceries', note: '', isFixed: false, isSalary: false, createdAt: 0, updatedAt: 0, ...p };
}
export const salary = (date: string, amount = 6500000) => entry({ id: `sal-${date}`, type: 'income', amount, date, isSalary: true, categoryId: 'salary' });

const rec = (id: string, amount: number, dayOfMonth: number): Recurring => ({
  id, type: 'expense', amount, categoryId: 'bills', note: id, dayOfMonth, isFixed: true, active: true, startDate: '2026-11-01', skippedDates: [],
});
export const RECURRING: Recurring[] = [
  rec('rent', 1800000, 1), rec('insurance', 150000, 1), rec('gym', 150000, 1),
  rec('internet', 79900, 3), rec('phone', 39900, 15), rec('netflix', 64900, 19),
];
export const CATEGORIES: Category[] = [
  { id: 'groceries', name: 'Groceries', icon: 'groceries', color: 'groceries', monthlyBudget: 280000, order: 0, archived: false },
  { id: 'eating', name: 'Eating out', icon: 'eating', color: 'eating', monthlyBudget: 140000, order: 1, archived: false },
  { id: 'fun', name: 'Fun', icon: 'fun', color: 'fun', monthlyBudget: null, order: 2, archived: false },
];

/** Recurring entries already generated from `from` up to and including `today`. */
export function generated(from: string, today: string): Entry[] {
  return RECURRING.flatMap((r) =>
    occurrenceDates(r, from, today).map((date) => entry({ id: `${r.id}-${date}`, amount: r.amount, date, isFixed: true, recurringId: r.id, categoryId: 'bills', note: r.note })),
  );
}

export function data(today: string, extra: Entry[] = [], salaries = ['2026-12-02']): AppData {
  return {
    entries: [...salaries.map((d) => salary(d)), ...generated('2026-12-02', today), ...extra],
    categories: CATEGORIES,
    recurring: RECURRING,
    choices: [],
    settings: { ...DEFAULT_SETTINGS, savingsPerPeriod: 1000000, onboardingDone: true, firstUseDate: '2026-12-02' },
  };
}
