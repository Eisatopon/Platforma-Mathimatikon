import { SITUATIONS, cheaper, threeWays } from './problemModel';
const B = v => BigInt(Math.round(v * 1000)), N = t => Number(t.replace(/\./g, '').replace(',', '.'));

test('three ways', () => {
  expect(threeWays(6, B(510), 10)).toMatchObject({ unit: { text: '85', exact: true }, times: { exact: false }, product: { text: '5.100' }, x: { text: '850' }, best: 'unit', shrinks: false });
  expect(threeWays(6, B(500), 18).best).toBe('times'); expect(threeWays(12, B(500), 4)).toMatchObject({ best: 'times', shrinks: true }); expect(threeWays(6, B(500), 9)).toMatchObject({ best: 'three', x: { text: '750' } }); expect(threeWays(7, B(500), 7).best).toBe('same');
  for (let a = 1; a <= 12; a++) for (let c = 1; c <= 20; c++) expect(N(threeWays(a, B(137.5), c).x.text)).toBeCloseTo(137.5 * c / a, 2);
});

test('cheaper package', () => {
  expect(cheaper([B(400), B(2.6)], [B(750), B(4.5)])).toMatchObject({ a: { text: '6,5' }, b: { text: '6' }, best: 'B', lookAlike: false });
  expect(cheaper([B(250), B(1)], [B(500), B(2)]).best).toBeNull(); expect(cheaper([B(3), B(0.01)], [B(9000), B(30.01)])).toMatchObject({ best: 'A', lookAlike: false }); expect(cheaper([B(9999), B(1)], [B(9998), B(1)])).toMatchObject({ best: 'A', lookAlike: true });
});

test('situations', () => { expect(SITUATIONS.map(s => s.yes)).toEqual([true, false, false, true, false, true, false, false]); expect(new Set(SITUATIONS.map(s => s.ask)).size).toBe(8); });
