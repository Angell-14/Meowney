import { useState } from 'preact/hooks';
import { useStore } from '../app/store';
import { openEntrySheet } from '../sheets/open';
import { Icon } from '../art/Icon';
import { Yarn } from '../art/Yarn';
import { Spools } from '../art/Spools';
import { Patchy } from '../art/Patchy';
import { YARN, type Wool } from '../art/colors';
import { statusForDays } from '../budget/engine';
import { formatINR } from '../money';
import { formatDayLong, todayKey, addDays } from '../dates';
import type { Category, Entry } from '../db/schema';
import './activity.css';

type Filter = 'all' | 'spent' | 'income' | 'bills';
const FILTERS: Array<[Filter, string]> = [['all', 'All'], ['spent', 'Spent'], ['income', 'Income'], ['bills', 'Bills']];

export function catLook(e: Entry, cats: Category[]): { name: string; icon: string; color: Wool } {
  if (e.type === 'income') return e.isSalary ? { name: 'Salary', icon: 'salary', color: 'mint' } : { name: 'Income', icon: 'wallet', color: 'mint' };
  const c = cats.find((x) => x.id === e.categoryId);
  return c ? { name: c.name, icon: c.icon, color: c.color } : { name: 'Other', icon: 'more', color: 'grey' };
}

const timeOf = (e: Entry) => {
  const d = new Date(e.createdAt);
  if (!e.createdAt || todayKey(d) !== e.date) return '';
  return ` · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

export function Activity() {
  const store = useStore();
  const { entries, categories } = store.data.value;
  const today = store.today.value;
  const s = store.summary.value;
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const needle = q.trim().toLowerCase();
  const shown = entries.filter((e) => {
    if (filter === 'spent' && (e.type !== 'expense' || e.isFixed)) return false;
    if (filter === 'income' && e.type !== 'income') return false;
    if (filter === 'bills' && !(e.type === 'expense' && e.isFixed)) return false;
    if (!needle) return true;
    return e.note.toLowerCase().includes(needle) || catLook(e, categories).name.toLowerCase().includes(needle);
  });
  const byDay = new Map<string, Entry[]>();
  for (const e of shown.sort((a, b) => (a.date === b.date ? b.createdAt - a.createdAt : a.date < b.date ? 1 : -1))) {
    if (!byDay.has(e.date)) byDay.set(e.date, []);
    byDay.get(e.date)!.push(e);
  }
  const days = [...byDay.keys()];
  const states = statusForDays(store.data.value, days, today);
  const dayTitle = (d: string) => (d === today ? 'Today' : d === addDays(today, -1) ? 'Yesterday' : formatDayLong(d));

  return (
    <div class="activity">
      <div class="pad">
        <div class="title"><h1>Activity</h1><div class="chipb"><Icon name="ui-cal" size={16} />This week</div></div>
        {s && (
          <>
            <div class="spoolsh"><span>Spent this week</span><b class="n">{formatINR(s.week.spent, { wholeNoDecimals: true })}</b><span>of {formatINR(s.week.budget, { rupees: true })}</span></div>
            <Spools days={s.week.days} />
          </>
        )}
        <label class="search" style={{ marginTop: '8px' }}><Icon name="ui-search" /><input type="search" role="searchbox" placeholder="Search shops, notes…" value={q} onInput={(e) => setQ((e.target as HTMLInputElement).value)} /></label>
        <div class="filters">
          {FILTERS.map(([k, label]) => <button key={k} class={filter === k ? 'on' : ''} aria-pressed={filter === k} onClick={() => setFilter(k)}>{label}</button>)}
        </div>
        {days.length === 0 ? (
          <div class="empty"><Patchy mood="happy" width={120} height={134} /><p>{needle || filter !== 'all' ? 'Nothing matches that.' : 'Nothing here yet. Tap + to add your first expense.'}</p></div>
        ) : (
          <div class="thread">
            <svg class="threadline" viewBox="0 0 20 600" preserveAspectRatio="none" aria-hidden="true"><path d="M10 0 C 2 40, 18 80, 10 120 S 2 200, 10 240 S 18 320, 10 360 S 2 440, 10 480 S 18 560, 10 600" fill="none" stroke="#8DB4FF" stroke-width="2.4" stroke-linecap="round" /></svg>
            {days.map((d) => {
              const list = byDay.get(d)!;
              const net = list.reduce((t, e) => t + (e.type === 'income' ? e.amount : -e.amount), 0);
              const st = states.get(d);
              return (
                <section key={d} class="tlday">
                  <svg class="knot" viewBox="0 0 30 30" aria-hidden="true"><Yarn cx={15} cy={15} r={11} color={st === 'bad' ? 'coral' : 'blue'} loose={false} /></svg>
                  <div class="tlh"><h3>{dayTitle(d)}</h3><span class="n">{formatINR(net, { wholeNoDecimals: true, sign: net > 0 })}</span></div>
                  {list.map((e) => {
                    const look = catLook(e, categories);
                    const amount = e.type === 'income' ? formatINR(e.amount, { wholeNoDecimals: true, sign: true }) : formatINR(-e.amount, { wholeNoDecimals: true });
                    return (
                      <button key={e.id} class="lrow" onClick={() => openEntrySheet({ entry: e })} aria-label={`${e.note || look.name}, ${look.name}, ${amount}`}>
                        <div class="lic" style={{ background: YARN[look.color].pastel }}><Icon name={look.icon} /></div>
                        <div><div class="lt">{e.note || look.name}{e.isFixed && <span class="tagf">Bill</span>}</div><div class="ls">{look.name}{timeOf(e)}</div></div>
                        <div class={`la n${e.type === 'income' ? ' inc' : ''}`}>{amount}</div>
                      </button>
                    );
                  })}
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
