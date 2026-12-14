import { render, screen, fireEvent } from '@testing-library/preact';
import { StoreProvider } from '../../src/app/store';
import { Home } from '../../src/screens/Home';
import { activeSheet } from '../../src/sheets/open';
import { makeStore } from '../helpers';
import { data, entry } from '../budget/fixture';

const flex = (date: string, rupees: number, categoryId = 'groceries') => entry({ date, amount: rupees * 100, categoryId });
async function show(now: Date, today: string, extra = [] as ReturnType<typeof flex>[], salaries?: string[]) {
  const { store } = await makeStore(now, data(today, extra, salaries));
  return render(<StoreProvider store={store}><Home /></StoreProvider>);
}

test('header, left-today tag and week line from the engine', async () => {
  const { container } = await show(new Date(2026, 11, 17, 20), '2026-12-17', [flex('2026-12-14', 820), flex('2026-12-17', 310)]);
  const t = container.textContent!;
  expect(t).toContain('Thursday, 17 Dec · 19 days to payday');
  expect(t).toContain('Good evening');
  // allowance(17) = floor((3135400 − 82000) / 20) = 152670 → left 121670 → shown as whole rupees, rounded down
  expect(t).toContain('₹1,216');
  expect(t).toContain('left today · of ₹1,526');
  expect(t).toContain("This week's scarf");
  expect(t).toContain('Budget basket');
});

test('Review Focus 1: late salary shows the stretched banner', async () => {
  const { container } = await show(new Date(2027, 0, 8, 10), '2027-01-08');
  expect(container.textContent).toContain('Salary late? Your budget is stretched to today.');
});

test('Review Focus 2: overspending today says so kindly', async () => {
  const { container } = await show(new Date(2026, 11, 17, 20), '2026-12-17', [flex('2026-12-17', 5000)]);
  expect(container.textContent).toContain('over today');
  expect(container.textContent).toContain("It's ok, tomorrow adjusts");
});

test('no salary yet → a button to log it, which opens the salary sheet', async () => {
  await show(new Date(2026, 11, 17, 20), '2026-12-17', [], []);
  fireEvent.click(screen.getByRole('button', { name: 'Log your salary' }));
  expect(activeSheet.value).toEqual({ kind: 'entry', opts: { mode: 'income', salary: true } });
});
