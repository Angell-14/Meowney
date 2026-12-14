import { useState } from 'preact/hooks';
import { useStore, type Store } from '../app/store';
import { go } from '../app/router';
import { Patchy } from '../art/Patchy';
import { Icon } from '../art/Icon';
import { Keypad, keypadDisplay } from '../sheets/Keypad';
import { occurrenceDates } from '../budget/recurring';
import { runCatchUp, uid } from '../db/db';
import { formatINR, keypadToPaise, parseKeypad, type Paise } from '../money';
import { formatDayShort, type DayKey } from '../dates';
import { DEFAULT_SETTINGS, type Category, type Entry, type Recurring } from '../db/schema';
import { summarize } from '../budget/engine';
import { Yarn } from '../art/Yarn';
import './onboarding.css';

export interface OnboardingBill { name: string; icon: string; amount: Paise; day: number }
export interface OnboardingAnswers {
  salary: Paise; salaryDate: DayKey; bills: OnboardingBill[]; savings: Paise; spentSince: Paise;
  /** keys "name|date" of bills the owner unticked (not paid yet). */
  unpaid: string[];
  /** monthly budget per category id (paise); missing = no budget. */
  budgets?: Record<string, Paise>;
}

/** Starter split of the everyday money, rounded down to ₹100. The rest stays free for everything else. */
export const BUDGET_SPLIT: Array<[string, number]> = [['groceries', 0.2], ['eating', 0.1], ['transport', 0.08], ['shopping', 0.08]];
export function suggestBudgets(spendingMoney: Paise): Record<string, Paise> {
  const out: Record<string, Paise> = {};
  for (const [id, share] of BUDGET_SPLIT) out[id] = Math.max(0, Math.floor((spendingMoney * share) / 10000) * 10000);
  return out;
}

/** What Patchy will hand out per day, worked out by the real engine on the answers so far. */
export function previewSummary(a: OnboardingAnswers, today: DayKey, categories: Category[]) {
  const t = 0;
  const e = (p: Partial<Entry> & Pick<Entry, 'amount' | 'date'>): Entry => ({ id: uid(), type: 'expense', categoryId: 'other', note: '', isFixed: false, isSalary: false, createdAt: t, updatedAt: t, ...p });
  const recurring = a.bills.map((b, i) => asRecurring(b, a.salaryDate, `b${i}`));
  const entries: Entry[] = [e({ type: 'income', amount: a.salary, date: a.salaryDate, isSalary: true, categoryId: 'salary' })];
  if (a.spentSince > 0) entries.push(e({ amount: a.spentSince, date: a.salaryDate }));
  for (const [i, b] of a.bills.entries()) {
    for (const date of occurrenceDates(recurring[i], a.salaryDate, today)) {
      entries.push(e({ amount: b.amount, date: a.unpaid.includes(`${b.name}|${date}`) ? today : date, isFixed: true, recurringId: `b${i}`, categoryId: 'bills' }));
    }
  }
  return summarize({ entries, recurring, categories, choices: [], settings: { ...DEFAULT_SETTINGS, savingsPerPeriod: a.savings, firstUseDate: today, onboardingDone: true } }, today);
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
  // The streak and the "over" days start from today: before this, spending is only a rough guess.
  await store.saveSettings({ savingsPerPeriod: a.savings, firstUseDate: today });
  await store.saveEntry({ type: 'income', amount: a.salary, categoryId: 'salary', note: 'Salary', date: a.salaryDate, isFixed: false, isSalary: true });
  if (a.spentSince > 0) {
    await store.saveEntry({ type: 'expense', amount: a.spentSince, categoryId: 'other', note: 'Before Meowney', date: a.salaryDate, isFixed: false, isSalary: false });
  }
  for (const c of store.data.value.categories) {
    const b = a.budgets?.[c.id];
    if (b && b > 0) await store.saveCategory({ ...c, monthlyBudget: b });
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
      <div class="amtWrap" style={{ margin: '12px 0 4px' }}><div class="amt n" data-testid="amount"><span class="cur">₹</span>{keypadDisplay(value)}</div></div>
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
  const [budgets, setBudgets] = useState<Record<string, string> | null>(null);
  const [busy, setBusy] = useState(false);

  const answers = (): OnboardingAnswers => ({
    salary: keypadToPaise(salary), salaryDate,
    bills: bills.filter((b) => keypadToPaise(b.amount) > 0).map((b) => ({ name: b.name.trim() || 'Bill', icon: b.icon, amount: keypadToPaise(b.amount), day: Math.min(31, Math.max(1, parseInt(b.day, 10) || 1)) })),
    savings: keypadToPaise(savings), spentSince: salaryDate < today ? keypadToPaise(spent) : 0, unpaid,
    budgets: Object.fromEntries(Object.entries(budgets ?? {}).map(([id, v]) => [id, keypadToPaise(v)])),
  });
  const cats = store.data.value.categories;
  const preview = step >= 5 ? previewSummary(answers(), today, cats) : null;
  const paid = step === 6 ? billsPaidSince(answers(), today) : [];
  const SKIP = 4, BUDGETS = 5, DONE = 6;
  const setBill = (i: number, patch: Partial<(typeof bills)[number]>) => setBills(bills.map((b, k) => (k === i ? { ...b, ...patch } : b)));
  const next = () => {
    const to = step === SKIP - 1 && salaryDate >= today ? BUDGETS : step + 1;
    if (to === BUDGETS && budgets === null) {
      const sug = suggestBudgets(Math.max(0, previewSummary(answers(), today, cats)?.spendingMoney ?? 0));
      setBudgets(Object.fromEntries(Object.entries(sug).filter(([, v]) => v > 0).map(([id, v]) => [id, String(v / 100)])));
    }
    setStep(to);
  };
  const back = () => setStep((s) => (s === BUDGETS && salaryDate >= today ? SKIP - 1 : s - 1));
  async function exploreSample() {
    const { sampleData } = await import('../dev/sample');
    await store.db.replaceAll(sampleData(store.now(), store.data.value.categories));
    await store.load();
    go('home');
  }
  async function finish() { setBusy(true); await completeOnboarding(store, answers()); go('home'); }

  return (
    <div class="pad onboarding">
      <div class="ob-dots" aria-hidden="true">{[0, 1, 2, 3, 4, 5, 6].map((i) => <i key={i} class={i <= step ? 'on' : ''} />)}</div>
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
      {step === BUDGETS && (
        <>
          <h1>A budget for everyday things?</h1>
          <p class="ob-sub">
            {preview && preview.spendingMoney > 0
              ? `After bills and savings, about ${formatINR(preview.spendingMoney, { rupees: true })} is yours to spend this month. Here's a starting split; change or clear any.`
              : 'Set a monthly amount for the things you buy most. Leave any blank.'}
          </p>
          <div class="ob-budgets">
            {cats.filter((c) => BUDGET_SPLIT.some(([id]) => id === c.id)).map((c) => (
              <label key={c.id} class="ob-bud">
                <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><Yarn cx={17} cy={17} r={14} color={c.color} loose={false} /></svg>
                <span class="nm">{c.name}</span>
                <span class="small">₹</span>
                <input class="ob-in amt" inputMode="numeric" placeholder="none" aria-label={`${c.name} budget each month`} value={budgets?.[c.id] ?? ''}
                  onInput={(e) => setBudgets({ ...(budgets ?? {}), [c.id]: (e.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 7) })} />
              </label>
            ))}
          </div>
          <p class="ob-note">Each one becomes a ball of yarn in your basket on Home. You can add budgets for other categories later.</p>
        </>
      )}
      {step === DONE && (
        <>
          <h1>All set!</h1>
          {preview && (
            <div class="ob-first">
              <span>You can spend</span>
              <b>{formatINR(preview.allowance, { rupees: true })}</b>
              <span>today, and {preview.daysToPayday === 1 ? 'the' : 'each of the'} {preview.daysToPayday > 0 ? `${preview.daysToPayday} day${preview.daysToPayday === 1 ? '' : 's'} until the 5th` : 'days until payday'} gets a fair share too.</span>
            </div>
          )}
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
          ) : <Patchy mood="party" width={170} height={190} class="ob-party" />}
        </>
      )}
      {step > 0 && (
        <div class="ob-nav">
          <button class="textbtn" onClick={back}>Back</button>
          {step < DONE
            ? <button class="btn" disabled={step === 1 && keypadToPaise(salary) <= 0} onClick={next}>Next</button>
            : <button class="btn" disabled={busy} onClick={finish}>Start with Patchy</button>}
        </div>
      )}
    </div>
  );
}
