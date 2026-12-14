import { useState } from 'preact/hooks';
import { Icon } from '../art/Icon';

const KEY = 'tally-install-tip-dismissed';
export function shouldShowInstallTip(ua: string, standalone: boolean, dismissed: boolean): boolean {
  return /iPhone|iPad|iPod/.test(ua) && !standalone && !dismissed;
}
export function InstallTip({ onClose }: { onClose: () => void }) {
  return (
    <div class="banner install-tip" role="note">
      <Icon name="paw" size={22} />
      <span>Make Meowney an app: Tap Share, then Add to Home Screen. It'll work offline, like a real app.</span>
      <button class="textbtn" onClick={onClose}>Got it</button>
    </div>
  );
}
/** Home-screen hint for iPhone Safari; remembers when dismissed. */
export function InstallTipHost() {
  const standalone = typeof matchMedia !== 'undefined' && (matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true);
  const [hidden, setHidden] = useState(() => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } });
  if (!shouldShowInstallTip(navigator.userAgent, standalone, hidden)) return null;
  return <div class="pad"><InstallTip onClose={() => { try { localStorage.setItem(KEY, '1'); } catch { /* ignore */ } setHidden(true); }} /></div>;
}
