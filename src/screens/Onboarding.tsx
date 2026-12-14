import { useState } from 'preact/hooks';
import { useStore, type Store } from '../app/store';
import { go } from '../app/router';
import { Patchy } from '../art/Patchy';
import { Icon } from '../art/Icon';
import { Keypad, keypadDisplay } from '../sheets/Keypad';
import { occurrenceDates } from '../budget/recurring';
import { runCatchUp, uid } from '../db/db';
import { formatINR, keypadToPaise, parseKeypad, type Paise } from '../money';
import { addDays, formatDayShort, type DayKey } from '../dates';
import type { Recurring } from '../db/schema';
import './onboarding.css';

export interface OnboardingBill { name: string; icon: string; amount: Paise; day: number }
export interface OnboardingAnswers {
  salary: Paise; salaryDate: DayKey; bills: OnboardingBill[]; savings: Paise; spentSince: Paise;
  /** keys "name|date" of bills the owner unticked (not paid yet). */
  unpaid: string[];
}

const asRecurring = (b: OnboardingBill, startDate: DayKey, id = 'preview'): Recurring => ({
  id, type: 'expense', amount: b.amount, categoryId: 'bills', note: b.name,
  dayOfMonth: b.day, isFixed: true, active: true, startDate, skippedDates: [], icon: b.icon,
});

export function billsPaidSince(a: OnboardingAnswers, today: DayKey) {
  return a.bills.flatMap((b) => occurrenceDates(asRecurring(b, a.salaryDate), a.salaryDate, today)
    .map((date) => ({ name: b.name, date, amount: b.amount, key: `${b.name}|${date}` })));
}

export async function completeOnboarding(store: Store, a: OnboardingAnswers): Promise<void> {
  const today = store.today.value;
  await store.saveSettings({ savingsPerPeriod: a.savings, firstUseDate: a.salaryDate });
  await store.saveEntry({ type: 'income', amount: a.salary, categoryId: 'salary', note: 'Salary', date: a.salaryDate, isFixed: false, isSalary: true });
  if (a.spentSince > 0) {
    const y = addDays(today, -1);
    await store.saveEntry({ type: 'expense', amount: a.spentSince, categoryId: 'groceries', note: 'Before Tally', date: y >= a.salaryDate ? y : today, isFixed: false, isSalary: false });
  }
  for (const b of a.bills) {
    const r = asRecurring(b, a.salaryDate, uid());
    // "Not paid yet" occurrences are still owed: book them as due today (kept aside), not on their past date.
    r.skippedDates = a.unpaid.filter((k) => k.startsWith(`${b.name}|`)).map((k) => k.split('|')[1]);
    await store.db.putRecurring(r);
    for (const _ of r.skippedDates) {
      await store.saveEntry({ type: 'expense', amount: b.amount, categoryId: 'bills', note: b.name, date: today, isFixed: true, isSalary: false, recurringId: r.id });
    }
  }
  await runCatchUp(store.db, today);
  await store.saveSettings({ onboardingDone: true });
  await store.load();
}

const QUICK: Array<[string, string]> = [['Rent', 'home'], ['Electricity', 'health'], ['Phone', 'phone'], ['Internet', 'internet'], ['Gym', 'gym'], ['OTT / Netflix', 'tv'], ['Insurance', 'insurance'], ['EMI', 'wallet']];

function AmountStep({ title, sub, value, onChange, children }: { title: string; sub?: string; value: string; onChange: (v: string) => void; children?: preact.ComponentChildren }) {
  return (
    <>
      <h1>{title}</h1>
      {sub && <p class="ob-sub">{sub}</p>}
      <div class="amtWrap" style={{ margin: '10px 0 4px' }}><div class="amt n" data-testid="amount"><span class="cur">₹</span>{keypadDisplay(value)}</div></div>
      {children}
      <Keypad onKey={(k) => onChange(parseKeypad(value, k))} />
    </>
  );
}

export function Onboarding() {
  const store = useStore();
  const today = store.today.value;
  const [step, setStep] = useState(0);
  const [salary, setSalary] = useState('');
  const [salaryDate, setSalaryDate] = useState(today);
  const [bills, setBills] = useState<Array<{ name: string; icon: string; amount: string; day: string }>>([]);
  const [savings, setSavings] = useState('');
  const [spent, setSpent] = useState('');
  const [unpaid, setUnpaid] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const answers = (): OnboardingAnswers => ({
    salary: keypadToPaise(salary), salaryDate,
    bills: bills.filter((b) => keypadToPaise(b.amount) > 0).map((b) => ({ name: b.name.trim() || 'Bill', icon: b.icon, amount: keypadToPaise(b.amount), day: Math.min(31, Math.max(1, parseInt(b.day, 10) || 1)) })),
    savings: keypadToPaise(savings), spentSince: salaryDate < today ? keypadToPaise(spent) : 0, unpaid,
  });
  const paid = step === 5 ? billsPaidSince(answers(), today) : [];
  const setBill = (i: number, patch: Partial<(typeof bills)[number]>) => setBills(bills.map((b, k) => (k === i ? { ...b, ...patch } : b)));
  const next = () => setStep((s) => (s === 3 && salaryDate >= today ? 5 : s + 1));
  async function exploreSample() {
    const { sampleData } = await import('../dev/sample');
    await store.db.replaceAll(sampleData(store.now(), store.data.value.categories));
    await store.load();
    go('home');
  }
  async function finish() { setBusy(true); await completeOnboarding(store, answers()); go('home'); }

  return (
    <div class="pad onboarding">
      <div class="ob-dots" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} class={i <= step ? 'on' : ''} />)}</div>
      {step === 0 && (
        <div class="ob-hello">
          <Patchy mood="happy" width={190} height={212} />
          <h1>Hi, I'm Patchy. I'll help your salary last the month.</h1>
          <p class="ob-sub">Tell me about your salary and bills, and I'll work out what you can spend each day, until the next payday.</p>
          <p class="ob-privacy"><Icon name="insurance" size={20} /> Your data stays on this phone. No accounts, no tracking.</p>
          <button class="btn" onClick={next}>Let's start</button>
          {import.meta.env.MODE === 'preview' && <button class="textbtn" onClick={exploreSample}>Just looking? Explore with sample data</button>}
        </div>
      )}
      {step === 1 && (
        <AmountStep title="When did your last salary arrive, and how much?" value={salary} onChange={setSalary}>
          <label class="pill-input ob-date"><Icon name="ui-cal" /><span>Arrived on</span><input type="date" value={salaryDate} max={today} onInput={(e) => setSalaryDate((e.target as HTMLInputElement).value || today)} /></label>
        </AmountStep>
      )}
      {step === 2 && (
        <>
          <h1>Your monthly bills</h1>
          <p class="ob-sub">Rent, subscriptions… anything that comes out every month. Patchy keeps that money aside.</p>
          <div class="ob-chips">
            {QUICK.filter(([n]) => !bills.some((b) => b.name === n)).map(([n, ic]) => <button key={n} class="chip-toggle" onClick={() => setBills([...bills, { name: n, icon: ic, amount: '', day: '1' }])}><Icon name={ic} size={18} /> {n}</button>)}
            <button class="chip-toggle" onClick={() => setBills([...bills, { name: '', icon: 'more', amount: '', day: '1' }])}>+ Add another</button>
          </div>
          {bills.map((b, i) => (
            <div key={i} class="ob-bill">
              <Icon name={b.icon} size={26} />
              <input class="ob-in name" placeholder="Name" value={b.name} onInput={(e) => setBill(i, { name: (e.target as HTMLInputElement).value })} />
              <span class="small">₹</span><input class="ob-in amt" inputMode="decimal" placeholder="0" aria-label={`${b.name || 'Bill'} amount`} value={b.amount} onInput={(e) => setBill(i, { amount: (e.target as HTMLInputElement).value.replace(/[^\d.]/g, '') })} />
              <span class="small">on</span><input class="ob-in day" inputMode="numeric" aria-label={`${b.name || 'Bill'} day of month`} value={b.day} onInput={(e) => setBill(i, { day: (e.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 2) })} />
              <button class="circ" aria-label={`Remove ${b.name}`} onClick={() => setBills(bills.filter((_, k) => k !== i))}><Icon name="ui-x" /></button>
            </div>
          ))}
        </>
      )}
      {step === 3 && <AmountStep title="How much do you save each month?" sub="Patchy puts this aside first. You can change it any time." value={savings} onChange={setSavings} />}
      {step === 4 && <AmountStep title="Roughly how much have you spent on everyday things since then?" sub={`Since ${formatDayShort(salaryDate)}, not counting bills. A guess is fine.`} value={spent} onChange={setSpent} />}
      {step === 5 && (
        <>
          <h1>All set!</h1>
          {paid.length > 0 ? (
            <>
              <p class="ob-sub">These bills were due since your salary. Untick any you haven't paid yet; Patchy will keep that money aside as due today.</p>
              {paid.map((p) => (
                <label key={p.key} class="switch-row ob-paid">
                  <input type="checkbox" checked={!unpaid.includes(p.key)} onChange={(e) => setUnpaid((e.target as HTMLInputElement).checked ? unpaid.filter((k) => k !== p.key) : [...unpaid, p.key])} />
                  <span>{p.name} · {formatDayShort(p.date)} · {formatINR(p.amount, { wholeNoDecimals: true })}</span>
                </label>
              ))}
            </>
          ) : <p class="ob-sub">Patchy is ready with your first ball of yarn.</p>}
          <Patchy mood="party" width={170} height={190} class="ob-party" />
        </>
      )}
      {step > 0 && (
        <div class="ob-nav">
          <button class="textbtn" onClick={() => setStep((s) => (s === 5 && salaryDate >= today ? 3 : s - 1))}>Back</button>
          {step < 5
            ? <button class="btn" disabled={step === 1 && keypadToPaise(salary) <= 0} onClick={next}>Next</button>
            : <button class="btn" disabled={busy} onClick={finish}>Start with Patchy</button>}
        </div>
      )}
    </div>
  );
}
