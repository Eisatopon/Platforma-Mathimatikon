// Points with natural coordinates on the semi-axes Ox and Oy.
export const SIZE = 10;
export const name = ([x, y]) => `(${x}, ${y})`;
export const equal = (p, q) => p[0] === q[0] && p[1] === q[1];
export const inside = n => Math.min(SIZE, Math.max(0, n));

/** Why an answer is wrong. `cells` are the squares counted, when a square is worth more than 1. */
export function judge(target, answer, cells = target) {
  if (equal(target, answer)) return 'right';
  if (!equal(cells, target) && equal(cells, answer)) return 'cells';
  if (equal(target, [answer[1], answer[0]])) return 'swapped';
  if (target[0] === answer[0]) return 'second';
  if (target[1] === answer[1]) return 'first';
  return 'both';
}

/** How two points lie: only on a horizontal or a vertical line does a subtraction give the length. */
export function relation(a, b) {
  if (equal(a, b)) return { kind: 'same' };
  const axis = a[1] === b[1] ? 0 : a[0] === b[0] ? 1 : null;
  if (axis === null) return { kind: 'slanted' };
  const high = Math.max(a[axis], b[axis]), low = Math.min(a[axis], b[axis]);
  return { kind: axis === 0 ? 'horizontal' : 'vertical', high, low, length: high - low, onAxis: a[1 - axis] === 0 };
}
