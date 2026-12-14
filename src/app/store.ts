import { signal, computed, type Signal, type ReadonlySignal } from '@preact/signals';
import { createContext, type ComponentChildren } from 'preact';
import { useContext } from 'preact/hooks';
import { jsx } from 'preact/jsx-runtime';
import type { AppData, Category, Entry, Recurring, Settings } from '../db/schema';
import { DEFAULT_SETTINGS } from '../db/schema';
import { runCatchUp, uid, type Db } from '../db/db';
import { summarize, type Summary } from '../budget/engine';
import { todayKey, type DayKey } from '../dates';

export type EntryDraft = Omit<Entry, 'id' | 'createdAt' | 'updatedAt'> & { id?: string };

export interface Store {
  db: Db;
  data: Signal<AppData>;
  today: Signal<DayKey>;
  now: () => Date;
  summary: ReadonlySignal<Summary | null>;
  load(): Promise<void>;
  saveEntry(e: EntryDraft): Promise<Entry>;
  removeEntry(id: string): Promise<void>;
  saveRecurring(r: Omit<Recurring, 'id' | 'skippedDates'> & { id?: string; skippedDates?: string[] }): Promise<Recurring>;
  removeRecurring(id: string): Promise<void>;
  saveCategory(c: Omit<Category, 'id'> & { id?: string }): Promise<Category>;
  saveSettings(patch: Partial<Settings>): Promise<void>;
  chooseLeftover(salaryEntryId: string, choice: 'save' | 'carry'): Promise<void>;
  refreshDay(): Promise<void>;
  start(): void;
  stop(): void;
}

const EMPTY: AppData = { entries: [], categories: [], recurring: [], choices: [], settings: DEFAULT_SETTINGS };

export function createStore(db: Db, clock: () => Date = () => new Date()): Store {
  const data = signal<AppData>(EMPTY);
  const today = signal<DayKey>(todayKey(clock()));
  const summary = computed(() => summarize(data.value, today.value));
  const reload = async () => { data.value = await db.all(); };
  let timer: ReturnType<typeof setInterval> | undefined;
  const onWake = () => { void store.refreshDay(); };

  const store: Store = {
    db, data, today, summary, now: clock,
    load: reload,
    async saveEntry(e) {
      const now = Date.now();
      const prev = e.id ? data.value.entries.find((x) => x.id === e.id) : undefined;
      const full: Entry = { ...e, id: e.id ?? uid(), createdAt: prev?.createdAt ?? now, updatedAt: now } as Entry;
      await db.putEntry(full);
      await reload();
      return full;
    },
    async removeEntry(id) { await db.deleteEntry(id); await reload(); },
    async saveRecurring(r) {
      const full: Recurring = { skippedDates: [], ...r, id: r.id ?? uid() } as Recurring;
      await db.putRecurring(full);
      await runCatchUp(db, today.value);
      await reload();
      return full;
    },
    async removeRecurring(id) { await db.deleteRecurring(id); await reload(); },
    async saveCategory(c) {
      const full = { ...c, id: c.id ?? uid() } as Category;
      await db.putCategory(full);
      await reload();
      return full;
    },
    async saveSettings(patch) { await db.putSettings({ ...data.value.settings, ...patch }); await reload(); },
    async chooseLeftover(salaryEntryId, choice) {
      await db.putChoice({ salaryEntryId, leftoverChoice: choice });
      await db.putSettings({ ...data.value.settings, leftoverDefault: choice });
      await reload();
    },
    async refreshDay() {
      const t = todayKey(clock());
      if (t !== today.value) {
        today.value = t;
        await runCatchUp(db, t);
        await reload();
      }
    },
    start() {
      document.addEventListener('visibilitychange', onWake);
      window.addEventListener('focus', onWake);
      timer = setInterval(onWake, 60_000);
    },
    stop() {
      document.removeEventListener('visibilitychange', onWake);
      window.removeEventListener('focus', onWake);
      if (timer) clearInterval(timer);
    },
  };
  return store;
}

const Ctx = createContext<Store | null>(null);
export function StoreProvider({ store, children }: { store: Store; children: ComponentChildren }) {
  return jsx(Ctx.Provider, { value: store, children });
}
export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside StoreProvider');
  return s;
}
