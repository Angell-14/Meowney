import { render } from 'preact';
import sprite from './art/sprite.svg?raw';
import './styles/tokens.css';
import './styles/app.css';
import { App } from './app/App';
import { createStore, StoreProvider } from './app/store';
import { openDb, seedDefaults, runCatchUp } from './db/db';
import { go } from './app/router';
import { todayKey } from './dates';

document.getElementById('sprite')!.innerHTML = sprite;

async function boot() {
  const db = await openDb();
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
}
void boot();
