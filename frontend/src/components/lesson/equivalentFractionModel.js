// Exact model for equivalent fractions: cutting the parts, simplifying, checking. Only integer arithmetic.
import { sameValue } from './fractionModel';

export const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

export function reduce(numerator, denominator) {
  const divisor = gcd(numerator, denominator);
  return { numerator: numerator / divisor, denominator: denominator / divisor, divisor };
}

// Every part of the bar is cut into `cuts` equal pieces.
export function cutParts(numerator, denominator, cuts) {
  const result = { numerator: numerator * cuts, denominator: denominator * cuts };
  // Mistake: the new pieces are counted in the denominator only.
  const counted = { numerator, denominator: denominator * cuts };
  return { ...result, mistake: sameValue(counted, result) ? null : counted };
}

// The learner proposes a divisor for both terms.
export function simplify(numerator, denominator, divisor) {
  const dividesNumerator = numerator % divisor === 0, dividesDenominator = denominator % divisor === 0;
  const works = dividesNumerator && dividesDenominator, best = reduce(numerator, denominator);
  const result = works ? { numerator: numerator / divisor, denominator: denominator / divisor } : null;
  let mistake = null;
  if (dividesNumerator !== dividesDenominator && numerator > 0) {
    // Mistake: only the term that can be divided is divided.
    mistake = { numerator: dividesNumerator ? numerator / divisor : numerator, denominator: dividesDenominator ? denominator / divisor : denominator, term: dividesNumerator ? 'numerator' : 'denominator' };
  }
  return { dividesNumerator, dividesDenominator, works, result, best, left: works ? best.divisor / divisor : best.divisor, mistake };
}

export function compareFractions(a, b, c, d) {
  const first = { numerator: a, denominator: b }, second = { numerator: c, denominator: d };
  const equivalent = sameValue(first, second), added = c - a;
  return {
    equivalent, identical: a === c && b === d,
    first: reduce(a, b), second: reduce(c, d),
    products: [a * d, b * c], common: b * d,
    length: Math.max(1, Math.ceil(a / b), Math.ceil(c / d)),
    // Mistake: the same number was added to (or subtracted from) both terms.
    mistake: !equivalent && added !== 0 && added === d - b ? { added } : null,
  };
}
