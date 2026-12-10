// Exact multiplication of polynomials in x with integer coefficients (see polynomialModel.js).
import { polynomial, fromTerms, terms, polynomialLatex, expressionLatex, add, isZero, degree } from './polynomialModel';

export function multiply(p, q) {
  if (isZero(p) || isZero(q)) return polynomial([]);
  const coefficients = Array(p.length + q.length - 1).fill(0);
  p.forEach((a, i) => q.forEach((b, j) => { coefficients[i + j] += a * b; }));
  return polynomial(coefficients);
}
// One row per term of p: every term of p times every term of q, as [coefficient, power].
export function partialProducts(p, q) {
  return terms(p).map(([a, i]) => ({ term: [a, i], products: terms(q).map(([b, j]) => [a * b, i + j]) }));
}
// The expansion before like terms are combined.
export function distributedLatex(p, q) {
  return expressionLatex(partialProducts(p, q).flatMap(row => row.products));
}
export const productCount = (p, q) => terms(p).length * terms(q).length;
// A factor as it is written inside a product: sums and negative terms get parentheses.
export function factorLatex(p) {
  const latex = polynomialLatex(p);
  return terms(p).length > 1 || latex.startsWith('-') ? `\\left(${latex}\\right)` : latex;
}
export function productDegree(p, q) {
  return isZero(p) || isZero(q) ? null : degree(p) + degree(q);
}

const sameAs = (p, q) => polynomialLatex(p) === polynomialLatex(q);
// Typical error for a monomial times a polynomial: only the first term is multiplied.
export function firstTermOnlyProduct(m, p) {
  const [first, ...rest] = terms(p);
  if (isZero(m) || terms(m).length !== 1 || !first || !rest.length) return null;
  const wrong = add(multiply(m, fromTerms([first])), fromTerms(rest));
  return sameAs(wrong, multiply(m, p)) ? null : wrong;
}
// Typical error for two sums: first times first plus last times last, without the cross products.
export function outerTermsOnlyProduct(p, q) {
  const a = terms(p), b = terms(q);
  if (a.length < 2 || b.length < 2) return null;
  const wrong = add(multiply(fromTerms([a[0]]), fromTerms([b[0]])), multiply(fromTerms([a[a.length - 1]]), fromTerms([b[b.length - 1]])));
  return sameAs(wrong, multiply(p, q)) ? null : wrong;
}

// Rectangle with sides x + a and x + b, split into four parts.
export function areaParts(x, a, b) {
  return { square: x * x, top: b * x, side: a * x, corner: a * b, total: (x + a) * (x + b) };
}
export const CHECK_VALUES = [2, -1, 3];
