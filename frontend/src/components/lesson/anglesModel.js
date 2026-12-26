import { contains, side } from './linesModel';

/** Where the point is for the convex angle with vertex O and sides through x and y: 'in', 'side' or 'out'. */
export function place(O, x, y, point) {
  if (contains('ray', O, x, point) || contains('ray', O, y, point)) return 'side';
  return side(O, x, point) === side(O, x, y) && side(O, y, point) === side(O, y, x) ? 'in' : 'out';
}
export const ANGLES = [
  { O: [2, 2], x: [12, 3], y: [6, 9], tags: [[-34, 26], [-4, 36], [-34, 12]], points: { A: [6, 5], B: [2, 7], K: [9, 1], M: [11, 7], N: [7, 2.5] } },
  { O: [13, 8], x: [9, 7], y: [10, 4], tags: [[12, -10], [-4, -18], [18, 18]], points: { A: [2, 2], B: [4, 8], K: [8.5, 5], M: [12, 3], N: [5, 6] } },
  { O: [7, 5], x: [13, 7], y: [10, 1], reflex: true, tags: [[-44, 10], [-4, 38], [20, 6]], labels: { N: [-38, 26] }, points: { A: [12, 3.5], B: [3, 8], K: [4, 2], M: [9.5, 8.5], N: [8.5, 3] } },
];
export const inside = ({ O, x, y, reflex, points }) => Object.keys(points).filter(name => place(O, x, y, points[name]) === (reflex ? 'out' : 'in'));
export function judgeAngle(item, chosen) {
  const right = inside(item), extra = chosen.find(name => !right.includes(name));
  if (extra) return place(item.O, item.x, item.y, item.points[extra]) === 'side' ? 'Διάλεξες ένα σημείο που βρίσκεται πάνω σε μια πλευρά ή στη συνέχειά της πέρα από το σχέδιο. Οι πλευρές δεν ανήκουν στο εσωτερικό.' : 'Διάλεξες ένα σημείο που βρίσκεται μέσα στην άλλη γωνία. Κοίταξε ποια γωνία δείχνει το τόξο.';
  return right.length === chosen.length ? null : item.reflex ? 'Λείπει κάποιο σημείο. Ακολούθησε το τόξο από τη μία πλευρά ως την άλλη και κοίταξε γύρω από το O.' : !right.filter(name => !chosen.includes(name)).some(name => side(item.x, item.y, item.points[name]) !== side(item.x, item.y, item.O)) ? 'Λείπει κάποιο σημείο. Κοίταξε ένα ένα τα υπόλοιπα: είναι ανάμεσα στις δύο πλευρές;' : 'Λείπει κάποιο σημείο. Θυμήσου ότι οι πλευρές είναι ημιευθείες και συνεχίζονται πέρα από το σχέδιο.';
}

export const FIGURES = [
  { A: [2, 2], B: [11, 1], K: [13, 7], M: [5, 8.5] },
  { A: [2, 1], B: [7, 8.5], K: [12, 1], M: [7, 3.5] },
  { A: [3, 3], B: [8, 1], K: [13, 4], M: [10, 8.5], N: [4, 8] },
  { A: [2, 1.5], B: [12, 2], K: [13, 8], M: [8, 6.5], N: [3, 8.5] },
];
export const sidesOf = figure => { const names = Object.keys(figure); return names.map((name, i) => [name, names[(i + 1) % names.length]]); };
/** The sides whose extension leaves vertices on both sides of it. */
export const splitting = figure => sidesOf(figure).filter(([p, q]) => { const signs = Object.values(figure).map(point => side(figure[p], figure[q], point)); return signs.includes(1) && signs.includes(-1); });
export function judgeConvex(figure, answer) {
  const convex = splitting(figure).length === 0;
  if (convex === (answer === 'convex')) return null;
  return convex ? 'Προέκτεινε μία μία όλες τις πλευρές. Βρίσκεις κάποια που να αφήνει μέρη του σχήματος και στις δύο μεριές της;' : 'Υπάρχει πλευρά που η προέκτασή της αφήνει μέρη του σχήματος και στις δύο μεριές της. Προέκτεινέ τες μία μία, για να τη βρεις.';
}

/** Moves the figure so that its frame starts at [0, 0]. */
export const settle = figure => { const x = Math.min(...figure.map(p => p[0])), y = Math.min(...figure.map(p => p[1])); return figure.map(p => [p[0] - x, p[1] - y]); };
export const turn = figure => settle(figure.map(([x, y]) => [y, -x]));
export const flip = figure => settle(figure.map(([x, y]) => [-x, y]));
export const coincide = (a, b) => [a, b].map(figure => figure.map(String).sort().join(' ')).reduce((p, q) => p === q);
const KITE = [[0, 0], [4, 0], [3, 3], [0, 2]];
export const PAIRS = [
  { first: [[0, 0], [2, 0], [2, 1], [1, 1], [1, 3], [0, 3]], second: [[0, 0], [1, 0], [1, 1], [3, 1], [3, 2], [0, 2]] },
  { first: [[0, 0], [5, 0], [1, 3]], second: [[0, 0], [5, 0], [4, 3]] },
  { first: [[0, 0], [3, 0], [3, 1], [1, 1], [1, 3], [0, 3]], second: [[0, 0], [4, 0], [4, 1], [1, 1], [1, 2], [0, 2]], why: 'Έχουν το ίδιο εμβαδόν και την ίδια περίμετρο, αλλά δεν συμπίπτουν σε καμία θέση.' },
  { first: [[0, 0], [3, 0], [5, 2], [2, 2]], second: [[0, 0], [3, 0], [3, 2], [0, 2]], why: 'Έχουν το ίδιο εμβαδόν, αλλά δεν συμπίπτουν σε καμία θέση.' },
  { first: KITE, second: flip(turn(KITE)) },
];
/** Every position that turning and flipping can give. */
export const positions = figure => [figure, flip(figure)].flatMap(start => [0, 1, 2, 3].map(n => { let now = start; for (let i = 0; i < n; i++) now = turn(now); return now; }));
export const equal = ({ first, second }) => positions(first).some(figure => coincide(figure, second));
export function judgePair(pair, answer, together) {
  const same = equal(pair);
  if (answer === 'equal') return !same ? 'Δοκίμασε όλες τις θέσεις, με στρίψιμο και με αναποδογύρισμα. Συμπίπτουν σε κάποια;' : together ? null : 'Δείξε το και στο σχέδιο: κάνε τα δύο σχήματα να συμπέσουν ακριβώς.';
  if (same && together) return 'Κοίταξε το σχέδιο: τα δύο σχήματα συμπίπτουν ακριβώς. Τι σημαίνει αυτό;';
  return same ? 'Υπάρχει μια θέση στην οποία συμπίπτουν. Δοκίμασε να στρίψεις και να αναποδογυρίσεις το πρώτο.' : null;
}
