import { asPercent, percentOf, squares } from './percentModel';
const N = t => Number(t.replace(/\./g, '').replace(',', '.'));

test('squares', () => {
  for (let p = 0; p <= 100; p += 1) { const s = squares(p); expect(N(s.decimal)).toBeCloseTo(p / 100, 10); if (s.simple) { expect(s.simple.n * 100).toBe(p * s.simple.d); } }
  expect(squares(35).simple).toEqual({ n: 7, d: 20 }); expect(squares(37).simple).toBeNull(); expect(squares(8).slip).toEqual({ decimal: '0,8', percent: 80 }); expect(squares(10).slip).toBeNull();
});

test('percent of an amount', () => {
  for (const p of [0.5, 1, 7.25, 10, 15, 99, 100, 101, 250.5, 999]) for (const a of [0.01, 3, 80, 12.5, 9999]) {
    const r = percentOf(BigInt(Math.round(p * 1000)), BigInt(Math.round(a * 1000)));
    expect(Math.abs(N(r.result.text) - p * a / 100)).toBeLessThan(1e-8); expect(r.tenth.exact && r.times.exact && r.result.exact && r.decimal.exact).toBe(true);
    expect(N(r.tenth.text)).toBeCloseTo(a / 10, 9); expect(N(r.times.text)).toBeCloseTo(p / 10, 9); expect(r.mistake === null).toBe(p === 10); expect(r.size).toBe(Math.sign(p - 100));
  }
});

test('part of a whole as a percent', () => {
  for (let w = 1; w <= 60; w += 1) for (let k = 0; k <= 70; k += 1) {
    const r = asPercent(k, w); expect(Math.abs(N(r.percent) - 100 * k / w)).toBeLessThan(0.0501); expect(N(r.decimal) * 100).toBeCloseTo(N(r.percent), 6); if (r.exact) expect(N(r.percent)).toBeCloseTo(100 * k / w, 9);
  }
  expect(asPercent(1, 16)).toMatchObject({ exact: true, decimal: '0,0625', percent: '6,25' }); expect(asPercent(1, 9999).edge).toContain('από 0%'); expect(asPercent(9998, 9999).edge).toContain('μικρότερο'); expect(asPercent(9999, 9998).edge).toContain('μεγαλύτερο'); expect(asPercent(1, 7).edge).toBeNull();
  expect(asPercent(1, 3)).toMatchObject({ exact: false, decimal: '0,333', percent: '33,3' }); expect(asPercent(7, 20).hundredths).toEqual({ factor: 5, n: 35 }); expect(asPercent(5, 100).slip).toBe(false);
});
