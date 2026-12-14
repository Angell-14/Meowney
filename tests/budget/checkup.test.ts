import { checkup, checkupSummary } from '../../src/budget/checkup';
import { data, entry, CATEGORIES } from './fixture';
import type { Entry } from '../../src/db/schema';
import { addDays } from '../../src/dates';

const spend = (date: string, rupees: number, categoryId: string, note: string, extra: Partial<Entry> = {}) =>
  entry({ date, amount: Math.round(rupees * 100), categoryId, note, ...extra });
const TODAY = '2026-12-17';
const cats = [...CATEGORIES, { id: 'coffee', name: 'Chai & coffee', icon: 'coffee', color: 'coffee' as const, monthlyBudget: null, order: 3, archived: false }];

function threeMonths(): Entry[] {
  const es: Entry[] = [];
  for (let i = 0; i < 90; i++) {
    const d = addDays(TODAY, -i);
    if (i % 5 === 0) es.push(spend(d, 450, 'eating', 'Swiggy'));          // 18 orders ≈ ₹8,100 / 3 months each month 6×450
    if (i % 2 === 0) es.push(spend(d, 40, 'coffee', 'Chai'));             // 45 × ₹40
    if (i % 14 === 0) es.push(spend(d, 600, 'groceries', 'Zepto'));
  }
  for (const m of ['2026-10-19', '2026-11-19', '2026-12-16']) es.push(spend(m, 649, 'bills', 'Netflix', { isFixed: true }));
  return es;
}

test('ranks where the money goes, per month, over the chosen window', () => {
  const d = { ...data(TODAY, threeMonths()), categories: cats };
  const r = checkup(d, TODAY, 3);
  expect(r.byCategory[0].categoryId).toBe('eating');
  expect(r.byCategory.map((c) => c.categoryId)).toEqual(['eating', 'groceries', 'coffee']);
  expect(r.days).toBe(89); // the oldest spend is 88 days ago
  expect(r.byCategory[0].monthly).toBe(Math.round((18 * 45000 * 30) / r.days));
  expect(r.byCategory.reduce((t, c) => t + c.share, 0)).toBeCloseTo(1, 5);
});

test('finds small things that add up, subscriptions, and frequent places', () => {
  const d = { ...data(TODAY, threeMonths()), categories: cats };
  const r = checkup(d, TODAY, 3);
  expect(r.small[0]).toMatchObject({ name: 'Chai', count: 45, avg: 4000, total: 180000 });
  expect(r.subscriptions).toEqual([expect.objectContaining({ name: 'Netflix', monthly: 64900 })]);
  expect(r.places[0]).toMatchObject({ name: 'Swiggy', count: 18 });
});

test('tips come with the saving worked out, biggest first, and a budget to apply', () => {
  const d = { ...data(TODAY, threeMonths()), categories: cats.map((c) => ({ ...c, monthlyBudget: null })) };
  const r = checkup(d, TODAY, 3);
  expect(r.tips.length).toBeGreaterThan(2);
  for (let i = 1; i < r.tips.length; i++) expect(r.tips[i - 1].saving).toBeGreaterThanOrEqual(r.tips[i].saving);
  const swiggy = r.tips.find((t) => t.id === 'place:Swiggy')!;
  expect(swiggy.title).toBe('Fewer Swiggy orders');
  expect(swiggy.saving).toBe(2 * 45000); // 6 a month → 4 a month
  const budget = r.tips.find((t) => t.action?.type === 'budget');
  expect(budget!.action).toMatchObject({ type: 'budget', categoryId: expect.any(String) });
  expect(budget!.action!.amount % 50000).toBe(0);
  expect(r.couldSave).toBeGreaterThan(0);
});

test('a short history is scaled to a month, and says how many days it is based on', () => {
  const d = { ...data(TODAY, [spend('2026-12-15', 300, 'eating', 'Swiggy'), spend('2026-12-16', 300, 'eating', 'Zomato'), spend('2026-12-17', 300, 'eating', 'Swiggy')]), categories: cats };
  d.settings.firstUseDate = '2026-12-15';
  const r = checkup(d, TODAY, 1);
  expect(r.days).toBe(3);
  expect(r.byCategory[0].monthly).toBe(Math.round((90000 * 30) / 3));
  expect(r.enough).toBe(false); // under a week of data
});

test('the "Before Meowney" guess and income are left out', () => {
  const d = { ...data(TODAY, [spend('2026-12-10', 5000, 'other', 'Before Meowney'), spend('2026-12-12', 200, 'eating', 'Swiggy')]), categories: cats };
  const r = checkup(d, TODAY, 1);
  expect(r.byCategory.map((c) => c.categoryId)).toEqual(['eating']);
});

test('a category already over its budget says so instead of suggesting a new one', () => {
  const d = { ...data(TODAY, threeMonths()), categories: cats }; // Eating out has a ₹1,400 budget
  const over = checkup(d, TODAY, 3).tips.find((t) => t.id === 'over:eating')!;
  expect(over.title).toBe('Eating out is over its budget');
  expect(over.action).toBeUndefined();
});

test('the shareable summary has totals and places, but never people you paid', () => {
  const es = [...threeMonths(), spend('2026-12-01', 2000, 'other', 'Ramesh Kumar'), spend('2026-12-08', 2000, 'other', 'Ramesh Kumar')];
  const d = { ...data(TODAY, es), categories: cats };
  const text = checkupSummary(checkup(d, TODAY, 3), (id) => cats.find((c) => c.id === id)?.name ?? 'Other');
  expect(text).toContain('Eating out');
  expect(text).toContain('Swiggy');
  expect(text).toContain('Netflix');
  expect(text).not.toContain('Ramesh');
});

test('rent, internet and other essentials are listed as repeating, but never get a "still using?" tip', () => {
  const es = [...threeMonths()];
  for (const m of ['2026-10-01', '2026-11-01', '2026-12-01']) es.push(spend(m, 18000, 'bills', 'Landlord Rent', { isFixed: true }), spend(m, 799, 'bills', 'ACT Fibernet', { isFixed: true }));
  const r = checkup({ ...data(TODAY, es), categories: cats }, TODAY, 3);
  expect(r.subscriptions.map((s) => s.name)).toEqual(expect.arrayContaining(['Landlord Rent', 'ACT Fibernet', 'Netflix']));
  expect(r.tips.map((t) => t.id)).toContain('sub:Netflix');
  expect(r.tips.map((t) => t.id)).not.toContain('sub:Landlord Rent');
  expect(r.tips.map((t) => t.id)).not.toContain('sub:ACT Fibernet');
});

test('the same price now and then (movie tickets) is not a subscription', () => {
  const es = [...threeMonths(), ...['2026-10-04', '2026-10-25', '2026-11-14', '2026-12-06'].map((d) => spend(d, 450, 'fun', 'BookMyShow'))];
  const r = checkup({ ...data(TODAY, es), categories: cats }, TODAY, 3);
  expect(r.subscriptions.map((s) => s.name)).not.toContain('BookMyShow');
  expect(r.subscriptions.map((s) => s.name)).toContain('Netflix');
});

test('refunds come off the category they were spent in', () => {
  const es = [...threeMonths(), entry({ type: 'income', date: '2026-12-10', amount: 45000, categoryId: 'eating', note: 'Swiggy', refund: true })];
  const plain = checkup({ ...data(TODAY, threeMonths()), categories: cats }, TODAY, 3);
  const r = checkup({ ...data(TODAY, es), categories: cats }, TODAY, 3);
  const eat = (x: typeof r) => x.byCategory.find((c) => c.categoryId === 'eating')!;
  expect(eat(plain).total - eat(r).total).toBe(45000);
  expect(r.places.find((p) => p.name === 'Swiggy')!.total).toBe(plain.places.find((p) => p.name === 'Swiggy')!.total - 45000);
});
