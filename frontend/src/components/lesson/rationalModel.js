// Positions on the axis are whole numbers of quarters, so every value is exact.
export const EDGE = 5;
export const signed = text => (text.startsWith('-') ? `−${text.slice(1)}` : text);
export const write = n => signed(String(n).replace('.', ','));

export const TARGETS = [{ q: -12, text: '−3' }, { q: 10, text: '2,5' }, { q: -6, text: '−1,5' }, { q: 3, frac: [3, 4] }, { q: -1, frac: [1, 4] }, { q: -13, frac: [13, 4] }];

/** Why a mark is wrong: 'back' is a negative number whose decimal part was counted towards 0. */
export function judgeAxis(target, at) {
  if (at === target) return 'right';
  if (at === 0) return 'start';
  if (at === -target) return 'side';
  if (target < 0 && target % 4 && -target > 4 && at === Math.trunc(target / 4) * 4 - (target % 4)) return 'back';
  return Math.sign(at) === Math.sign(target) ? 'distance' : 'direction';
}

/** `step` is what an interval is worth and `at` how many intervals right (or left, below 0) of 0. */
export const READINGS = [{ step: 1, at: -4 }, { step: 0.5, at: -3 }, { step: 10, at: 2 }, { step: 0.25, at: -5 }, { step: 100, at: -3 }, { step: 0.2, at: 4 }];
export const valueOf = ({ step, at }) => Math.round(step * at * 100) / 100;

/** `amount` is a BigInt of thousandths, without a sign. */
export function judgeReading(reading, negative, amount) {
  const value = valueOf(reading), far = BigInt(Math.round(Math.abs(value) * 1000));
  if (amount === far) return negative === value < 0 ? 'right' : 'sign';
  if (amount === BigInt(Math.abs(reading.at)) * 1000n) return 'marks';
  return 'other';
}

export const POINTS = [[-1, 4], [4, -1], [-4, -2], [0, -4], [1, 5], [-2, 0], [3, -5]];
export const pair = ([x, y]) => `(${write(x)}, ${write(y)})`;
export const quadrant = ([x, y]) => (x === 0 || y === 0 ? null : x > 0 ? (y > 0 ? 1 : 4) : y > 0 ? 2 : 3);

export function judgePoint([x, y], [a, b]) {
  if (a === x && b === y) return 'right';
  if (a === 0 && b === 0) return 'start';
  if (a === y && b === x) return 'swapped';
  if (Math.abs(a) === Math.abs(x) && Math.abs(b) === Math.abs(y)) return a === x ? 'signY' : b === y ? 'signX' : 'signs';
  return a === x ? 'second' : b === y ? 'first' : 'both';
}
