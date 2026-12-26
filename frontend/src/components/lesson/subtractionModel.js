import { paren, sumText } from './additionModel';
import { write } from './rationalModel';

export const diffText = (a, b) => `${write(a)} − ${paren(b)}`;
const units = n => (Math.abs(n) === 1 ? '1 μονάδα' : `${write(Math.abs(n))} μονάδες`);
export const moveText = (a, b) => `Ξεκινώ από το ${write(a)} και ${b === 0 ? 'μένω εκεί' : `πηγαίνω ${units(b)} ${b > 0 ? 'αριστερά' : 'δεξιά'}`}.`;

/** Why that side is right. */
export function reason(a, b) {
  if (b === 0) return 'Αφαιρώ το 0, άρα ο αριθμός δεν αλλάζει.';
  return `Αφαιρώ ${b > 0 ? 'θετικό' : 'αρνητικό'} αριθμό. Αντί για αυτό προσθέτω τον αντίθετό του, το ${write(-b)}: ${sumText(a, -b)} = ${write(a - b)}.`;
}

export const REMOVALS = [[-7, -2], [4, 6], [2, -3], [-4, 3], [-1, -5], [5, 5]];
/** Zero pairs needed before |b| counters with the sign of b can be taken away. */
export const pairsNeeded = (a, b) => (a * b > 0 ? Math.max(0, Math.abs(b) - Math.abs(a)) : Math.abs(b));

/** `sign` is what stands before the parenthesis; 0 is a number without one. */
export const EXPRESSIONS = [
  [{ sign: 0, terms: [8] }, { sign: -1, terms: [-2, 5] }],
  [{ sign: 0, terms: [-6] }, { sign: 1, terms: [4, -9] }],
  [{ sign: 0, terms: [3] }, { sign: -1, terms: [7, -1, -4] }],
  [{ sign: -1, terms: [-5, 8] }, { sign: 1, terms: [-2, 6] }],
  [{ sign: 0, terms: [10] }, { sign: -1, terms: [6, -9] }, { sign: -1, terms: [-1, 4] }],
];
export const chain = terms => terms.map((n, i) => (i ? `${n < 0 ? '−' : '+'} ${write(Math.abs(n))}` : write(n))).join(' ');
const total = terms => terms.reduce((sum, n) => sum + n, 0);
const before = (sign, i) => (i ? (sign < 0 ? ' − ' : ' + ') : sign < 0 ? '−' : '');
export const expressionText = groups => groups.map(({ sign, terms }, i) => (sign ? `${before(sign, i)}(${chain(terms)})` : chain(terms))).join('');
/** The same expression with every parenthesis worked out first. */
export const insideText = groups => groups.map(({ sign, terms }, i) => (sign ? `${before(sign, i)}${paren(total(terms))}` : chain(terms))).join('');
export const flat = groups => groups.flatMap(({ sign, terms }) => terms.map(n => (sign < 0 ? -n : n)));
export const valueOf = groups => total(flat(groups));

/** `signs` holds +1 or −1 for every term. Null when all are right, else a hint for the first wrong parenthesis. */
export function judgeSigns(groups, signs) {
  let at = 0;
  for (const { sign, terms } of groups) {
    const mine = signs.slice(at, at + terms.length), kept = terms.map((n, i) => mine[i] === Math.sign(n));
    at += terms.length;
    if (sign === 0 || kept.every(k => k === sign > 0)) continue;
    const name = `Στην παρένθεση (${chain(terms)})`;
    if (sign > 0) return `${name} το σύμβολο μπροστά είναι +. Τι γίνεται τότε με τα πρόσημα;`;
    if (!kept[0] && kept.slice(1).every(Boolean)) return `${name} άλλαξες μόνο το πρώτο πρόσημο. Το − μπροστά ισχύει για όλους τους όρους.`;
    return `${name} το σύμβολο μπροστά είναι −. Σύγκρινε ένα ένα τα πρόσημα πριν και μετά.`;
  }
  return null;
}
