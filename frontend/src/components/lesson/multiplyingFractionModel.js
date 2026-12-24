// Exact model for multiplying fractions: part of a part, simplifying first, bigger or smaller product. Only integer arithmetic.
import { forms } from './addingFractionModel';
import { gcd, reduce } from './equivalentFractionModel';
import { signOf } from './comparingFractionModel';
import { sameValue } from './fractionModel';

// a/b of c/d in a rectangle with d columns and b rows.
export function partOfPart(a, b, c, d) {
  const numerator = a * c, denominator = b * d;
  // Mistake: the double painted cells are compared with the painted cells only, not with the whole rectangle.
  const counted = { numerator, denominator: b * c };
  const wrong = numerator > 0 && !sameValue(counted, { numerator, denominator });
  return { numerator, denominator, result: forms(numerator, denominator), mistake: wrong ? counted : null };
}

// Simplifies a/b · c/d before multiplying. After the four pairs no common divisor is left.
export function simplifyFirst(a, b, c, d) {
  const terms = [a, b, c, d], steps = [];
  for (const [top, bottom] of [[0, 1], [2, 3], [0, 3], [2, 1]]) {
    const divisor = gcd(terms[top], terms[bottom]);
    if (divisor === 1) continue;
    const from = [terms[top], terms[bottom]];
    terms[top] /= divisor; terms[bottom] /= divisor;
    steps.push({ divisor, from, to: [terms[top], terms[bottom]], terms: [...terms] });
  }
  const numerator = a * c, denominator = b * d;
  // Mistake: two numerators (or two denominators) are divided by a common divisor.
  const tops = gcd(a, c), bottoms = gcd(b, d);
  let mistake = null;
  if (tops > 1) mistake = { kind: 'numerators', divisor: tops, pair: [a, c], ...pick(reduce(numerator / (tops * tops), denominator)) };
  else if (bottoms > 1) mistake = { kind: 'denominators', divisor: bottoms, pair: [b, d], ...pick(reduce(numerator, denominator / (bottoms * bottoms))) };
  return { steps, terms, numerator, denominator, divisor: gcd(numerator, denominator), result: forms(terms[0] * terms[2], terms[1] * terms[3]), mistake };
}
const pick = ({ numerator, denominator }) => ({ numerator, denominator });

// A natural number q times the mixed number w n/d, with n < d.
export function scale(q, w, n, d) {
  const top = w * d + n, numerator = q * top;
  let mistake = null;
  if (n > 0 && q > 1) mistake = w > 0
    ? { kind: 'units', whole: q * w, numerator: n, denominator: d } // only the units are multiplied
    : { kind: 'both', whole: 0, numerator: q * n, denominator: q * d }; // both terms are multiplied
  return { top, numerator, factorSign: signOf(top, d), productSign: signOf(numerator, q * d), result: forms(numerator, d), mistake };
}
