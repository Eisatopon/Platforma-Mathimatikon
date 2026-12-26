import { paren, ratio } from './rationalDivisionModel';
import { write } from './rationalModel';

/** base ** exponent as an irreducible fraction; null when it is not defined. */
export function powerRatio({ n, d }, exponent) {
  if (n === 0 && exponent <= 0) return null;
  const k = Math.abs(exponent);
  return exponent < 0 ? ratio(d ** k, n ** k) : ratio(n ** k, d ** k);
}

export const BASES = [{ n: 3, d: 1 }, { n: -7, d: 1 }, { n: 2, d: 7 }];
export const TOP = 3;
export const BOTTOM = -3;
const same = (p, q) => p.n === q.n && p.d === q.d;
/** Null when a/b is the power on this step, else a hint that never gives the number. */
export function judgeStep(base, exponent, a, b) {
  if (b === 0) return 'Ο παρονομαστής δεν μπορεί να είναι 0.';
  const given = ratio(a, b), value = powerRatio(base, exponent), above = powerRatio(base, exponent + 1);
  if (same(given, value)) return null;
  if (a === 0) return 'Όταν διαιρώ έναν αριθμό που δεν είναι 0, το πηλίκο δεν είναι 0.';
  if (same(given, { n: -value.n + 0, d: value.d })) return base.n < 0 ? 'Έλεγξε το πρόσημο του πηλίκου. Διαιρώ με αρνητικό αριθμό. Ο αριθμός στο προηγούμενο σκαλί είναι θετικός ή αρνητικός;' : 'Έλεγξε το πρόσημο. Διαιρώ δύο θετικούς αριθμούς.';
  if (same(given, above)) return 'Αυτός είναι ο αριθμός στο προηγούμενο σκαλί. Διαίρεσέ τον με τη βάση.';
  if (same(given, powerRatio(base, exponent + 2))) return 'Αυτός είναι ο αριθμός δύο σκαλιά πιο πάνω. Όταν κατεβαίνω ένα σκαλί, διαιρώ με τη βάση. Ποιος είναι ο διαιρετέος και ποιος ο διαιρέτης;';
  if (same(given, powerRatio(base, -exponent))) return 'Βρήκες τον αντίστροφο του σωστού αριθμού. Σκέψου ποιος είναι ο διαιρετέος και ποιος ο διαιρέτης.';
  return 'Πάρε τον αριθμό από το προηγούμενο σκαλί και διαίρεσέ τον με τη βάση.';
}

export const SIZES = ['Αρνητικός', 'Μηδέν', 'Ανάμεσα στο 0 και στο 1', 'Ίσος με 1', 'Μεγαλύτερος από 1', 'Δεν ορίζεται'];
export function sizeOf(base, exponent) {
  const value = powerRatio({ n: base, d: 1 }, exponent);
  if (!value) return 5;
  if (value.n <= 0) return value.n < 0 ? 0 : 1;
  return value.n < value.d ? 2 : value.n === value.d ? 3 : 4;
}
export function sizeRule(base, exponent) {
  if (base === 0) return exponent > 0 ? 'Κάθε παράγοντας είναι 0, άρα η δύναμη είναι 0.' : exponent === 0 ? 'Εκθέτη 0 δίνουμε μόνο σε βάση διαφορετική από το 0.' : 'Με αρνητικό εκθέτη θα έπρεπε να διαιρέσω με το 0.';
  if (exponent === 0) return 'Η βάση δεν είναι 0 και ο εκθέτης είναι 0, άρα η δύναμη είναι 1.';
  if (base === 1) return 'Το 1 δίνει πάντα 1.';
  const odd = exponent % 2 !== 0;
  if (base < 0 && odd) return `Η βάση είναι αρνητική και ο εκθέτης ${write(exponent)} είναι περιττός, άρα η δύναμη είναι αρνητική.`;
  const sign = base > 0 ? 'Η βάση είναι θετική, άρα και η δύναμη είναι θετική.' : `Η βάση είναι αρνητική, αλλά ο εκθέτης ${write(exponent)} είναι άρτιος, άρα η δύναμη είναι θετική.`;
  if (base === -1) return `${sign} ${exponent > 0 ? 'Όλοι οι παράγοντες είναι −1, άρα βρίσκω 1.' : 'Διαιρώ το 1 με το 1 και βρίσκω 1.'}`;
  return `${sign} ${exponent > 0 ? 'Ο εκθέτης είναι θετικός και βρίσκω αριθμό μεγαλύτερο από 1.' : 'Ο εκθέτης είναι αρνητικός και διαιρώ το 1 με αριθμό μεγαλύτερο από 1.'}`;
}

export const target = (m, n, times) => (times ? m + n : m - n);
/** Null when x is the exponent of the result. */
export function judgeExponent(m, n, times, x) {
  if (x === target(m, n, times)) return null;
  if (x === target(m, n, !times)) return times ? 'Αφαίρεσες τους εκθέτες. Αυτό γίνεται στο πηλίκο.' : 'Πρόσθεσες τους εκθέτες. Αυτό γίνεται στο γινόμενο.';
  if (x === m * n) return 'Πολλαπλασίασες τους εκθέτες. Αυτό γίνεται στη δύναμη δύναμης.';
  if (x === -target(m, n, times)) return 'Έλεγξε το πρόσημο του εκθέτη.';
  return times ? 'Στο γινόμενο κρατώ τη βάση και προσθέτω τους εκθέτες.' : 'Στο πηλίκο κρατώ τη βάση και αφαιρώ τον δεύτερο εκθέτη από τον πρώτο.';
}
export const exponentWork = (m, n, times) => `${write(m)} ${times ? '+' : '−'} ${paren(n)}`;
