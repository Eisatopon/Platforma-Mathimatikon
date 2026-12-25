import { show } from './unitsModel';

// Equations with one operation. Every number is an exact fraction {n, d} of BigInts, never below 0: negative numbers come later.
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export const fraction = (n, d = 1n) => { const g = gcd(n, d) || 1n; return { n: n / g, d: d / g }; };
export const fromThousandths = t => fraction(BigInt(t), 1000n);
const add = (a, b) => fraction(a.n * b.d + b.n * a.d, a.d * b.d), times = (a, b) => fraction(a.n * b.n, a.d * b.d), over = (a, b) => (b.n === 0n ? null : fraction(a.n * b.d, a.d * b.n));
const minus = (a, b) => { const n = a.n * b.d - b.n * a.d; return n < 0n ? null : fraction(n, a.d * b.d); };
export const same = (a, b) => a.n * b.d === b.n * a.d;
export const less = (a, b) => a.n * b.d < b.n * a.d;

export const TYPES = [
  { id: 'add', label: 'x + α = β', left: (a, x) => add(x, a), solve: (a, b) => minus(b, a), sign: '−', order: 'ba', grows: true, part: 'προσθετέος', rule: 'Από το άθροισμα αφαιρώ τον γνωστό προσθετέο' },
  { id: 'sub', label: 'x − α = β', left: (a, x) => minus(x, a), solve: (a, b) => add(b, a), sign: '+', order: 'ba', grows: true, part: 'μειωτέος', rule: 'Στη διαφορά προσθέτω τον αφαιρετέο' },
  { id: 'subx', label: 'α − x = β', left: (a, x) => minus(a, x), solve: (a, b) => minus(a, b), sign: '−', order: 'ab', grows: false, part: 'αφαιρετέος', rule: 'Από τον μειωτέο αφαιρώ τη διαφορά' },
  { id: 'mul', label: 'α · x = β', left: (a, x) => times(a, x), solve: (a, b) => over(b, a), sign: ':', order: 'ba', grows: true, part: 'παράγοντας', rule: 'Διαιρώ το γινόμενο με τον γνωστό παράγοντα' },
  { id: 'div', label: 'x : α = β', left: (a, x) => over(x, a), solve: (a, b) => times(b, a), sign: '·', order: 'ba', grows: true, part: 'διαιρετέος', rule: 'Πολλαπλασιάζω το πηλίκο με τον διαιρέτη' },
  { id: 'divx', label: 'α : x = β', left: (a, x) => over(a, x), solve: (a, b) => over(a, b), sign: ':', order: 'ab', grows: false, part: 'διαιρέτης', rule: 'Διαιρώ τον διαιρετέο με το πηλίκο' },
];
export const text = value => { const item = show(value.n, value.d); return { ...item, sign: item.exact ? '=' : '≈' }; };

// kind: 'one' with the solution, 'none', 'all' (every number, or every number but 0), 'later' (needs numbers below 0) or 'zero' (division by 0).
export function solve(type, a, b) {
  const zero = v => v.n === 0n;
  if (type.id === 'div' && zero(a)) return { kind: 'zero' };
  if (type.id === 'mul' && zero(a)) return { kind: zero(b) ? 'all' : 'none' };
  if (type.id === 'divx' && (zero(a) || zero(b))) return { kind: zero(a) && zero(b) ? 'all' : 'none' };
  const x = type.solve(a, b);
  return x ? { kind: 'one', x } : { kind: 'later' };
}

// Mistake: an operation that does not undo the one of the equation. Null when it happens to give the solution.
const WRONG = {
  add: [[(a, b) => add(b, a), 'προσθέσεις αντί να αφαιρέσεις']],
  sub: [[(a, b) => minus(b, a), 'αφαιρέσεις αντί να προσθέσεις']],
  subx: [[(a, b) => add(a, b), 'προσθέσεις αντί να αφαιρέσεις']],
  mul: [[(a, b) => minus(b, a), 'αφαιρέσεις αντί να διαιρέσεις'], [(a, b) => times(b, a), 'πολλαπλασιάσεις αντί να διαιρέσεις']],
  div: [[(a, b) => over(b, a), 'διαιρέσεις αντί να πολλαπλασιάσεις']],
  divx: [[(a, b) => times(a, b), 'πολλαπλασιάσεις αντί να διαιρέσεις']],
};
export function mistake(type, a, b) {
  const answer = solve(type, a, b);
  if (answer.kind !== 'one') return null;
  for (const [work, why] of WRONG[type.id]) { const x = work(a, b); if (x && !same(x, answer.x)) return { x, why, left: type.left(a, x) }; }
  return null;
}
// What happens when x is replaced by a number.
export function tryValue(type, a, b, x) {
  const left = type.left(a, x);
  if (!left) return { left: null };
  return { left, right: same(left, b), more: less(left, b) === type.grows };
}
