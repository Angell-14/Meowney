import { render, screen, fireEvent, within } from '@testing-library/preact';
import { StoreProvider } from '../../src/app/store';
import { Activity } from '../../src/screens/Activity';
import { activeSheet } from '../../src/sheets/open';
import { makeStore } from '../helpers';
import { data, entry } from '../budget/fixture';

const swiggy = entry({ id: 'sw', date: '2026-12-16', amount: 64000, categoryId: 'eating', note: 'Swiggy · biryani' });
const older = entry({ id: 'ol', date: '2026-12-10', amount: 9000, categoryId: 'groceries', note: 'Milk' });
const zepto = entry({ id: 'ze', date: '2026-12-17', amount: 31000, categoryId: 'groceries', note: 'Zepto' });

async function show() {
  const { store } = await makeStore(new Date(2026, 11, 17, 20), data('2026-12-17', [swiggy, zepto, older]));
  return render(<StoreProvider store={store}><Activity /></StoreProvider>);
}
afterEach(() => { activeSheet.value = null; });

test('day groups newest first, with week spending on top', async () => {
  await show();
  const days = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
  expect(days[0]).toBe('Today');
  expect(days[1]).toBe('Yesterday');
  expect(days).toContain('Thursday, 10 Dec');
  expect(days.indexOf('Thursday, 10 Dec')).toBeGreaterThan(1);
  expect(document.body.textContent).toContain('Spent this week');
});

test('search narrows to matching notes, case-insensitive', async () => {
  await show();
  fireEvent.input(screen.getByRole('searchbox'), { target: { value: 'swig' } });
  const rows = screen.getAllByRole('button', { name: /−₹/ });
  expect(rows).toHaveLength(1);
  expect(rows[0].textContent).toContain('Swiggy');
});

test('the Bills filter shows only fixed costs', async () => {
  await show();
  fireEvent.click(screen.getByRole('button', { name: 'Bills' }));
  const rows = screen.getAllByRole('button', { name: /−₹/ });
  expect(rows.length).toBeGreaterThan(0);
  for (const r of rows) expect(within(r).queryByText('Zepto')).toBeNull();
  expect(rows.some((r) => r.textContent!.includes('phone'))).toBe(true);
});

test('tapping a row opens the entry for editing', async () => {
  await show();
  fireEvent.click(screen.getByRole('button', { name: /Zepto/ }));
  expect(activeSheet.value).toMatchObject({ kind: 'entry', opts: { entry: { id: 'ze' } } });
});
