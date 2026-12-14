import { makeStore } from './helpers';
import { runCatchUp } from '../src/db/db';
import { parseBackup, backupText } from '../src/db/backup';
import { completeOnboarding, type OnboardingAnswers } from '../src/screens/Onboarding';
import { data } from './budget/fixture';
import type { Entry, Recurring } from '../src/db/schema';

const sal = (id: string, date: string): Entry => ({ id, type: 'income', amount: 6500000, categoryId: 'salary', note: 'Salary', date, isFixed: false, isSalary: true, createdAt: 1, updatedAt: 1 });
const rent: Recurring = { id: 'rent', type: 'expense', amount: 1800000, categoryId: 'bills', note: 'Rent', dayOfMonth: 1, isFixed: true, active: true, startDate: '2026-11-01', skippedDates: [] };

test('review 1: a forced carry after an over-budget month does not change the remembered default', async () => {
  const { store } = await makeStore(new Date(2027, 0, 4), { entries: [sal('dec', '2026-12-02'), sal('jan', '2027-01-04')] });
  await store.chooseLeftover('jan', 'carry', false);
  expect(store.data.value.settings.leftoverDefault).toBe('save');
});

test('review 1: a new salary freezes its leftover choice at the current default', async () => {
  const { store } = await makeStore(new Date(2026, 11, 2), { entries: [] });
  const s = await store.saveEntry({ type: 'income', amount: 6500000, categoryId: 'salary', note: 'Salary', date: '2026-12-02', isFixed: false, isSalary: true });
  expect(store.data.value.choices).toEqual([{ salaryEntryId: s.id, leftoverChoice: 'save' }]);
  await store.saveSettings({ leftoverDefault: 'carry' });
  expect(store.data.value.choices.find((c) => c.salaryEntryId === s.id)!.leftoverChoice).toBe('save');
});

test('review 2: moving a generated bill to another date does not book it twice', async () => {
  const { store, db } = await makeStore(new Date(2026, 11, 14), { entries: [sal('dec', '2026-11-28')], recurring: [rent] });
  await runCatchUp(db, '2026-12-14'); await store.load();
  const gen = store.data.value.entries.find((e) => e.recurringId === 'rent')!;
  await store.saveEntry({ ...gen, date: '2026-12-02' });
  await runCatchUp(db, '2026-12-14'); await store.load();
  expect(store.data.value.entries.filter((e) => e.recurringId === 'rent').map((e) => e.date)).toEqual(['2026-12-02']);
});

test('review 2: changing a bill\'s day does not create an extra one in the past', async () => {
  const { store, db } = await makeStore(new Date(2026, 11, 14), { entries: [sal('dec', '2026-11-28')], recurring: [rent] });
  await runCatchUp(db, '2026-12-14'); await store.load();
  await store.saveRecurring({ ...rent, dayOfMonth: 3 });
  expect(store.data.value.entries.filter((e) => e.recurringId === 'rent').map((e) => e.date)).toEqual(['2026-12-01']);
});

const answers = (p: Partial<OnboardingAnswers> = {}): OnboardingAnswers => ({
  salary: 5000000, salaryDate: '2026-11-30', bills: [{ name: 'Rent', icon: 'home', amount: 2000000, day: 1 }], savings: 0, spentSince: 0, unpaid: [], ...p,
});

test('review 3: a bill unticked as "not paid yet" is still kept aside (due today)', async () => {
  const { store } = await makeStore(new Date(2026, 11, 14, 10));
  await completeOnboarding(store, answers({ unpaid: ['Rent|2026-12-01'] }));
  expect(store.summary.value!.fixedReserved).toBe(2000000);
  const due = store.data.value.entries.filter((e) => e.isFixed);
  expect(due.map((e) => [e.note, e.date])).toEqual([['Rent', '2026-12-14']]);
});

test('review 4: two unnamed onboarding bills are both kept', async () => {
  const { store } = await makeStore(new Date(2026, 11, 14, 10));
  await completeOnboarding(store, answers({ bills: [{ name: 'Bill', icon: 'more', amount: 10000, day: 20 }, { name: 'Bill', icon: 'more', amount: 20000, day: 21 }] }));
  expect(store.data.value.recurring).toHaveLength(2);
});

test('review 5: null items and bad settings are rejected with a reason, not a crash', () => {
  const good = JSON.parse(backupText(data('2026-12-17'), 1));
  for (const k of ['entries', 'categories', 'recurring', 'choices']) {
    const bad = { ...good, [k]: [null] };
    const r = parseBackup(JSON.stringify(bad));
    expect(r.ok).toBe(false);
  }
  const badSettings = { ...good, settings: { ...good.settings, savingsPerPeriod: 'abc' } };
  const r = parseBackup(JSON.stringify(badSettings));
  expect(r.ok).toBe(false);
  if (!r.ok) expect(r.reason).toMatch(/settings/);
  expect(parseBackup(JSON.stringify({ ...good, settings: { ...good.settings, leftoverDefault: 'maybe' } })).ok).toBe(false);
});
