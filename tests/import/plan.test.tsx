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
  expect(plan.money.map((m) => [m.merchant, m.as])).toEqual([['Salary', 'skip']]);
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
  const plan = buildImport([t('2026-12-05', 'UPI-ZOMATO-1', 380), t('2026-11-15', 'MYNTRA', 1999), t('2026-12-09', 'IMPS-SELF TRANSFER', 50, 'credit')], store.data.value, '2026-12-17');
  expect(plan.replaceLump).toBe('lump');
  const n = await commitImport(store, plan);
  expect(n).toBe(2);
  const es = store.data.value.entries;
  expect(es.find((e) => e.id === 'lump')).toBeUndefined();
  expect(es.filter((e) => e.imported).map((e) => [e.date, e.note, e.categoryId, e.amount])).toEqual(expect.arrayContaining([
    ['2026-12-05', 'Zomato', 'eating', 38000], ['2026-11-15', 'Myntra', 'other', 199900],
  ]));
});

describe('a statement that runs into this month (e.g. 1 Oct – 14 Dec)', () => {
  test('importing the same statement twice adds nothing the second time', async () => {
    const { store } = await makeStore(new Date(2026, 11, 14, 10), data('2026-12-14'));
    const txns = [t('2026-11-20', 'UPI-SWIGGY-1', 432), t('2026-12-05', 'UPI-ZEPTO-1', 780), t('2026-12-05', 'UPI-ZEPTO-2', 780)];
    expect(await commitImport(store, buildImport(txns, store.data.value, '2026-12-14'))).toBe(3);
    const again = buildImport(txns, store.data.value, '2026-12-14');
    expect(again.rows.every((r) => r.dup && !r.include)).toBe(true);
  });

  test('a bill booked on the setup day matches its real payment earlier in the month', () => {
    // "Not paid yet" at setup → booked as due on 14 Dec; the bank shows it paid on 5 Dec
    const d = data('2026-12-14', [entry({ date: '2026-12-14', amount: 1800000, categoryId: 'bills', note: 'Rent', isFixed: true, recurringId: 'rent' })]);
    const plan = buildImport([t('2026-12-05', 'UPI-LANDLORD RENT-1', 18000)], d, '2026-12-14');
    expect(plan.rows[0]).toMatchObject({ dup: true, include: false });
  });

  test('a spend you logged by hand with a slightly different amount on the same day is flagged', () => {
    const d = data('2026-12-14', [entry({ date: '2026-12-12', amount: 40000, categoryId: 'eating', note: 'Swiggy' })]);
    const plan = buildImport([t('2026-12-12', 'UPI-SWIGGY-1', 399), t('2026-12-12', 'UPI-UBER-1', 120)], d, '2026-12-14');
    expect(plan.rows.map((r) => r.dup)).toEqual([true, false]);
  });

  test('it says how much of this pay period the imported spends cover', () => {
    const d = data('2026-12-14'); // salary on 2 Dec
    const plan = buildImport([t('2026-11-28', 'MYNTRA', 999), t('2026-12-03', 'UPI-ZOMATO-1', 350), t('2026-12-09', 'UPI-UBER-1', 150)], d, '2026-12-14');
    expect(plan.thisPeriod).toEqual({ from: '2026-12-02', count: 2, total: 50000, moneyIn: 0 });
  });

  test('the "Before Meowney" guess is only replaced automatically when the statement reaches the day you started', () => {
    const lump = entry({ id: 'lump', date: '2026-12-02', amount: 500000, categoryId: 'other', note: 'Before Meowney' });
    const d = data('2026-12-14', [lump]); d.settings.firstUseDate = '2026-12-14';
    const full = buildImport([t('2026-12-05', 'UPI-ZOMATO-1', 380), t('2026-12-13', 'UPI-UBER-1', 120)], d, '2026-12-14');
    expect(full.replaceLump).toBe('lump');
    const partial = buildImport([t('2026-12-05', 'UPI-ZOMATO-1', 380)], d, '2026-12-14'); // statement stops on the 5th
    expect(partial.replaceLump).toBeNull();
    expect(partial.lump).toEqual({ id: 'lump', amount: 500000, statementEnds: '2026-12-05', gapFrom: '2026-12-06', gapTo: '2026-12-13' });
  });
});

test('review screen: this-month note, and the guess question when the statement stops early', async () => {
  const { render, screen, fireEvent, waitFor } = await import('@testing-library/preact');
  const { StoreProvider } = await import('../../src/app/store');
  const { Import } = await import('../../src/screens/Import');
  const lump = entry({ id: 'lump', date: '2026-12-02', amount: 500000, categoryId: 'other', note: 'Before Meowney' });
  const d = data('2026-12-14', [lump]); d.settings.firstUseDate = '2026-12-14';
  const { store } = await makeStore(new Date(2026, 11, 14, 10), d);
  render(<StoreProvider store={store}><Import /></StoreProvider>);
  const csv = 'Date,Narration,Withdrawal Amt.,Deposit Amt.\n20/11/2026,MYNTRA,999,\n05/12/2026,UPI-ZOMATO-1,380,\n';
  const file = new File([csv], 'stmt.csv', { type: 'text/csv' });
  if (!file.text) Object.defineProperty(file, 'text', { value: async () => csv });
  fireEvent.change(document.querySelector('input[type=file]')!, { target: { files: [file] } });
  await waitFor(() => expect(screen.getByText(/1 spend \(₹380\) is from this month/)).toBeTruthy());
  const q = screen.getByRole('checkbox', { name: /Replace my "Before Meowney" guess/ }) as HTMLInputElement;
  expect(q.checked).toBe(false);
  expect(document.body.textContent).toContain('6 Dec to 13 Dec');
});

describe('money in', () => {
  test('each kind of money in gets a sensible default', () => {
    const d = data('2026-12-14'); // salary ₹65,000 on 2 Dec already in the app
    const plan = buildImport([
      t('2026-12-02', 'NEFT-SALARY DEC-ACME PVT LTD', 65000, 'credit'),   // already in the app
      t('2026-11-01', 'SALARY NOV ACME', 65000, 'credit'),                 // an older salary
      t('2026-12-06', 'AMAZON REFUND ORDER 402', 1299, 'credit'),           // refund
      t('2026-12-07', 'UPI-RIYA SHARMA-RIYA@OKSBI-DINNER', 650, 'credit'),  // a friend paying back
      t('2026-12-08', 'IMPS-SELF TRANSFER FROM SAVINGS', 10000, 'credit'),  // own money moving
      t('2026-12-09', 'INT.PD:01-09-2026 TO 30-11-2026', 210, 'credit'),     // interest
    ], d, '2026-12-14');
    expect(plan.money.map((r) => [r.merchant, r.as, r.dup])).toEqual([
      ['Salary', 'skip', false],
      ['Salary', 'skip', true],
      ['Amazon', 'refund', false],
      ['Riya Sharma', 'income', false],
      ['Own account transfer', 'skip', false],
      ['Interest', 'income', false],
    ]);
    expect(plan.money.find((r) => r.as === 'refund')!.categoryId).toBe('other'); // fixture has no Shopping
  });

  test('refunds and money back are saved as income, and this month they raise the budget', async () => {
    const { store } = await makeStore(new Date(2026, 11, 14, 10), data('2026-12-14'));
    const before = store.summary.value!.allowance;
    const plan = buildImport([t('2026-12-06', 'SWIGGY REFUND', 300, 'credit'), t('2026-12-07', 'UPI-RIYA-RIYA@OKSBI', 650, 'credit')], store.data.value, '2026-12-14');
    expect(plan.thisPeriod).toMatchObject({ moneyIn: 95000 });
    await commitImport(store, plan);
    const inc = store.data.value.entries.filter((e) => e.imported && e.type === 'income');
    const got = inc.map((e) => [e.note, e.refund ?? false, e.categoryId, e.isSalary]);
    expect(got).toHaveLength(2);
    expect(got).toEqual(expect.arrayContaining([['Swiggy', true, 'eating', false], ['Riya', false, 'income', false]]));
    expect(store.summary.value!.allowance).toBeGreaterThan(before);
  });

  test('money in that is already in the app is not added again', () => {
    const d = data('2026-12-14', [entry({ type: 'income', date: '2026-12-07', amount: 65000, categoryId: 'income', note: 'Riya' })]);
    const plan = buildImport([t('2026-12-07', 'UPI-RIYA-RIYA@OKSBI', 650, 'credit')], d, '2026-12-14');
    expect(plan.money[0]).toMatchObject({ dup: true, as: 'skip' });
  });
});
