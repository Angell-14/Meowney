import { derivePeriods, summarize, leftoverOf } from '../../src/budget/engine';
import { data, entry, salary } from './fixture';

const flex = (date: string, rupees: number, categoryId = 'groceries') => entry({ date, amount: rupees * 100, categoryId });
const WEEK = [flex('2026-12-14', 820), flex('2026-12-15', 690), flex('2026-12-16', 1600), flex('2026-12-17', 310)];

test('derivePeriods: salary starts a period, next salary closes it the day before', () => {
  const ps = derivePeriods([salary('2027-01-04'), salary('2026-12-02')]);
  expect(ps.map((p) => [p.start, p.plannedEnd, p.closedOn])).toEqual([
    ['2026-12-02', '2027-01-05', '2027-01-03'],
    ['2027-01-04', '2027-02-05', null],
  ]);
});

test('no salary yet → null', () => {
  const d = data('2026-12-02', [], []);
  expect(summarize(d, '2026-12-02')).toBeNull();
});

test('day one: fixed costs reserved (internet twice), savings set aside, allowance over 35 days', () => {
  const s = summarize(data('2026-12-02'), '2026-12-02')!;
  expect(s.fixedReserved).toBe(2364600);
  expect(s.spendingMoney).toBe(3135400);
  expect(s.daysLeft).toBe(35);
  expect(s.allowance).toBe(89582);
  expect(s.daysToPayday).toBe(34);
});

test('mid-period: rollover lowers/raises allowance; week stripes; left today', () => {
  const s = summarize(data('2026-12-17', WEEK), '2026-12-17')!;
  expect(s.allowance).toBe(141220);
  expect(s.spentToday).toBe(31000);
  expect(s.leftToday).toBe(110220);
  expect(s.week.days.map((d) => d.state)).toEqual(['ok', 'ok', 'bad', 'now', 'fut', 'fut', 'fut']);
  expect(s.week.spent).toBe(342000);
  expect(s.week.budget).toBe(136321 * 7);
  expect(s.week.left).toBe(136321 * 7 - 342000);
  expect(s.daysToPayday).toBe(19);
  expect(s.changeFromYesterday).toBe(141220 - 142114);
});

test('Review Focus 1: salary late past the 5th → daysLeft held at 1, isLate, no negative allowance', () => {
  const s = summarize(data('2027-01-08'), '2027-01-08')!;
  expect(s.isLate).toBe(true);
  expect(s.daysLeft).toBe(1);
  expect(s.allowance).toBeGreaterThanOrEqual(0);
  expect(s.daysToPayday).toBe(0);
});

test('Review Focus 2: huge overspend → next allowance clamps at 0, today is negative, Patchy sad', () => {
  const big = [flex('2026-12-03', 50000)];
  const day3 = summarize(data('2026-12-03', big), '2026-12-03')!;
  expect(day3.leftToday).toBeLessThan(0);
  expect(day3.mood).toBe('sad');
  const day4 = summarize(data('2026-12-04', big), '2026-12-04')!;
  expect(day4.allowance).toBe(0);
  expect(day4.leftToday).toBeLessThanOrEqual(0);
});

test('Review Focus 3: editing a December expense flows into January carry; deleting Jan salary reverts to late Dec', () => {
  const salaries = ['2026-12-02', '2027-01-04'];
  const withChoice = (extra: ReturnType<typeof flex>[]) => {
    const d = data('2027-01-10', extra, salaries);
    d.choices = [{ salaryEntryId: 'sal-2027-01-04', leftoverChoice: 'carry' }];
    return d;
  };
  const a = summarize(withChoice([flex('2026-12-20', 1200)]), '2027-01-10')!;
  const b = summarize(withChoice([flex('2026-12-20', 200)]), '2027-01-10')!;
  expect(b.carriedIn - a.carriedIn).toBe(100000);

  const noJan = data('2027-01-10', [flex('2026-12-20', 1200)], ['2026-12-02']);
  const c = summarize(noJan, '2027-01-10')!;
  expect(c.period.start).toBe('2026-12-02');
  expect(c.isLate).toBe(true);
});

test('negative leftover is always carried (subtracted), even when the choice is save', () => {
  const d = data('2027-01-10', [flex('2026-12-20', 40000)], ['2026-12-02', '2027-01-04']);
  d.choices = [{ salaryEntryId: 'sal-2027-01-04', leftoverChoice: 'save' }];
  const s = summarize(d, '2027-01-10')!;
  expect(s.carriedIn).toBeLessThan(0);
  const dec = derivePeriods(d.entries)[0];
  expect(s.carriedIn).toBe(leftoverOf(d, dec));
});

test('category weekly budget is pro-rated and status thresholds apply', () => {
  const at = (rupees: number) => summarize(data('2026-12-17', [flex('2026-12-15', rupees)]), '2026-12-17')!.categories.find((c) => c.category.id === 'groceries')!;
  expect(at(100).weeklyBudget).toBe(56000);
  expect(at(100).status).toBe('ok');
  expect(at(476).status).toBe('careful');
  expect(at(561).status).toBe('over');
  const fun = summarize(data('2026-12-17'), '2026-12-17')!.categories.find((c) => c.category.id === 'fun')!;
  expect(fun.status).toBe('none');
});

test('streak counts good days ending yesterday since first use; an over-day resets it', () => {
  const d = data('2026-12-17');
  d.settings.firstUseDate = '2026-12-12';
  expect(summarize(d, '2026-12-17')!.streak).toBe(5);
  const d2 = data('2026-12-17', [flex('2026-12-14', 5000)]);
  d2.settings.firstUseDate = '2026-12-12';
  expect(summarize(d2, '2026-12-17')!.streak).toBe(2);
});

test('mood: party on payday, worried at 85–100% of today, happy below', () => {
  expect(summarize(data('2026-12-02'), '2026-12-02')!.mood).toBe('party');
  const s = summarize(data('2026-12-17'), '2026-12-17')!;
  const worried = summarize(data('2026-12-17', [flex('2026-12-17', Math.ceil((s.allowance * 0.9) / 100))]), '2026-12-17')!;
  expect(s.mood).toBe('happy');
  expect(worried.mood).toBe('worried');
});

test('statusForDays: each past day is ok or bad against its own allowance; today is now', async () => {
  const { statusForDays } = await import('../../src/budget/engine');
  const m = statusForDays(data('2026-12-17', WEEK), ['2026-12-14', '2026-12-16', '2026-12-17', '2026-11-20'], '2026-12-17');
  expect(m.get('2026-12-14')).toBe('ok');
  expect(m.get('2026-12-16')).toBe('bad');
  expect(m.get('2026-12-17')).toBe('now');
  expect(m.get('2026-11-20')).toBe('out');
});

test('periodHistory: flexible spending per salary period, oldest first, last n', async () => {
  const { periodHistory } = await import('../../src/budget/engine');
  const d = data('2027-01-10', [flex('2026-12-20', 1200), flex('2027-01-05', 300)], ['2026-12-02', '2027-01-04']);
  expect(periodHistory(d, 6, '2027-01-10')).toEqual([
    { start: '2026-12-02', spent: 120000, current: false },
    { start: '2027-01-04', spent: 30000, current: true },
  ]);
});
