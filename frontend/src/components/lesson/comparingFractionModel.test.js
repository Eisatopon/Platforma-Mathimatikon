import { benchmark, commonDenominator, compareSameTerm, relation, zone } from './comparingFractionModel';

const each = check => { for (let a = 0; a <= 12; a++) for (let b = 2; b <= 12; b++) for (let c = 0; c <= 12; c++) for (let d = 2; d <= 12; d++) check(a, b, c, d); };
const real = (a, b, c, d) => { const gap = a / b - c / d; return Math.abs(gap) < 1e-9 ? '=' : gap < 0 ? '<' : '>'; };

test('one common term', () => {
  expect(compareSameTerm('denominator', 8, 3, 5)).toEqual({ a: 3, b: 8, c: 5, d: 8, sign: '<', mistake: null });
  expect(compareSameTerm('numerator', 3, 5, 8)).toEqual({ a: 3, b: 5, c: 3, d: 8, sign: '>', mistake: { sign: '<' } });
  expect(compareSameTerm('numerator', 0, 5, 8).sign).toBe('=');
  for (let s = 0; s <= 8; s++) for (let x = 2; x <= 12; x++) for (let y = 2; y <= 12; y++) {
    const item = compareSameTerm('numerator', s, x, y);
    if (item.mistake) expect(item.mistake.sign).not.toBe(item.sign);
  }
});

test('common denominator and cross products give the true relation', () => {
  expect(commonDenominator(3, 4, 5, 6)).toMatchObject({ sign: '<', common: 12, numerators: [9, 10], products: [18, 20], mistake: { kind: 'gap', gap: 1 } });
  expect(commonDenominator(2, 3, 5, 11)).toMatchObject({ sign: '>', mistake: { kind: 'terms', bigger: 'second' } });
  each((a, b, c, d) => {
    const item = commonDenominator(a, b, c, d), sign = real(a, b, c, d);
    expect(relation(a, b, c, d)).toBe(sign); expect(item.sign).toBe(sign);
    for (const [x, y] of [item.numerators, item.products]) expect(real(x, 1, y, 1)).toBe(sign);
    expect(item.numerators[0] * b).toBe(a * item.common); expect(item.numerators[1] * d).toBe(c * item.common);
    if (item.mistake) expect(sign).not.toBe({ gap: '=', second: '<', first: '>' }[item.mistake.bigger || 'gap']);
  });
});

test('benchmarks: every reason really proves the relation', () => {
  expect([[0, 5], [3, 7], [4, 8], [5, 9], [6, 6], [7, 6]].map(([n, d]) => zone(n, d))).toEqual([0, 1, 2, 3, 4, 5]);
  expect(benchmark(3, 7, 5, 9)).toMatchObject({ reason: 'zones', sign: '<' });
  expect(benchmark(7, 8, 8, 9)).toMatchObject({ reason: 'missing', gap: 1, sign: '<' });
  expect(benchmark(5, 8, 7, 12).reason).toBe('common');
  each((a, b, c, d) => {
    const { zones, sign, reason, length } = benchmark(a, b, c, d);
    expect(sign).toBe(real(a, b, c, d));
    if (reason === 'zones') expect(sign).toBe(zones[0] < zones[1] ? '<' : '>');
    if (reason === 'equal' || reason === 'identical') expect(sign).toBe('=');
    if (reason === 'denominator') expect(sign).toBe(a < c ? '<' : '>');
    if (reason === 'numerator' || reason === 'extra') expect(sign).toBe(b > d ? '<' : '>');
    if (reason === 'missing') expect(sign).toBe(b < d ? '<' : '>');
    expect(a <= length * b && c <= length * d).toBe(true);
  });
});
