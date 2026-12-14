import { useState } from 'preact/hooks';
import { useStore } from '../app/store';
import { go } from '../app/router';
import { toast } from '../app/Toast';
import { Icon } from '../art/Icon';
import { Patchy } from '../art/Patchy';
import { Yarn } from '../art/Yarn';
import { YARN, type Wool } from '../art/colors';
import { formatINR } from '../money';
import { checkup, checkupSummary } from '../budget/checkup';
import './checkup.css';

const inr = (p: number) => formatINR(p, { rupees: true });

/** Patchy's money check-up: where the money goes, and where you could cut. */
export function Checkup() {
  const store = useStore();
  const [months, setMonths] = useState<1 | 3>(3);
  const [applied, setApplied] = useState<string[]>([]);
  const d = store.data.value;
  const r = checkup(d, store.today.value, months);
  const cat = (id: string) => d.categories.find((c) => c.id === id);
  const catName = (id: string) => cat(id)?.name ?? (id === 'bills' ? 'Bills' : 'Other');
  const catColor = (id: string): Wool => cat(id)?.color ?? 'grey';

  async function applyBudget(tipId: string, categoryId: string, amount: number) {
    const c = cat(categoryId);
    if (!c) return;
    await store.saveCategory({ ...c, monthlyBudget: amount });
    setApplied([...applied, tipId]);
    toast(`${c.name} budget set to ${inr(amount)}`);
  }
  async function share() {
    const text = checkupSummary(r, catName);
    try {
      if (navigator.share) { await navigator.share({ title: 'My spending summary', text }); return; }
    } catch (e) { if ((e as Error).name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text); toast('Summary copied. Paste it into Claude or ChatGPT'); }
    catch { toast("Couldn't copy on this device"); }
  }

  return (
    <div class="pad checkup">
      <div class="title"><h1>Money check-up</h1></div>
      <div class="toggle period" role="tablist" aria-label="Period">
          <button role="tab" aria-selected={months === 1} class={months === 1 ? 'on' : ''} onClick={() => setMonths(1)}>Last month</button>
          <button role="tab" aria-selected={months === 3} class={months === 3 ? 'on' : ''} onClick={() => setMonths(3)}>Last 3 months</button>
      </div>

      {!r.enough ? (
        <div class="card how">
          <Patchy mood="worried" width={96} height={107} />
          <div><b>Patchy needs a bit more to go on</b><p>{r.days < 7 ? `Only ${r.days} ${r.days === 1 ? 'day' : 'days'} of spending so far.` : 'Only a few spends so far.'} Import a bank statement to look at your past months right away.</p></div>
        </div>
      ) : (
        <>
          <div class="card hero-c">
            <div>
              <span>Everyday spending</span>
              <b class="n">{inr(r.everydayMonthly)}<small> a month</small></b>
              <span>+ {inr(r.billsMonthly)} bills · based on {r.days} days</span>
            </div>
            {r.couldSave > 0 && <div class="found"><Icon name="savings" /><span>Patchy found about <b>{inr(r.couldSave)}</b> a month you could keep</span></div>}
          </div>

          <div class="sec8"><h2>Where it goes</h2><span class="secs">a month</span></div>
          <div class="card bars">
            {r.byCategory.slice(0, 6).map((c) => {
              const col = YARN[catColor(c.categoryId)];
              return (
                <div key={c.categoryId} class="cbar">
                  <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><Yarn cx={15} cy={15} r={12} color={catColor(c.categoryId)} loose={false} /></svg>
                  <div class="cb">
                    <div class="ct"><b>{catName(c.categoryId)}</b><span class="n">{inr(c.monthly)}</span></div>
                    <div class="track"><i style={{ width: `${Math.max(3, Math.round(c.share * 100))}%`, background: col.c }} /></div>
                    <div class="cs">{Math.round(c.share * 100)}% of everyday spending{c.budget !== null ? ` · budget ${inr(c.budget)}` : ''}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {r.tips.length > 0 && <div class="sec8"><h2>Patchy's ideas</h2></div>}
          {r.tips.map((t) => (
            <div key={t.id} class="card tip">
              <div class="tt"><b>{t.title}</b><span class="pill ok">+{inr(t.saving)}/mo</span></div>
              <p>{t.detail}</p>
              {t.action && (applied.includes(t.id)
                ? <div class="done"><Icon name="ui-cal" size={16} />Budget set</div>
                : <button class="btn ghost small" onClick={() => applyBudget(t.id, t.action!.categoryId, t.action!.amount)}>Set {inr(t.action.amount)} budget</button>)}
            </div>
          ))}

          {r.subscriptions.length > 0 && (
            <>
              <div class="sec8"><h2>Repeating payments</h2><span class="secs">{inr(r.subscriptions.reduce((t, s) => t + s.monthly, 0))} a month</span></div>
              <div class="card list">
                {r.subscriptions.map((s) => (
                  <div key={s.name} class="lrow plain"><div class="lic" style={{ background: '#F3EFFF' }}><Icon name="tv" /></div>
                    <div><div class="lt clip">{s.name}</div><div class="ls">seen in {s.months} months</div></div><div class="la n">{inr(s.monthly)}</div></div>
                ))}
              </div>
            </>
          )}

          {r.places.length > 0 && (
            <>
              <div class="sec8"><h2>Top places</h2></div>
              <div class="card list">
                {r.places.slice(0, 5).map((p) => (
                  <div key={p.name} class="lrow plain"><div class="lic" style={{ background: YARN[catColor(p.categoryId)].pastel }}><Icon name={cat(p.categoryId)?.icon ?? 'more'} /></div>
                    <div><div class="lt clip">{p.name}</div><div class="ls">{p.count} times · {inr(p.avg)} each</div></div><div class="la n">{inr(p.total)}</div></div>
                ))}
              </div>
            </>
          )}

          <div class="sec8"><h2>A second opinion</h2></div>
          <div class="card how">
            <div>
              <p>Share a summary with the <b>Claude</b> or <b>ChatGPT</b> app and ask where to cut. It has category totals and shops only: no account numbers, no names of people you paid. Nothing is sent unless you share it.</p>
              <button class="btn ghost small" onClick={share}>Share summary</button>
            </div>
          </div>
        </>
      )}
      <button class="btn ghost" style={{ marginTop: '32px' }} onClick={() => go('import')}>Import a bank statement</button>
    </div>
  );
}
