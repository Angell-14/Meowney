import { todayKey, addDays, diffDays, mondayOf, plannedEndFor, dayOfMonthClamped, weekdayShort, greeting, formatDayLong, formatDayShort } from '../src/dates';

test('plannedEndFor is the 5th of the next month', () => {
  expect(plannedEndFor('2026-12-02')).toBe('2027-01-05');
  expect(plannedEndFor('2027-01-31')).toBe('2027-02-05');
});
test('mondayOf', () => {
  expect(mondayOf('2026-12-17')).toBe('2026-12-14');
  expect(mondayOf('2026-12-14')).toBe('2026-12-14');
  expect(mondayOf('2026-12-20')).toBe('2026-12-14');
});
test('diffDays counts b − a', () => expect(diffDays('2026-12-02', '2027-01-05')).toBe(34));
test('addDays across months and DST-safe', () => {
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  expect(addDays('2027-03-28', 1)).toBe('2027-03-29');
});
test('dayOfMonthClamped clamps to month length', () => expect(dayOfMonthClamped(2027, 2, 31)).toBe('2027-02-28'));
test('todayKey uses local time, not UTC', () => expect(todayKey(new Date(2026, 11, 17, 23, 59))).toBe('2026-12-17'));
test('weekdayShort', () => expect(weekdayShort('2026-12-17')).toBe('Thu'));
test('greeting by hour', () => {
  expect(greeting(new Date(2026, 11, 17, 8))).toBe('Good morning');
  expect(greeting(new Date(2026, 11, 17, 13))).toBe('Good afternoon');
  expect(greeting(new Date(2026, 11, 17, 21))).toBe('Good evening');
});
test('formatDayLong / Short', () => {
  expect(formatDayLong('2026-12-17')).toBe('Thursday, 17 Dec');
  expect(formatDayShort('2026-12-02')).toBe('2 Dec');
});
