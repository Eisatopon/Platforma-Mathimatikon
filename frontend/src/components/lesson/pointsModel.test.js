import { judge, relation } from './pointsModel';

test('diagnoses an answer', () => {
  expect(judge([5, 8], [5, 8])).toBe('right'); expect(judge([5, 8], [8, 5])).toBe('swapped'); expect(judge([5, 8], [5, 7])).toBe('second'); expect(judge([5, 8], [4, 8])).toBe('first'); expect(judge([5, 8], [1, 1])).toBe('both');
  expect(judge([30, 40], [6, 2], [6, 2])).toBe('cells'); expect(judge([30, 40], [40, 30], [6, 2])).toBe('swapped'); expect(judge([30, 40], [30, 40], [6, 2])).toBe('right');
});

test('every pair of points of the grid is described correctly', () => {
  for (let i = 0; i < 14641; i++) {
    const a = [i % 11, Math.floor(i / 11) % 11], b = [Math.floor(i / 121) % 11, Math.floor(i / 1331)], r = relation(a, b), d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (d === 0) expect(r.kind).toBe('same');
    else if (a[0] !== b[0] && a[1] !== b[1]) expect(r.kind).toBe('slanted');
    else { expect(r.length).toBe(d); expect(r.kind).toBe(a[1] === b[1] ? 'horizontal' : 'vertical'); expect(r.onAxis).toBe(r.kind === 'horizontal' ? a[1] === 0 : a[0] === 0); }
  }
});
