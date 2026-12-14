import { makeStore } from '../helpers';
import type { Entry, Recurring } from '../../src/db/schema';

const salary: Entry = { id: 's', type: 'income', amount: 6500000, categoryId: 'salary', note: 'Salary', date: '2026-12-02', isFixed: false, isSalary: true, createdAt: 1, updatedAt: 1 };
const gym: Recurring = { id: 'gym', type: 'expense', amount: 150000, categoryId: 'bills', note: 'Gym', dayOfMonth: 18, isFixed: true, active: true, startDate: '2026-11-01', skippedDates: [] };

test('saving an expense updates the live summary', async () => {
  const { store } = await makeStore(new Date(2026, 11, 17, 10), { entries: [salary], settings: { onboardingDone: true } as never });
  const before = store.summary.value!.spentToday;
  await store.saveEntry({ type: 'expense', amount: 12000, categoryId: 'coffee', note: 'Chai', date: '2026-12-17', isFixed: false, isSalary: false });
  expect(store.summary.value!.spentToday - before).toBe(12000);
  expect(store.data.value.entries.find((e) => e.note === 'Chai')?.id).toBeTruthy();
});

test('Review Focus 4: crossing midnight while open advances today and runs catch-up', async () => {
  const { store, setNow } = await makeStore(new Date(2026, 11, 17, 23, 59), { entries: [salary], recurring: [gym] });
  store.start();
  expect(store.today.value).toBe('2026-12-17');
  setNow(new Date(2026, 11, 18, 0, 1));
  document.dispatchEvent(new Event('visibilitychange'));
  await vi.waitFor(() => expect(store.today.value).toBe('2026-12-18'));
  await vi.waitFor(() => expect(store.data.value.entries.filter((e) => e.recurringId === 'gym').map((e) => e.date)).toEqual(['2026-12-18']));
  store.stop();
});

test('chooseLeftover stores the choice and makes it the new default', async () => {
  const { store } = await makeStore(new Date(2026, 11, 17), { entries: [salary] });
  await store.chooseLeftover('s', 'carry');
  expect(store.data.value.choices).toEqual([{ salaryEntryId: 's', leftoverChoice: 'carry' }]);
  expect(store.data.value.settings.leftoverDefault).toBe('carry');
});
