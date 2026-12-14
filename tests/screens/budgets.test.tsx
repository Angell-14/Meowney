import { render, screen, fireEvent, waitFor } from '@testing-library/preact';
import { StoreProvider } from '../../src/app/store';
import { Budgets } from '../../src/screens/Budgets';
import { Settings } from '../../src/screens/Settings';
import { SheetHost } from '../../src/sheets/SheetHost';
import { activeSheet } from '../../src/sheets/open';
import { makeStore } from '../helpers';

afterEach(() => { activeSheet.value = null; });

test('setting a monthly budget on a category', async () => {
  const { store } = await makeStore(new Date(2026, 11, 17));
  render(<StoreProvider store={store}><Budgets /><SheetHost /></StoreProvider>);
  fireEvent.click(screen.getByRole('button', { name: /^Groceries,/ }));
  await screen.findByRole('dialog');
  for (const k of ['2', '8', '0', '0']) fireEvent.click(screen.getByRole('button', { name: k }));
  fireEvent.click(screen.getByRole('button', { name: 'Save category' }));
  await waitFor(() => expect(store.data.value.categories.find((c) => c.id === 'groceries')!.monthlyBudget).toBe(280000));
});

test('adding a new category', async () => {
  const { store } = await makeStore(new Date(2026, 11, 17));
  render(<StoreProvider store={store}><Budgets /><SheetHost /></StoreProvider>);
  fireEvent.click(screen.getByRole('button', { name: '+ Add category' }));
  await screen.findByRole('dialog');
  fireEvent.input(screen.getByPlaceholderText('Name'), { target: { value: 'Pets' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save category' }));
  await waitFor(() => expect(store.data.value.categories.map((c) => c.name)).toContain('Pets'));
});

test('moving a category up reorders it', async () => {
  const { store } = await makeStore(new Date(2026, 11, 17));
  render(<StoreProvider store={store}><Budgets /><SheetHost /></StoreProvider>);
  fireEvent.click(screen.getByRole('button', { name: 'Move Eating out up' }));
  await waitFor(() => expect(store.data.value.categories.slice(0, 2).map((c) => c.name)).toEqual(['Eating out', 'Groceries']));
});

test('settings shows backup, restore and privacy', async () => {
  const { store } = await makeStore(new Date(2026, 11, 17));
  render(<StoreProvider store={store}><Settings /></StoreProvider>);
  const t = document.body.textContent!;
  for (const s of ['Back up now', 'Restore from a backup', 'Your data stays on this phone']) expect(t).toContain(s);
});
