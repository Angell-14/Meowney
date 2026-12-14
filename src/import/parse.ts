/**
 * Reading bank / UPI statements on the phone (nothing is uploaded). Handles the usual Indian exports:
 * a few preamble lines, then a header row; either Withdrawal + Deposit columns, or one Amount
 * column with a Dr/Cr column, or a signed Amount.
 */
import type { DayKey } from '../dates';
import type { Paise } from '../money';

export interface Mapping {
  headerRow: number; date: number; desc: number;
  debit?: number; credit?: number;          // two-column style
  amount?: number; drcr?: number;           // one-column style
  positiveIsDebit?: boolean;                // one column, no Dr/Cr: are positive numbers spending?
}
export interface Txn { date: DayKey; description: string; amount: Paise; kind: 'debit' | 'credit' }

/** CSV/TSV/semicolon text → rows. Handles quotes, doubled quotes and CRLF. */
export function parseCsv(text: string): string[][] {
  const first = text.split(/\r?\n/).find((l) => l.trim()) ?? '';
  const count = (c: string) => first.split(c).length;
  const delim = [',', ';', '\t', '|'].sort((a, b) => count(b) - count(a))[0];
  const rows: string[][] = [];
  let row: string[] = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === delim) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== '')).map((r) => r.map((c) => c.trim()));
}

const MON: Record<string, number> = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12 };
const key = (y: number, m: number, d: number): DayKey | null => {
  if (y < 100) y += 2000;
  const dt = new Date(y, m - 1, d, 12);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
};

/** Day-first dates as Indian banks write them; ISO too. Time after the date is ignored. */
export function parseDate(s: string): DayKey | null {
  const t = s.trim().toLowerCase();
  let m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return key(+m[1], +m[2], +m[3]);
  m = t.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})\b/);
  if (m) return key(+m[3], +m[2], +m[1]);
  m = t.match(/^(\d{1,2})[\s/-]([a-z]{3,4})[a-z]*[\s/,-]+(\d{2,4})\b/);
  if (m && MON[m[2]]) return key(+m[3], MON[m[2]], +m[1]);
  return null;
}

/** "₹ 1,23,456.50 Dr" → 12345650 paise. Blank or "-" → null. Keeps a leading minus. */
export function parseAmount(s: string): Paise | null {
  const t = s.replace(/inr|rs\.?|₹|dr|cr|\s/gi, '').replace(/,/g, '');
  if (!t || t === '-' || !/^-?\d*\.?\d+$/.test(t)) return null;
  return Math.round(parseFloat(t) * 100);
}

const H = {
  date: /date/i,
  desc: /narration|description|particulars|details|remarks|transaction\s*info|merchant|payee/i,
  debit: /withdraw|debit|\bdr\b|paid\s*out|spent/i,
  credit: /deposit|credit|\bcr\b|paid\s*in|received/i,
  drcr: /dr\s*\/\s*cr|cr\s*\/\s*dr|^type$|txn\s*type|transaction\s*type|debit\s*\/\s*credit/i,
  amount: /amount|amt/i,
};

/** Finds the header row (within the first 30 rows) and which column is which. */
export function detectColumns(rows: string[][]): Mapping | null {
  for (let r = 0; r < Math.min(rows.length, 30); r++) {
    const cells = rows[r].map((c) => c.toLowerCase());
    const find = (rx: RegExp, not: number[] = []) => cells.findIndex((c, i) => c && rx.test(c) && !not.includes(i));
    const date = find(H.date);
    const desc = find(H.desc);
    if (date < 0 || desc < 0) continue;
    const drcr = find(H.drcr, [date, desc]);
    const debit = find(H.debit, [date, desc, drcr]);
    const credit = find(H.credit, [date, desc, drcr, debit]);
    if (debit >= 0 && credit >= 0 && drcr < 0) return { headerRow: r, date, desc, debit, credit };
    const amount = find(H.amount, [date, desc, drcr, debit, credit].filter((i) => i >= 0));
    if (amount >= 0) return drcr >= 0 ? { headerRow: r, date, desc, amount, drcr } : { headerRow: r, date, desc, amount };
    if (debit >= 0) return { headerRow: r, date, desc, debit };
  }
  return null;
}

/** Rows under the header → transactions. Rows without a valid date or amount (balances, totals) are skipped. */
export function toTransactions(rows: string[][], m: Mapping): Txn[] {
  const out: Txn[] = [];
  for (const row of rows.slice(m.headerRow + 1)) {
    const date = parseDate(row[m.date] ?? '');
    if (!date) continue;
    const description = (row[m.desc] ?? '').replace(/\s+/g, ' ').trim();
    if (m.debit !== undefined || m.credit !== undefined) {
      const d = m.debit !== undefined ? parseAmount(row[m.debit] ?? '') : null;
      const c = m.credit !== undefined ? parseAmount(row[m.credit] ?? '') : null;
      if (d) out.push({ date, description, amount: Math.abs(d), kind: 'debit' });
      else if (c) out.push({ date, description, amount: Math.abs(c), kind: 'credit' });
      continue;
    }
    if (m.amount === undefined) continue;
    const raw = row[m.amount] ?? '';
    const a = parseAmount(raw);
    if (!a) continue;
    let kind: Txn['kind'];
    const flag = `${m.drcr !== undefined ? row[m.drcr] ?? '' : ''} ${raw}`.toLowerCase();
    if (/\b(dr|debit|debited|paid|sent)\b/.test(flag)) kind = 'debit';
    else if (/\b(cr|credit|credited|received)\b/.test(flag)) kind = 'credit';
    else kind = a < 0 ? 'debit' : m.positiveIsDebit ? 'debit' : 'credit';
    out.push({ date, description, amount: Math.abs(a), kind });
  }
  return out;
}

/** Any supported file → rows. CSV/TXT are read directly; Excel (.xlsx/.xls, incl. HTML "xls") via SheetJS, loaded only when needed. */
export async function readTable(file: File): Promise<string[][]> {
  const name = file.name.toLowerCase();
  if (/\.(csv|txt|tsv)$/.test(name) || file.type.startsWith('text/')) return parseCsv(await file.text());
  const XLSX = await import('xlsx');
  const wb = XLSX.read(new Uint8Array(await file.arrayBuffer()), { type: 'array', cellDates: false, raw: false });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, raw: false, defval: '', blankrows: false });
  return rows.map((r) => r.map((c) => String(c ?? '').trim())).filter((r) => r.some((c) => c !== ''));
}
