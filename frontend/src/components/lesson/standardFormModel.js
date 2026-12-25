// Numbers from ten upwards written as a · 10^n with 1 <= a < 10. A value is a BigInt of thousandths, so everything is exact.
const dotted = text => text.replace(/\B(?=(\d{3})+$)/g, '.');
export const MAX_EXPONENT = 12;

// "3.450.000" or "3450000" -> thousandths. Null when it is not a natural number of 2 to 13 digits.
export function parseNatural(text) {
  const t = text.trim();
  if (!/^([1-9]\d*|[1-9]\d{0,2}(\.\d{3})+)$/.test(t)) return null;
  const digits = t.replace(/\./g, '');
  return digits.length >= 2 && digits.length <= 13 ? BigInt(digits) * 1000n : null;
}
export const parseExponent = text => (/^\d{1,2}$/.test(text.trim()) && Number(text) >= 1 && Number(text) <= MAX_EXPONENT ? Number(text) : null);

export function full(value) {
  const all = String(value).padStart(4, '0'), part = all.slice(-3).replace(/0+$/, '');
  return dotted(all.slice(0, -3)) + (part ? `,${part}` : '');
}
export const power = (thousandths, exponent) => BigInt(thousandths) * 10n ** BigInt(exponent);

// Null for numbers smaller than ten.
export function standard(value) {
  if (value < 10000n) return null;
  const all = String(value), rest = all.slice(1).replace(/0+$/, '');
  return { exponent: all.length - 4, digits: all[0] + rest, coefficient: rest ? `${all[0]},${rest}` : all[0] };
}

// The digits of a natural number and how many zeros it ends with.
export function digitsOf(value) {
  if (value % 1000n !== 0n) return null;
  const digits = String(value / 1000n), zeros = digits.length - digits.replace(/0+$/, '').length;
  return { digits, zeros };
}

// Mistake: the zeros at the end are taken for the exponent.
export function zerosMistake(value) {
  const form = standard(value), item = digitsOf(value);
  if (!form || !item || item.zeros === 0 || item.zeros === form.exponent) return null;
  const { coefficient } = form, decimals = coefficient.includes(',') ? coefficient.split(',')[1].length : 0;
  const wrong = BigInt(form.digits) * 1000n * 10n ** BigInt(item.zeros) / 10n ** BigInt(decimals);
  return { exponent: item.zeros, exact: wrong * 10n ** BigInt(decimals) === BigInt(form.digits) * 1000n * 10n ** BigInt(item.zeros), value: wrong };
}

// Mistake: n zeros are written after the digits of a decimal, as if there were no decimal point.
export function appendMistake(coefficient, digits, exponent) {
  if (!digits || coefficient % 10 ** (3 - digits + 1) === 0) return null; // no decimal part, or it ends in 0
  return dotted(String(coefficient / 10 ** (3 - digits)) + '0'.repeat(exponent));
}

export function compare(first, second) {
  const a = standard(first), b = standard(second), sign = first < second ? '<' : first > second ? '>' : '=';
  return { a, b, sign, by: !a || !b ? 'size' : a.exponent !== b.exponent ? 'exponent' : sign === '=' ? 'equal' : 'coefficient' };
}
