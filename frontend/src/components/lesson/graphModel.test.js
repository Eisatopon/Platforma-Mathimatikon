import { RELATIONS, coefficient, end, formula, growth, judge, steeper } from './graphModel';

test('points on a graph', () => {
  expect(RELATIONS.map(formula)).toEqual(['y = 3,5x', 'y = 0,25x', 'y = 4x', 'y = 1,25x', 'y = x']);
  expect(judge([7, 2], [2, 7]).kind).toBe('right'); expect(judge([7, 2], [7, 2])).toEqual({ kind: 'swapped', expected: '24,5' }); expect(judge([7, 2], [0, 0]).kind).toBe('origin'); expect(judge([7, 2], [0, 4])).toEqual({ kind: 'wrong', expected: '0' }); expect(judge([1, 1], [3, 4]).kind).toBe('wrong');
  // Every relation can be solved on the grid, and the verdict agrees with the division.
  for (const relation of RELATIONS) { let found = 0; for (let x = 0; x <= 10; x++) for (let y = 0; y <= 10; y++) { const right = judge(relation, [x, y]).kind === 'right'; expect(right).toBe(x > 0 && y / x === relation[0] / relation[1]); found += right; } expect(found).toBeGreaterThan(0); }
});

test('steepness and ends', () => {
  expect(steeper([4, 9], [10, 7])).toBe('A'); expect(steeper([10, 9], [1, 1])).toBe('B'); expect(steeper([2, 3], [6, 9])).toBeNull(); expect(coefficient([3, 9])).toEqual({ text: '0,333', exact: false });
  expect(end([2, 7])[1]).toBe(10); expect(end([2, 7])[0]).toBeCloseTo(20 / 7); expect(end([10, 7])).toEqual([10, 7]);
});

test('growth', () => {
  expect(growth(2, 3).points).toEqual([[0, 3], [1, 5], [2, 7], [3, 9]]); expect(growth(2, 3).to).toEqual([3.5, 10]); expect(growth(1, 0).to).toEqual([10, 10]);
  for (let r = 1; r <= 3; r++) for (let s = 0; s <= 4; s++) expect(growth(r, s).points.length).toBeGreaterThan(2);
});
