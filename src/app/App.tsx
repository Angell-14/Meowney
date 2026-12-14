import { Icon } from '../art/Icon';
import { route, type Route } from './router';
import { Toast } from './Toast';
import { activeSheet, openEntrySheet } from '../sheets/open';
import { SheetHost } from '../sheets/SheetHost';
import { SCREENS } from '../screens';
import { useStore } from './store';

const TABS: Array<{ key: Route; label: string }> = [
  { key: 'home', label: 'Home' },
  { key: 'activity', label: 'Activity' },
  { key: 'plan', label: 'Plan' },
  { key: 'settings', label: 'Settings' },
];

export function App() {
  const r = route.value;
  const Screen = SCREENS[r];
  const showDock = r !== 'onboarding' && r !== 'payday';
  const store = useStore();
  return (
    <div class="app">
      <div class="statusbar" aria-hidden="true" />
      {!store.db.persistent && <div class="pad"><div class="banner" role="note">This preview can't save on this device, so changes disappear when you close it.</div></div>}
      <main key={r} class="screen"><Screen /></main>
      {showDock && (
        <>
          <div class="dock">
            <nav class="tabs" aria-label="Main">
              {TABS.map((t) => (
                <a key={t.key} class={`tab${t.key === r || (r === 'budgets' && t.key === 'home') || ((r === 'checkup' || r === 'import') && t.key === 'plan') ? ' on' : ''}`} href={`#/${t.key}`} aria-current={t.key === r ? 'page' : undefined}>
                  <Icon name={`tab-${t.key}`} />
                  {t.label}
                </a>
              ))}
            </nav>
            <button class="fab" aria-label="Add" onClick={() => openEntrySheet()}>
              <Icon name="ui-plus" />
            </button>
          </div>
        </>
      )}
      {activeSheet.value && <SheetHost />}
      <Toast />
    </div>
  );
}
