import { dueOccurrences, occurrenceDates } from '../../src/budget/recurring';
import type { Recurring, Entry } from '../../src/db/schema';

const rec = (p: Partial<Recurring> = {}): Recurring => ({
  id: 'rent', type: 'expense', amount: 1800000, categoryId: 'bills', note: 'Rent', dayOfMonth: 1, isFixed: true, active: true,
  startDate: '2026-11-01', skippedDates: [], ...p,
});
const made = (date: string, recurringId = 'rent'): Entry => ({
  id: `x-${date}`, type: 'expense', amount: 1, categoryId: 'bills', note: '', date, isFixed: true, isSalary: false, recurringId, createdAt: 0, updatedAt: 0,
});

test('day 31 is clamped to the end of February', () => {
  expect(occurrenceDates(rec({ dayOfMonth: 31 }), '2027-02-01', '2027-02-28')).toEqual(['2027-02-28']);
});

test('Review Focus 4: catch-up across a month boundary creates exactly one rent, dated the 1st', () => {
  const due = dueOccurrences([rec()], [], '2026-12-02', '2027-01-03');
  expect(due.map((d) => d.date)).toEqual(['2027-01-01']);
  expect(due[0]).toMatchObject({ amount: 1800000, isFixed: true, recurringId: 'rent', type: 'expense', note: 'Rent', categoryId: 'bills' });
});

test('running catch-up again does not duplicate', () => {
  expect(dueOccurrences([rec()], [made('2027-01-01')], '2026-12-02', '2027-01-03')).toEqual([]);
});

test('a deleted generated entry is not recreated', () => {
  expect(dueOccurrences([rec({ skippedDates: ['2027-01-01'] })], [], '2026-12-02', '2027-01-03')).toEqual([]);
});

test('inactive items and dates before startDate produce nothing', () => {
  expect(dueOccurrences([rec({ active: false })], [], '2026-12-01', '2027-01-03')).toEqual([]);
  expect(dueOccurrences([rec({ startDate: '2027-01-02' })], [], '2026-12-01', '2027-01-03')).toEqual([]);
});
