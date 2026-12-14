import { useState } from 'preact/hooks';
import { useStore } from '../app/store';
import { toast } from '../app/Toast';
import { Sheet } from '../app/Sheet';
import { closeSheet } from './open';
import { Keypad, keypadDisplay } from './Keypad';
import { Icon } from '../art/Icon';
import { keypadToPaise, parseKeypad } from '../money';
import type { Recurring } from '../db/schema';

export const BILL_ICONS = ['home', 'insurance', 'internet', 'phone', 'tv', 'gym', 'health', 'transport', 'wallet', 'more'];
export const ordinal = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`;

export function RecurringSheet({ opts }: { opts: { recurring?: Recurring } }) {
  const store = useStore();
  const r = opts.recurring;
  const [type, setType] = useState<'expense' | 'income'>(r?.type ?? 'expense');
  const [name, setName] = useState(r?.note ?? '');
  const [amt, setAmt] = useState(r ? String(r.amount / 100) : '');
  const [day, setDay] = useState(r?.dayOfMonth ?? 1);
  const [icon, setIcon] = useState(r?.icon ?? 'home');
  const paise = keypadToPaise(amt);

  async function save() {
    await store.saveRecurring({
      id: r?.id, type, amount: paise, note: name.trim() || (type === 'income' ? 'Income' : 'Bill'),
      categoryId: type === 'income' ? 'income' : 'bills', dayOfMonth: day, isFixed: type === 'expense', active: true,
      startDate: r?.startDate ?? store.today.value, skippedDates: r?.skippedDates ?? [], icon,
    });
    closeSheet();
    toast(r ? 'Saved' : type === 'income' ? 'Income added' : 'Bill added');
  }
  async function remove() {
    if (!r) return;
    await store.removeRecurring(r.id);
    closeSheet();
    toast('Removed');
  }
  return (
    <Sheet onClose={closeSheet} label={r ? 'Edit bill' : 'New bill'}>
      <div class="shead">
        <button class="circ" aria-label="Close" onClick={closeSheet}><Icon name="ui-x" /></button>
        <div class="toggle">
          <button class={type === 'expense' ? 'on' : ''} onClick={() => setType('expense')}>Bill</button>
          <button class={type === 'income' ? 'on' : ''} onClick={() => setType('income')}>Income</button>
        </div>
        <div style={{ width: 38 }} />
      </div>
      <div class="amtWrap" style={{ margin: '8px 0 6px' }}><div class="amt n" data-testid="amount"><span class="cur">₹</span>{keypadDisplay(amt)}</div></div>
      <div class="meta">
        <label class="pill-input"><Icon name="ui-pencil" /><input placeholder="Name" value={name} onInput={(e) => setName((e.target as HTMLInputElement).value)} /></label>
        <label class="pill-input" style={{ flex: 'none' }}>
          <Icon name="ui-cal" />
          <span class="dayfix">
            <span>Every</span>
            <input type="number" inputMode="numeric" min={1} max={31} aria-label="Day of month" value={day}
              onInput={(e) => { const v = parseInt((e.target as HTMLInputElement).value, 10); if (v >= 1 && v <= 31) setDay(v); }} />
            <span>{ordinal(day).slice(String(day).length)}</span>
          </span>
        </label>
      </div>
      {type === 'expense' && (
        <div class="iconrow" role="radiogroup" aria-label="Icon">
          {BILL_ICONS.map((ic) => <button key={ic} role="radio" aria-checked={icon === ic} aria-label={ic} class={`iconpick${icon === ic ? ' on' : ''}`} onClick={() => setIcon(ic)}><Icon name={ic} /></button>)}
        </div>
      )}
      <Keypad onKey={(k) => setAmt((a) => parseKeypad(a, k))} />
      <button class="btn" disabled={paise <= 0} onClick={save}>{type === 'income' ? 'Save income' : 'Save bill'}</button>
      {r && <button class="textbtn danger" onClick={remove}>Delete</button>}
    </Sheet>
  );
}
