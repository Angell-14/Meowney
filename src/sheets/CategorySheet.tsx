import { useState } from 'preact/hooks';
import { useStore } from '../app/store';
import { toast } from '../app/Toast';
import { Sheet } from '../app/Sheet';
import { closeSheet } from './open';
import { Keypad, keypadDisplay } from './Keypad';
import { Icon } from '../art/Icon';
import { Yarn } from '../art/Yarn';
import { keypadToPaise, parseKeypad } from '../money';
import type { Category, YarnColor } from '../db/schema';

const COLORS: YarnColor[] = ['groceries', 'eating', 'transport', 'shopping', 'fun', 'health', 'coffee', 'gifts', 'home', 'grey'];
const ICONS = ['groceries', 'eating', 'transport', 'shopping', 'fun', 'health', 'coffee', 'gifts', 'home', 'phone', 'tv', 'gym', 'wallet', 'savings', 'paw', 'party', 'more'];

export function CategorySheet({ opts }: { opts: { category?: Category } }) {
  const store = useStore();
  const c = opts.category;
  const [name, setName] = useState(c?.name ?? '');
  const [amt, setAmt] = useState(c?.monthlyBudget ? String(Math.round(c.monthlyBudget / 100)) : '');
  const [color, setColor] = useState<YarnColor>(c?.color ?? 'blue' as never);
  const [icon, setIcon] = useState(c?.icon ?? 'more');
  const budget = keypadToPaise(amt);

  async function save() {
    const order = c?.order ?? Math.max(-1, ...store.data.value.categories.map((x) => x.order)) + 1;
    await store.saveCategory({ id: c?.id, name: name.trim() || 'New category', icon, color: COLORS.includes(color) ? color : 'grey', monthlyBudget: budget > 0 ? budget : null, order, archived: c?.archived ?? false });
    closeSheet();
    toast('Saved');
  }
  async function toggleArchive() {
    if (!c) return;
    await store.saveCategory({ ...c, archived: !c.archived });
    closeSheet();
    toast(c.archived ? 'Back in your list' : 'Hidden from your list');
  }
  return (
    <Sheet onClose={closeSheet} label={c ? `Edit ${c.name}` : 'New category'}>
      <div class="shead">
        <button class="circ" aria-label="Close" onClick={closeSheet}><Icon name="ui-x" /></button>
        <div class="sheet-title">{c ? c.name : 'New category'}</div>
        <div style={{ width: 38 }} />
      </div>
      <div class="meta" style={{ marginTop: '12px' }}>
        <label class="pill-input"><Icon name="ui-pencil" /><input placeholder="Name" value={name} onInput={(e) => setName((e.target as HTMLInputElement).value)} /></label>
      </div>
      <div class="iconrow" role="radiogroup" aria-label="Colour">
        {COLORS.map((k) => (
          <button key={k} role="radio" aria-checked={color === k} aria-label={k} class={`swatch${color === k ? ' on' : ''}`} onClick={() => setColor(k)}>
            <svg viewBox="0 0 40 40" width="36" height="36"><Yarn cx={20} cy={20} r={16} color={k} loose={false} /></svg>
          </button>
        ))}
      </div>
      <div class="iconrow" role="radiogroup" aria-label="Icon">
        {ICONS.map((ic) => <button key={ic} role="radio" aria-checked={icon === ic} aria-label={ic} class={`iconpick${icon === ic ? ' on' : ''}`} onClick={() => setIcon(ic)}><Icon name={ic} /></button>)}
      </div>
      <div class="amtWrap" style={{ margin: '12px 0 0' }}>
        <div class="small">Monthly budget (optional)</div>
        <div class="amt n" data-testid="amount" style={{ fontSize: '44px' }}><span class="cur" style={{ fontSize: '28px' }}>₹</span>{keypadDisplay(amt)}</div>
      </div>
      <Keypad onKey={(k) => setAmt((a) => parseKeypad(a, k))} />
      <button class="btn" onClick={save}>Save category</button>
      {c && <button class="textbtn" onClick={toggleArchive}>{c.archived ? 'Show it again' : 'Hide this category'}</button>}
    </Sheet>
  );
}
