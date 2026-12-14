import { useStore } from '../app/store';
import { go } from '../app/router';
import { openAmountSheet, openRecurringSheet } from '../sheets/open';
import { ordinal } from '../sheets/RecurringSheet';
import { Tree } from '../art/Tree';
import { Clothesline, type Bill } from '../art/Clothesline';
import { Spools } from '../art/Spools';
import { Patchy } from '../art/Patchy';
import { Icon } from '../art/Icon';
import { periodHistory, type DayStatus } from '../budget/engine';
import { formatINR } from '../money';
import { diffDays, formatDayShort, monthShort } from '../dates';
import './plan.css';

const inr = (p: number) => formatINR(p, { rupees: true });

export function Plan() {
  const store = useStore();
  const s = store.summary.value;
  const { recurring, categories, settings } = store.data.value;
  if (!s) return <div class="pad"><div class="title"><h1>Money plan</h1></div><div class="empty"><Patchy mood="happy" width={120} height={134} /><p>Log your salary first, and I'll show you how it splits.</p></div></div>;

  const p = s.period;
  const days = diffDays(p.start, p.plannedEnd) + 1;
  const perDay = Math.floor(s.spendingMoney / days);
  const budgetSum = categories.filter((c) => !c.archived).reduce((t, c) => t + (c.monthlyBudget ?? 0), 0);
  const active = recurring.filter((r) => r.active).sort((a, b) => a.dayOfMonth - b.dayOfMonth);
  const bills: Bill[] = [];
  for (const r of active.filter((x) => x.type === 'expense')) {
    const last = bills[bills.length - 1];
    const lab = ordinal(r.dayOfMonth);
    if (last && last.dayLabel === lab) { last.icons.push(r.icon ?? 'more'); last.total += r.amount; }
    else bills.push({ dayLabel: lab, icons: [r.icon ?? 'more'], total: r.amount });
  }
  const hist = periodHistory(store.data.value, 6, store.today.value);
  const histDays: DayStatus[] = hist.map((h) => ({ date: h.start, state: h.current ? 'now' : 'ok', spent: h.spent, allowance: 0 }));

  return (
    <div class="plan">
      <div class="pad"><div class="title"><h1>Money plan</h1><div class="chipb">{formatDayShort(p.start)} – {formatDayShort(p.plannedEnd)}</div></div></div>
      <Tree salary={p.salary.amount} fixed={s.fixedReserved} savings={settings.savingsPerPeriod} toSpend={s.spendingMoney}
        onPick={(k) => k === 'savings' && openAmountSheet({ title: 'Savings each month', initial: settings.savingsPerPeriod, onSave: (v) => { void store.saveSettings({ savingsPerPeriod: v }); } })} />
      <div class="pad">
        {s.carriedIn !== 0 && <p class="carry">{s.carriedIn > 0 ? `Includes ${inr(s.carriedIn)} carried over from last month.` : `Last month went ${inr(-s.carriedIn)} over, so that comes out of this month.`}</p>}
        <div class="daypill"><span class="face"><svg width="36" height="30" aria-hidden="true"><use href="#cat-face" /></svg></span><span>That's about <b class="n">{inr(perDay)}</b> a day, or <b class="n">{inr(perDay * 7)}</b> a week</span></div>
        {budgetSum > s.spendingMoney && <div class="banner"><Icon name="ui-cal" size={18} />Your category budgets add up to more than your spending money.</div>}
        <button class="textbtn savings-link" onClick={() => openAmountSheet({ title: 'Savings each month', initial: settings.savingsPerPeriod, onSave: (v) => { void store.saveSettings({ savingsPerPeriod: v }); } })}>Change savings ({inr(settings.savingsPerPeriod)} a month)</button>
        <button class="card cta" onClick={() => go('checkup')}>
          <span class="lic" style={{ background: '#E9F8F0' }}><Icon name="savings" /></span>
          <span><b>Money check-up</b><small>Where your money goes, and where you could cut</small></span>
          <Icon name="ui-back" size={18} class="chev" />
        </button>
        <div class="sec8"><h2>Bills on the line</h2><button class="pill" onClick={() => openRecurringSheet()}>+ Add</button></div>
      </div>
      <Clothesline bills={bills} />
      <div class="pad">
        {active.length === 0 && <p class="empty">No bills yet. Add rent, phone, subscriptions…</p>}
        {active.length > 0 && <div class="card list">{active.map((r) => (
          <button key={r.id} class="lrow plain" onClick={() => openRecurringSheet(r)}>
            <div class="lic" style={{ background: r.type === 'income' ? '#E9F8F0' : '#F3EFFF' }}><Icon name={r.type === 'income' ? 'salary' : r.icon ?? 'more'} /></div>
            <div><div class="lt">{r.note}</div><div class="ls">{ordinal(r.dayOfMonth)} of every month{r.type === 'income' ? ' · income' : ''}</div></div>
            <div class={`la n${r.type === 'income' ? ' inc' : ''}`}>{formatINR(r.amount, { wholeNoDecimals: true })}</div>
          </button>
        ))}</div>}
        {hist.length > 0 && <div class="sec8"><h2>Last 6 months</h2><span class="secs">everyday spending</span></div>}
      </div>
      {hist.length > 0 && <div class="pad"><Spools days={histDays} labels={hist.map((h) => monthShort(h.start))} /></div>}
    </div>
  );
}
