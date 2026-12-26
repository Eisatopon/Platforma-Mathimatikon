import { write } from './rationalModel';

const inParen = n => (n < 0 ? `(${write(n)})` : write(n));
export const productText = factors => factors.map(inParen).join(' · ');
export const productOf = factors => factors.reduce((p, n) => p * n, 1) + 0;
const count = (n, one, many) => (Math.abs(n) === 1 ? `1 ${one}` : `${Math.abs(n)} ${many}`);
const seconds = t => count(t, 'δευτερόλεπτο', 'δευτερόλεπτα');

/** A robot that is at 0 now and moves v units every second; t < 0 is the past. */
export const speedText = v => (v === 0 ? 'Το ρομπότ δεν κινείται.' : `Το ρομπότ κινείται προς τα ${v > 0 ? 'δεξιά' : 'αριστερά'}, ${count(v, 'μονάδα', 'μονάδες')} κάθε δευτερόλεπτο.`);
export const questionText = t => (t >= 0 ? `Πού θα βρίσκεται μετά από ${seconds(t)};` : `Πού βρισκόταν πριν από ${seconds(t)};`);
export function placeText(t, v) {
  const at = write(t * v + 0);
  if (t === 0) return 'Δεν πέρασε καθόλου χρόνος, άρα βρίσκεται ακόμη στο 0.';
  if (v === 0) return 'Αφού δεν κινείται, είναι πάντα στο 0.';
  return t > 0 ? `Μετά από ${seconds(t)} θα βρίσκεται στο ${at}.` : `Πριν από ${seconds(t)} βρισκόταν στο ${at}. ${v > 0 ? 'Από εκεί κινήθηκε δεξιά' : 'Από εκεί κινήθηκε αριστερά'} και έφτασε στο 0.`;
}
export function signRule(a, b) {
  if (a === 0 && b === 0) return 'Και οι δύο παράγοντες είναι 0, άρα το γινόμενο είναι 0.';
  if (a === 0 || b === 0) return 'Ένας παράγοντας είναι 0, άρα το γινόμενο είναι 0.';
  return a * b > 0 ? 'Οι παράγοντες είναι ομόσημοι, άρα το γινόμενο είναι θετικό.' : 'Οι παράγοντες είναι ετερόσημοι, άρα το γινόμενο είναι αρνητικό.';
}

export const PRODUCTS = [[-1, 4, -3, 2], [-2, -3, -4], [3, -7, 0, -4], [6, -1, -1, -1, 2], [-0.5, 8, -1, -10], [5, 2, -3, -1, -1, -1]];
export function countRule(factors) {
  if (factors.includes(0)) return 'Ένας παράγοντας είναι 0, άρα το γινόμενο είναι 0. Δεν χρειάζεται να μετρήσω τους αρνητικούς.';
  const n = factors.filter(f => f < 0).length;
  if (n === 0) return 'Δεν υπάρχει αρνητικός παράγοντας, άρα το γινόμενο είναι θετικό.';
  return `${n === 1 ? 'Ένας παράγοντας είναι αρνητικός' : `Οι αρνητικοί παράγοντες είναι ${n}`}. Το ${n} είναι ${n % 2 ? 'περιττός' : 'άρτιος'} αριθμός, άρα το γινόμενο είναι ${n % 2 ? 'αρνητικό' : 'θετικό'}.`;
}

/** Two integers with this product and this sum. */
export const PAIRS = [{ product: -12, sum: 1 }, { product: 10, sum: -7 }, { product: -15, sum: -2 }, { product: 18, sum: -9 }, { product: -16, sum: 0 }, { product: -7, sum: 6 }];
export function parseInteger(text) {
  const match = text.trim().match(/^([+\-−–]?)\s*(\d{1,3})$/);
  return match ? (/[-−–]/.test(match[1]) ? -1 : 1) * Number(match[2]) + 0 : null;
}
/** Null when both conditions hold, else a hint that never gives a number away. */
export function judgePair({ product, sum }, a, b) {
  const p = a * b + 0, s = a + b;
  if (p === product && s === sum) return null;
  const found = `Οι αριθμοί σου έχουν γινόμενο ${write(p)} και άθροισμα ${write(s)}.`;
  if (p === product) return `${found} Το γινόμενο είναι σωστό. ${s === -sum ? 'Δοκίμασε να αλλάξεις τα πρόσημα και στους δύο.' : 'Βρες άλλους δύο αριθμούς με το ίδιο γινόμενο.'}`;
  if (p === 0) return `${found} Αν ο ένας αριθμός είναι 0, το γινόμενο βγαίνει 0.`;
  if (Math.sign(p) !== Math.sign(product)) return `${found} Το γινόμενο που ψάχνεις είναι ${product > 0 ? 'θετικό' : 'αρνητικό'}. Τι πρόσημα πρέπει να έχουν οι δύο αριθμοί;`;
  return `${found} ${s === sum ? 'Το άθροισμα είναι σωστό. Κράτησέ το και άλλαξε τους αριθμούς.' : `Ξεκίνα από το γινόμενο: ποιοι ακέραιοι έχουν γινόμενο ${write(product)};`}`;
}
