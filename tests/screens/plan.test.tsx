import { render, screen, fireEvent, waitFor } from '@testing-library/preact';
import { StoreProvider } from '../../src/app/store';
import { Plan } from '../../src/screens/Plan';
import { SheetHost } from '../../src/sheets/SheetHost';
import { activeSheet } from '../../src/sheets/open';
import { makeStore } from '../helpers';
import { data, CATEGORIES } from '../budget/fixture';

async function show(today: Date, key: string, budgets?: number) {
  const d = data(key);
  if (budgets) d.categories = CATEGORIES.map((c) => ({ ...c, monthlyBudget: budgets }));
  const { store } = await makeStore(today, d);
  const utils = render(<StoreProvider store={store}><Plan /><SheetHost /></StoreProvider>);
  return { store, ...utils };
}
afterEach(() => { activeSheet.value = null; });

test('salary tree shows fixed costs, savings and money to spend', async () => {
  const { container } = await show(new Date(2026, 11, 2, 9), '2026-12-02');
  const t = container.textContent!;
  expect(t).toContain('₹65,000');
  expect(t).toContain('₹23,646');
  expect(t).toContain('₹10,000');
  expect(t).toContain('₹31,354');
  expect(t).toContain('2 Dec – 5 Jan');
  // 3135400 / 35 = 89582 → ₹895 a day
  expect(t).toMatch(/That's about ₹895 a day/);
});

test('adding a bill puts it on the line and reserves it', async () => {
  const { store } = await show(new Date(2026, 11, 2, 9), '2026-12-02');
  const before = store.summary.value!.fixedReserved;
  fireEvent.click(screen.getByRole('button', { name: '+ Add' }));
  await screen.findByRole('dialog');
  fireEvent.input(screen.getByPlaceholderText('Name'), { target: { value: 'Electricity' } });
  for (const k of ['1', '2', '0', '0']) fireEvent.click(screen.getByRole('button', { name: k }));
  fireEvent.input(screen.getByLabelText('Day of month'), { target: { value: '7' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save bill' }));
  await waitFor(() => expect(store.summary.value!.fixedReserved - before).toBe(120000));
  await waitFor(() => expect(document.body.textContent).toContain('7th'));
  expect(document.body.textContent).toContain('Electricity');
});

test('warns when category budgets add up to more than the spending money', async () => {
  const { container } = await show(new Date(2026, 11, 2, 9), '2026-12-02', 2000000);
  expect(container.textContent).toContain('Your category budgets add up to more than your spending money.');
});
