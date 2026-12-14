/** Money is stored as integer paise (1/100 rupee). */
export type Paise = number;

const fmt2 = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmt0 = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0 });

export function formatINR(p: Paise, opts: { wholeNoDecimals?: boolean; sign?: boolean; rupees?: boolean } = {}): string {
  if (opts.rupees) { p = Math.floor(p / 100) * 100; opts = { ...opts, wholeNoDecimals: true }; }
  const abs = Math.abs(Math.round(p));
  const body = (opts.wholeNoDecimals && abs % 100 === 0 ? fmt0 : fmt2).format(abs / 100);
  if (p < 0) return '−' + body;
  if (opts.sign && p > 0) return '+' + body;
  return body;
}

export type KeypadKey = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | 'back';

export function parseKeypad(current: string, key: KeypadKey): string {
  if (key === 'back') return current.slice(0, -1);
  const [int, dec] = current.split('.');
  if (key === '.') return current.includes('.') ? current : (current === '' ? '0' : current) + '.';
  if (dec !== undefined) return dec.length >= 2 ? current : current + key;
  if (int === '0') return key;
  if (int.length >= 9) return current;
  return current + key;
}

export function keypadToPaise(s: string): Paise {
  if (!s) return 0;
  const [int, dec = ''] = s.split('.');
  return Number(int || '0') * 100 + Number((dec + '00').slice(0, 2));
}
