import { formatINR, parseKeypad, keypadToPaise } from '../src/money';

describe('formatINR', () => {
  test('Indian digit grouping with paise', () => expect(formatINR(12450000)).toBe('₹1,24,500.00'));
  test('drops .00 on whole amounts when asked', () => expect(formatINR(61000, { wholeNoDecimals: true })).toBe('₹610'));
  test('keeps paise when not whole even if asked', () => expect(formatINR(61050, { wholeNoDecimals: true })).toBe('₹610.50'));
  test('negative with sign uses a real minus', () => expect(formatINR(-12000, { sign: true })).toBe('−₹120.00'));
  test('positive with sign gets a plus', () => expect(formatINR(4500, { sign: true, wholeNoDecimals: true })).toBe('+₹45'));
});

describe('parseKeypad', () => {
  test('appends a second decimal', () => expect(parseKeypad('12.3', '4')).toBe('12.34'));
  test('refuses a third decimal', () => expect(parseKeypad('12.34', '5')).toBe('12.34'));
  test('replaces a lone zero', () => expect(parseKeypad('0', '5')).toBe('5'));
  test('decimal on empty starts 0.', () => expect(parseKeypad('', '.')).toBe('0.'));
  test('only one decimal point', () => expect(parseKeypad('1.2', '.')).toBe('1.2'));
  test('backspace', () => expect(parseKeypad('120', 'back')).toBe('12'));
  test('caps integer digits at 9', () => expect(parseKeypad('123456789', '1')).toBe('123456789'));
  test('no leading zeros', () => expect(parseKeypad('', '0')).toBe('0') );
});

describe('keypadToPaise', () => {
  test('whole rupees', () => expect(keypadToPaise('120')).toBe(12000));
  test('with paise', () => expect(keypadToPaise('12.5')).toBe(1250));
  test('empty is zero', () => expect(keypadToPaise('')).toBe(0));
  test('trailing dot', () => expect(keypadToPaise('7.')).toBe(700));
});

describe('formatINR rupees mode (Home/Plan headline figures)', () => {
  test('rounds money left down to whole rupees', () => expect(formatINR(121670, { rupees: true })).toBe('₹1,216'));
  test('rounds money over up (conservative)', () => expect(formatINR(-12050, { rupees: true })).toBe('−₹121'));
  test('sign still works', () => expect(formatINR(3610, { rupees: true, sign: true })).toBe('+₹36'));
});
