import { render, screen } from '@testing-library/preact';
import { Basket } from '../src/art/Basket';
import { StoreProvider } from '../src/app/store';
import { Home } from '../src/screens/Home';
import { Settings } from '../src/screens/Settings';
import { suggestBudgets, completeOnboarding } from '../src/screens/Onboarding';
import { derivePeriods, summarize, statusForDays } from '../src/budget/engine';
import { runCatchUp } from '../src/db/db';
import { makeStore } from './helpers';
import { data, entry, salary, CATEGORIES } from './budget/fixture';
import type { CategoryStatus } from '../src/budget/engine';

const flex = (date: string, rupees: number, categoryId = 'groceries') => entry({ date, amount: rupees * 100, categoryId });

test('basket shows categories without a budget as full balls with a "set budget" tag', () => {
  const items: CategoryStatus[] = CATEGORIES.map((c) => ({ category: { ...c, monthlyBudget: null }, weeklyBudget: 0, spentWeek: 0, leftWeek: 0, spentPeriod: 0, leftPeriod: 0, status: 'none' }));
  const { container } = render(<Basket items={items} />);
  expect(container.querySelectorAll('[data-yarn]').length).toBe(3);
  expect(container.textContent).toContain('set budget');
});

test('Home always shows the basket, even with no budgets', async () => {
  const d = data('2026-12-17'); d.categories = CATEGORIES.map((c) => ({ ...c, monthlyBudget: null }));
  const { store } = await makeStore(new Date(2026, 11, 17, 20), d);
  const { container } = render(<StoreProvider store={store}><Home /></StoreProvider>);
  expect(container.querySelector('svg.basket')).toBeTruthy();
  expect(screen.queryByText('Give your categories a budget')).toBeNull();
});

test('suggestBudgets splits spending money into round everyday budgets', () => {
  const s = suggestBudgets(3150200);
  expect(s.groceries).toBe(630000);   // 20% → ₹6,300
  expect(s.eating).toBe(310000);      // 10% = ₹3,150 → ₹3,100
  expect(s.transport).toBe(250000);   // 8% = ₹2,520 → ₹2,500
  expect(Object.values(s).every((v) => v % 10000 === 0)).toBe(true);
});

test('onboarding saves chosen budgets, books the "spent since" guess on the salary day, and starts the streak today', async () => {
  const { store } = await makeStore(new Date(2026, 11, 17, 10));
  await completeOnboarding(store, { salary: 6500000, salaryDate: '2026-12-02', bills: [], savings: 0, spentSince: 500000, unpaid: [], budgets: { groceries: 600000 } });
  expect(store.data.value.categories.find((c) => c.id === 'groceries')!.monthlyBudget).toBe(600000);
  expect(store.data.value.entries.find((e) => e.note === 'Before Meowney')!.date).toBe('2026-12-02');
  expect(store.data.value.settings.firstUseDate).toBe('2026-12-17');
});

test('days before you started using the app are never judged as over', () => {
  const d = data('2026-12-17', [flex('2026-12-02', 20000)]);
  d.settings.firstUseDate = '2026-12-17';
  expect(statusForDays(d, ['2026-12-02'], '2026-12-17').get('2026-12-02')).toBe('ok');
});

test('two salaries on the same day add up (split salary)', () => {
  const d = data('2026-12-02', [entry({ id: 'bonus', type: 'income', isSalary: true, amount: 500000, date: '2026-12-02', categoryId: 'salary' })]);
  expect(derivePeriods(d.entries)).toHaveLength(1);
  expect(summarize(d, '2026-12-02')!.spendingMoney).toBe(3135400 + 500000);
});

test('a future-dated salary does not stop bills from being added now', async () => {
  const { store, db } = await makeStore(new Date(2026, 11, 14), {
    entries: [salary('2026-11-30'), salary('2027-01-02')],
    recurring: [{ id: 'gym', type: 'expense', amount: 150000, categoryId: 'bills', note: 'Gym', dayOfMonth: 10, isFixed: true, active: true, startDate: '2026-11-01', skippedDates: [] }],
  });
  await runCatchUp(db, '2026-12-14'); await store.load();
  expect(store.data.value.entries.filter((e) => e.recurringId === 'gym').map((e) => e.date)).toEqual(['2026-12-10']);
});

test('Home: week over rounds up; change from yesterday is worded honestly; late salary header', async () => {
  const over = data('2026-12-17', [flex('2026-12-15', 9600.5)]);
  const a = await makeStore(new Date(2026, 11, 17, 20), over);
  const r1 = render(<StoreProvider store={a.store}><Home /></StoreProvider>);
  const weekLeft = a.store.summary.value!.week.left;
  expect(weekLeft).toBeLessThan(0);
  expect(r1.container.textContent).toContain(`₹${Math.ceil(-weekLeft / 100).toLocaleString('en-IN')} over`);
  r1.unmount();
  const b = await makeStore(new Date(2026, 11, 17, 20), data('2026-12-17', [flex('2026-12-15', 200)]));
  const r2 = render(<StoreProvider store={b.store}><Home /></StoreProvider>);
  expect(r2.container.textContent).toMatch(/Spent less, \+₹[\d,]+ today!/);
  r2.unmount();
  const c = await makeStore(new Date(2027, 0, 8, 10), data('2027-01-08'));
  const r3 = render(<StoreProvider store={c.store}><Home /></StoreProvider>);
  expect(r3.container.textContent).toContain('Salary expected');
  expect(r3.container.textContent).not.toContain('0 days to payday');
});

test('no backup nag for a brand-new user', async () => {
  const d = data('2026-12-17'); d.settings.firstUseDate = '2026-12-17';
  const { store } = await makeStore(new Date(2026, 11, 17, 20), d);
  render(<StoreProvider store={store}><Settings /></StoreProvider>);
  expect(document.body.textContent).not.toContain("It's been a while since your last backup");
});

test('no "spent less" cheer on the first day', async () => {
  const d = data('2026-12-17'); d.settings.firstUseDate = '2026-12-17';
  const { store } = await makeStore(new Date(2026, 11, 17, 20), d);
  expect(store.summary.value!.changeFromYesterday).toBe(0);
});

test('summary reports how yesterday went (for the celebration)', () => {
  const d = data('2026-12-17', [flex('2026-12-16', 300)]);
  const s = summarize(d, '2026-12-17')!;
  expect(s.yesterday).toMatchObject({ date: '2026-12-16', spent: 30000, good: true, logged: true });
  expect(s.yesterday!.allowance).toBeGreaterThan(30000);
  const over = summarize(data('2026-12-17', [flex('2026-12-16', 9000)]), '2026-12-17')!;
  expect(over.yesterday!.good).toBe(false);
  const quiet = summarize(data('2026-12-17'), '2026-12-17')!;
  expect(quiet.yesterday!.logged).toBe(false);
  const first = data('2026-12-17'); first.settings.firstUseDate = '2026-12-17';
  expect(summarize(first, '2026-12-17')!.yesterday).toBeNull();
});

test('a bill added automatically does not count as you logging the day', () => {
  // the fixture has the Internet bill generated on the 3rd
  const s = summarize(data('2026-12-04'), '2026-12-04')!;
  expect(s.yesterday!.date).toBe('2026-12-03');
  expect(s.yesterday!.logged).toBe(false);
});
