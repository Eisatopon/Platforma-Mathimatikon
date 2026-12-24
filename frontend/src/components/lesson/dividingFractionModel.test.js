import { divide, divideNatural, fits } from './dividingFractionModel';

const close = (x, y) => Math.abs(x - y) < 1e-9;
const value = f => f.numerator / f.denominator;

test('how many times a fraction fits', () => {
  expect(fits(5, 2, 3, 4)).toMatchObject({ common: 4, dividend: 10, divisor: 3, times: 3, rest: 1, leftover: { numerator: 1, denominator: 4 }, part: { numerator: 1, denominator: 3 }, mistake: true });
  expect(fits(1, 2, 1, 4)).toMatchObject({ times: 2, rest: 0, mistake: false }); expect(fits(1, 2, 0, 4).possible).toBe(false);
  for (let b = 1; b <= 8; b++) for (let d = 1; d <= 8; d++) for (let a = 0; a <= 3 * b; a++) for (let c = 1; c <= 2 * d; c++) {
    const item = fits(a, b, c, d), real = (a / b) / (c / d);
    const ok = close(value(item.quotient), real) && close(item.times + value(item.part), real) && close(item.times * c / d + value(item.leftover), a / b)
      && (item.rest === 0 || item.mistake !== close(value(item.part), value(item.leftover)));
    if (!ok) throw new Error([a, b, c, d].join());
  }
});

test('the rule gives an irreducible quotient and the mistake is really wrong', () => {
  expect(divide(3, 10, 9, 20)).toMatchObject({ result: { numerator: 2, denominator: 3 }, mistake: { numerator: 27, denominator: 200 } });
  for (let a = 1; a <= 20; a++) for (let b = 1; b <= 20; b++) for (let c = 1; c <= 20; c += 1) for (let d = 1; d <= 20; d += 3) {
    const item = divide(a, b, c, d), real = (a / b) / (c / d);
    if (!close(value(item.result), real) || item.result.divisor !== 1 || (item.mistake ? close(value(item.mistake), real) : c !== d)) throw new Error([a, b, c, d].join());
  }
});

test('dividing a natural number', () => {
  expect(divideNatural(6, 0, 3, 5)).toMatchObject({ divisorSign: '<', result: { whole: 10, isNatural: true }, mistake: { numerator: 18, denominator: 5 } });
  expect(divideNatural(6, 0, 0, 5).possible).toBe(false);
  for (let q = 0; q <= 12; q++) for (let w = 0; w <= 3; w++) for (let d = 2; d <= 6; d++) for (let n = 0; n < d; n++) {
    const item = divideNatural(q, w, n, d), divisor = w + n / d;
    if (!divisor) { expect(item.possible).toBe(false); continue; }
    expect(close(value(item.result), q / divisor) && close(item.value, q / divisor)).toBe(true);
    if (item.mistake) expect(close(value(item.mistake), q / divisor)).toBe(false);
    if (q) expect(Math.sign(Number((item.value - q).toFixed(9)))).toBe({ '<': 1, '=': 0, '>': -1 }[item.divisorSign]);
  }
});
