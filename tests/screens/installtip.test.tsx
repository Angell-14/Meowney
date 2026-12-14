import { render, screen, fireEvent } from '@testing-library/preact';
import { InstallTip, shouldShowInstallTip } from '../../src/screens/InstallTip';

const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1';

test('shown on iPhone Safari when not installed and not dismissed', () => {
  expect(shouldShowInstallTip(IOS, false, false)).toBe(true);
  expect(shouldShowInstallTip(IOS, true, false)).toBe(false);   // already on the home screen
  expect(shouldShowInstallTip(IOS, false, true)).toBe(false);   // dismissed
  expect(shouldShowInstallTip('Mozilla/5.0 (X11; Linux x86_64) Chrome/120', false, false)).toBe(false);
});

test('the tip explains the steps and can be dismissed', () => {
  const onClose = vi.fn();
  render(<InstallTip onClose={onClose} />);
  expect(document.body.textContent).toContain('Tap Share, then Add to Home Screen');
  fireEvent.click(screen.getByRole('button', { name: 'Got it' }));
  expect(onClose).toHaveBeenCalled();
});
