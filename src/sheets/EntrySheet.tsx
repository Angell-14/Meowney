import { useState } from 'preact/hooks';
import { useStore } from '../app/store';
import { go } from '../app/router';
import { toast } from '../app/Toast';
import { Sheet } from '../app/Sheet';
import { closeSheet, type EntrySheetOpts } from './open';
import { Keypad, keypadDisplay } from './Keypad';
import { Icon } from '../art/Icon';
import { Yarn } from '../art/Yarn';
import { YARN } from '../art/colors';
import { formatINR, keypadToPaise, parseKeypad } from '../money';
import type { Category } from '../db/schema';
import { formatDayShort } from '../dates';

const fromPaise = (p: number) => (p % 100 === 0 ? String(p / 100) : (p / 100).toFixed(2));

function Tile({ cat, on, onPick }: { cat: Category; on: boolean; onPick: () => void }) {
  return (
    <button type="button" role="radio" aria-checked={on} aria-label={cat.name} class={`tile${on ? ' on' : ''}`} onClick={onPick}>
      <svg viewBox="0 0 44 44" width="40" height="40" aria-hidden="true">
        <Yarn cx={22} cy={22} r={17} color={cat.color} loose={false} />
        <circle cx="22" cy="22" r="10" fill="#fff" />
        <use href={`#ic-${cat.icon}`} x="14.5" y="14.5" width="15" height="15" />
      </svg>
      <span>{cat.name}</span>
    </button>
  );
}

export function EntrySheet({ opts }: { opts: EntrySheetOpts }) {
  const store = useStore();
  const editing = opts.entry;
  const today = store.today.value;
  const cats = store.data.value.categories.filter((c) => !c.archived);
  const [type, setType] = useState<'expense' | 'income'>(editing?.type ?? opts.mode ?? 'expense');
  const [amt, setAmt] = useState(editing ? fromPaise(editing.amount) : '');
  const [catId, setCatId] = useState(editing?.categoryId ?? cats[0]?.id ?? 'groceries');
  const [note, setNote] = useState(editing?.note ?? '');
  const [date, setDate] = useState(editing?.date ?? today);
  const [isSalary, setSalary] = useState(editing?.isSalary ?? !!opts.salary);
  const [isFixed, setFixed] = useState(editing?.isFixed ?? false);
  const [busy, setBusy] = useState(false);
  const paise = keypadToPaise(amt);
  const s = store.summary.value;

  let say: string | null = null;
  if (type === 'expense' && !isFixed && s && date === today) {
    const after = s.leftToday - (paise - (editing && editing.date === today && !editing.isFixed && editing.type === 'expense' ? editing.amount : 0));
    say = after >= 0 ? `After this you still have ${formatINR(after, { rupees: true })} today` : `That's ${formatINR(-Math.floor(after / 100) * 100, { wholeNoDecimals: true })} over today. It's ok!`;
  }

  async function save() {
    setBusy(true);
    const saved = await store.saveEntry({
      id: editing?.id, type, amount: paise, date, note: note.trim(),
      categoryId: type === 'income' ? (isSalary ? 'salary' : 'income') : catId,
      isFixed: type === 'expense' && isFixed, isSalary: type === 'income' && isSalary,
      ...(editing?.recurringId ? { recurringId: editing.recurringId } : {}),
    });
    closeSheet();
    if (saved.isSalary && !editing) go('payday');
    else toast(editing ? 'Saved' : type === 'income' ? 'Income added' : 'Added to today');
  }
  async function remove() {
    if (!editing) return;
    await store.removeEntry(editing.id);
    closeSheet();
    toast('Deleted');
  }
  const label = editing ? 'Save' : type === 'income' ? 'Add income' : 'Add expense';
  const decor = say ? (
    <div class="peek">
      <div class="bubble peek-say">{say}</div>
      <svg class="peek-cat" width="132" height="99" aria-hidden="true"><use href="#cat-peek" /></svg>
      <svg class="peek-paws" width="132" height="18" aria-hidden="true"><use href="#cat-paws" /></svg>
    </div>
  ) : undefined;

  return (
    <Sheet onClose={closeSheet} label={editing ? 'Edit entry' : 'New entry'} decor={decor}>
      <div class="shead">
        <button class="circ" aria-label="Close" onClick={closeSheet}><Icon name="ui-x" /></button>
        <div class="toggle" role="tablist">
          <button role="tab" aria-selected={type === 'expense'} class={type === 'expense' ? 'on' : ''} onClick={() => setType('expense')}>Expense</button>
          <button role="tab" aria-selected={type === 'income'} class={type === 'income' ? 'on' : ''} onClick={() => setType('income')}>Income</button>
        </div>
        <div style={{ width: 38 }} />
      </div>
      <div class="amtWrap" style={{ margin: '6px 0 0' }}>
        <div class="amt n" data-testid="amount" aria-live="polite"><span class="cur">₹</span>{keypadDisplay(amt)}<span class="caret" aria-hidden="true" /></div>
      </div>
      {type === 'expense' ? (
        <div class="tiles" role="radiogroup" aria-label="Category">
          {cats.map((c) => <Tile key={c.id} cat={c} on={c.id === catId} onPick={() => setCatId(c.id)} />)}
          <button type="button" class="tile" onClick={() => { closeSheet(); go('budgets'); }}>
            <svg viewBox="0 0 44 44" width="40" height="40" aria-hidden="true"><circle cx="22" cy="22" r="17" fill={YARN.grey.pastel} /><use href="#ic-more" x="12" y="12" width="20" height="20" /></svg>
            <span>Edit list</span>
          </button>
        </div>
      ) : (
        <label class="switch-row"><input type="checkbox" checked={isSalary} onChange={(e) => setSalary((e.target as HTMLInputElement).checked)} /><span>This is my salary</span></label>
      )}
      <div class="meta">
        <label class="pill-input"><Icon name="ui-pencil" /><input placeholder="Add a note" value={note} onInput={(e) => setNote((e.target as HTMLInputElement).value)} /></label>
        <label class="pill-input date-pill"><Icon name="ui-cal" /><span>{date === today ? 'Today' : formatDayShort(date)}</span>
          <input type="date" aria-label="Date" value={date} onInput={(e) => setDate((e.target as HTMLInputElement).value || today)} /></label>
        {type === 'expense' && (
          <button type="button" class={`chip-toggle${isFixed ? ' on' : ''}`} aria-pressed={isFixed} onClick={() => setFixed(!isFixed)}>Bill</button>
        )}
      </div>
      <Keypad onKey={(k) => setAmt((a) => parseKeypad(a, k))} />
      <button class="btn" disabled={paise <= 0 || busy} onClick={save}>{label}</button>
      {editing && <button class="textbtn danger" onClick={remove}>Delete</button>}
    </Sheet>
  );
}
