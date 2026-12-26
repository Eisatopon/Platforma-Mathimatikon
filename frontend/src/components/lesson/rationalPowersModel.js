import { paren } from './rationalDivisionModel';
import { write } from './rationalModel';

export const SIGNS = ['Αρνητικό', 'Μηδέν', 'Θετικό'];
/** With brackets the base is the negative number itself; without them the sign waits outside. */
export const powerValue = (base, exponent, brackets) => (base < 0 && !brackets ? -((-base) ** exponent) : base ** exponent) + 0;
export const signOf = value => Math.sign(value) + 1;
export function powerRule(base, exponent, brackets) {
  if (base === 0) return 'Κάθε παράγοντας είναι 0, άρα και το αποτέλεσμα είναι 0.';
  if (base > 0) return 'Η βάση είναι θετική, άρα και η δύναμη είναι θετική.';
  if (!brackets) return `Δεν υπάρχει παρένθεση, άρα ο εκθέτης ανήκει μόνο στο ${-base}. Το πρόσημο μένει μπροστά και το αποτέλεσμα είναι αρνητικό.`;
  return `Η βάση είναι το ${write(base)} και ο εκθέτης ${exponent} είναι ${exponent % 2 ? 'περιττός, άρα η δύναμη είναι αρνητική' : 'άρτιος, άρα η δύναμη είναι θετική'}.`;
}
export function productOf(base, exponent, brackets) {
  if (exponent === 1) return null;
  const outside = base < 0 && !brackets, factors = Array(exponent).fill(paren(outside ? -base : base)).join(' · ');
  return outside ? `−(${factors})` : factors;
}

/** An expression is a list of strings and [base, exponent] powers; [[b, m], n] is a power of a power. */
const p = (base, exponent) => [base, exponent];
export const NONE = 'Κανένας κανόνας δεν ταιριάζει';
export const RULES = [
  { expression: [p(4, 2), ' · ', p(4, 6)], options: [
    { power: p(4, 12), why: 'Εδώ οι εκθέτες πολλαπλασιάστηκαν. Πόσους παράγοντες ίσους με 4 έχουν οι δύο δυνάμεις μαζί;' },
    { power: p(4, 8), right: true, why: 'Έχω 2 και άλλους 6 παράγοντες ίσους με 4, δηλαδή 8.' },
    { power: p(16, 8), why: 'Εδώ πολλαπλασιάστηκαν και οι βάσεις. Οι παράγοντες όμως είναι ίσοι με 4 και όχι με 16.' }, { none: true, why: 'Οι δύο δυνάμεις έχουν ίδια βάση και πολλαπλασιάζονται. Υπάρχει κανόνας για αυτό.' }] },
  { expression: [p(-3, 9), ' : ', p(-3, 2)], options: [
    { power: p(-3, 7), right: true, why: 'Από τους 9 παράγοντες ίσους με −3 απλοποιώ τους 2 και μένουν 7.' },
    { power: p(-3, 11), why: 'Εδώ οι εκθέτες προστέθηκαν. Αυτό γίνεται στο γινόμενο.' },
    { power: p(1, 7), why: 'Εδώ διαιρέθηκαν και οι βάσεις. Οι παράγοντες που μένουν όμως είναι ίσοι με −3.' }, { none: true, why: 'Οι δύο δυνάμεις έχουν ίδια βάση και διαιρούνται. Υπάρχει κανόνας για αυτό.' }] },
  { expression: [p(6, 2), ' + ', p(6, 5)], options: [
    { power: p(6, 7), why: 'Οι εκθέτες προστίθενται στο γινόμενο. Εδώ έχω άθροισμα.' },
    { power: p(12, 7), why: 'Είναι 6² + 6⁵ = 36 + 7.776 = 7.812. Το 12⁷ είναι πολύ μεγαλύτερο.' },
    { power: p(6, 10), why: 'Οι εκθέτες πολλαπλασιάζονται στη δύναμη δύναμης. Εδώ έχω άθροισμα.' }, { none: true, right: true, why: 'Για την πρόσθεση δυνάμεων δεν έχω κανόνα. Υπολογίζω κάθε δύναμη: 36 + 7.776 = 7.812.' }] },
  { expression: [[p(10, 4), 3]], options: [
    { power: p(10, 7), why: 'Εδώ οι εκθέτες προστέθηκαν. Γράψε την παράσταση ως γινόμενο τριών ίσων δυνάμεων.' },
    { power: p(10, 64), why: 'Εδώ υπολογίστηκε το 4³. Γράψε την παράσταση ως γινόμενο τριών ίσων δυνάμεων.' },
    { power: p(10, 12), right: true, why: 'Έχω 3 ομάδες με 4 παράγοντες ίσους με 10 η καθεμία, δηλαδή 12.' }, { none: true, why: 'Μια δύναμη υψώνεται σε άλλον εκθέτη. Υπάρχει κανόνας για αυτό.' }] },
  { expression: [p(3, 5), ' · ', p(4, 5)], options: [
    { power: p(12, 10), why: 'Οι βάσεις σωστά πολλαπλασιάστηκαν, αλλά προστέθηκαν και οι εκθέτες. Πόσα ζευγάρια 3 · 4 φτιάχνω;' },
    { power: p(12, 5), right: true, why: 'Οι εκθέτες είναι ίδιοι. Φτιάχνω 5 ζευγάρια 3 · 4 = 12.' },
    { power: p(7, 5), why: 'Εδώ προστέθηκαν οι βάσεις. Οι δυνάμεις όμως πολλαπλασιάζονται.' }, { none: true, why: 'Οι βάσεις είναι διαφορετικές, αλλά οι εκθέτες είναι ίδιοι. Υπάρχει κανόνας για αυτό.' }] },
  { expression: [p(-20, 4), ' : ', p(5, 4)], options: [
    { power: p(-4, 4), right: true, why: 'Οι εκθέτες είναι ίδιοι, άρα διαιρώ τις βάσεις: (−20) : 5 = −4.' },
    { power: p(-4, 8), why: 'Οι βάσεις σωστά διαιρέθηκαν, αλλά προστέθηκαν οι εκθέτες. Ο εκθέτης μένει ίδιος.' },
    { power: p(-15, 4), why: 'Εδώ προστέθηκαν οι βάσεις. Οι δυνάμεις όμως διαιρούνται.' }, { none: true, why: 'Οι βάσεις είναι διαφορετικές, αλλά οι εκθέτες είναι ίδιοι. Υπάρχει κανόνας για αυτό.' }] },
];

export const STEPS = 5;
/** Null when the number of triangles after `step` steps is right, else a hint without the number. */
export function judgeTriangles(step, count) {
  if (count === 3 ** step) return null;
  if (step > 1 && count === 3 ** (step - 1)) return 'Τόσα τρίγωνα βλέπεις τώρα στην εικόνα. Πόσα θα γίνουν στο επόμενο βήμα;';
  if (step > 1 && count === 3 * step) return `Υπολόγισες το 3 · ${step}. Σε κάθε βήμα όμως τριπλασιάζονται όλα τα τρίγωνα που υπάρχουν.`;
  if (count === 4 ** step) return 'Κάθε τρίγωνο χωρίζεται σε 4, αλλά το μεσαίο φεύγει. Πόσα μένουν;';
  return 'Μέτρησε τα χρωματιστά τρίγωνα της εικόνας. Πόσα γίνεται το καθένα στο επόμενο βήμα;';
}
/** The coloured triangles as [x, y, side]: (x, y) is the left end of the base, the height equals the side. */
export function triangles(step, x = 0, y = 1, side = 1) {
  if (step === 0) return [[x, y, side]];
  const half = side / 2;
  return [...triangles(step - 1, x, y, half), ...triangles(step - 1, x + half, y, half), ...triangles(step - 1, x + half / 2, y - half, half)];
}
