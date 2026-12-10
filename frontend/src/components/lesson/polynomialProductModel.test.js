import { polynomial, fromTerms, evaluate, polynomialLatex, degree, isZero, terms } from './polynomialModel';
import {
  multiply, partialProducts, distributedLatex, productCount, factorLatex, productDegree,
  firstTermOnlyProduct, outerTermsOnlyProduct, areaParts, CHECK_VALUES,
} from './polynomialProductModel';

const RANGE = [-5, -1, 0, 2];
const SAMPLES = RANGE.flatMap(a => RANGE.flatMap(b => RANGE.map(c => polynomial([c, b, a]))));

test('multiplies polynomials exactly and agrees with numeric values', () => {
  expect(polynomialLatex(multiply(polynomial([3, 1]), polynomial([-2, 1])))).toBe('x^{2}+x-6');
  expect(polynomialLatex(multiply(polynomial([-3, 2]), polynomial([-4, 1, 1])))).toBe('2x^{3}-x^{2}-11x+12');
  expect(polynomialLatex(multiply(polynomial([-1, 1]), polynomial([1, 1, 1])))).toBe('x^{3}-1');
  expect(polynomialLatex(multiply(fromTerms([[3, 1]]), polynomial([4, -2, 1])))).toBe('3x^{3}-6x^{2}+12x');
  expect(multiply(polynomial([]), polynomial([1, 2]))).toEqual([]);
  for (const p of SAMPLES) for (const q of SAMPLES) {
    const product = multiply(p, q);
    for (const x of [...CHECK_VALUES, 0]) expect(evaluate(product, x)).toBe(evaluate(p, x) * evaluate(q, x) + 0);
    expect(multiply(q, p)).toEqual(product);
    if (isZero(p) || isZero(q)) { expect(isZero(product)).toBe(true); expect(productDegree(p, q)).toBeNull(); continue; }
    expect(degree(product)).toBe(degree(p) + degree(q));
    expect(productDegree(p, q)).toBe(degree(product));
    expect(product[0]).toBe(p[0] * q[0] + 0);
    expect(product[product.length - 1]).toBe(p[p.length - 1] * q[q.length - 1] + 0);
  }
});

test('partial products cover every pair of terms and add up to the product', () => {
  const p = polynomial([2, 1]), q = polynomial([1, -3, 1]);
  expect(partialProducts(p, q)).toEqual([
    { term: [1, 1], products: [[1, 3], [-3, 2], [1, 1]] },
    { term: [2, 0], products: [[2, 2], [-6, 1], [2, 0]] },
  ]);
  expect(distributedLatex(p, q)).toBe('x^{3}-3x^{2}+x+2x^{2}-6x+2');
  expect(productCount(p, q)).toBe(6);
  for (const a of SAMPLES) for (const b of SAMPLES) {
    const rows = partialProducts(a, b);
    expect(rows.length).toBe(terms(a).length);
    expect(rows.reduce((n, row) => n + row.products.length, 0)).toBe(productCount(a, b));
    expect(fromTerms(rows.flatMap(row => row.products))).toEqual(multiply(a, b));
  }
});

test('factors are written with parentheses only when needed', () => {
  expect(factorLatex(polynomial([3, 1]))).toBe('\\left(x+3\\right)');
  expect(factorLatex(fromTerms([[3, 1]]))).toBe('3x');
  expect(factorLatex(fromTerms([[-2, 1]]))).toBe('\\left(-2x\\right)');
  expect(factorLatex(polynomial([5]))).toBe('5');
  expect(factorLatex(polynomial([]))).toBe('0');
});

test('typical errors are reported only when they give a wrong answer', () => {
  expect(polynomialLatex(firstTermOnlyProduct(fromTerms([[3, 1]]), polynomial([2, 1])))).toBe('3x^{2}+2');
  expect(firstTermOnlyProduct(fromTerms([[3, 1]]), fromTerms([[2, 2]]))).toBeNull();
  expect(firstTermOnlyProduct(polynomial([1]), polynomial([2, 1]))).toBeNull();
  expect(firstTermOnlyProduct(polynomial([]), polynomial([2, 1]))).toBeNull();
  expect(polynomialLatex(outerTermsOnlyProduct(polynomial([2, 1]), polynomial([3, 1])))).toBe('x^{2}+6');
  expect(outerTermsOnlyProduct(polynomial([2, 1]), polynomial([-2, 1]))).toBeNull();
  expect(outerTermsOnlyProduct(fromTerms([[2, 1]]), polynomial([3, 1]))).toBeNull();
  for (const p of SAMPLES) for (const q of SAMPLES) {
    const outer = outerTermsOnlyProduct(p, q);
    if (outer) expect(polynomialLatex(outer)).not.toBe(polynomialLatex(multiply(p, q)));
  }
  for (const c of [-5, -1, 1, 3]) for (const e of [0, 1, 2]) for (const q of SAMPLES) {
    const m = fromTerms([[c, e]]), first = firstTermOnlyProduct(m, q);
    if (first) expect(polynomialLatex(first)).not.toBe(polynomialLatex(multiply(m, q)));
  }
});

test('the four parts of the area model add up to the whole rectangle', () => {
  expect(areaParts(3, 2, 4)).toEqual({ square: 9, top: 12, side: 6, corner: 8, total: 35 });
  for (let x = 1; x <= 6; x++) for (let a = 1; a <= 5; a++) for (let b = 1; b <= 5; b++) {
    const parts = areaParts(x, a, b);
    expect(parts.square + parts.top + parts.side + parts.corner).toBe(parts.total);
    expect(evaluate(multiply(polynomial([a, 1]), polynomial([b, 1])), x)).toBe(parts.total);
  }
});
