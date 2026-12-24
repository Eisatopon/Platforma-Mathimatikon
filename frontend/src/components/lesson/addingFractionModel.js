// Exact model for adding and subtracting fractions and mixed numbers. Only integer arithmetic, never a negative result.
import { commonDenominator } from './comparingFractionModel';
import { reduce } from './equivalentFractionModel';
import { describeFraction, sameValue } from './fractionModel';

// The final forms of n/d: irreducible fraction, natural number or mixed number.
export function forms(n, d) {
  const best = reduce(n, d), { whole, rest, isNatural, isMixed } = describeFraction(best.numerator, best.denominator);
  return { ...best, whole, rest, isNatural, isMixed };
}

// a/b + c/d or a/b − c/d. A subtraction from a smaller fraction is not possible with the numbers known so far.
export function combine(op, a, b, c, d) {
  const { sign, common, factors, numerators } = commonDenominator(a, b, c, d), plus = op === '+';
  if (!plus && sign === '<') return { possible: false, common, factors, numerators };
  const numerator = plus ? numerators[0] + numerators[1] : numerators[0] - numerators[1];
  let mistake = null;
  if (plus) {
    // Mistake: the denominators are added too. The result never exceeds the bigger term.
    const wrong = { numerator: a + c, denominator: b + d };
    if (!sameValue(wrong, { numerator, denominator: common })) mistake = { ...wrong, kind: sign === '=' ? 'equal' : 'less', than: sign === '<' ? [c, d] : [a, b] };
  } else if (b === d && a > c) mistake = { numerator: a - c, denominator: 0, kind: 'zero' };
  else if (b > d && a >= c) {
    const wrong = { numerator: a - c, denominator: b - d };
    if (!sameValue(wrong, { numerator, denominator: common })) mistake = { ...wrong, kind: 'both' };
  }
  return { possible: true, common, factors, numerators, numerator, result: forms(numerator, common), mistake };
}

// Mixed numbers W n/p with a common denominator p and n < p.
export function combineMixed(op, w1, n1, w2, n2, p) {
  const first = w1 * p + n1, second = w2 * p + n2;
  if (op === '+') {
    const parts = n1 + n2;
    return { possible: true, first, second, total: first + second, wholes: w1 + w2, parts, carry: parts >= p, result: forms(first + second, p), mistake: null };
  }
  if (first < second) return { possible: false, first, second };
  const borrow = n1 < n2;
  return {
    possible: true, first, second, total: first - second, borrow,
    from: borrow ? [w1 - 1, n1 + p] : [w1, n1],
    wholes: w1 - w2 - (borrow ? 1 : 0), parts: n1 - n2 + (borrow ? p : 0),
    result: forms(first - second, p),
    // Mistake: the smaller numerator is taken from the bigger one, whatever the order.
    mistake: borrow ? { whole: w1 - w2, numerator: n2 - n1, denominator: p } : null,
  };
}
