import { POINTS, READINGS, TARGETS, judgeAxis, judgePoint, judgeReading, pair, quadrant, valueOf, write } from './rationalModel';

test('axis', () => {
  for (const { q, text, frac } of TARGETS) { expect(q / 4).toBeCloseTo(frac ? Math.sign(q) * frac[0] / frac[1] : Number(text.replace('−', '-').replace(',', '.'))); expect(judgeAxis(q, q)).toBe('right'); expect(judgeAxis(q, -q)).toBe('side'); expect(judgeAxis(q, 0)).toBe('start'); }
  expect(judgeAxis(-6, -2)).toBe('back'); expect(judgeAxis(-13, -11)).toBe('back'); expect(judgeAxis(-12, -8)).toBe('distance'); expect(judgeAxis(-6, 3)).toBe('direction'); expect(judgeAxis(-1, -3)).toBe('distance'); expect(judgeAxis(10, 6)).toBe('distance');
});

test('readings', () => {
  expect(READINGS.map(valueOf)).toEqual([-4, -1.5, 20, -1.25, -300, 0.8]); expect(write(-1.25)).toBe('−1,25'); expect(judgeReading(READINGS[1], true, 1500n)).toBe('right'); expect(judgeReading(READINGS[1], false, 1500n)).toBe('sign'); expect(judgeReading(READINGS[1], true, 3000n)).toBe('marks'); expect(judgeReading(READINGS[1], true, 7n)).toBe('other'); expect(judgeReading(READINGS[0], false, 4000n)).toBe('sign');
});

test('points', () => {
  expect(POINTS.map(quadrant)).toEqual([2, 4, 3, null, 1, null, 4]); expect(pair([-1, 4])).toBe('(−1, 4)');
  expect([[-3, 2], [2, -3], [3, 2], [-3, -2], [3, -2], [-3, 5], [1, 2], [1, 1], [0, 0]].map(p => judgePoint([-3, 2], p))).toEqual(['right', 'swapped', 'signX', 'signY', 'signs', 'second', 'first', 'both', 'start']);
  expect(judgePoint([0, -4], [0, 4])).toBe('signY'); expect(judgePoint([0, -4], [-4, 0])).toBe('swapped');
});
