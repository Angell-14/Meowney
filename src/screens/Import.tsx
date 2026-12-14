import { useRef, useState } from 'preact/hooks';
import { useStore } from '../app/store';
import { go } from '../app/router';
import { toast } from '../app/Toast';
import { Icon } from '../art/Icon';
import { Patchy } from '../art/Patchy';
import { YARN } from '../art/colors';
import { formatINR } from '../money';
import { formatDayShort } from '../dates';
import { detectColumns, readTable, toTransactions, type Mapping } from '../import/parse';
import { buildImport, commitImport, type ImportPlan, type MoneyAs } from '../import/plan';
import './checkup.css';

const inr = (p: number) => formatINR(p, { wholeNoDecimals: true });
const sigOf = (rows: string[][], m: Mapping | null) => (m ? rows[m.headerRow].join('|').toLowerCase() : '');
const SAVED = 'meowney-import-mapping';
function savedMapping(sig: string): Mapping | null {
  try { const all = JSON.parse(localStorage.getItem(SAVED) ?? '{}'); return all[sig] ?? null; } catch { return null; }
}
function saveMapping(sig: string, m: Mapping) {
  try { const all = JSON.parse(localStorage.getItem(SAVED) ?? '{}'); all[sig] = m; localStorage.setItem(SAVED, JSON.stringify(all)); } catch { /* private mode */ }
}

/** Import a bank or UPI statement (CSV / Excel). Read on the phone; only spending comes in. */
export function Import() {
  const store = useStore();
  const file = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<'pick' | 'map' | 'review'>('pick');
  const [rows, setRows] = useState<string[][]>([]);
  const [map, setMap] = useState<Mapping | null>(null);
  const [plan, setPlan] = useState<ImportPlan | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const cats = store.data.value.categories.filter((c) => !c.archived);

  const review = (rs: string[][], m: Mapping) => {
    const txns = toTransactions(rs, m);
    if (txns.length === 0) { setErr("Couldn't find any transactions with those columns. Check them below."); setStep('map'); return; }
    setPlan(buildImport(txns, store.data.value, store.today.value));
    setErr(null); setStep('review');
  };
  async function pick(ev: Event) {
    const f = (ev.target as HTMLInputElement).files?.[0];
    (ev.target as HTMLInputElement).value = '';
    if (!f) return;
    setBusy(true); setErr(null);
    try {
      const rs = await readTable(f);
      const found = detectColumns(rs);
      const m = (found && savedMapping(sigOf(rs, found))) ?? found;
      setRows(rs);
      if (!m) { setMap({ headerRow: 0, date: 0, desc: 1, amount: 2 }); setErr("Patchy couldn't tell which column is which. Pick them below."); setStep('map'); }
      else { setMap(m); review(rs, m); }
    } catch {
      setErr("That file couldn't be read. Try the CSV or Excel download from your bank's website or app.");
    } finally { setBusy(false); }
  }
  async function save() {
    if (!plan) return;
    setBusy(true);
    if (map) saveMapping(sigOf(rows, map), map);
    const n = await commitImport(store, plan);
    toast(`${n} ${n === 1 ? 'line' : 'lines'} imported`);
    go('checkup');
  }
  const setRow = (id: string, patch: Partial<ImportPlan['rows'][number]>) => plan && setPlan({ ...plan, rows: plan.rows.map((r) => (r.id === id ? { ...r, ...patch } : r)) });
  const setMoney = (id: string, patch: Partial<ImportPlan['money'][number]>) => plan && setPlan({ ...plan, money: plan.money.map((r) => (r.id === id ? { ...r, ...patch } : r)) });

  if (step === 'pick') {
    return (
      <div class="pad importer">
        <div class="title"><h1>Import a statement</h1></div>
        <div class="card how">
          <Patchy mood="happy" width={84} height={94} />
          <div>
            <b>Bring in your past months</b>
            <p>Download your account statement as <b>Excel or CSV</b> from your bank's website or app (usually under "Statements"), then pick it here.</p>
          </div>
        </div>
        <ol class="steps">
          <li>Patchy reads the file <b>on this phone</b>. Nothing is uploaded anywhere.</li>
          <li>Only money you spent comes in. Your salary is already in the app.</li>
          <li>You check every line and its category before anything is saved.</li>
        </ol>
        {err && <div class="banner warn" role="alert">{err}</div>}
        <button class="btn" disabled={busy} onClick={() => file.current?.click()}>{busy ? 'Reading…' : 'Choose statement file'}</button>
        <input ref={file} type="file" hidden accept=".csv,.txt,.tsv,.xls,.xlsx,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={pick} />
        <p class="fine">PDF statements aren't supported yet. Most banks also offer Excel or CSV.</p>
      </div>
    );
  }

  if (step === 'map' && map) {
    const header = rows[map.headerRow] ?? [];
    const cols = header.map((h, i) => ({ i, label: h || `Column ${i + 1}` }));
    const two = map.debit !== undefined;
    const Sel = ({ label, value, onChange, optional }: { label: string; value?: number; onChange: (v?: number) => void; optional?: boolean }) => (
      <label class="maprow"><span>{label}</span>
        <select value={value ?? ''} onChange={(e) => { const v = (e.target as HTMLSelectElement).value; onChange(v === '' ? undefined : Number(v)); }}>
          {optional && <option value="">None</option>}
          {cols.map((c) => <option key={c.i} value={c.i}>{c.label}</option>)}
        </select>
      </label>
    );
    const preview = toTransactions(rows, map).slice(0, 3);
    return (
      <div class="pad importer">
        <div class="title"><h1>Which column is which?</h1></div>
        {err && <div class="banner warn" role="alert">{err}</div>}
        <label class="maprow"><span>Header row</span>
          <select value={map.headerRow} onChange={(e) => setMap({ ...map, headerRow: Number((e.target as HTMLSelectElement).value) })}>
            {rows.slice(0, 30).map((r, i) => <option key={i} value={i}>Row {i + 1}: {r.filter(Boolean).slice(0, 3).join(' · ').slice(0, 40)}</option>)}
          </select>
        </label>
        <Sel label="Date" value={map.date} onChange={(v) => setMap({ ...map, date: v ?? 0 })} />
        <Sel label="Description" value={map.desc} onChange={(v) => setMap({ ...map, desc: v ?? 0 })} />
        <div class="toggle mapmode" role="tablist">
          <button role="tab" class={two ? 'on' : ''} aria-selected={two} onClick={() => setMap({ headerRow: map.headerRow, date: map.date, desc: map.desc, debit: map.amount ?? 0, credit: undefined })}>Money out / in</button>
          <button role="tab" class={!two ? 'on' : ''} aria-selected={!two} onClick={() => setMap({ headerRow: map.headerRow, date: map.date, desc: map.desc, amount: map.debit ?? 0 })}>One amount</button>
        </div>
        {two ? (
          <>
            <Sel label="Money out (spent)" value={map.debit} onChange={(v) => setMap({ ...map, debit: v ?? 0 })} />
            <Sel label="Money in" value={map.credit} onChange={(v) => setMap({ ...map, credit: v })} optional />
          </>
        ) : (
          <>
            <Sel label="Amount" value={map.amount} onChange={(v) => setMap({ ...map, amount: v ?? 0 })} />
            <Sel label="Dr / Cr column" value={map.drcr} onChange={(v) => setMap({ ...map, drcr: v })} optional />
            {map.drcr === undefined && (
              <label class="switch-row"><input type="checkbox" checked={!!map.positiveIsDebit} onChange={(e) => setMap({ ...map, positiveIsDebit: (e.target as HTMLInputElement).checked })} /><span>Positive amounts are money spent</span></label>
            )}
          </>
        )}
        <div class="sec8"><h2>Preview</h2></div>
        <div class="card list">
          {preview.length === 0 ? <p class="fine" style={{ padding: '12px 0' }}>No transactions found with these columns yet.</p> : preview.map((t, i) => (
            <div key={i} class="lrow plain"><div class="lic" style={{ background: t.kind === 'debit' ? '#FFF1E7' : '#E9F8F0' }}><Icon name={t.kind === 'debit' ? 'shopping' : 'salary'} /></div>
              <div><div class="lt clip">{t.description}</div><div class="ls">{formatDayShort(t.date)} · {t.kind === 'debit' ? 'spent' : 'money in'}</div></div><div class="la n">{inr(t.amount)}</div></div>
          ))}
        </div>
        <button class="btn" style={{ marginTop: '24px' }} disabled={preview.length === 0} onClick={() => review(rows, map)}>Looks right</button>
        <button class="textbtn" onClick={() => setStep('pick')}>Choose another file</button>
      </div>
    );
  }

  if (step === 'review' && plan) {
    const inc = plan.rows.filter((r) => r.include);
    const moneyCount = plan.money.filter((m) => m.as !== 'skip').length;
    const total = inc.reduce((t, r) => t + r.txn.amount, 0);
    const first = plan.rows[0]?.txn.date, last = plan.rows[plan.rows.length - 1]?.txn.date;
    const catOptions = [...cats.map((c) => ({ id: c.id, name: c.name })), ...(cats.some((c) => c.id === 'other') ? [] : [{ id: 'other', name: 'Other' }])];
    return (
      <div class="pad importer">
        <div class="title"><h1>Check before saving</h1></div>
        <div class="card sumrow">
          <div><b class="n">{inc.length}</b><span>spends</span></div>
          <div><b class="n">{inr(total)}</b><span>total</span></div>
          <div><b class="n">{first ? `${formatDayShort(first)} – ${formatDayShort(last!)}` : '—'}</b><span>dates</span></div>
        </div>
        <ul class="notes">
          {plan.rows.some((r) => r.dup) && <li>{plan.rows.filter((r) => r.dup).length} already in Meowney, left out (you can tick them back).</li>}
          {plan.money.length > 0 && <li>{plan.money.length} money-in {plan.money.length === 1 ? 'line is' : 'lines are'} sorted below: refunds lower your spending, money from people adds to your budget, and salary or transfers between your own accounts are skipped.</li>}
          {plan.thisPeriod && plan.thisPeriod.count > 0 && (
            <li><b>{plan.thisPeriod.count} {plan.thisPeriod.count === 1 ? 'spend' : 'spends'} ({inr(plan.thisPeriod.total)}) {plan.thisPeriod.count === 1 ? 'is' : 'are'} from this month</b>, since {formatDayShort(plan.thisPeriod.from)}. They count toward this month's budget, so your daily budget updates.{plan.thisPeriod.moneyIn > 0 && <> Money in this month (+{inr(plan.thisPeriod.moneyIn)}) adds to it.</>}</li>
          )}
          {plan.lump && !plan.lump.gapFrom && <li>Your rough "Before Meowney" guess ({inr(plan.lump.amount)}) will be replaced by these real spends.</li>}
          <li>Tap a category to change it. <button class="link" onClick={() => setStep('map')}>Columns wrong?</button></li>
        </ul>
        {plan.lump?.gapFrom && (
          <label class="card lumpq">
            <input type="checkbox" checked={!!plan.replaceLump} onChange={(e) => setPlan({ ...plan, replaceLump: (e.target as HTMLInputElement).checked ? plan.lump!.id : null })} />
            <span><b>Replace my "Before Meowney" guess ({inr(plan.lump.amount)})?</b>
              This statement ends on {formatDayShort(plan.lump.statementEnds)}, so spends from {formatDayShort(plan.lump.gapFrom)} to {formatDayShort(plan.lump.gapTo!)} aren't in it.
              Leave this off to keep the guess (some days may then count twice), or turn it on and add those days yourself.</span>
          </label>
        )}
        <div class="card list review">
          {plan.rows.map((r) => {
            const look = cats.find((c) => c.id === r.categoryId);
            const color = look ? YARN[look.color] : YARN.grey;
            return (
              <div key={r.id} class={`lrow plain irow${r.include ? '' : ' off'}`}>
                <input type="checkbox" aria-label={`Import ${r.merchant}`} checked={r.include} onChange={(e) => setRow(r.id, { include: (e.target as HTMLInputElement).checked })} />
                <div>
                  <div class="lt clip">{r.merchant}{r.isBill && <span class="tagf">Bill</span>}{r.dup && <span class="tagf dup">Already in</span>}</div>
                  <div class="ls">{formatDayShort(r.txn.date)} ·{' '}
                    <select class="catpick" style={{ background: color.pastel, borderColor: color.l }} aria-label={`Category for ${r.merchant}`} value={r.categoryId} onChange={(e) => setRow(r.id, { categoryId: (e.target as HTMLSelectElement).value })}>
                      {catOptions.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                </div>
                <div class="la n">{inr(r.txn.amount)}</div>
              </div>
            );
          })}
        </div>
        {plan.money.length > 0 && (
          <>
            <div class="sec8"><h2>Money in</h2><span class="secs">{inr(plan.money.filter((m) => m.as !== 'skip').reduce((t, m) => t + m.txn.amount, 0))} coming in</span></div>
            <div class="card list review">
              {plan.money.map((m) => (
                <div key={m.id} class={`lrow plain irow money${m.as === 'skip' ? ' off' : ''}`}>
                  <span class="lic" style={{ background: '#E9F8F0' }}><Icon name={m.why === 'salary' ? 'salary' : 'wallet'} /></span>
                  <div>
                    <div class="lt clip">{m.merchant}{m.dup && <span class="tagf dup">Already in</span>}</div>
                    <div class="ls">{formatDayShort(m.txn.date)} ·{' '}
                      <select class="catpick" aria-label={`What is ${m.merchant}?`} value={m.as} onChange={(e) => setMoney(m.id, { as: (e.target as HTMLSelectElement).value as MoneyAs })}>
                        <option value="refund">Refund</option>
                        <option value="income">Money in</option>
                        <option value="skip">{m.why === 'salary' ? 'Salary · skip' : m.why === 'transfer' ? 'Own transfer · skip' : 'Skip'}</option>
                      </select>
                      {m.as === 'refund' && (
                        <select class="catpick" aria-label={`Refund for which category?`} title="Which category was this refund for?" value={m.categoryId} onChange={(e) => setMoney(m.id, { categoryId: (e.target as HTMLSelectElement).value })}>
                          {catOptions.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      )}
                    </div>
                  </div>
                  <div class="la n inc">+{inr(m.txn.amount)}</div>
                </div>
              ))}
            </div>
          </>
        )}
        <div class="stickybar"><button class="btn" disabled={busy || inc.length + moneyCount === 0} onClick={save}>{inc.length + moneyCount ? `Import ${inc.length + moneyCount} ${inc.length + moneyCount === 1 ? 'line' : 'lines'}` : 'Nothing to import'}</button></div>
      </div>
    );
  }
  return null;
}
