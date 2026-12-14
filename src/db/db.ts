import { openDB, type IDBPDatabase } from 'idb';
import type { AppData, Category, Entry, PeriodChoice, Recurring, Settings } from './schema';
import { DEFAULT_SETTINGS } from './schema';
import { dueOccurrences } from '../budget/recurring';
import { derivePeriods } from '../budget/engine';
import type { DayKey } from '../dates';

const STORES = ['entries', 'categories', 'recurring', 'choices', 'settings'] as const;

export const uid = () =>
  (globalThis.crypto && 'randomUUID' in globalThis.crypto ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`);

export interface Db {
  all(): Promise<AppData>;
  putEntry(e: Entry): Promise<void>;
  putEntries(es: Entry[]): Promise<void>;
  deleteEntry(id: string): Promise<void>;
  putCategory(c: Category): Promise<void>;
  putRecurring(r: Recurring): Promise<void>;
  deleteRecurring(id: string): Promise<void>;
  putChoice(c: PeriodChoice): Promise<void>;
  putSettings(s: Settings): Promise<void>;
  replaceAll(d: AppData): Promise<void>;
  clear(): Promise<void>;
}

export async function openDb(name = 'tally-v1'): Promise<Db> {
  const idb: IDBPDatabase = await openDB(name, 1, {
    upgrade(db) {
      db.createObjectStore('entries', { keyPath: 'id' });
      db.createObjectStore('categories', { keyPath: 'id' });
      db.createObjectStore('recurring', { keyPath: 'id' });
      db.createObjectStore('choices', { keyPath: 'salaryEntryId' });
      db.createObjectStore('settings');
    },
  });
  const db: Db = {
    async all() {
      const [entries, categories, recurring, choices, settings] = await Promise.all([
        idb.getAll('entries'), idb.getAll('categories'), idb.getAll('recurring'), idb.getAll('choices'), idb.get('settings', 'settings'),
      ]);
      categories.sort((a: Category, b: Category) => a.order - b.order);
      return { entries, categories, recurring, choices, settings: { ...DEFAULT_SETTINGS, ...(settings ?? {}) } };
    },
    async putEntry(e) { await idb.put('entries', e); },
    async putEntries(es) {
      const tx = idb.transaction('entries', 'readwrite');
      await Promise.all([...es.map((e) => tx.store.put(e)), tx.done]);
    },
    async deleteEntry(id) {
      const tx = idb.transaction(['entries', 'recurring'], 'readwrite');
      const e: Entry | undefined = await tx.objectStore('entries').get(id);
      if (e?.recurringId) {
        const r: Recurring | undefined = await tx.objectStore('recurring').get(e.recurringId);
        if (r && !r.skippedDates.includes(e.date)) await tx.objectStore('recurring').put({ ...r, skippedDates: [...r.skippedDates, e.date] });
      }
      await tx.objectStore('entries').delete(id);
      await tx.done;
    },
    async putCategory(c) { await idb.put('categories', c); },
    async putRecurring(r) { await idb.put('recurring', r); },
    async deleteRecurring(id) { await idb.delete('recurring', id); },
    async putChoice(c) { await idb.put('choices', c); },
    async putSettings(s) { await idb.put('settings', s, 'settings'); },
    async replaceAll(d) {
      const tx = idb.transaction([...STORES], 'readwrite');
      for (const s of STORES) await tx.objectStore(s).clear();
      for (const e of d.entries) await tx.objectStore('entries').put(e);
      for (const c of d.categories) await tx.objectStore('categories').put(c);
      for (const r of d.recurring) await tx.objectStore('recurring').put(r);
      for (const c of d.choices) await tx.objectStore('choices').put(c);
      await tx.objectStore('settings').put(d.settings, 'settings');
      await tx.done;
    },
    async clear() {
      const tx = idb.transaction([...STORES], 'readwrite');
      await Promise.all([...STORES.map((s) => tx.objectStore(s).clear()), tx.done]);
    },
  };
  return db;
}

const STARTER: Array<[string, string, Category['color']]> = [
  ['Groceries', 'groceries', 'groceries'], ['Eating out', 'eating', 'eating'], ['Transport', 'transport', 'transport'],
  ['Shopping', 'shopping', 'shopping'], ['Fun', 'fun', 'fun'], ['Health', 'health', 'health'],
  ['Chai & coffee', 'coffee', 'coffee'], ['Gifts', 'gifts', 'gifts'], ['Home', 'home', 'home'], ['Bills', 'phone', 'grey'],
];

export async function seedDefaults(db: Db): Promise<void> {
  const { categories, settings } = await db.all();
  if (categories.length === 0) {
    for (const [i, [name, icon, color]] of STARTER.entries()) {
      await db.putCategory({ id: icon === 'phone' ? 'bills' : icon, name, icon, color, monthlyBudget: null, order: i, archived: false });
    }
  }
  await db.putSettings(settings);
}

/** Create recurring entries that fell due while the app was closed. Returns how many were made. */
export async function runCatchUp(db: Db, today: DayKey): Promise<number> {
  const { entries, recurring, settings } = await db.all();
  const periods = derivePeriods(entries);
  const from = periods.length ? periods[periods.length - 1].start : settings.firstUseDate;
  if (!from) return 0;
  const due = dueOccurrences(recurring, entries, from, today);
  const now = Date.now();
  await db.putEntries(due.map((d) => ({ ...d, id: uid(), createdAt: now, updatedAt: now })));
  return due.length;
}
