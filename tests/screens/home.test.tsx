import { render, screen, fireEvent, waitFor } from '@testing-library/preact';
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
  expect(t).toContain('Thursday, 17 Dec');
  expect(t).toContain('19days to payday');
  expect(t).toContain('Good evening');
  // allowance(17) = floor((3135400 − 82000) / 20) = 152670 → left 121670 → shown as whole rupees, rounded down
  expect(t).toContain('₹1,216');
  expect(t).toContain('left today · of ₹1,526');
  expect(t).toContain('This week');
  expect(container.querySelector('svg.knots')).toBeTruthy();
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

test('the morning after a good day: a Purr-fect day! celebration, shown once', async () => {
  const { store } = await makeStore(new Date(2026, 11, 17, 9), data('2026-12-17', [flex('2026-12-16', 300)]));
  render(<StoreProvider store={store}><Home /></StoreProvider>);
  expect(screen.getByRole('dialog', { name: 'Purr-fect day!' })).toBeTruthy();
  expect(document.body.textContent).toMatch(/SAVED.*₹\d/);
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
  await waitFor(() => expect(store.data.value.settings.celebratedFor).toBe('2026-12-16'));
  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Purr-fect day!' })).toBeNull());
});

test('no celebration after an over-budget day, or a day with nothing logged', async () => {
  const over = await show(new Date(2026, 11, 17, 9), '2026-12-17', [flex('2026-12-16', 9000)]);
  expect(over.queryByRole('dialog')).toBeNull();
  over.unmount();
  const quiet = await show(new Date(2026, 11, 17, 9), '2026-12-17');
  expect(quiet.queryByRole('dialog')).toBeNull();
});

test('streak milestones get their own headline', async () => {
  const days = ['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14', '2026-12-15', '2026-12-16'].map((d) => flex(d, 100));
  const { store } = await makeStore(new Date(2026, 11, 17, 9), { ...data('2026-12-17', days), settings: { ...data('2026-12-17').settings, firstUseDate: '2026-12-10' } });
  render(<StoreProvider store={store}><Home /></StoreProvider>);
  expect(screen.getByRole('dialog').textContent).toContain('A whole week on budget!');
});
