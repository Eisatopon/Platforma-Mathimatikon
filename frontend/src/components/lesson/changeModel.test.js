import { newPrice, percentChange, priceBefore } from './changeModel';
const N = t => Number(t.replace(/\./g, '').replace(',', '.')), B = v => BigInt(Math.round(v * 1000));
const PRICES = [0.5, 12, 45, 100, 137.25, 9999], PERCENTS = [0.5, 7.25, 20, 50, 99, 100, 150];

test('new price and price before undo each other', () => {
  for (const up of [true, false]) for (const p of PERCENTS) for (const a of PRICES) {
    if (!up && p > 100) continue;
    const f = up ? 1 + p / 100 : 1 - p / 100, r = newPrice(up, B(p), B(a));
    expect(Math.abs(N(r.final.text) - a * f)).toBeLessThan(0.00501); expect(N(r.factor)).toBeCloseTo(f, 9); expect(N(r.whole)).toBeCloseTo(100 * f, 9); expect(N(r.decimal)).toBeCloseTo(p / 100, 9);
    if (r.back) expect(Math.abs(N(r.back.text) - a * f * (up ? 1 - p / 100 : 1 + p / 100))).toBeLessThan(0.00501); else expect(p >= 100).toBe(true);
    if (f > 0) { const o = priceBefore(up, B(p), B(a)); expect(Math.abs(N(o.x.text) - a / f)).toBeLessThan(0.00501); expect(Math.abs(N(o.amount.text) - Math.abs(a / f - a))).toBeLessThan(0.0101); expect(N(o.x.text) + (up ? 1 : -1) * N(o.amount.text)).toBeCloseTo(a, 9); if (o.wrong) expect(o.wrong.text).not.toBe(o.x.text); }
  }
  expect(priceBefore(true, B(60), B(5))).toMatchObject({ x: { text: '3,13' }, amount: { text: '1,87' } }); expect(priceBefore(true, B(1), B(20)).wrong).toBeNull(); expect(priceBefore(true, B(200), B(0.01)).tiny).toBe(true); expect(percentChange(B(1000), B(1001)).wrong).toBeNull();
  expect(newPrice(false, B(30), B(20)).slip).toBeNull(); expect(newPrice(false, B(30), B(100)).slipDiffers).toBe(false);
});

test('percent of a change', () => {
  for (const a of PRICES) for (const b of [0, ...PRICES]) { const r = percentChange(B(a), B(b)); expect(r.same).toBe(a === b); expect(r.up).toBe(b > a); expect(Math.abs(N(r.percent.text) - 100 * Math.abs(b - a) / a)).toBeLessThan(0.0501); expect(N(r.difference)).toBeCloseTo(Math.abs(b - a), 9); if (b === 0) expect(r.wrong).toBeNull(); }
  expect(percentChange(B(60), B(75))).toMatchObject({ percent: { text: '25', exact: true }, wrong: { text: '20' } });
});
