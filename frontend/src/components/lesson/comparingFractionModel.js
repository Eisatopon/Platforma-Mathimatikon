// Exact model for comparing fractions: same term, common denominator, benchmarks 1/2 and 1. Only integer arithmetic.
import { gcd } from './equivalentFractionModel';

export const signOf = (x, y) => (x < y ? '<' : x > y ? '>' : '=');

// The relation of a/b with c/d, for positive denominators.
export const relation = (a, b, c, d) => signOf(a * d, b * c);

// Two fractions with one common term. `same` is 'denominator' or 'numerator'.
export function compareSameTerm(same, shared, first, second) {
  const [a, b, c, d] = same === 'denominator' ? [first, shared, second, shared] : [shared, first, shared, second];
  const sign = relation(a, b, c, d);
  // Mistake: a bigger denominator is taken as a bigger fraction.
  const mistake = same === 'numerator' && b !== d ? { sign: signOf(b, d) } : null;
  return { a, b, c, d, sign, mistake };
}

export function commonDenominator(a, b, c, d) {
  const common = (b * d) / gcd(b, d), factors = [common / b, common / d];
  const sign = relation(a, b, c, d);
  let mistake = null;
  if (sign !== '=' && b > a && b - a === d - c) mistake = { kind: 'gap', gap: b - a }; // the same number of parts is missing, so "equal"
  else if (c > a && d > b && sign !== '<') mistake = { kind: 'terms', bigger: 'second' }; // both terms are bigger, so "bigger"
  else if (a > c && b > d && sign !== '>') mistake = { kind: 'terms', bigger: 'first' };
  return { sign, common, factors, numerators: [a * factors[0], c * factors[1]], products: [a * d, b * c], identical: a === c && b === d, mistake };
}

// 0: zero, 1: below 1/2, 2: exactly 1/2, 3: between 1/2 and 1, 4: exactly 1, 5: above 1.
export function zone(n, d) {
  if (n === 0) return 0;
  if (2 * n <= d) return 2 * n === d ? 2 : 1;
  return n < d ? 3 : n === d ? 4 : 5;
}

// Which argument settles the comparison, trying the benchmarks first.
export function benchmark(a, b, c, d) {
  const zones = [zone(a, b), zone(c, d)], sign = relation(a, b, c, d);
  let reason = 'common';
  if (zones[0] !== zones[1]) reason = 'zones';
  else if (zones[0] % 2 === 0) reason = 'equal';
  else if (b === d) reason = a === c ? 'identical' : 'denominator';
  else if (a === c) reason = 'numerator';
  else if (zones[0] === 3 && b - a === d - c) reason = 'missing';
  else if (zones[0] === 5 && a - b === c - d) reason = 'extra';
  return { zones, sign, reason, gap: Math.abs(b - a), length: Math.max(1, Math.ceil(a / b), Math.ceil(c / d)) };
}
