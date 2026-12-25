import { write } from './rationalModel';

export const EDGE = 6;

/** Each task names one number; `q` is its value. */
export const PLACES = [
  { say: 'στον αντίθετο του', math: '2,5', q: -2.5 },
  { say: 'στον αριθμό', math: '|−5,5|', q: 5.5 },
  { say: 'στον αριθμό', math: '−(−3)', q: 3 },
  { say: 'στον αρνητικό αριθμό που έχει απόλυτη τιμή', math: '1,5', q: -1.5 },
  { say: 'στον αριθμό', math: '−|−2|', q: -2 },
  { say: 'στον αντίθετο του', math: '−4,5', q: 4.5 },
];
export const judgePlace = (q, at) => (at === q ? 'right' : at === 0 ? 'start' : at === -q ? 'side' : 'distance');

export const PAIRS = [
  { a: { text: '−4', v: -4 }, b: { text: '−1,5', v: -1.5 } },
  { a: { text: '0', v: 0 }, b: { text: '−5', v: -5 } },
  { a: { frac: [3, 4], v: -0.75 }, b: { text: '−1,25', v: -1.25 } },
  { a: { text: '−3,5', v: -3.5 }, b: { text: '2', v: 2 } },
  { a: { text: '|−3|', v: 3 }, b: { text: '3', v: 3 } },
  { a: { text: '−4,15', v: -4.15 }, b: { text: '−4,9', v: -4.9 } },
  { a: { text: '−6', v: -6 }, b: { text: '−(−1)', v: 1 } },
];
export const relation = (a, b) => (a < b ? '<' : a > b ? '>' : '=');
const abs = n => write(Math.abs(n));

/** The reason behind the right sign, in words. */
export function explain({ a, b }) {
  const [low, high] = a.v < b.v ? [a.v, b.v] : [b.v, a.v];
  if (low === high) return `Και οι δύο είναι ίσοι με ${write(low)}.`;
  if (low < 0 && high < 0) return `${a.frac ? `Είναι −${a.frac.join('/')} = ${write(a.v)}. ` : ''}Είναι δύο αρνητικοί. Ο ${write(low)} απέχει ${abs(low)} από το 0 και ο ${write(high)} απέχει ${abs(high)}. Ο ${write(low)} είναι πιο μακριά, άρα πιο αριστερά.`;
  if (high === 0) return 'Κάθε αρνητικός αριθμός είναι μικρότερος από το 0.';
  return `Ο ${write(low)} είναι αρνητικός και ο ${write(high)} θετικός. Κάθε αρνητικός είναι μικρότερος από κάθε θετικό.`;
}

export const INTEGERS = Array.from({ length: 2 * EDGE + 1 }, (_, i) => i - EDGE);
export const RULES = [
  { math: '|x| = 5', fits: x => Math.abs(x) === 5 },
  { math: '−x = 4', fits: x => x === -4 },
  { math: '−5 < x < 0', fits: x => x > -5 && x < 0 },
  { math: '|x| ≤ 2', fits: x => Math.abs(x) <= 2 },
  { math: '|x| > 4', fits: x => Math.abs(x) > 4 },
  { math: '−1 ≤ x < 3', fits: x => x >= -1 && x < 3 },
  { math: '|x| = x', fits: x => x >= 0 },
];

/** First wrong choice, else whether numbers are missing and on which side of 0. */
export function judgeSet({ fits }, chosen) {
  const extra = chosen.find(x => !fits(x)), missing = INTEGERS.filter(x => fits(x) && !chosen.includes(x));
  if (chosen.length === 0) return { kind: 'empty' };
  if (extra !== undefined) return { kind: 'extra', extra };
  if (missing.length === 0) return { kind: 'right' };
  return { kind: 'missing', side: missing.every(x => x < 0) ? 'left' : missing.every(x => x > 0) ? 'right' : missing.every(x => x === 0) ? 'zero' : 'both' };
}
