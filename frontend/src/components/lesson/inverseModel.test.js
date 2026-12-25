import { AREAS, PAIRS, checkColumns, curve, onCurve } from './inverseModel';
const B = (...values) => values.map(v => BigInt(Math.round(v * 1000)));

test('points and curve', () => {
  expect(onCurve(8, 2)).toMatchObject({ y: { text: '4', exact: true }, twice: { text: '2' } }); expect(onCurve(8, 3).y).toMatchObject({ exact: false, sign: '≈' }); expect(onCurve(10, 6).twice).toMatchObject({ text: '0,833', sign: '≈' });
  for (const area of AREAS) { const pieces = curve(area); expect(pieces).toHaveLength(60); for (const { from, to } of pieces) for (const [x, y] of [from, to]) { expect(x * y).toBeCloseTo(area); expect(Math.max(x, y)).toBeLessThan(10.0001); } expect(pieces[59].to[0]).toBeCloseTo(10); expect(pieces[0].from[1]).toBeCloseTo(10); }
});

test('columns', () => {
  expect(checkColumns(B(2, 3, 8), B(12, 8, 3))).toMatchObject({ kind: 'inverse', products: [{ text: '24' }, { text: '24' }, { text: '24' }], agree: [true, true, true] });
  expect(checkColumns(B(0.3, 1, 3), B(10, 3, 1)).kind).toBe('inverse'); expect(checkColumns(B(1, 2, 3), B(2, 4, 6))).toMatchObject({ kind: 'proportional', ratio: { text: '2' } }); expect(checkColumns(B(1, 2, 3), B(9, 8, 7))).toMatchObject({ kind: 'sum', sum: { text: '10' }, agree: [false, false, false] });
  expect(checkColumns(B(1, 3, 8), B(1, 8, 3)).agree).toEqual([false, true, true]); expect(checkColumns(B(1, 2, 3), B(9, 8, 1)).kind).toBe('none'); expect(checkColumns(B(2, 2, 2), B(5, 5, 5)).kind).toBe('oneX'); expect(checkColumns(B(2, 2, 3), B(5, 6, 4)).kind).toBe('clash'); expect(checkColumns(B(2, 2, 4), B(6, 6, 3)).kind).toBe('inverse');
});

test('pairs', () => { expect(PAIRS.map(p => p.kind)).toEqual(['inverse', 'proportional', 'none', 'inverse', 'proportional', 'inverse', 'none', 'inverse']); expect(new Set(PAIRS.map(p => p.pair)).size).toBe(8); });
