import { openDb, seedDefaults } from '../src/db/db';
import { createStore } from '../src/app/store';
import type { AppData } from '../src/db/schema';

let k = 0;
/** A real store over a fresh fake-indexeddb database, optionally pre-filled. */
export async function makeStore(now: Date, fill?: Partial<AppData>) {
  let clock = now;
  const db = await openDb(`store-test-${++k}`);
  await seedDefaults(db);
  if (fill) {
    const cur = await db.all();
    await db.replaceAll({ ...cur, ...fill, settings: { ...cur.settings, ...(fill.settings ?? {}) } });
  }
  const store = createStore(db, () => clock);
  await store.load();
  return { store, db, setNow: (d: Date) => { clock = d; } };
}
