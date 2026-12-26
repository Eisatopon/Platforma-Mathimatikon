import { productText } from './multiplicationModel';
import { write } from './rationalModel';

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
/** An irreducible fraction whose denominator is positive. */
export const ratio = (n, d) => { const g = gcd(n, d) * Math.sign(d); return { n: n / g + 0, d: d / g }; };
export const ratioText = ({ n, d }) => (d === 1 ? write(n) : `${write(n)}/${d}`);
export const paren = n => productText([n]);

export const OUTCOMES = ['Αρνητικό', 'Μηδέν', 'Θετικό', 'Δεν γίνεται'];
export const outcome = (a, b) => (b === 0 ? 3 : Math.sign(a / b) + 1);
export function quotientRule(a, b) {
  if (b === 0) return a === 0
    ? 'Διαίρεση με διαιρέτη το 0 δεν γίνεται, ούτε όταν ο διαιρετέος είναι 0. Κάθε αριθμός επί 0 κάνει 0, άρα δεν βρίσκω έναν μόνο αριθμό για πηλίκο.'
    : `Διαίρεση με διαιρέτη το 0 δεν γίνεται. Κανένας αριθμός επί 0 δεν κάνει ${write(a)}.`;
  if (a === 0) return `Το 0 διά έναν αριθμό που δεν είναι 0 κάνει 0. Έλεγχος: 0 · ${paren(b)} = 0.`;
  return a * b > 0 ? 'Οι δύο αριθμοί είναι ομόσημοι, άρα το πηλίκο είναι θετικό.' : 'Οι δύο αριθμοί είναι ετερόσημοι, άρα το πηλίκο είναι αρνητικό.';
}

/** Dividend and divisor as [numerator, denominator]. */
export const DIVISIONS = [[[-3, 5], [6, 7]], [[4, 9], [-2, 3]], [[-5, 8], [-15, 4]], [[-6, 7], [3, 1]], [[10, 3], [-5, 6]], [[-9, 4], [-3, 2]]];
const turn = ([n, d]) => (n < 0 ? [-d, -n] : [d, n]);
export const quotient = ([[a, b], [c, d]]) => ratio(a * d, b * c);
/** The product that is equal to the division, and three usual mistakes. */
export function choices([x, y]) {
  const inverse = turn(y);
  return [
    { kind: 'right', factors: [x, inverse] },
    { kind: 'first', factors: [turn(x), y] },
    { kind: 'sign', factors: [x, [-inverse[0], inverse[1]]] },
    { kind: 'none', factors: [x, y] },
  ];
}
export const REASONS = {
  first: 'Εδώ έχει αντιστραφεί ο διαιρετέος. Ποιον από τους δύο αριθμούς πρέπει να αντιστρέψεις;',
  sign: 'Εδώ ο διαιρέτης άλλαξε πρόσημο. Ο αντίστροφος ενός αριθμού έχει το ίδιο πρόσημο με αυτόν.',
  none: 'Εδώ η διαίρεση έγινε πολλαπλασιασμός, αλλά ο διαιρέτης έμεινε όπως ήταν.',
};

/** Exactly one of a (dividend or factor), b (divisor or factor) is missing; r is the result. */
export const MISSING = [{ op: '·', b: -7, r: 49 }, { op: ':', b: -3, r: -15 }, { op: ':', a: -44, r: 11 }, { op: '·', b: 5, r: -65 }, { op: ':', b: 4, r: -6 }, { op: ':', a: 33, r: -3 }];
export const solution = ({ op, a, b, r }) => (op === '·' ? r / b : a === undefined ? r * b : a / r);
export function equationText({ op, a, b, r }, x) {
  const first = a === undefined ? x : a, second = b === undefined ? x : b;
  return `${op === '·' || first === x ? paren(first) : write(first)} ${op} ${paren(second)} = ${write(r)}`;
}
/** Null when x is right, else a hint that never gives the number away. */
export function judgeMissing(item, x) {
  const answer = solution(item), { op, a, b, r } = item;
  if (x === answer) return null;
  if (op === ':' && a !== undefined && x === 0) return 'Ο διαιρέτης δεν μπορεί να είναι 0.';
  if (x === -answer) return 'Η απόλυτη τιμή είναι σωστή. Έλεγξε το πρόσημο.';
  if (op === '·') return `Είναι ${productText([x, b])} = ${write(x * b + 0)} και όχι ${write(r)}. Ο άγνωστος είναι παράγοντας. Με ποια πράξη τον βρίσκω;`;
  if (a === undefined) return 'Ο άγνωστος είναι ο διαιρετέος. Θυμήσου τον έλεγχο της διαίρεσης: πηλίκο επί διαιρέτη κάνει τον διαιρετέο.';
  return `Κάνω έλεγχο: ${productText([r, x])} = ${write(r * x + 0)} και όχι ${write(a)}. Πηλίκο επί διαιρέτη πρέπει να κάνει τον διαιρετέο.`;
}
