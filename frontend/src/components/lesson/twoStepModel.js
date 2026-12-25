import { fraction, less, same, text } from './equationModel';

// Equations of two steps. Every number is an exact fraction {n, d}, never below 0: negative numbers come later.
const add = (a, b) => fraction(a.n * b.d + b.n * a.d, a.d * b.d), times = (a, b) => fraction(a.n * b.n, a.d * b.d), over = (a, b) => fraction(a.n * b.d, a.d * b.n);
const minus = (a, b) => (less(a, b) ? null : fraction(a.n * b.d - b.n * a.d, a.d * b.d));
export const FORMS = [
  { id: 'mul-add', label: 'αx + β = γ', mul: true, plus: true, start: ['8', '5', '53'] },
  { id: 'mul-sub', label: 'αx − β = γ', mul: true, plus: false, start: ['7', '9', '40'] },
  { id: 'div-add', label: 'x : α + β = γ', mul: false, plus: true, start: ['4', '3', '9'] },
  { id: 'div-sub', label: 'x : α − β = γ', mul: false, plus: false, start: ['8', '3', '4'] },
];
// middle is the whole αx or x : α. Null when it would be below 0. a must not be 0.
export function solveTwo(form, a, b, c) {
  const undo = (value, plus) => (plus ? minus(value, b) : add(value, b)), first = value => (form.mul ? over(value, a) : times(value, a));
  const middle = undo(c, form.plus);
  if (!middle) return null;
  const x = first(middle), early = undo(first(c), form.plus), wrong = early && !same(early, x) ? early : null;
  const forward = value => { const m = form.mul ? times(value, a) : over(value, a); return form.plus ? add(m, b) : minus(m, b); };
  return { middle, x, back: forward(x), wrong, wrongBack: wrong && forward(wrong) };
}
export { text };

// Two amounts of cents with a given sum, one `difference` larger. Null when the difference is larger than the sum.
export function unequal(total, difference) {
  if (difference > total) return null;
  const small = fraction(total - difference, 2n * 1000n), large = fraction(total + difference, 2n * 1000n);
  return { rest: fraction(total - difference, 1000n), small, large, half: fraction(total, 2000n), whole: (total - difference) % 20n === 0n };
}

export const KINDS = [
  { id: 'natural', name: 'Φυσικοί', step: 1, first: 0 },
  { id: 'even', name: 'Άρτιοι', step: 2, first: 0 },
  { id: 'odd', name: 'Περιττοί', step: 2, first: 1 },
];
// `count` consecutive numbers with the given sum, or the nearest sums that are possible.
export function consecutive(kind, count, sum) {
  const extra = kind.step * count * (count - 1) / 2, lowest = count * kind.first + extra, gap = count * kind.step;
  const terms = Array.from({ length: count }, (_, i) => i * kind.step), rest = sum - extra, x = rest >= 0 ? fraction(BigInt(rest), BigInt(count)) : null;
  const possible = sum >= lowest && (sum - lowest) % gap === 0, below = sum < lowest ? null : lowest + Math.floor((sum - lowest) / gap) * gap;
  return { extra, terms, rest, x, possible, numbers: possible ? terms.map(t => rest / count + t) : null, near: possible ? null : [below, below === null ? lowest : below + gap] };
}
