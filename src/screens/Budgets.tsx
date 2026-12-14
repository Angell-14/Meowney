import { useStore } from '../app/store';
import { openCategorySheet } from '../sheets/open';
import { Yarn, ballRadius } from '../art/Yarn';
import { Icon } from '../art/Icon';
import { formatINR } from '../money';
import type { Category } from '../db/schema';
import './settings.css';

export function Budgets() {
  const store = useStore();
  const cats = store.data.value.categories;
  const s = store.summary.value;
  const visible = cats.filter((c) => !c.archived);
  const hidden = cats.filter((c) => c.archived);

  async function move(c: Category, dir: -1 | 1) {
    const i = visible.indexOf(c), j = i + dir;
    if (j < 0 || j >= visible.length) return;
    const other = visible[j];
    await store.saveCategory({ ...c, order: other.order });
    await store.saveCategory({ ...other, order: c.order });
  }

  const row = (c: Category, i: number, list: Category[]) => {
    const st = s?.categories.find((x) => x.category.id === c.id);
    const frac = st && st.weeklyBudget > 0 ? st.leftWeek / st.weeklyBudget : 1;
    const sub = c.monthlyBudget ? `${formatINR(c.monthlyBudget, { wholeNoDecimals: true })} a month${st ? ` · ${formatINR(Math.max(0, st.leftWeek), { rupees: true })} left this week` : ''}` : 'No budget';
    return (
      <div key={c.id} class="catrow">
        <button class="lrow" onClick={() => openCategorySheet(c)} aria-label={`${c.name}, ${sub}`}>
          <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><Yarn cx={24} cy={24} r={ballRadius(frac, 10, 20)} color={c.color} loose={false} /><circle cx="24" cy="24" r="9" fill="#fff" /><use href={`#ic-${c.icon}`} x="16" y="16" width="16" height="16" /></svg>
          <div><div class="lt">{c.name}</div><div class="ls">{c.monthlyBudget ? <>{formatINR(c.monthlyBudget, { wholeNoDecimals: true })} a month{st && <><br />{formatINR(Math.max(0, st.leftWeek), { rupees: true })} left this week</>}</> : 'No budget'}</div></div>
          <Icon name="ui-pencil" size={18} class="dim-ic" />
        </button>
        {list === visible && (
          <div class="updown">
            <button aria-label={`Move ${c.name} up`} disabled={i === 0} onClick={() => move(c, -1)}>▲</button>
            <button aria-label={`Move ${c.name} down`} disabled={i === list.length - 1} onClick={() => move(c, 1)}>▼</button>
          </div>
        )}
      </div>
    );
  };
  return (
    <div class="pad budgets">
      <div class="title"><h1>Budgets</h1></div>
      <p class="hint">Give each category a monthly budget. Patchy shows this week's share in the basket on Home.</p>
      <div class="card list">{visible.map((c, i) => row(c, i, visible))}</div>
      <button class="btn ghost" style={{ marginTop: '16px' }} onClick={() => openCategorySheet()}>+ Add category</button>
      {hidden.length > 0 && <><div class="sec8"><h2>Hidden</h2></div><div class="card list">{hidden.map((c, i) => row(c, i, hidden))}</div></>}
    </div>
  );
}
