import type { KeypadKey } from '../money';
import { Icon } from '../art/Icon';

const KEYS: KeypadKey[] = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'back'];
export function Keypad({ onKey }: { onKey: (k: KeypadKey) => void }) {
  return (
    <div class="keys">
      {KEYS.map((k) => (
        <button key={k} type="button" class="key" aria-label={k === 'back' ? 'Delete digit' : k} onClick={() => onKey(k)}>
          {k === 'back' ? <Icon name="ui-back" /> : k}
        </button>
      ))}
    </div>
  );
}

/** Shows keypad text with Indian grouping on the rupee part: "123456.5" → "1,23,456.5". */
export function keypadDisplay(s: string): string {
  if (!s) return '0';
  const [int, dec] = s.split('.');
  const grouped = new Intl.NumberFormat('en-IN').format(Number(int || '0'));
  return dec !== undefined ? `${grouped}.${dec}` : grouped;
}
