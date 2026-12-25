import { SIZE } from './pointsModel';
import { fraction } from './equationModel';
import { show } from './unitsModel';

// Relations y = (n/d)x with natural points on the 10 × 10 grid.
export const RELATIONS = [[7, 2], [1, 4], [4, 1], [5, 4], [1, 1]];
const write = (n, d) => { const f = fraction(BigInt(n), BigInt(d)); return show(f.n, f.d); };
export const coefficient = ([n, d]) => write(n, d);
export const formula = relation => { const { text } = coefficient(relation); return `y = ${text === '1' ? '' : text}x`; };

/** Where the half-line from O through a point leaves the grid. */
export const end = ([x, y]) => { const k = SIZE / Math.max(x, y); return [x * k, y * k]; };

/** Is the point on the graph of y = (n/d)x? `expected` is the y of its x. */
export function judge([n, d], [x, y]) {
  const on = (p, q) => q * d === p * n, expected = write(x * n, d).text;
  if (x === 0 && y === 0) return { kind: 'origin', expected };
  if (on(x, y)) return { kind: 'right', expected };
  return { kind: on(y, x) ? 'swapped' : 'wrong', expected };
}

/** Which of the half-lines from O through a and b is steeper: 'A', 'B' or null. */
export function steeper(a, b) {
  const p = a[1] * b[0], q = b[1] * a[0];
  return p === q ? null : p > q ? 'A' : 'B';
}

/** y = rate·x + start: the natural points that fit on the grid and the end of the straight line. */
export function growth(rate, start) {
  const points = []; for (let x = 0; x <= SIZE && start + rate * x <= SIZE; x += 1) points.push([x, start + rate * x]);
  const last = Math.min(SIZE, (SIZE - start) / rate);
  return { points, from: [0, start], to: [last, start + rate * last] };
}
