import { write } from './rationalModel';

export const paren = n => (n < 0 ? `(${write(n)})` : write(n));
export const sumText = (a, b) => `${write(a)} + ${paren(b)}`;
const units = n => (Math.abs(n) === 1 ? '1 μονάδα' : `${write(Math.abs(n))} μονάδες`);
export const steps = (a, b) => `Ξεκινώ από το ${write(a)} και ${b === 0 ? 'μένω εκεί' : `πηγαίνω ${units(b)} ${b > 0 ? 'δεξιά' : 'αριστερά'}`}.`;

/** The rule that gives a + b, in words. */
export function rule(a, b) {
  if (a === 0 || b === 0) return 'Όταν προσθέτω το 0, ο αριθμός δεν αλλάζει.';
  if (a === -b) return 'Οι αριθμοί είναι αντίθετοι, άρα έχουν άθροισμα 0.';
  if (a * b > 0) return `Οι αριθμοί είναι ομόσημοι. Προσθέτω τις απόλυτες τιμές: ${write(Math.abs(a))} + ${write(Math.abs(b))} = ${write(Math.abs(a + b))}. Βάζω το κοινό πρόσημο.`;
  const [big, small] = Math.abs(a) > Math.abs(b) ? [a, b] : [b, a];
  return `Οι αριθμοί είναι ετερόσημοι. Αφαιρώ τις απόλυτες τιμές: ${write(Math.abs(big))} − ${write(Math.abs(small))} = ${write(Math.abs(a + b))}. Βάζω το πρόσημο του ${write(big)}.`;
}

export const COUNTERS = [[-7, 3], [6, -4], [-2, -6], [5, -5], [-3, 9], [2, -8]];
export const pairsOf = (a, b) => (a * b < 0 ? Math.min(Math.abs(a), Math.abs(b)) : 0);

/** Bricks 0–2 are the bottom row, 3–4 the middle and 5 the top, in tenths; `given` lists the printed ones. */
export const PYRAMIDS = [
  { base: [-30, 50, -80], given: [0, 1, 2] },
  { base: [-60, -40, 90], given: [0, 1, 2] },
  { base: [-25, 15, -40], given: [0, 1, 2] },
  { base: [70, -30, -20], given: [0, 2, 3] },
];
export const bricks = ([a, b, c]) => [a, b, c, a + b, b + c, a + b + b + c];

/** A signed number with at most one decimal digit as tenths, else null. */
export function parseTenths(text) {
  const match = text.trim().match(/^([+\-−–]?)\s*(\d{1,3})(?:[.,](\d))?$/);
  return match ? (/[-−–]/.test(match[1]) ? -1 : 1) * (Number(match[2]) * 10 + Number(match[3] || 0)) + 0 : null;
}

/** The first wrong brick from the bottom up, with a hint on what went wrong; null when all are right. */
export function judgePyramid({ base, given }, values) {
  const all = bricks(base), t = n => write(n / 10);
  const at = all.findIndex((n, i) => !given.includes(i) && values[i] !== n);
  if (at < 0) return null;
  if (at === 1) return { at, hint: `Ποιον αριθμό πρέπει να προσθέσω στο ${t(all[0])}, για να βρω ${t(all[3])};` };
  const [a, b] = at === 3 ? [all[0], all[1]] : at === 4 ? [all[1], all[2]] : [all[3], all[4]], got = values[at], sum = `${t(a)} + ${b < 0 ? `(${t(b)})` : t(b)}`;
  if (got === -all[at]) return { at, hint: `Στο ${sum} ξανακοίταξε το πρόσημο του αποτελέσματος.` };
  if (a * b < 0 && Math.abs(got) === Math.abs(a) + Math.abs(b)) return { at, hint: `Στο ${sum} οι αριθμοί είναι ετερόσημοι. Τι κάνω τότε με τις απόλυτες τιμές;` };
  if (a * b > 0 && Math.abs(got) === Math.abs(Math.abs(a) - Math.abs(b))) return { at, hint: `Στο ${sum} οι αριθμοί είναι ομόσημοι. Τι κάνω τότε με τις απόλυτες τιμές;` };
  return { at, hint: `Υπολόγισε ξανά το ${sum}.` };
}
