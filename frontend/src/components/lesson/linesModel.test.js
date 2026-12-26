import { BELONG, DRAW, HALVES, belonging, contains, crossing, ends, judgeBelonging, judgeDrawing, judgeHalves, outside, side, together } from './linesModel';

const subsets = names => names.reduce((all, name) => [...all, ...all.map(set => [...set, name])], [[]]);
test('belonging', () => {
  const [p, q] = [[0, 0], [2, 1]];
  expect([[-2, -1], [0, 0], [1, 0.5], [2, 1], [4, 2], [1, 1]].map(point => ['segment', 'ray', 'line'].map(kind => Number(contains(kind, p, q, point))).join(''))).toEqual(['001', '111', '111', '111', '011', '000']);
  expect(outside('ray', p, q, [-2, -1])).toBe('before'); expect(outside('segment', p, q, [4, 2])).toBe('after'); expect(outside('line', p, q, [1, 1])).toBe('off');
});
test('the drawing goes beyond the frame only where the shape continues', () => {
  const far = ([x, y]) => Math.hypot(x, y) > 40, p = [3, 2], q = [11, 3];
  expect(ends('segment', p, q)).toEqual([p, q]); expect(ends('ray', p, q)[0]).toEqual(p); expect(ends('ray', p, q).map(far)).toEqual([false, true]); expect(ends('line', p, q).map(far)).toEqual([true, true]);
  for (const kind of ['ray', 'line']) for (const end of ends(kind, p, q)) expect(Math.abs((end[0] - 3) * 1 - (end[1] - 2) * 8)).toBeLessThan(1e-9);
});
test('drawing tasks accept exactly the right names', () => {
  const names = Object.keys(DRAW.points);
  for (const [i, a] of names.entries()) for (const [j, b] of names.entries()) for (const c of names.slice(Math.max(i, j) + 1)) if (i < j) expect(side(DRAW.points[a], DRAW.points[b], DRAW.points[c])).not.toBe(0);
  for (const task of DRAW.tasks) for (const kind of ['segment', 'ray', 'line']) for (const a of names) for (const b of names) if (a !== b) {
    const right = kind === task.kind && ((a === task.from && b === task.to) || (kind !== 'ray' && a === task.to && b === task.from));
    expect(judgeDrawing(task, kind, a, b) === null).toBe(right);
  }
});
test('points of a shape: only one choice is right', () => {
  expect(BELONG.tasks.map(task => belonging(task).join(''))).toEqual(['BKM', 'ABK', 'TABK', 'TABKM', 'BKM', 'TA']);
  for (const task of BELONG.tasks) { const sets = subsets(Object.keys(BELONG.points)); expect(sets.filter(set => judgeBelonging(task, set) === null)).toHaveLength(1); for (const set of sets) expect(judgeBelonging(task, set)).not.toBeUndefined(); }
});
test('a missing point in between is not looked for further away', () => {
  expect(judgeBelonging(BELONG.tasks[2], ['K', 'A', 'T'])).toContain('ανάμεσα στα σημεία K και A'); expect(judgeBelonging(BELONG.tasks[3], ['T', 'A', 'B', 'M'])).toContain('ανάμεσα στα σημεία B και M');
  expect(judgeBelonging(BELONG.tasks[2], ['K', 'B', 'A'])).toContain('πέρα από το δεύτερο'); expect(judgeBelonging(BELONG.tasks[3], ['B', 'K', 'M'])).toContain('και προς τις δύο μεριές');
});
test('half-planes', () => {
  expect(HALVES.map(item => together(item).join(''))).toEqual(['BM', 'KN', 'K']);
  for (const item of HALVES) {
    expect(subsets(['B', 'K', 'M', 'N']).filter(set => judgeHalves(item, set) === null)).toHaveLength(1); expect(side(...item.line, item.points.A)).not.toBe(0);
    for (const name of ['B', 'K', 'M', 'N']) { const s = side(...item.line, item.points[name]), at = crossing(item.points.A, item.points[name], ...item.line); expect(at !== null).toBe(s === -side(...item.line, item.points.A)); }
  }
  expect(crossing([0, 0], [4, 4], [0, 4], [4, 0])).toEqual([2, 2]);
});
