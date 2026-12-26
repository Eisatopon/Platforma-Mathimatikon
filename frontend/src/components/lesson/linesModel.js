// Points on a grid [x, y]. A shape is { kind, from, to }: a segment, a ray from `from` through `to`, or a line.
export const KINDS = { segment: 'Ευθύγραμμο τμήμα', ray: 'Ημιευθεία', line: 'Ευθεία' };
const minus = (p, q) => [p[0] - q[0], p[1] - q[1]], cross = (u, v) => u[0] * v[1] - u[1] * v[0], dot = (u, v) => u[0] * v[0] + u[1] * v[1];
/** Which side of the line pq the point is on: -1, 0 (on the line) or 1. */
export const side = (p, q, point) => Math.sign(cross(minus(q, p), minus(point, p)));
export const collinear = (p, q, r) => side(p, q, r) === 0;
/** Null when the point belongs to the shape, else the reason why not. */
export function outside(kind, p, q, point) {
  if (side(p, q, point) !== 0) return 'off';
  const u = minus(q, p), t = dot(minus(point, p), u);
  if (kind !== 'line' && t < 0) return 'before';
  return kind === 'segment' && t > dot(u, u) ? 'after' : null;
}
export const contains = (kind, p, q, point) => outside(kind, p, q, point) === null;
/** The common point of the segment ab and the line pq, when a and b are on different sides. */
export function crossing(a, b, p, q) {
  if (side(p, q, a) * side(p, q, b) >= 0) return null;
  const u = minus(q, p), s = cross(u, minus(a, p)), r = cross(u, minus(b, p)), t = s / (s - r);
  return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
}
/** Two far points, so that the drawing leaves the frame wherever the shape does not end. */
export function ends(kind, p, q, far = 60) {
  const u = minus(q, p), n = Math.hypot(...u), go = (from, k) => [from[0] + (u[0] / n) * k, from[1] + (u[1] / n) * k];
  return [kind === 'line' ? go(p, -far) : p, kind === 'segment' ? q : go(q, far)];
}

export const DRAW = { points: { A: [3, 2], B: [11, 3], K: [4, 7], M: [12, 7], E: [7, 9] }, labels: { A: [-36, -14], B: [16, -14], K: [-36, -14], M: [16, -14], E: [16, -8] }, tasks: [
  { kind: 'ray', from: 'K', to: 'B', text: 'την ημιευθεία KB' },
  { kind: 'segment', from: 'A', to: 'M', text: 'το ευθύγραμμο τμήμα AM' },
  { kind: 'line', from: 'E', to: 'M', text: 'την ευθεία που περνά από τα σημεία E και M' },
  { kind: 'ray', from: 'B', to: 'A', text: 'την ημιευθεία που έχει αρχή το B και περνά από το A' },
  { kind: 'segment', from: 'K', to: 'E', text: 'το σχήμα που έχει άκρα τα σημεία K και E' },
  { kind: 'line', from: 'A', to: 'K', text: 'την ευθεία AK' },
] };
export function judgeDrawing(task, kind, first, second) {
  if (kind !== task.kind) return { segment: 'Το σχήμα που ζητώ σταματά και στα δύο σημεία. Διάλεξε άλλο είδος σχήματος.', ray: 'Το σχήμα που ζητώ έχει αρχή, αλλά δεν έχει τέλος. Διάλεξε άλλο είδος σχήματος.', line: 'Το σχήμα που ζητώ δεν έχει άκρα. Συνεχίζεται και προς τις δύο μεριές. Διάλεξε άλλο είδος σχήματος.' }[task.kind];
  if (first === task.from && second === task.to) return null;
  if (first === task.to && second === task.from) return kind === 'ray' ? 'Τα σημεία είναι σωστά, αλλά η ημιευθεία σου ξεκινά από λάθος σημείο.' : null;
  return 'Το είδος του σχήματος είναι σωστό. Έλεγξε από ποια σημεία περνά.';
}

export const BELONG = { points: { T: [1, 2], A: [3, 3], B: [7, 5], K: [9, 6], M: [13, 8], N: [9, 2] }, line: ['T', 'M'], tasks: [
  { kind: 'ray', from: 'B', to: 'K' }, { kind: 'segment', from: 'A', to: 'K' }, { kind: 'ray', from: 'K', to: 'A' }, { kind: 'line', from: 'B', to: 'M' }, { kind: 'segment', from: 'M', to: 'B' }, { kind: 'ray', from: 'A', to: 'T' },
] };
export const belonging = ({ kind, from, to }, points = BELONG.points) => Object.keys(points).filter(name => contains(kind, points[from], points[to], points[name]));
export function judgeBelonging(task, chosen, points = BELONG.points) {
  const right = belonging(task, points), extra = chosen.find(name => !right.includes(name));
  if (extra) return { off: 'Διάλεξες ένα σημείο που δεν βρίσκεται καν πάνω στην ευθεία.', before: task.kind === 'ray' ? `Διάλεξες ένα σημείο που βρίσκεται πίσω από την αρχή ${task.from}. Η ημιευθεία πηγαίνει μόνο προς τη μία μεριά.` : 'Διάλεξες ένα σημείο που βρίσκεται έξω από τα άκρα του τμήματος.', after: 'Διάλεξες ένα σημείο που βρίσκεται έξω από τα άκρα του τμήματος.' }[outside(task.kind, points[task.from], points[task.to], points[extra])];
  const missing = right.filter(name => !chosen.includes(name));
  if (!missing.length) return null;
  if (task.kind !== 'segment' && missing.some(name => name !== task.from && name !== task.to && contains('segment', points[task.from], points[task.to], points[name]))) return `Λείπει κάποιο σημείο. Κοίταξε και ανάμεσα στα σημεία ${task.from} και ${task.to}.`;
  if (missing.some(name => name === task.from || name === task.to)) return { segment: 'Λείπει κάποιο σημείο. Σκέψου αν τα άκρα ανήκουν στο τμήμα.', ray: 'Λείπει κάποιο σημείο. Σκέψου αν η αρχή ανήκει στην ημιευθεία και από ποιο σημείο περνά.', line: 'Λείπει κάποιο σημείο. Τα σημεία που ονομάζουν την ευθεία βρίσκονται πάνω της.' }[task.kind];
  return { segment: 'Λείπει κάποιο σημείο. Κοίταξε όλα όσα βρίσκονται ανάμεσα στα άκρα.', ray: 'Λείπει κάποιο σημείο. Η ημιευθεία συνεχίζεται και πέρα από το δεύτερο γράμμα.', line: 'Λείπει κάποιο σημείο. Η ευθεία συνεχίζεται και προς τις δύο μεριές.' }[task.kind];
}

export const HALVES = [
  { line: [[2, 9], [12, 1]], label: [12.4, 1.4], points: { A: [3, 3], B: [7, 3], K: [11, 6], M: [8, 1], N: [6, 8] } },
  { line: [[1, 3], [13, 6]], label: [13.8, 5.2], points: { A: [2, 7], B: [5, 2], K: [9, 8], M: [11, 3], N: [12, 7] } },
  { line: [[5, 1], [8, 9]], label: [8.4, 9], points: { A: [12, 2], B: [3, 4], K: [10, 7], M: [4, 9], N: [6.5, 5] } },
];
export const together = ({ line, points }) => Object.keys(points).filter(name => name !== 'A' && side(...line, points[name]) === side(...line, points.A));
export function judgeHalves(item, chosen) {
  const right = together(item), extra = chosen.find(name => !right.includes(name));
  if (extra) return side(...item.line, item.points[extra]) === 0 ? 'Διάλεξες ένα σημείο που βρίσκεται πάνω στην ε. Αυτό δεν είναι ούτε από τη μία μεριά ούτε από την άλλη.' : 'Διάλεξες ένα σημείο που βρίσκεται στο άλλο ημιεπίπεδο. Αν το ενώσεις με το A, το τμήμα θα συναντήσει την ε.';
  return right.length === chosen.length ? null : 'Λείπει κάποιο σημείο. Σκέψου ποια άλλα σημεία ενώνονται με το A, χωρίς το τμήμα να συναντήσει την ε.';
}
