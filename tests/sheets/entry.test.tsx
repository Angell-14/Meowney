import { render, screen, fireEvent, waitFor } from '@testing-library/preact';
import { StoreProvider } from '../../src/app/store';
import { SheetHost } from '../../src/sheets/SheetHost';
import { openEntrySheet, activeSheet } from '../../src/sheets/open';
import { route } from '../../src/app/router';
import { makeStore } from '../helpers';
import { data, entry } from '../budget/fixture';

async function setup(extra = [] as ReturnType<typeof entry>[]) {
  const { store } = await makeStore(new Date(2026, 11, 17, 20), data('2026-12-17', extra));
  // the fixture has only 3 categories; add the real starter set's coffee category
  await store.saveCategory({ id: 'coffee', name: 'Chai & coffee', icon: 'coffee', color: 'coffee', monthlyBudget: null, order: 5, archived: false });
  const utils = render(<StoreProvider store={store}><SheetHost /></StoreProvider>);
  return { store, ...utils };
}
const press = (...keys: string[]) => keys.forEach((k) => fireEvent.click(screen.getByRole('button', { name: k })));

afterEach(() => { activeSheet.value = null; });

test('typing on the keypad shows a rupee amount, and live feedback from Patchy', async () => {
  const { container } = await setup();
  openEntrySheet();
  await screen.findByRole('dialog');
  press('1', '2', '0');
  expect(screen.getByTestId('amount').textContent).toBe('₹120');
  expect(container.ownerDocument.body.textContent).toMatch(/After this you still have ₹[\d,]+ today/);
});

test('choosing a category and saving stores an expense for today', async () => {
  const { store } = await setup();
  openEntrySheet();
  await screen.findByRole('dialog');
  const add = screen.getByRole('button', { name: 'Add expense' }) as HTMLButtonElement;
  expect(add.disabled).toBe(true);
  press('1', '2', '0');
  fireEvent.click(screen.getByRole('radio', { name: 'Chai & coffee' }));
  fireEvent.input(screen.getByPlaceholderText('Add a note'), { target: { value: 'Chai with Riya' } });
  fireEvent.click(add);
  await waitFor(() => expect(store.data.value.entries.find((e) => e.note === 'Chai with Riya')).toMatchObject({
    amount: 12000, categoryId: 'coffee', type: 'expense', date: '2026-12-17', isFixed: false, isSalary: false,
  }));
  expect(activeSheet.value).toBeNull();
});

test('editing an entry offers Delete, which removes it', async () => {
  const chai = entry({ id: 'chai', amount: 4000, date: '2026-12-16', categoryId: 'coffee', note: 'Chai' });
  const { store } = await setup([chai]);
  openEntrySheet({ entry: chai });
  await screen.findByRole('dialog');
  expect(screen.getByTestId('amount').textContent).toBe('₹40');
  fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
  await waitFor(() => expect(store.data.value.entries.find((e) => e.id === 'chai')).toBeUndefined());
});

test('saving a salary goes to the payday screen', async () => {
  const { store } = await setup();
  openEntrySheet({ mode: 'income', salary: true });
  await screen.findByRole('dialog');
  press('6', '5', '0', '0', '0');
  fireEvent.click(screen.getByRole('button', { name: 'Add income' }));
  await waitFor(() => expect(route.value).toBe('payday'));
  expect(store.data.value.entries.filter((e) => e.isSalary && e.date === '2026-12-17')).toHaveLength(1);
});
