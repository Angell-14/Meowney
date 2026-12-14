import { Icon } from '../art/Icon';
import { route, type Route } from './router';
import { Toast } from './Toast';
import { activeSheet, openEntrySheet } from '../sheets/open';
import { SheetHost } from '../sheets/SheetHost';
import { SCREENS } from '../screens';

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
  return (
    <div class="app">
      <main key={r} class="screen"><Screen /></main>
      {showDock && (
        <>
          <div class="dock-fade" />
          <div class="dock">
            <nav class="tabs" aria-label="Main">
              {TABS.map((t) => (
                <a key={t.key} class={`tab${t.key === r || (r === 'budgets' && t.key === 'home') ? ' on' : ''}`} href={`#/${t.key}`} aria-current={t.key === r ? 'page' : undefined}>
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
