import { compareFractions, cutParts, gcd, reduce, simplify } from './equivalentFractionModel';
import { sameValue } from './fractionModel';

test('irreducible form', () => {
  expect(reduce(18, 24)).toEqual({ numerator: 3, denominator: 4, divisor: 6 });
  expect(reduce(0, 5)).toEqual({ numerator: 0, denominator: 1, divisor: 5 });
  expect(reduce(7, 15).divisor).toBe(1);
});

test('cutting the parts never changes the value', () => {
  expect(cutParts(2, 3, 4)).toEqual({ numerator: 8, denominator: 12, mistake: { numerator: 2, denominator: 12 } });
  for (let b = 2; b <= 6; b++) for (let a = 0; a <= b; a++) for (let k = 1; k <= 6; k++) {
    const item = cutParts(a, b, k);
    expect(sameValue(item, { numerator: a, denominator: b })).toBe(true);
    expect(item.mistake === null).toBe(a === 0 || k === 1);
  }
});

test('simplifying with a proposed divisor', () => {
  expect(simplify(18, 24, 2)).toMatchObject({ works: true, result: { numerator: 9, denominator: 12 }, left: 3, mistake: null });
  expect(simplify(18, 24, 6)).toMatchObject({ result: { numerator: 3, denominator: 4 }, left: 1 });
  expect(simplify(18, 24, 4)).toMatchObject({ works: false, result: null, mistake: { numerator: 18, denominator: 6, term: 'denominator' } });
  expect(simplify(18, 24, 5)).toMatchObject({ works: false, mistake: null });
  for (let b = 1; b <= 36; b++) for (let a = 0; a <= 36; a++) for (let k = 1; k <= 12; k++) {
    const item = simplify(a, b, k), start = { numerator: a, denominator: b };
    expect(sameValue(item.best, start)).toBe(true);
    expect(gcd(item.best.numerator, item.best.denominator)).toBe(1);
    if (item.works) { expect(sameValue(item.result, start)).toBe(true); expect(item.left).toBe(gcd(item.result.numerator, item.result.denominator)); }
    if (item.mistake) expect(sameValue(item.mistake, start)).toBe(false);
  }
});

test('checking two fractions: products agree with the irreducible forms', () => {
  expect(compareFractions(4, 6, 6, 9)).toMatchObject({ equivalent: true, products: [36, 36], common: 54, length: 1, mistake: null });
  expect(compareFractions(2, 3, 4, 5)).toMatchObject({ equivalent: false, products: [10, 12], mistake: { added: 2 } });
  for (let a = 0; a <= 12; a++) for (let b = 2; b <= 12; b++) for (let c = 0; c <= 12; c++) for (let d = 2; d <= 12; d++) {
    const item = compareFractions(a, b, c, d);
    const sameForm = item.first.numerator === item.second.numerator && item.first.denominator === item.second.denominator;
    expect(item.equivalent).toBe(sameForm);
    expect(item.equivalent).toBe(item.products[0] === item.products[1]);
    expect(a <= item.length * b && c <= item.length * d).toBe(true);
    if (item.mistake) expect(item.equivalent).toBe(false);
  }
});
