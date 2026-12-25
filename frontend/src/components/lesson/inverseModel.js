import { fraction, same, text } from './equationModel';

export const AREAS = [6, 8, 10];

/** y = area / x, for whole numbers. `twice` is the y of the double x. */
export const onCurve = (area, x) => ({ y: text(fraction(BigInt(area), BigInt(x))), twice: text(fraction(BigInt(area), BigInt(2 * x))) });

/** The curve x·y = area inside a 10 by 10 grid, as short segments. */
export function curve(area, pieces = 60) {
  const first = area / 10, at = i => { const x = first * (10 / first) ** (i / pieces); return [x, area / x]; };
  return Array.from({ length: pieces }, (_, i) => ({ from: at(i), to: at(i + 1) }));
}

/** Three columns of x and y in BigInt thousandths: which quantity stays the same? */
export function checkColumns(xs, ys) {
  const all = values => values.every(v => same(v, values[0])), products = xs.map((x, i) => fraction(x * ys[i], 1000000n)), ratios = xs.map((x, i) => fraction(ys[i], x)), sums = xs.map((x, i) => fraction(x + ys[i], 1000n));
  const kind = xs.every(x => x === xs[0]) ? 'oneX' : new Set(xs).size < 3 && xs.some((x, i) => xs.some((other, k) => x === other && ys[i] !== ys[k])) ? 'clash' : all(products) ? 'inverse' : all(ratios) ? 'proportional' : all(sums) ? 'sum' : 'none';
  return { kind, products: products.map(text), agree: products.map((p, i) => products.some((other, k) => k !== i && same(p, other))), ratio: text(ratios[0]), sum: text(sums[0]) };
}

export const CHOICES = [['inverse', 'Αντιστρόφως ανάλογα'], ['proportional', 'Ανάλογα'], ['none', 'Τίποτα από τα δύο']];
export const PAIRS = [
  { pair: 'Ένα λαχείο κερδίζει 600 €. Οι τυχεροί μοιράζονται εξίσου το ποσό. Τα ποσά: πόσοι είναι οι τυχεροί και πόσα ευρώ παίρνει ο καθένας.', kind: 'inverse', why: 'Το γινόμενο είναι πάντα 600. Οι 2 παίρνουν από 300 € και οι 4 από 150 €.' },
  { pair: 'Ένα ντους τρέχει με σταθερή ροή. Τα ποσά: πόσα λεπτά είναι ανοιχτό και πόσα λίτρα νερό ξοδεύει.', kind: 'proportional', why: 'Κάθε λεπτό ξοδεύει τα ίδια λίτρα. Σε διπλάσια λεπτά ξοδεύει διπλάσιο νερό.' },
  { pair: 'Ένα ορθογώνιο έχει περίμετρο 20 m. Τα ποσά: το μήκος και το πλάτος του.', kind: 'none', why: 'Μένει ίδιο το άθροισμα, 10 m, όχι το γινόμενο. Με μήκος 9 m το πλάτος είναι 1 m, αλλά με μήκος 6 m είναι 4 m.' },
  { pair: 'Ένα ορθογώνιο έχει εμβαδόν 48 m². Τα ποσά: το μήκος και το πλάτος του.', kind: 'inverse', why: 'Το γινόμενο είναι πάντα 48. Με μήκος 12 m το πλάτος είναι 4 m και με μήκος 24 m είναι 2 m.' },
  { pair: 'Ένα πλοίο ταξιδεύει ακριβώς 2 ώρες με σταθερή ταχύτητα. Τα ποσά: η ταχύτητα και η απόσταση που διανύει.', kind: 'proportional', why: 'Εδώ μένει σταθερός ο χρόνος, όχι η απόσταση. Με διπλάσια ταχύτητα διανύει διπλάσια απόσταση.' },
  { pair: 'Ίδιες θεριστικές μηχανές, με τον ίδιο ρυθμό, θερίζουν ένα χωράφι. Τα ποσά: πόσες είναι οι μηχανές και πόσες ώρες χρειάζονται.', kind: 'inverse', why: 'Το χωράφι είναι το ίδιο. Οι διπλάσιες μηχανές χρειάζονται τις μισές ώρες.' },
  { pair: 'Το τηλέφωνο φορτίζει και η ένδειξη ανεβαίνει ως το 100%. Τα ποσά: το ποσοστό που έχει φορτίσει και το ποσοστό που λείπει.', kind: 'none', why: 'Μένει ίδιο το άθροισμα, 100%. Στο 20% λείπει 80%, αλλά στο 40% λείπει 60% και όχι το μισό, 40%.' },
  { pair: 'Ένας διάδρομος έχει μήκος 60 m και τον περπατώ με ίσα βήματα. Τα ποσά: το μήκος κάθε βήματος και το πλήθος των βημάτων.', kind: 'inverse', why: 'Το γινόμενο είναι πάντα 60 m. Με βήμα 0,5 m κάνω 120 βήματα και με βήμα 1 m κάνω 60.' },
];
