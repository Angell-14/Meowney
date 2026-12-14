import { render } from 'preact';
import sprite from './art/sprite.svg?raw';
import './styles/tokens.css';
import './styles/app.css';
import { App } from './app/App';
import { createStore, StoreProvider } from './app/store';
import { openDb, memoryDb, seedDefaults, runCatchUp, type Db } from './db/db';
import { go } from './app/router';
import { todayKey } from './dates';
import { toast } from './app/Toast';
import { registerSW } from 'virtual:pwa-register';

document.getElementById('sprite')!.innerHTML = sprite;

// iPhone: no pinch-zoom inside the app (Safari's own pinch gesture events).
for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });

async function boot() {
  let db: Db;
  try { db = await openDb(); await db.all(); } catch { db = memoryDb(); }
  await seedDefaults(db);
  if ((import.meta.env.DEV || import.meta.env.MODE === 'preview') && new URLSearchParams(location.search).has('sample')) {
    const { sampleData } = await import('./dev/sample');
    await db.replaceAll(sampleData(new Date(), (await db.all()).categories));
    history.replaceState(null, '', location.pathname + '#/home');
  }
  const store = createStore(db);
  await store.load();
  if (!store.data.value.settings.onboardingDone) go('onboarding');
  else { await runCatchUp(db, todayKey()); await store.load(); }
  store.start();
  void navigator.storage?.persist?.();
  render(<StoreProvider store={store}><App /></StoreProvider>, document.getElementById('root')!);
  // New versions apply quietly the next time the app is put away, then say hello.
  if (localStorage.getItem('tally-updated')) { localStorage.removeItem('tally-updated'); setTimeout(() => toast('Updated ✨'), 600); }
  const updateSW = registerSW({
    onNeedRefresh() {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) { localStorage.setItem('tally-updated', '1'); void updateSW(true); }
      }, { once: true });
    },
  });
}
void boot();
