import { buildImport, commitImport } from '../../src/import/plan';
import type { Txn } from '../../src/import/parse';
import { makeStore } from '../helpers';
import { data, entry } from '../budget/fixture';

const t = (date: string, description: string, rupees: number, kind: Txn['kind'] = 'debit'): Txn => ({ date, description, amount: Math.round(rupees * 100), kind });

test('only spending is imported; categories guessed; future dates and credits left out', () => {
  const d = data('2026-12-17');
  const plan = buildImport([
    t('2026-11-20', 'UPI-SWIGGY-SWIGGY8@YBL-1', 432), t('2026-11-21', 'SALARY NOV', 65000, 'credit'),
    t('2026-11-22', 'NETFLIX.COM', 649), t('2026-12-30', 'UPI-ZEPTO-1', 300),
  ], d, '2026-12-17');
  expect(plan.rows.map((r) => [r.merchant, r.categoryId, r.isBill, r.include])).toEqual([
    ['Swiggy', 'eating', false, true], ['Netflix', 'bills', true, true],
  ]);
  expect(plan.credits).toBe(1);
  expect(plan.future).toBe(1);
});

test('spends already in the app (logged by you, or a generated bill) are marked as duplicates', () => {
  const d = data('2026-12-17', [entry({ date: '2026-12-10', amount: 43200, categoryId: 'eating', note: 'Swiggy' })]);
  const plan = buildImport([t('2026-12-11', 'UPI-SWIGGY-1', 432), t('2026-12-03', 'ACT FIBERNET BILL', 799), t('2026-12-12', 'UPI-SWIGGY-2', 432)], d, '2026-12-17');
  // the fixture already has the Internet bill (₹799) generated on the 3rd
  expect(plan.rows.map((r) => r.dup)).toEqual([true, true, false]);
  expect(plan.rows.filter((r) => r.include)).toHaveLength(1);
});

test('categories you no longer have fall back to Other', () => {
  const d = data('2026-12-17'); // fixture has only groceries, eating, fun
  const plan = buildImport([t('2026-12-05', 'UBER TRIP', 210)], d, '2026-12-17');
  expect(plan.rows[0].categoryId).toBe('other');
});

test('commit saves the spends, and drops the "Before Meowney" guess when real spends cover it', async () => {
  const d = data('2026-12-17', [entry({ id: 'lump', date: '2026-12-02', amount: 500000, categoryId: 'other', note: 'Before Meowney' })]);
  d.settings.firstUseDate = '2026-12-10';
  const { store } = await makeStore(new Date(2026, 11, 17, 10), d);
  const plan = buildImport([t('2026-12-05', 'UPI-ZOMATO-1', 380), t('2026-11-15', 'MYNTRA', 1999)], store.data.value, '2026-12-17');
  expect(plan.replaceLump).toBe('lump');
  const n = await commitImport(store, plan);
  expect(n).toBe(2);
  const es = store.data.value.entries;
  expect(es.find((e) => e.id === 'lump')).toBeUndefined();
  expect(es.filter((e) => e.imported).map((e) => [e.date, e.note, e.categoryId, e.amount])).toEqual(expect.arrayContaining([
    ['2026-12-05', 'Zomato', 'eating', 38000], ['2026-11-15', 'Myntra', 'other', 199900],
  ]));
});
