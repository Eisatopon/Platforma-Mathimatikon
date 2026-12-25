// Exact model for decimals from 0 to 99,999 with up to three decimal digits. Every number is kept as a whole number of thousandths.

export const PLACES = [
  { name: 'Δεκάδες', where: 'στις δεκάδες', value: 10000 },
  { name: 'Μονάδες', where: 'στις μονάδες', value: 1000 },
  { name: 'Δέκατα', where: 'στα δέκατα', value: 100 },
  { name: 'Εκατοστά', where: 'στα εκατοστά', value: 10 },
  { name: 'Χιλιοστά', where: 'στα χιλιοστά', value: 1 },
];
export const DENOMINATORS = [
  { value: 10, digits: 1, one: 'δέκατο', many: 'δέκατα' },
  { value: 100, digits: 2, one: 'εκατοστό', many: 'εκατοστά' },
  { value: 1000, digits: 3, one: 'χιλιοστό', many: 'χιλιοστά' },
];
export const ROUNDING_UNITS = [
  { value: 1000, digits: 0, label: 'Στη μονάδα', article: 'στη μονάδα', kept: 'των μονάδων', deciding: 'των δεκάτων' },
  { value: 100, digits: 1, label: 'Στο δέκατο', article: 'στο δέκατο', kept: 'των δεκάτων', deciding: 'των εκατοστών' },
  { value: 10, digits: 2, label: 'Στο εκατοστό', article: 'στο εκατοστό', kept: 'των εκατοστών', deciding: 'των χιλιοστών' },
];

// "2,5" -> 2500 thousandths, keeping how many decimal digits were written. A phone keypad may give a dot. Null when it is not such a number.
export function parseDecimal(text) {
  if (/^\s*[1-9]\d*\.\d{3}\s*$/.test(text)) return null; // 1.000 means one thousand in Greek, not 1,000
  const match = String(text).trim().match(/^(\d{1,2})(?:[.,](\d{1,3}))?$/);
  return match ? { thousandths: Number(match[1]) * 1000 + Number((match[2] || '').padEnd(3, '0')), digits: (match[2] || '').length } : null;
}
// With a given number of decimal digits, or with as few as possible.
export function formatDecimal(thousandths, digits) {
  const whole = Math.floor(thousandths / 1000), all = String(thousandths % 1000).padStart(3, '0');
  const part = digits === undefined ? all.replace(/0+$/, '') : all.slice(0, digits);
  return part ? `${whole},${part}` : String(whole);
}
export const digitsOf = thousandths => PLACES.map(place => Math.floor(thousandths / place.value) % 10);

// n/10, n/100 or n/1000 as a decimal.
export function fromFraction(n, denominator) {
  const { digits } = DENOMINATORS.find(item => item.value === denominator), thousandths = n * 1000 / denominator;
  const whole = Math.floor(n / denominator), rest = n % denominator, missing = digits - String(rest).length;
  return {
    thousandths, digits, whole, rest, text: formatDecimal(thousandths, digits), shortest: formatDecimal(thousandths),
    zeros: rest > 0 ? missing : 0, // zeros needed right after the decimal point
    // Mistake: these zeros are left out.
    mistake: rest > 0 && missing > 0 ? `${whole},${rest}` : null,
  };
}

// Compares place by place from the left.
export function compareDecimals(first, second) {
  const a = first.thousandths, b = second.thousandths, symbol = a < b ? '<' : a > b ? '>' : '=';
  const da = digitsOf(a), db = digitsOf(b), place = da.findIndex((digit, i) => digit !== db[i]);
  // Mistake: the decimal digits are compared as natural numbers, e.g. 0,29 > 0,3 because 29 > 3.
  const part = item => (item.digits ? Math.floor((item.thousandths % 1000) / 10 ** (3 - item.digits)) : 0);
  const pa = part(first), pb = part(second), wrong = pa < pb ? '<' : pa > pb ? '>' : '=';
  const sameWhole = Math.floor(a / 1000) === Math.floor(b / 1000);
  return { symbol, place, digits: place < 0 ? null : [da[place], db[place]], mistake: sameWhole && first.digits > 0 && second.digits > 0 && wrong !== symbol ? { symbol: wrong, parts: [pa, pb] } : null };
}

export function roundDecimal(thousandths, unit) {
  const lower = Math.floor(thousandths / unit) * unit, upper = lower + unit;
  const decidingDigit = Math.floor((thousandths % unit) / (unit / 10)), keptDigit = Math.floor(thousandths / unit) % 10, up = decidingDigit >= 5;
  const rounded = up ? upper : lower;
  return {
    number: thousandths, lower, upper, middle: lower + unit / 2, rounded, decidingDigit, keptDigit, up, carries: up && keptDigit === 9,
    position: (thousandths - lower) / unit * 100, from: Math.max(0, rounded - unit / 2), before: rounded + unit / 2,
  };
}
// Mistake: rounding again and again through the smaller places. Null when it gives the right answer.
export function chainRounding(thousandths, unit) {
  let current = thousandths;
  const steps = [];
  for (let step = 10; step <= unit; step *= 10) { const next = roundDecimal(current, step).rounded; if (next !== current) steps.push({ value: next, unit: step }); current = next; }
  return current === roundDecimal(thousandths, unit).rounded ? null : steps;
}
