import { Icon } from '../art/Icon';

const TABS = [
  { key: 'home', label: 'Home' },
  { key: 'activity', label: 'Activity' },
  { key: 'plan', label: 'Plan' },
  { key: 'settings', label: 'Settings' },
] as const;

export function App() {
  return (
    <div class="app">
      <div class="dock-fade" />
      <div class="dock">
        <nav class="tabs" aria-label="Main">
          {TABS.map((t) => (
            <a key={t.key} class={`tab${t.key === 'home' ? ' on' : ''}`} href={`#/${t.key}`}>
              <Icon name={`tab-${t.key}`} />
              {t.label}
            </a>
          ))}
        </nav>
        <button class="fab" aria-label="Add">
          <Icon name="ui-plus" />
        </button>
      </div>
    </div>
  );
}
