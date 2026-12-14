import { useState } from 'preact/hooks';
import { Sheet } from '../app/Sheet';
import { closeSheet, type AmountSheetOpts } from './open';
import { Keypad, keypadDisplay } from './Keypad';
import { keypadToPaise, parseKeypad } from '../money';

export function AmountSheet({ opts }: { opts: AmountSheetOpts }) {
  const [amt, setAmt] = useState(opts.initial ? String(Math.round(opts.initial / 100)) : '');
  return (
    <Sheet onClose={closeSheet} label={opts.title}>
      <div class="sheet-title">{opts.title}</div>
      <div class="amtWrap" style={{ margin: '12px 0 4px' }}><div class="amt n" data-testid="amount"><span class="cur">₹</span>{keypadDisplay(amt)}</div></div>
      <Keypad onKey={(k) => setAmt((a) => parseKeypad(a, k))} />
      <button class="btn" onClick={() => { opts.onSave(keypadToPaise(amt)); closeSheet(); }}>Save</button>
    </Sheet>
  );
}
