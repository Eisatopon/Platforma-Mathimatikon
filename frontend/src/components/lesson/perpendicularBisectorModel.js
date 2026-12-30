export const show = v => String(Math.round(v * 10) / 10).replace('.', ',');

/** Two circles with centres A and B, `AB` centimetres apart, and whole radii [a, b]. */
export const LEAST = 2, LARGEST = 7, START = [3, 5];
/** What the common points K and L look like: how many, how far along AB the line KL cuts and how high K is. */
export function meet(AB, [a, b]) {
  const count = a + b < AB || Math.abs(a - b) > AB ? 0 : a + b === AB || Math.abs(a - b) === AB ? 1 : 2;
  const along = (AB * AB + a * a - b * b) / (2 * AB);
  return { count, along, high: count === 2 ? Math.sqrt(a * a - along * along) : 0 };
}
export const COMPASS = [
  { AB: 6, wish: 'η ευθεία KL να είναι η μεσοκάθετος του AB', goal: 'middle', found: 'Οι δύο ακτίνες είναι ίσες, άρα KA = KB και LA = LB. Τα K και L είναι σημεία της μεσοκαθέτου.' },
  { AB: 7, wish: 'η ευθεία KL να είναι η μεσοκάθετος του AB και το K να απέχει 5 cm από το B', goal: 'middle', reach: 5, found: 'Είναι KB = 5 cm. Για να είναι το K πάνω στη μεσοκάθετο, πρέπει και KA = 5 cm.' },
  { AB: 8, wish: 'η ευθεία KL να κόβει το τμήμα AB πιο κοντά στο A παρά στο B', goal: 'nearA', found: 'Η ακτίνα του κύκλου με κέντρο το A είναι μικρότερη, άρα KA < KB και LA < LB. Τα K και L βρίσκονται από τη μεριά του A.' },
];
export function judgeCompass({ AB, goal, reach }, radii) {
  const { count, along } = meet(AB, radii);
  if (count === 0) return 'Οι κύκλοι δεν έχουν κοινό σημείο, άρα δεν υπάρχουν τα K και L.';
  if (count === 1) return 'Οι κύκλοι έχουν ένα μόνο κοινό σημείο. Για την ευθεία KL χρειάζονται δύο.';
  const where = along < 0 || along > AB ? 'Η KL είναι κάθετη στην ευθεία AB, αλλά δεν συναντά το τμήμα AB.' : `Η KL είναι κάθετη στο AB και το κόβει σε σημείο που απέχει ${Number.isInteger(along * 10) ? '' : 'περίπου '}${show(along)} cm από το A και ${show(AB - Math.round(along * 10) / 10)} cm από το B.`;
  if (goal === 'nearA') return along > 0 && along < AB / 2 ? null : where;
  if (radii[0] !== radii[1]) return where;
  return reach && radii[1] !== reach ? `Η KL είναι η μεσοκάθετος, αλλά το K απέχει ${radii[1]} cm από το B.` : null;
}

/** M walks on a path of straight pieces; `stops` says in how many equal steps each piece is walked. */
export const LINES = [
  { A: [-4, -1], B: [2, -3], path: [[-7, 4.5], [7, -2.5]], stops: [28], start: 4, name: 'της ευθείας δ', found: 'Η δ τέμνει τη μεσοκάθετο σε ένα σημείο. Μόνο αυτό ισαπέχει από τα A και B.' },
  { A: [-4, 2], B: [2, 4], path: [[0.8, 4.6], [3.8, -4.4]], stops: [30], start: 14, name: 'της ευθείας δ', found: 'Η δ είναι παράλληλη στη μεσοκάθετο. Όλα τα σημεία της βρίσκονται από τη μεριά του B.' },
  { A: [-5.5, 0.5], B: [5.5, 0.5], path: [[-4, -3], [6, -3], [-2, 4], [-4, -3]], stops: [10, 8, 7], start: 1, name: 'των πλευρών του τριγώνου', found: 'Η μεσοκάθετος κόβει δύο πλευρές του τριγώνου, την καθεμία σε ένα σημείο.' },
  { A: [-2, 3], B: [4, 1], path: [[-1, -4], [1.9, 4.7]], stops: [29], start: 6, name: 'της ευθείας δ', found: 'Η δ είναι η ίδια η μεσοκάθετος του AB. Κάθε σημείο της ισαπέχει από τα A και B.' },
];
export const HOW_MANY = { none: 'Κανένα', one: 'Ένα', two: 'Δύο', all: 'Άπειρα' };
export const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
export const steps = ({ stops }) => stops.reduce((a, b) => a + b, 0);
export function placeOn({ path, stops }, step) {
  let i = 0, left = step;
  while (left > stops[i]) { left -= stops[i]; i += 1; }
  return path[i].map((v, k) => v + ((path[i + 1][k] - v) * left) / stops[i]);
}
/** MA² − MB² changes evenly along a line; it is zero exactly on the perpendicular bisector. */
const lead = ({ A, B }, M) => { const d = (M[0] - A[0]) ** 2 + (M[1] - A[1]) ** 2 - (M[0] - B[0]) ** 2 - (M[1] - B[1]) ** 2; return Math.abs(d) < 1e-9 ? 0 : d; };
export function equalPoints(item) {
  const values = item.path.map(p => lead(item, p));
  if (values.every(v => v === 0)) return 'all';
  return item.path.slice(1).flatMap((q, i) => { const [u, v] = [values[i], values[i + 1]], t = u / (u - v), p = item.path[i]; return u * v < 0 ? [p.map((c, k) => c + (q[k] - c) * t)] : []; });
}
export const countOf = item => { const points = equalPoints(item); return points === 'all' ? 'all' : ['none', 'one', 'two'][points.length]; };
export function judgeLine(item, answer) {
  const right = countOf(item), order = Object.keys(HOW_MANY);
  if (answer === right) return null;
  return order.indexOf(answer) < order.indexOf(right) ? 'Υπάρχουν περισσότερα. Πήγαινε το M από τη μια άκρη ως την άλλη και σύγκρινε συνέχεια τα MA και MB.' : 'Δεν είναι τόσα. Πήγαινε το M από τη μια άκρη ως την άλλη και δες πού γίνονται ίσα τα MA και MB.';
}
/** Two far points of the perpendicular bisector of PQ. */
export function bisector(P, Q, reach = 40) {
  const [mx, my] = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], n = far(P, Q), u = [-(Q[1] - P[1]) / n, (Q[0] - P[0]) / n];
  return [-reach, reach].map(t => [mx + u[0] * t, my + u[1] * t]);
}

/** Three points on a board of dots; P must be a dot with PA = PB = PC. */
export const WIDE = 10, HIGH = 8;
export const THREE = [
  { points: { A: [2, 0], B: [9, 1], C: [2, 8] }, found: 'Το P είναι το κοινό σημείο των μεσοκαθέτων. Ο κύκλος με κέντρο το P και ακτίνα PA περνά και από τα τρία σημεία.' },
  { points: { A: [1, 2], B: [5, 0], C: [8, 1] }, found: 'Το P ισαπέχει από τα τρία σημεία, αλλά βρίσκεται έξω από το τρίγωνο ABC.' },
  { points: { A: [1, 1], B: [4, 3], C: [7, 5] }, found: 'Τα A, B και C είναι συνευθειακά. Οι μεσοκάθετοι είναι κάθετες στην ίδια ευθεία, άρα είναι παράλληλες και δεν έχουν κοινό σημείο.' },
];
const square = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
export function centreOf({ points: { A, B, C } }) {
  for (let x = 0; x <= WIDE; x += 1) for (let y = 0; y <= HIGH; y += 1) { const P = [x, y]; if (square(P, A) === square(P, B) && square(P, B) === square(P, C)) return P; }
  return null;
}
export const NONE = 'none';
export function judgeThree(item, answer) {
  const { A, B, C } = item.points, centre = centreOf(item);
  if (answer === NONE) return centre === null ? null : 'Υπάρχει τέτοιο σημείο. Βρες πρώτα σημεία που ισαπέχουν από το A και το B.';
  const [a, b, c] = [A, B, C].map(q => square(answer, q));
  if (a === b && b === c) return null;
  for (const [u, v, w, names] of [[a, b, c, 'ABC'], [b, c, a, 'BCA'], [a, c, b, 'ACB']]) if (u === v) return `Είναι P${names[0]} = P${names[1]}, άρα το P είναι πάνω στη μεσοκάθετο του ${names[0]}${names[1]}. Όμως το P${names[2]} είναι ${w > u ? 'μεγαλύτερο' : 'μικρότερο'}.`;
  const order = [['PA', a], ['PB', b], ['PC', c]].sort((p, q) => p[1] - q[1]).map(p => p[0]).join(' < ');
  return `Είναι ${order}. Οι τρεις αποστάσεις είναι διαφορετικές.`;
}
