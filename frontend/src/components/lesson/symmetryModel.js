export const show = v => String(Math.round(v * 10) / 10).replace('.', ',');
export const cm = v => `${show(v)}\u00a0cm`;
/** The board is a grid of WIDE by HIGH squares with side 1 cm. An axis is a point of it and a direction. */
export const WIDE = 16, HIGH = 9;
const cross = ({ at, along }, [x, y]) => along[0] * (y - at[1]) - along[1] * (x - at[0]);
export const same = (p, q) => p[0] === q[0] && p[1] === q[1];
export const middle = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
export const onAxis = (axis, p) => cross(axis, p) === 0;
export const square = ({ along }, p, q) => along[0] * (q[0] - p[0]) + along[1] * (q[1] - p[1]) === 0;
export function reflect(axis, [x, y]) {
  const [a, b] = axis.along, k = (2 * cross(axis, [x, y])) / (a * a + b * b);
  return [x + k * b, y - k * a];
}

/** The axis in words, for whoever does not see the board. */
export function tellAxis({ at: [x, y], along: [a, b] }) {
  if (a === 0) return `κατακόρυφη ευθεία ε, ${cm(x)} δεξιά από την αριστερή άκρη`;
  if (b === 0) return `οριζόντια ευθεία ε, ${cm(y)} πάνω από την κάτω άκρη`;
  const foot = x - (y * a) / b;
  return `πλάγια ευθεία ε, από το σημείο ${cm(foot)} δεξιά και ${cm(0)} πάνω ως το σημείο ${cm(foot + (HIGH * a) / b)} δεξιά και ${cm(HIGH)} πάνω`;
}
/** Board units. A name stays on the board and off everything in `taken`; it turns as little as it can from where it was wanted. */
export const U = 36, EDGE = 12;
export const at = ([x, y]) => [EDGE + x * U, EDGE + (HIGH - y) * U];
export function nameSpot(p, wanted, taken) {
  const [x, y] = at(p), others = [[0, -28], [28, 0], [-28, 0], [0, 28], [22, -22], [-22, -22], [22, 22], [-22, 22]];
  others.sort((c, d) => d[0] * wanted[0] + d[1] * wanted[1] - c[0] * wanted[0] - c[1] * wanted[1]);
  const free = [wanted, ...others].filter(([a, b]) => x + a >= 18 && x + a <= WIDE * U + 2 * EDGE - 18 && y + b >= 14 && y + b <= HIGH * U + 2 * EDGE - 14);
  return free.find(([a, b]) => taken.every(([u, v]) => Math.hypot(x + a - u, y + b - v) >= 25)) || free[0];
}

const upright = x => ({ at: [x, 0], along: [0, 1] }), level = y => ({ at: [0, y], along: [1, 0] }), slanted = { at: [2, 0], along: [1, 1] };
export const START = [13, 8];
export const FIND = [{ axis: upright(7), A: [4, 6] }, { axis: level(4), A: [5, 7] }, { axis: slanted, A: [9, 7] }, { axis: slanted, A: [5, 7] }];
export function judgeFind({ axis, A }, P) {
  if (same(P, reflect(axis, A))) return null;
  if (onAxis(axis, A)) return 'Πού πέφτει ένα σημείο της ε, αν διπλώσω το χαρτί πάνω στην ε;';
  if (same(P, A)) return 'Το A′ είναι πάνω στο A. Αυτό συμβαίνει μόνο όταν το A ανήκει στην ε.';
  if (!square(axis, A, P)) return 'Το τμήμα AA′ δεν είναι κάθετο στην ε.';
  if (cross(axis, A) * cross(axis, P) > 0) return 'Το τμήμα AA′ είναι κάθετο στην ε, αλλά τα A και A′ είναι από την ίδια μεριά της.';
  return 'Το τμήμα AA′ είναι κάθετο στην ε, αλλά η ε δεν περνά από το μέσο του.';
}
export const explainFind = ({ axis, A }) => (onAxis(axis, A) ? 'Το A είναι σημείο της ε, άρα το συμμετρικό του είναι ο εαυτός του.' : 'Η ε είναι κάθετη στο τμήμα AA′ και περνά από το μέσο του.');

export const REASONS = { yes: 'Είναι συμμετρικά', perp: 'Το AB δεν είναι κάθετο στην ε', mid: 'Η ε δεν περνά από το μέσο του AB' };
export const PAIRS = [
  { axis: upright(8), A: [5, 6], B: [11, 2] },
  { axis: slanted, A: [4, 5], B: [7, 2] },
  { axis: level(4), A: [6, 7], B: [6, 2] },
  { axis: slanted, A: [5, 6], B: [11, 6] },
  { axis: upright(6), A: [2, 3], B: [4, 3] },
  { axis: { at: [6, 4], along: [1, 2] }, A: [4, 5], B: [8, 3] },
];
/** Exactly one of the two conditions fails in every pair that is not symmetric. */
export const reason = ({ axis, A, B }) => (!square(axis, A, B) ? 'perp' : !onAxis(axis, middle(A, B)) ? 'mid' : 'yes');
export function judgePair(pair, answer) {
  const right = reason(pair);
  if (answer === right) return null;
  if (answer === 'yes') return 'Μία από τις δύο συνθήκες δεν ισχύει. Έλεγξε τη γωνία και το μέσο.';
  return answer === 'perp' ? 'Το AB είναι κάθετο στην ε. Έλεγξε και το μέσο του.' : 'Η ε περνά από το μέσο του AB. Έλεγξε και τη γωνία.';
}
export const SAYS = {
  yes: 'Η ε είναι κάθετη στο AB και περνά από το μέσο του.',
  perp: 'Η ε περνά από το μέσο του AB, αλλά δεν είναι κάθετη σε αυτό.',
  mid: 'Η ε είναι κάθετη στην ευθεία AB, αλλά δεν περνά από το μέσο του τμήματος AB.',
};

/** The upright axis x = halves / 2 moves, the triangle stays. */
export const SHAPE = { A: [2, 6], B: [5, 8], C: [5, 2] }, LEFT = 6, RIGHT = 17, FIRST = 15;
export const axisAt = upright;
export const far = (x, name) => Math.abs(x - SHAPE[name][0]);
export const MOVE = [
  { wish: 'το A′ να απέχει 8 cm από το A', want: 6, found: 'Το A απέχει 4 cm από την ε, άρα AA′ = 2 · 4 = 8 cm.', says: x => `Τώρα το A απέχει ${cm(far(x, 'A'))} από την ε και AA′ = ${cm(2 * far(x, 'A'))}.` },
  { wish: 'τα B και C να μείνουν στη θέση τους', want: 5, found: 'Τα B και C είναι σημεία της ε, άρα το καθένα είναι συμμετρικό του εαυτού του.', says: x => `Τώρα το B απέχει ${cm(far(x, 'B'))} από την ε. Ποια σημεία δεν αλλάζουν θέση;` },
  { wish: 'το A′ να πέσει πάνω στην ευθεία BC', want: 3.5, found: 'Η ε περνά από το μέσο του κάθετου τμήματος από το A ως την ευθεία BC. Κόβει το τρίγωνο, και κάθε κομμάτι του περνά στην άλλη μεριά.', says: x => `Τώρα το A′ απέχει ${cm(Math.abs(2 * x - 7))} από την ευθεία BC.` },
  { wish: 'να είναι όλο το τρίγωνο αριστερά από την ε και το AA′ να είναι τριπλάσιο από το BB′', want: 6.5, found: 'Είναι AA′ = 9 cm και BB′ = 3 cm.', says: x => (x <= 5 ? 'Το τρίγωνο δεν είναι ολόκληρο αριστερά από την ε.' : `Τώρα AA′ = ${cm(2 * far(x, 'A'))} και BB′ = ${cm(2 * far(x, 'B'))}.`) },
];
export const judgeMove = (item, x) => (x === item.want ? null : item.says(x));
