import { render, screen } from '@testing-library/preact';
import { App } from '../src/app/App';

test('app shell shows the four tabs and an Add button', () => {
  render(<App />);
  const nav = screen.getByRole('navigation');
  for (const label of ['Home', 'Activity', 'Plan', 'Settings']) {
    expect(nav.textContent).toContain(label);
  }
  expect(screen.getByRole('button', { name: 'Add' })).toBeTruthy();
});
