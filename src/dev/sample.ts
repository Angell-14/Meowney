/** Sample data for screenshots and the private test build (`?sample`). Not used in production unless asked. */
import type { AppData, Category, Entry, Recurring } from '../db/schema';
import { DEFAULT_SETTINGS } from '../db/schema';
import { addDays, dayOfMonthClamped, todayKey, ymd, type DayKey } from '../dates';

export function sampleData(now: Date, categories: Category[]): AppData {
  const today = todayKey(now);
  const [y, m, d] = ymd(today);
  const salaryDate: DayKey = d >= 2 ? dayOfMonthClamped(y, m, 2) : (m === 1 ? dayOfMonthClamped(y - 1, 12, 2) : dayOfMonthClamped(y, m - 1, 2));
  let n = 0;
  const e = (p: Partial<Entry> & Pick<Entry, 'amount' | 'date'>): Entry => ({
    id: `sample-${++n}`, type: 'expense', categoryId: 'groceries', note: '', isFixed: false, isSalary: false, createdAt: n, updatedAt: n, ...p,
  });
  const budgets: Record<string, number> = { groceries: 560000, eating: 280000, transport: 140000, fun: 210000, coffee: 100000 };
  const cats = categories.map((c) => ({ ...c, monthlyBudget: budgets[c.id] ?? c.monthlyBudget }));
  const rec = (id: string, note: string, amount: number, dayOfMonth: number, icon: string): Recurring =>
    ({ id, type: 'expense', amount, categoryId: 'bills', note, dayOfMonth, isFixed: true, active: true, startDate: addDays(salaryDate, -40), skippedDates: [], icon });
  const recurring = [rec('rent', 'Rent', 1800000, 1, 'home'), rec('insurance', 'Insurance', 150000, 1, 'insurance'), rec('gym', 'Gym', 150000, 1, 'gym'),
    rec('internet', 'Internet', 79900, 3, 'internet'), rec('phone', 'Phone', 39900, 15, 'phone'), rec('netflix', 'Netflix', 64900, 19, 'tv')];
  const spends: Array<[number, number, string, string]> = [
    [-6, 82000, 'groceries', 'Zepto'], [-5, 45000, 'eating', 'Swiggy · dosa'], [-5, 24000, 'transport', 'Metro card'],
    [-4, 64000, 'eating', 'Swiggy · biryani'], [-4, 42000, 'shopping', 'Myntra'], [-3, 18000, 'coffee', 'Chai & samosa'],
    [-2, 52000, 'groceries', 'BigBasket'], [-1, 30000, 'fun', 'BookMyShow'], [-1, 4000, 'coffee', 'Chai'], [0, 31000, 'groceries', 'Zepto'],
  ];
  const entries: Entry[] = [
    e({ id: 'sample-salary', type: 'income', amount: 6500000, date: salaryDate, isSalary: true, categoryId: 'salary', note: 'Salary' }),
    ...spends.filter(([off]) => addDays(today, off) >= salaryDate).map(([off, amount, categoryId, note]) => e({ amount, categoryId, note, date: addDays(today, off) })),
  ];
  return { entries, categories: cats, recurring, choices: [], settings: { ...DEFAULT_SETTINGS, savingsPerPeriod: 1000000, onboardingDone: true, firstUseDate: salaryDate } };
}
