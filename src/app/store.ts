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
  chooseLeftover(salaryEntryId: string, choice: 'save' | 'carry', remember?: boolean): Promise<void>;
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
      // A generated bill moved to another day: remember its original date so catch-up doesn't recreate it.
      if (prev?.recurringId && prev.date !== full.date) {
        const r = data.value.recurring.find((x) => x.id === prev.recurringId);
        if (r && !r.skippedDates.includes(prev.date)) await db.putRecurring({ ...r, skippedDates: [...r.skippedDates, prev.date] });
      }
      // Each new salary freezes its leftover choice at today's default, so later default changes never rewrite old periods.
      if (!prev && full.isSalary && full.type === 'income') {
        await db.putChoice({ salaryEntryId: full.id, leftoverChoice: data.value.settings.leftoverDefault });
      }
      await reload();
      return full;
    },
    async removeEntry(id) { await db.deleteEntry(id); await reload(); },
    async saveRecurring(r) {
      const old = r.id ? data.value.recurring.find((x) => x.id === r.id) : undefined;
      const full: Recurring = { skippedDates: [], ...r, id: r.id ?? uid() } as Recurring;
      // A new due day applies from today on; otherwise catch-up would invent a past occurrence on the new day.
      if (old && old.dayOfMonth !== full.dayOfMonth) full.startDate = today.value;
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
    async chooseLeftover(salaryEntryId, choice, remember = true) {
      await db.putChoice({ salaryEntryId, leftoverChoice: choice });
      if (remember) await db.putSettings({ ...data.value.settings, leftoverDefault: choice });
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
