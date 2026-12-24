// Exact model for dividing fractions: how many times it fits, reciprocal and rule, bigger or smaller quotient. Only integer arithmetic.
import { forms } from './addingFractionModel';
import { signOf } from './comparingFractionModel';
import { gcd } from './equivalentFractionModel';
import { simplifyFirst } from './multiplyingFractionModel';

// How many times c/d fits in a/b. Both are cut into equal pieces of 1/common.
export function fits(a, b, c, d) {
  if (c === 0) return { possible: false };
  const common = b * d / gcd(b, d), dividend = a * common / b, divisor = c * common / d;
  const times = Math.floor(dividend / divisor), rest = dividend % divisor;
  return {
    possible: true, common, dividend, divisor, times, rest,
    quotient: forms(dividend, divisor),
    leftover: forms(rest, common), // what is left, measured in units
    part: forms(rest, divisor), // the same, measured with the divisor
    // Mistake: the fractional part of the quotient is read as units.
    mistake: rest > 0 && divisor !== common,
  };
}

// a/b : c/d = a/b · d/c, with a > 0.
export function divide(a, b, c, d) {
  if (c === 0) return { possible: false };
  const product = simplifyFirst(a, b, d, c);
  return { possible: true, steps: product.steps, terms: product.terms, result: product.result, mistake: c === d ? null : forms(a * c, b * d) };
}

// A natural number q divided by the number w n/d, with n < d.
export function divideNatural(q, w, n, d) {
  const top = w * d + n;
  if (top === 0) return { possible: false };
  return {
    possible: true, top, divisorSign: signOf(top, d), result: forms(q * d, top), value: q * d / top,
    // Mistake: multiplying instead of dividing.
    mistake: q > 0 && top !== d ? forms(q * top, d) : null,
  };
}
