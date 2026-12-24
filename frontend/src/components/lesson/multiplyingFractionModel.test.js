import { partOfPart, scale, simplifyFirst } from './multiplyingFractionModel';
import { gcd } from './equivalentFractionModel';

const close = (x, y) => Math.abs(x - y) < 1e-9;
const value = f => (f.whole && f.kind ? f.whole : 0) + f.numerator / f.denominator;

test('part of a part', () => {
  expect(partOfPart(2, 3, 3, 4)).toMatchObject({ numerator: 6, denominator: 12, result: { numerator: 1, denominator: 2 }, mistake: { numerator: 6, denominator: 9 } });
  for (let b = 2; b <= 8; b++) for (let d = 2; d <= 8; d++) for (let a = 0; a <= b; a++) for (let c = 0; c <= d; c++) {
    const item = partOfPart(a, b, c, d), real = a / b * c / d;
    expect(close(item.result.numerator / item.result.denominator, real)).toBe(true);
    if (item.mistake) expect(close(value(item.mistake), real)).toBe(false);
    else expect(a === 0 || c === 0 || c === d).toBe(true);
  }
});

test('simplifying first gives the irreducible product, and the mistake is really wrong', () => {
  expect(simplifyFirst(8, 15, 5, 12)).toMatchObject({ terms: [2, 3, 1, 3], numerator: 40, denominator: 180, divisor: 20, result: { numerator: 2, denominator: 9 }, mistake: { kind: 'denominators', divisor: 3 } });
  expect(simplifyFirst(2, 3, 5, 7)).toMatchObject({ steps: [], mistake: null });
  const bad = [];
  for (let a = 1; a <= 30; a++) for (let b = 2; b <= 30; b += 1) for (let c = 1; c <= 30; c += 2) for (let d = 2; d <= 30; d += 3) {
    const item = simplifyFirst(a, b, c, d), real = a * c / (b * d), [p, q, r, s] = item.terms;
    if (!(close(p * r / (q * s), real) && gcd(p * r, q * s) === 1 && item.result.divisor === 1)) bad.push([a, b, c, d]);
    if (item.steps.some(step => step.from[0] !== step.to[0] * step.divisor || step.from[1] !== step.to[1] * step.divisor || !close(step.terms[0] * step.terms[2] / (step.terms[1] * step.terms[3]), real))) bad.push([a, b, c, d]);
    if (item.mistake && close(value({ ...item.mistake, kind: '' }), real)) bad.push([a, b, c, d]);
  }
  expect(bad).toEqual([]);
});

test('scaling a natural number', () => {
  expect(scale(6, 0, 2, 3)).toMatchObject({ numerator: 12, factorSign: '<', productSign: '<', result: { isNatural: true, whole: 4 }, mistake: { kind: 'both', numerator: 12, denominator: 18 } });
  expect(scale(5, 1, 1, 2).mistake).toMatchObject({ kind: 'units', whole: 5, numerator: 1, denominator: 2 });
  for (let q = 0; q <= 12; q++) for (let w = 0; w <= 3; w++) for (let d = 2; d <= 12; d++) for (let n = 0; n < d; n++) {
    const item = scale(q, w, n, d), real = q * (w + n / d);
    expect(close(item.result.numerator / item.result.denominator, real)).toBe(true);
    expect(item.productSign).toBe(q === 0 ? '=' : item.factorSign);
    if (item.mistake) expect(close(value(item.mistake), real)).toBe(false);
  }
});
