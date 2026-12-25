// Exact operations with decimals. An operand comes from parseDecimal: thousandths and the number of written decimal digits.
import { formatDecimal } from './decimalModel';

// The digits of a decimal without the decimal point: 2,45 -> 245.
export const withoutPoint = item => item.thousandths / 10 ** (3 - item.digits);
const dotted = text => text.replace(/\B(?=(\d{3})+$)/g, '.');
export const formatNatural = n => dotted(String(n));
// n units of the last of `digits` decimal places: (372, 3) -> 0,372.
export function formatScaled(n, digits, short = false) {
  const all = String(n).padStart(digits + 1, '0'), whole = dotted(all.slice(0, all.length - digits));
  const part = digits ? all.slice(-digits) : '', kept = short ? part.replace(/0+$/, '') : part;
  return kept ? `${whole},${kept}` : whole;
}
export const show = item => formatDecimal(item.thousandths, item.digits);

export function addOrSubtract(first, second, sign) {
  const a = first.thousandths, b = second.thousandths, digits = Math.max(first.digits, second.digits);
  if (sign === '−' && a < b) return { possible: false };
  const value = sign === '+' ? a + b : a - b;
  // Mistake: the last digits are written one under the other, whatever their place is.
  const x = withoutPoint(first), y = withoutPoint(second), wrong = sign === '+' ? x + y : x - y;
  const mistake = first.digits !== second.digits && a && b && wrong >= 0 ? formatScaled(wrong, digits) : null;
  return { possible: true, digits, value, rows: [formatDecimal(a, digits), formatDecimal(b, digits)], text: formatDecimal(value, digits), shortest: formatDecimal(value), mistake };
}

export function multiply(first, second) {
  const a = withoutPoint(first), b = withoutPoint(second), product = a * b, digits = first.digits + second.digits;
  const most = Math.max(first.digits, second.digits);
  return {
    a, b, product, digits, text: formatScaled(product, digits), shortest: formatScaled(product, digits, true), millionths: first.thousandths * second.thousandths,
    // Mistake: as many decimal digits as one factor has, which is what happens in addition.
    mistake: product && digits > most ? formatScaled(product, most, true) : null, most,
  };
}

export function divide(first, second) {
  if (second.thousandths === 0) return { possible: false };
  const n = first.thousandths, d = second.thousandths, factor = 10 ** second.digits, divisor = withoutPoint(second);
  const thousandths = Math.floor(n * 1000 / d), exact = (n * 1000) % d === 0;
  return {
    possible: true, factor, divisor, exact,
    dividend: formatScaled(n * factor, 3, true),
    text: exact ? formatScaled(thousandths, 3, true) : null,
    start: formatScaled(thousandths, 3), // the first three decimal digits
    rounded: formatScaled(Math.floor((2 * n * 100 + d) / (2 * d)), 2),
    // Mistake: only the divisor becomes a natural number.
    mistake: exact && n && factor > 1 ? formatScaled(thousandths, 3 + second.digits, true) : null,
  };
}
