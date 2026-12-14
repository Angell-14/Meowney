import { openDb, seedDefaults, runCatchUp } from '../../src/db/db';
import type { Entry } from '../../src/db/schema';

let k = 0;
const fresh = () => openDb(`test-${++k}`);
const e = (p: Partial<Entry>): Entry => ({
  id: 'a', type: 'expense', amount: 12000, categoryId: 'coffee', note: 'Chai', date: '2026-12-17', isFixed: false, isSalary: false, createdAt: 1, updatedAt: 1, ...p,
});

test('putEntry round-trips through all()', async () => {
  const db = await fresh();
  await db.putEntry(e({}));
  const all = await db.all();
  expect(all.entries).toHaveLength(1);
  expect(all.entries[0].note).toBe('Chai');
});

test('seedDefaults adds the starter categories once', async () => {
  const db = await fresh();
  await seedDefaults(db);
  await seedDefaults(db);
  const { categories, settings } = await db.all();
  expect(categories.map((c) => c.name)).toEqual(['Groceries', 'Eating out', 'Transport', 'Shopping', 'Fun', 'Health', 'Chai & coffee', 'Gifts', 'Home', 'Bills']);
  expect(settings.leftoverDefault).toBe('save');
  expect(settings.savingsPerPeriod).toBe(0);
});

test('deleting a generated entry records a skipped date on its recurring item', async () => {
  const db = await fresh();
  await db.putRecurring({ id: 'rent', type: 'expense', amount: 1, categoryId: 'bills', note: 'Rent', dayOfMonth: 1, isFixed: true, active: true, startDate: '2026-11-01', skippedDates: [] });
  await db.putEntry(e({ id: 'g', recurringId: 'rent', date: '2027-01-01' }));
  await db.deleteEntry('g');
  const { recurring, entries } = await db.all();
  expect(entries).toHaveLength(0);
  expect(recurring[0].skippedDates).toEqual(['2027-01-01']);
});

test('runCatchUp writes due occurrences since the latest salary, and is idempotent', async () => {
  const db = await fresh();
  await seedDefaults(db);
  await db.putEntry(e({ id: 's', type: 'income', isSalary: true, amount: 6500000, date: '2026-12-02', categoryId: 'salary' }));
  await db.putRecurring({ id: 'rent', type: 'expense', amount: 1800000, categoryId: 'bills', note: 'Rent', dayOfMonth: 1, isFixed: true, active: true, startDate: '2026-11-01', skippedDates: [] });
  expect(await runCatchUp(db, '2027-01-03')).toBe(1);
  expect(await runCatchUp(db, '2027-01-03')).toBe(0);
  const { entries } = await db.all();
  expect(entries.filter((x) => x.recurringId === 'rent').map((x) => x.date)).toEqual(['2027-01-01']);
});

test('clear() empties every store', async () => {
  const db = await fresh();
  await seedDefaults(db);
  await db.putEntry(e({}));
  await db.clear();
  const all = await db.all();
  expect(all.entries).toHaveLength(0);
  expect(all.categories).toHaveLength(0);
});

test('memoryDb behaves like the real store (fallback when the browser refuses storage)', async () => {
  const { memoryDb } = await import('../../src/db/db');
  const db = memoryDb();
  await seedDefaults(db);
  await db.putEntry(e({ id: 'm1' }));
  await db.putRecurring({ id: 'rent', type: 'expense', amount: 1, categoryId: 'bills', note: 'Rent', dayOfMonth: 1, isFixed: true, active: true, startDate: '2026-11-01', skippedDates: [] });
  await db.putEntry(e({ id: 'g', recurringId: 'rent', date: '2027-01-01' }));
  await db.deleteEntry('g');
  const all = await db.all();
  expect(all.entries.map((x) => x.id)).toEqual(['m1']);
  expect(all.recurring[0].skippedDates).toEqual(['2027-01-01']);
  expect(all.categories[0].name).toBe('Groceries');
  expect(db.persistent).toBe(false);
});
