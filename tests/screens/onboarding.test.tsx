import { render, screen } from '@testing-library/preact';
import { StoreProvider } from '../../src/app/store';
import { Onboarding, billsPaidSince, completeOnboarding, type OnboardingAnswers } from '../../src/screens/Onboarding';
import { makeStore } from '../helpers';

const answers: OnboardingAnswers = {
  salary: 6500000,
  salaryDate: '2026-12-02',
  bills: [
    { name: 'Rent', icon: 'home', amount: 1800000, day: 1 },
    { name: 'Internet', icon: 'internet', amount: 79900, day: 3 },
  ],
  savings: 1000000,
  spentSince: 500000,
  unpaid: [],
};

test('bills already due since the salary date are listed as paid', () => {
  expect(billsPaidSince(answers, '2026-12-17')).toEqual([{ name: 'Internet', date: '2026-12-03', amount: 79900, key: 'Internet|2026-12-03' }]);
});

test('completing onboarding sets everything up and Home has an allowance', async () => {
  const { store } = await makeStore(new Date(2026, 11, 17, 10));
  await completeOnboarding(store, answers);
  const d = store.data.value;
  expect(d.settings.onboardingDone).toBe(true);
  expect(d.settings.savingsPerPeriod).toBe(1000000);
  expect(d.settings.firstUseDate).toBe('2026-12-17'); // judged from the day you start
  expect(d.entries.filter((e) => e.isSalary)).toHaveLength(1);
  expect(d.entries.find((e) => e.note === 'Before Meowney')).toMatchObject({ amount: 500000, date: '2026-12-02', isFixed: false });
  expect(d.entries.filter((e) => e.recurringId).map((e) => [e.note, e.date])).toEqual([['Internet', '2026-12-03']]);
  // spending money = 65000 − (799 paid + 18000 Jan 1 + 799 Jan 3) − 10000 = 35402 → minus 5000 spent, over 20 days
  expect(store.summary.value!.allowance).toBe(Math.floor((3540200 - 500000) / 20));
});

test('an unticked bill is not counted as paid on its old date, but stays owed (due today)', async () => {
  const { store } = await makeStore(new Date(2026, 11, 17, 10));
  await completeOnboarding(store, { ...answers, unpaid: ['Internet|2026-12-03'] });
  expect(store.data.value.entries.filter((e) => e.recurringId).map((e) => [e.note, e.date])).toEqual([['Internet', '2026-12-17']]);
  expect(store.data.value.recurring.find((r) => r.note === 'Internet')!.skippedDates).toEqual(['2026-12-03']);
});

test('the first step introduces Patchy and the privacy promise', async () => {
  const { store } = await makeStore(new Date(2026, 11, 17, 10));
  render(<StoreProvider store={store}><Onboarding /></StoreProvider>);
  expect(document.body.textContent).toContain("Hi, I'm Patchy. I'll help your salary last the month.");
  expect(document.body.textContent).toContain('Your data stays on this phone');
  expect(screen.getByRole('button', { name: "Let's start" })).toBeTruthy();
});
