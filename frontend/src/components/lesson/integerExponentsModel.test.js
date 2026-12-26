import { BASES, BOTTOM, judgeExponent, judgeStep, powerRatio, sizeOf, sizeRule, target } from './integerExponentsModel';

const number = r => r.n / r.d;
test('stairs: only the power itself is accepted', () => {
  for (const base of BASES) for (let e = 0; e >= BOTTOM; e--) { const v = powerRatio(base, e); expect(number(v)).toBeCloseTo((base.n / base.d) ** e, 9); expect(Math.max(Math.abs(v.n), v.d)).toBeLessThan(1000); for (let a = -60; a <= 60; a++) for (let b = -60; b <= 60; b++) { const hint = judgeStep(base, e, a, b); expect(hint === null).toBe(b !== 0 && Math.abs(a / b - number(v)) < 1e-9); } expect(judgeStep(base, e, 2 * v.n, 2 * v.d)).toBeNull(); }
});
test('size and rule agree', () => {
  for (let b = -5; b <= 5; b++) for (let e = -4; e <= 4; e++) {
    const size = sizeOf(b, e), v = b === 0 && e <= 0 ? null : b ** e, rule = sizeRule(b, e);
    expect(size).toBe(v === null ? 5 : v < 0 ? 0 : v === 0 ? 1 : Math.abs(v - 1) < 1e-12 ? 3 : v < 1 ? 2 : 4);
    if (size === 0) expect(rule).toContain('είναι αρνητική.'); if ([2, 4].includes(size)) expect(rule).toContain('θετική'); expect(rule).not.toMatch(/undefined|\s$/);
  }
});
test('exponents', () => {
  for (let m = -5; m <= 5; m++) for (let n = -5; n <= 5; n++) for (const times of [true, false]) { expect(4 ** target(m, n, times)).toBeCloseTo(times ? 4 ** m * 4 ** n : 4 ** m / 4 ** n, 6); for (let x = -30; x <= 30; x++) expect(judgeExponent(m, n, times, x) === null).toBe(x === target(m, n, times)); }
});
