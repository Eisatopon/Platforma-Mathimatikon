import { combine, combineMixed, forms } from './addingFractionModel';

const close = (x, y) => Math.abs(x - y) < 1e-9;
const value = f => f.numerator / f.denominator;

test('final forms', () => {
  expect(forms(19, 12)).toMatchObject({ numerator: 19, denominator: 12, divisor: 1, whole: 1, rest: 7, isMixed: true });
  expect(forms(4, 8)).toMatchObject({ numerator: 1, denominator: 2, divisor: 4, isMixed: false, isNatural: false });
  expect(forms(0, 12)).toMatchObject({ whole: 0, isNatural: true }); expect(forms(24, 12)).toMatchObject({ whole: 2, isNatural: true });
});

test('sum and difference of any two fractions, and every mistake is really wrong', () => {
  expect(combine('+', 3, 4, 5, 6)).toMatchObject({ common: 12, numerators: [9, 10], numerator: 19, mistake: { numerator: 8, denominator: 10, kind: 'less', than: [5, 6] } });
  expect(combine('+', 1, 2, 1, 2).mistake).toMatchObject({ numerator: 2, denominator: 4, kind: 'equal' });
  expect(combine('-', 5, 8, 3, 8).mistake).toMatchObject({ numerator: 2, denominator: 0, kind: 'zero' });
  expect(combine('+', 0, 4, 0, 6).mistake).toBeNull();
  for (let b = 2; b <= 12; b++) for (let d = 2; d <= 12; d++) for (let a = 0; a <= b; a++) for (let c = 0; c <= d; c++) for (const op of ['+', '-']) {
    const item = combine(op, a, b, c, d), real = op === '+' ? a / b + c / d : a / b - c / d;
    if (!item.possible) { expect(op === '-' && a * d < b * c).toBe(true); continue; }
    expect(real > -1e-9 && close(value(item.result), real) && close(item.numerator / item.common, real)).toBe(true);
    expect(item.result.whole * item.result.denominator + item.result.rest).toBe(item.result.numerator);
    if (!item.mistake) continue;
    const { mistake } = item, { kind } = mistake;
    expect(kind === 'zero' || !close(value(mistake), real)).toBe(true);
    if (kind === 'less') expect(value(mistake)).toBeLessThan(mistake.than[0] / mistake.than[1]);
    if (kind === 'equal') expect(close(value(mistake), a / b) && close(a / b, c / d)).toBe(true);
  }
});

test('mixed numbers: carrying and borrowing', () => {
  expect(combineMixed('-', 3, 2, 1, 5, 7)).toMatchObject({ borrow: true, from: [2, 9], wholes: 1, parts: 4, total: 11, mistake: { whole: 2, numerator: 3 } });
  expect(combineMixed('-', 1, 2, 3, 0, 7).possible).toBe(false);
  for (let p = 2; p <= 12; p++) for (let w1 = 0; w1 <= 4; w1++) for (let w2 = 0; w2 <= 4; w2++) for (let n1 = 0; n1 < p; n1++) for (let n2 = 0; n2 < p; n2++) for (const op of ['+', '-']) {
    const item = combineMixed(op, w1, n1, w2, n2, p), x = w1 + n1 / p, y = w2 + n2 / p, real = op === '+' ? x + y : x - y;
    if (!item.possible) { expect(real).toBeLessThan(0); continue; }
    expect(close(item.wholes + item.parts / p, real) && close(value(item.result), real) && item.wholes >= 0 && item.parts >= 0).toBe(true);
    if (item.borrow) expect(item.from[0] >= w2 && item.from[1] >= n2 && close(item.from[0] + item.from[1] / p, x)).toBe(true);
    if (item.mistake) expect(close(item.mistake.whole + item.mistake.numerator / p, real)).toBe(false);
  }
});
