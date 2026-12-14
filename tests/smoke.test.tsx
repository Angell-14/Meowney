import { render, screen } from '@testing-library/preact';
import { App } from '../src/app/App';
import { StoreProvider } from '../src/app/store';
import { makeStore } from './helpers';

test('app shell shows the four tabs and an Add button', async () => {
  const { store } = await makeStore(new Date(2026, 11, 17));
  render(<StoreProvider store={store}><App /></StoreProvider>);
  const nav = screen.getByRole('navigation');
  for (const label of ['Home', 'Activity', 'Plan', 'Settings']) expect(nav.textContent).toContain(label);
  expect(screen.getByRole('button', { name: 'Add' })).toBeTruthy();
});
