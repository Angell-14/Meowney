import { parseCsv, parseDate, parseAmount, detectColumns, toTransactions, readTable } from '../../src/import/parse';

test('parseCsv: quotes, commas inside quotes, semicolons and tabs', () => {
  expect(parseCsv('a,b\n"x, y",2\r\n')).toEqual([['a', 'b'], ['x, y', '2']]);
  expect(parseCsv('a;b;c\n1;2;3')).toEqual([['a', 'b', 'c'], ['1', '2', '3']]);
  expect(parseCsv('a\tb\n1\t2')).toEqual([['a', 'b'], ['1', '2']]);
  expect(parseCsv('"say ""hi""",1')).toEqual([['say "hi"', '1']]);
});

test('parseDate: Indian day-first formats', () => {
  expect(parseDate('01/12/2026')).toBe('2026-12-01');
  expect(parseDate('1-12-26')).toBe('2026-12-01');
  expect(parseDate('05-Dec-2026')).toBe('2026-12-05');
  expect(parseDate('5 Dec 2026')).toBe('2026-12-05');
  expect(parseDate('2026-12-05')).toBe('2026-12-05');
  expect(parseDate('05/12/2026 14:32:10')).toBe('2026-12-05');
  expect(parseDate('31/02/2026')).toBeNull();
  expect(parseDate('Opening balance')).toBeNull();
});

test('parseAmount: rupees with commas, symbols, Dr/Cr and blanks', () => {
  expect(parseAmount('1,234.50')).toBe(123450);
  expect(parseAmount('₹ 1,23,456')).toBe(12345600);
  expect(parseAmount('INR 99.9')).toBe(9990);
  expect(parseAmount('250.00 Dr')).toBe(25000);
  expect(parseAmount('-')).toBeNull();
  expect(parseAmount('')).toBeNull();
  expect(parseAmount('-40')).toBe(-4000);
});

const HDFC_LIKE = [
  ['HDFC BANK Ltd.', '', '', '', '', '', ''],
  ['Statement of account', '', '', '', '', '', ''],
  ['Date', 'Narration', 'Chq./Ref.No.', 'Value Dt', 'Withdrawal Amt.', 'Deposit Amt.', 'Closing Balance'],
  ['01/12/26', 'UPI-SWIGGY-SWIGGY8@YBL-123', '0000', '01/12/26', '432.00', '', '50,000.00'],
  ['02/12/26', 'SALARY DEC ACME PVT LTD', '0000', '02/12/26', '', '65,000.00', '1,15,000.00'],
  ['03/12/26', 'POS 4123 ZEPTO MARKETPLACE', '0000', '03/12/26', '1,210.50', '', '1,13,789.50'],
  ['', 'Closing balance', '', '', '', '', ''],
];

test('detectColumns: finds the header row and withdrawal/deposit columns', () => {
  const m = detectColumns(HDFC_LIKE)!;
  expect(m).toMatchObject({ headerRow: 2, date: 0, desc: 1, debit: 4, credit: 5 });
});

test('toTransactions: debits and credits, skipping non-transaction rows', () => {
  const t = toTransactions(HDFC_LIKE, detectColumns(HDFC_LIKE)!);
  expect(t).toEqual([
    { date: '2026-12-01', description: 'UPI-SWIGGY-SWIGGY8@YBL-123', amount: 43200, kind: 'debit' },
    { date: '2026-12-02', description: 'SALARY DEC ACME PVT LTD', amount: 6500000, kind: 'credit' },
    { date: '2026-12-03', description: 'POS 4123 ZEPTO MARKETPLACE', amount: 121050, kind: 'debit' },
  ]);
});

test('one amount column with a Dr/Cr column, or a signed amount', () => {
  const rows = [
    ['Txn Date', 'Description', 'Amount', 'Dr/Cr'],
    ['05-Dec-2026', 'Uber trip', '310', 'DR'],
    ['06-Dec-2026', 'Refund', '99', 'CR'],
  ];
  const m = detectColumns(rows)!;
  expect(m).toMatchObject({ date: 0, desc: 1, amount: 2, drcr: 3 });
  expect(toTransactions(rows, m).map((x) => [x.amount, x.kind])).toEqual([[31000, 'debit'], [9900, 'credit']]);
  const signed = [['Date', 'Particulars', 'Amount'], ['05/12/2026', 'Chai', '-40'], ['06/12/2026', 'Cashback', '25']];
  expect(toTransactions(signed, detectColumns(signed)!).map((x) => [x.amount, x.kind])).toEqual([[4000, 'debit'], [2500, 'credit']]);
});

test('detectColumns gives up (null) when there is no recognisable header', () => {
  expect(detectColumns([['foo', 'bar'], ['1', '2']])).toBeNull();
});

test('readTable reads a real Excel (.xlsx) statement', async () => {
  const XLSX = await import('xlsx');
  const ws = XLSX.utils.aoa_to_sheet([['ICICI Bank'], [], ['Transaction Date', 'Transaction Remarks', 'Withdrawal Amount (INR )', 'Deposit Amount (INR )'], ['05/12/2026', 'UPI/ZOMATO/123', '380.00', ''], ['06/12/2026', 'NEFT SALARY', '', '65000.00']]);
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Statement');
  const bytes = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
  const file = new File([bytes], 'statement.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  if (!file.arrayBuffer) Object.defineProperty(file, 'arrayBuffer', { value: async () => bytes });
  const rows = await readTable(file);
  const m = detectColumns(rows)!;
  expect(toTransactions(rows, m)).toEqual([
    { date: '2026-12-05', description: 'UPI/ZOMATO/123', amount: 38000, kind: 'debit' },
    { date: '2026-12-06', description: 'NEFT SALARY', amount: 6500000, kind: 'credit' },
  ]);
});
