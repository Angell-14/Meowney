import { render, screen, fireEvent, waitFor } from '@testing-library/preact';
import { StoreProvider } from '../../src/app/store';
import { Payday } from '../../src/screens/Payday';
import { route } from '../../src/app/router';
import { makeStore } from '../helpers';
import { data, entry } from '../budget/fixture';
import { formatINR } from '../../src/money';

// December closes with exactly ₹1,860 left: spending money 3135400 − flexible 2949400 = 186000
const dec = entry({ id: 'big', amount: 2949400, date: '2026-12-20' });

test('payday asks what to do with last month\'s leftover, previews the daily boost, and saves the choice', async () => {
  const { store } = await makeStore(new Date(2027, 0, 4, 9), data('2027-01-04', [dec], ['2026-12-02', '2027-01-04']));
  render(<StoreProvider store={store}><Payday /></StoreProvider>);
  const t = document.body.textContent!;
  expect(t).toContain('₹65,000');
  expect(t).toContain('You had ₹1,860 left last month');
  expect(t).toContain('+₹56 a day'); // 186000 / 33 days
  fireEvent.click(screen.getByRole('radio', { name: /Spend it/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Start the new month' }));
  await waitFor(() => expect(store.data.value.choices).toEqual([{ salaryEntryId: 'sal-2027-01-04', leftoverChoice: 'carry' }]));
  expect(route.value).toBe('home');
});

test('a month that ended over budget is explained, with no choice to make', async () => {
  const over = entry({ id: 'over', amount: 3335400, date: '2026-12-20' });
  const { store } = await makeStore(new Date(2027, 0, 4, 9), data('2027-01-04', [over], ['2026-12-02', '2027-01-04']));
  render(<StoreProvider store={store}><Payday /></StoreProvider>);
  expect(document.body.textContent).toContain('Last month went ₹2,000 over. That comes out of this month.');
  expect(screen.queryByRole('radio', { name: /Spend it/ })).toBeNull();
});

test('opened mid-period, the daily figure matches the live allowance', async () => {
  const { store } = await makeStore(new Date(2026, 11, 17, 9), data('2026-12-17', [entry({ id: 'x', amount: 500000, date: '2026-12-10' })]));
  render(<StoreProvider store={store}><Payday /></StoreProvider>);
  const allowance = formatINR(store.summary.value!.allowance, { rupees: true });
  expect(document.body.textContent).toContain(`New daily budget ${allowance}`);
});
