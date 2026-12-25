// A pocket calculator with exact arithmetic. Values are fractions { n, d } of BigInts with d > 0, never negative.
const abs = x => (x < 0n ? -x : x);
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export const make = (n, d = 1n) => { const g = gcd(abs(n), d) || 1n; return { n: n / g, d: d / g }; };
// "12.5" or "12,5" -> 25/2
export function toFraction(text) {
  const [whole, part = ''] = text.replace(',', '.').split('.');
  return make(BigInt((whole || '0') + part), 10n ** BigInt(part.length));
}
const same = (a, b) => a.n * b.d === b.n * a.d;
export { same };
const dotted = text => text.replace(/\B(?=(\d{3})+$)/g, '.');

// n units of the last of `digits` places, without zeros at the end.
function decimalText(units, digits, mark, group) {
  const all = String(units).padStart(digits + 1, '0'), whole = all.slice(0, all.length - digits), part = digits ? all.slice(-digits).replace(/0+$/, '') : '';
  return (group ? dotted(whole) : whole) + (part ? mark + part : '');
}
const roundTo = (v, digits) => (2n * v.n * 10n ** BigInt(digits) + v.d) / (2n * v.d);

// What we write on paper: 3,75 or, when there are too many decimal digits, 0,666… or 0,000333…
export function written(v) {
  const scaled = v.n * 10n ** 12n;
  if (scaled % v.d === 0n) return decimalText(scaled / v.d, 12, ',', true);
  let places = 3; // more for a very small number, so that three digits other than the first zeros are seen
  while ((v.n * 10n ** BigInt(places)) / v.d < 100n) places += 1;
  const cut = String((v.n * 10n ** BigInt(places)) / v.d).padStart(places + 1, '0');
  return `${dotted(cut.slice(0, -places))},${cut.slice(-places)}…`;
}
// Rounded for an estimate or an answer: 16,7
export const roundedText = (v, digits) => decimalText(roundTo(v, digits), digits, ',', true);

// What a screen of ten digits shows. Null when the number is too large for it.
export const SCREEN_DIGITS = 10;
export function screen(v) {
  const places = SCREEN_DIGITS - String(v.n / v.d).length;
  if (places < 0) return null;
  const units = roundTo(v, places), text = decimalText(units, places, '.', false);
  return text.replace('.', '').length > SCREEN_DIGITS ? null : { text, exact: units * v.d === v.n * 10n ** BigInt(places) };
}

const PRIORITY = { '+': 1, '−': 1, '×': 2, '÷': 2 };
const PAPER = { '+': '+', '−': '−', '×': '·', '÷': ':' };
class Stop extends Error {}
function operate(a, sign, b, steps) {
  if (sign === '÷' && b.n === 0n) throw new Stop('zero');
  const n = sign === '+' ? a.n * b.d + b.n * a.d : sign === '−' ? a.n * b.d - b.n * a.d : sign === '×' ? a.n * b.n : a.n * b.d;
  if (n < 0n) throw new Stop('negative');
  const value = make(n, sign === '÷' ? a.d * b.n : a.d * b.d);
  steps.push(`${written(a)} ${PAPER[sign]} ${written(b)} = ${written(value)}`);
  return value;
}

export function tokens(entry) {
  const list = entry.replace(/\s/g, '').match(/\d+(?:\.\d+)?|\.|./g) || [];
  return list;
}
const isNumber = token => /^\d/.test(token || '');

// The scientific calculator: parentheses, squares, multiplication and division, addition and subtraction.
export function scientific(entry) {
  const list = tokens(entry), steps = [];
  let i = 0;
  const atom = () => {
    let value;
    if (isNumber(list[i])) value = toFraction(list[i++]);
    else if (list[i] === '(') { i += 1; value = sum(1); if (list[i] !== ')') throw new Stop('syntax'); i += 1; } else throw new Stop('syntax');
    if (list[i] === '²') { i += 1; const base = value; value = make(base.n * base.n, base.d * base.d); steps.push(`${written(base)}² = ${written(value)}`); }
    return value;
  };
  const sum = level => {
    const next = () => (level === 2 ? atom() : sum(2));
    let value = next();
    while (PRIORITY[list[i]] === level) { const sign = list[i++]; value = operate(value, sign, next(), steps); }
    return value;
  };
  try { const value = sum(1); if (i < list.length) throw new Stop('syntax'); return { value, steps }; }
  catch (error) { if (error instanceof Stop) return { error: error.message }; throw error; }
}

// Many simple calculators: every operation is done as soon as the next key is pressed.
export function simple(entry) {
  const list = tokens(entry), steps = [];
  if (list.some(token => '()²'.includes(token))) return { error: 'keys' };
  if (list.length % 2 === 0 || !list.every((token, i) => (i % 2 ? PRIORITY[token] : isNumber(token)))) return { error: 'syntax' };
  try { let value = toFraction(list[0]); for (let i = 1; i < list.length; i += 2) value = operate(value, list[i], toFraction(list[i + 1]), steps); return { value, steps }; }
  catch (error) { if (error instanceof Stop) return { error: error.message }; throw error; }
}

// The entry after one more key. Keys that make no sense at this place are ignored.
export const MAX_KEYS = 24;
export function press(entry, key) {
  if (key === 'C') return '';
  if (key === '⌫') return entry.slice(0, -1);
  const last = entry.slice(-1), number = (entry.match(/[\d.]+$/) || [''])[0], open = entry.split('(').length - entry.split(')').length;
  const complete = /[\d)²]/.test(last);
  if (entry.length >= MAX_KEYS) return entry;
  if (/\d/.test(key)) {
    if (last === ')' || last === '²' || number.replace('.', '').length >= 6) return entry;
    return number === '0' ? entry.slice(0, -1) + key : entry + key;
  }
  if (key === '.') return number.includes('.') || last === ')' || last === '²' || number.length >= 6 ? entry : `${entry}${number ? '' : '0'}.`;
  if (key === '(') return complete || last === '.' ? entry : entry + key;
  if (key === ')') return complete && open > 0 ? entry + key : entry;
  if (key === '²') return complete && last !== '²' ? entry + key : entry;
  if (PRIORITY[last]) return entry.slice(0, -1) + key; // a second sign replaces the first
  return complete ? entry + key : entry;
}

// Rounded to its first non-zero digit: 48,6 -> 50 and 0,35 -> 0,4
export function firstDigit(v) {
  if (v.n === 0n) return v;
  let unit = make(1n);
  const less = (a, b) => a.n * b.d < b.n * a.d, times = (a, n, d) => make(a.n * n, a.d * d);
  while (less(v, unit)) unit = times(unit, 1n, 10n);
  while (!less(v, times(unit, 10n, 1n))) unit = times(unit, 10n, 1n);
  const count = (2n * v.n * unit.d + v.d * unit.n) / (2n * v.d * unit.n);
  return times(unit, count, 1n);
}

// x and y are texts such as "48,6". The mistake is a decimal point that was not typed.
export function estimate(x, sign, y) {
  const a = toFraction(x), b = toFraction(y), quiet = [];
  if (sign === '÷' && b.n === 0n) return { error: 'zero' };
  const value = operate(a, sign, b, quiet), first = firstDigit(a), second = firstDigit(b), about = operate(first, sign, second, quiet);
  const which = [x, y].findIndex(text => text.includes(',')), digits = which < 0 ? 0 : [x, y][which].split(',')[1].length;
  let mistake = null;
  if (which >= 0 && value.n) {
    const typed = [x, y][which].replace(',', '').replace(/^0+(?=\d)/, ''), wrong = which === 0 ? operate(toFraction(typed), sign, b, quiet) : operate(a, sign, toFraction(typed), quiet);
    mistake = { number: [x, y][which], typed, value: wrong, times: 10 ** digits, larger: which === 0 || sign === '×' };
  }
  return { value, first, second, about, mistake };
}
// Is a guess within half and double of the real value?
export const isNear = (guess, v) => 2n * guess.n * v.d >= v.n * guess.d && guess.n * v.d <= 2n * v.n * guess.d;

export function remainder(dividend, divisor) {
  const quotient = Math.floor(dividend / divisor);
  return { quotient, product: quotient * divisor, rest: dividend - quotient * divisor, screen: screen(make(BigInt(dividend), BigInt(divisor))) };
}
