import { proportion, ratio, scale } from './ratioModel';
const B = v => BigInt(Math.round(v * 1000)), N = t => Number(t.replace(/\./g, '').replace(',', '.'));

test('ratio of two lengths', () => {
  expect(ratio(B(36), 'cm', B(0.9), 'm')).toMatchObject({ converted: true, top: '36', bottom: '90', reduced: { n: 2n, d: 5n }, decimal: { text: '0,4', exact: true }, slip: { text: '40' } });
  expect(ratio(B(2.5), 'cm', B(4), 'cm')).toMatchObject({ converted: false, top: '2,5', bottom: '4', reduced: { n: 5n, d: 8n }, isReduced: false, slip: null });
  expect(ratio(B(3), 'm', B(7), 'm')).toMatchObject({ isReduced: true, decimal: { text: '0,429', sign: '≈' }, inverse: { n: 7n, d: 3n } });
  for (const a of [0.01, 1, 2.5, 48, 9999]) for (const b of [0.02, 3, 7.25, 500]) for (const u of ['cm', 'm']) for (const v of ['cm', 'm']) { const r = ratio(B(a), u, B(b), v), exact = a * (u === 'm' ? 100 : 1) / (b * (v === 'm' ? 100 : 1)); expect(Number(r.reduced.n) / Number(r.reduced.d) / exact).toBeCloseTo(1, 9); expect(N(r.top) / N(r.bottom) / exact).toBeCloseTo(1, 9); }
});

test('scale in both directions', () => {
  expect(scale(250n, B(8), true)).toMatchObject({ cm: '2.000', m: '20', km: null, slip: { text: '0,032' } });
  expect(scale(250n, B(8), false)).toMatchObject({ cm: '800', drawing: { text: '3,2', exact: true } });
  expect(scale(50000n, B(4.6), true)).toMatchObject({ cm: '230.000', m: '2.300', km: { text: '2,3' } }); expect(scale(1n, B(8), true).slip).toBeNull();
});

test('proportion keeps the ratio, the mistake keeps the difference', () => {
  expect(proportion(B(12), B(8), B(14))).toMatchObject({ product: '168', x: { text: '21', exact: true }, wrong: '18' });
  expect(proportion(B(8), B(8), B(14)).wrong).toBeNull(); expect(proportion(B(12), B(8), B(8)).wrong).toBeNull(); expect(proportion(B(2), B(8), B(3)).wrong).toBeNull();
  for (const a of [1, 2.5, 7, 40]) for (const b of [1, 3, 8, 40]) for (const d of [1, 9, 12.5, 40]) { const r = proportion(B(a), B(b), B(d)); expect(r.size).toBeCloseTo(a * d / b, 9); expect(N(r.x.text)).toBeCloseTo(a * d / b, 2); expect(N(r.product)).toBeCloseTo(a * d, 9); }
});
