import { move } from './adjacentAngleModel';

export const show = v => String(Math.round(v * 10) / 10).replace('.', ',');
export const convex = size => Math.min(size, 360 - size);

/** Arc 1 goes from A to B counter-clockwise and arc 2 is the rest of the circle. `size` is arc 1 in degrees. */
export const STEP = 5, LEAST = 4, MOST = 68, START = 18;
export const MAKE = [
  { arc: 1, want: 160, wish: 'το τόξο 1 να είναι 160°' },
  { arc: 1, want: 230, wish: 'το τόξο 1 να είναι 230°' },
  { arc: 2, want: 310, wish: 'το τόξο 2 να είναι 310°' },
  { arc: 1, want: 60, wish: 'το τόξο 2 να είναι πενταπλάσιο από το τόξο 1', note: ' Το τόξο 2 πρέπει να είναι 5 φορές το τόξο 1. Πόσα τόξα ίσα με το τόξο 1 χωρούν τότε σε όλον τον κύκλο;' },
];
export const goal = ({ arc, want }) => (arc === 1 ? want : 360 - want);
export function judgeMake(item, size) {
  if (size === goal(item)) return null;
  if (size === 360 - goal(item)) return 'Τα δύο μέτρα είναι σωστά, αλλά μπερδεύτηκαν τα τόξα. Κοίτα ξανά ποιο είναι το 1 και ποιο το 2.';
  const { note = '' } = item;
  if (size === 180) return `Το A και το B είναι τώρα άκρα διαμέτρου. Κάθε τόξο είναι 180°.${note}`;
  return `Η κυρτή γωνία AOB είναι τώρα ${convex(size)}°. Τόσο είναι το μικρό τόξο. Το άλλο είναι 360° − ${convex(size)}° = ${360 - convex(size)}°.${note}`;
}
export const explainMake = item => { const c = convex(goal(item)); return `Το τόξο 1 είναι ${goal(item)}° και το τόξο 2 είναι ${360 - goal(item)}°. Η κυρτή γωνία AOB είναι ${c}°, όσο το μικρό τόξο.`; };

/** `vertex` is [distance from O in radii, direction]. The marked angle is `size` degrees. The coloured arc goes from `arc[0]` counter-clockwise by `arc[1]`. */
export const READ = [
  { vertex: [0, 0], points: [20, 95], size: 75, arc: [20, 75] },
  { vertex: [0, 0], points: [100, 240], size: 140, tag: 88, arc: [240, 220] },
  { vertex: [1, 200], points: [-30, 70], size: 50, arc: [-30, 100] },
  { vertex: [0, 0], points: [-20, 90], size: 250, reflex: true, tag: 88, arc: [-20, 110] },
  { vertex: [0.45, 240], points: [3.2, 116.8], size: 80, tag: 112, arc: [3.2, 113.6] },
];
export const isCentral = item => item.vertex[0] === 0;
export const NOT = 'Η γωνία δεν είναι επίκεντρη';
export const choices = ({ size }) => [size, 360 - size, Math.abs(180 - size)].sort((a, b) => a - b).map(v => `${v}°`).concat(NOT);
export const answerOf = item => (isCentral(item) ? `${item.arc[1]}°` : NOT);
export function judgeRead(item, answer) {
  if (answer === answerOf(item)) return null;
  if (!isCentral(item)) return 'Κοίτα πού βρίσκεται η κορυφή της γωνίας. Είναι το κέντρο O;';
  if (answer === NOT) return 'Η κορυφή της γωνίας είναι το κέντρο O, άρα η γωνία είναι επίκεντρη.';
  if (answer === `${item.size}°`) return 'Τόσο είναι το τόξο που βρίσκεται μέσα στη σημειωμένη γωνία. Δες ποιο τόξο είναι το πορτοκαλί.';
  return `Τα δύο τόξα μαζί είναι ολόκληρος ο κύκλος, δηλαδή 360°. Το ένα είναι ${item.size}°, όσο η σημειωμένη γωνία. Είναι αυτό το πορτοκαλί;`;
}
export const explainRead = item => (!isCentral(item) ? 'Η κορυφή της γωνίας δεν είναι το κέντρο O. Το μέτρο της δεν μου λέει αμέσως πόσο είναι το τόξο.'
  : item.arc[1] === item.size ? `Το πορτοκαλί τόξο είναι το αντίστοιχο της γωνίας, άρα είναι και αυτό ${item.size}°.`
    : `Το πορτοκαλί τόξο είναι το άλλο τόξο με τα ίδια άκρα: 360° − ${item.size}° = ${360 - item.size}°.`);
/** Direction from the vertex to a point of the circle, in degrees. */
export function sight({ vertex: [far, dir] }, point) {
  const [x, y] = move([0, 0], dir, far), [u, v] = move([0, 0], point, 1);
  return (Math.atan2(y - v, u - x) * 180) / Math.PI;
}

/** The circle is cut in `n` equal arcs and `k` of them are coloured. */
export const FEWEST = 2, MANY = 12;
export const PARTS = [225, 144, 200, 252];
export const total = (n, k) => (360 * k) / n;
export function judgeParts(want, n, k) {
  if (total(n, k) === want) return null;
  const about = 360 % n ? 'περίπου ' : '';
  return `Κάθε μέρος είναι 360° : ${n} = ${about}${show(360 / n)}° και το χρωματισμένο τόξο είναι ${about}${show(total(n, k))}°.`;
}
export const explainParts = (n, k) => `Κάθε μέρος είναι 360° : ${n} = ${show(360 / n)}°. ${k === 1 ? 'Χρωματισμένο είναι ένα μέρος' : `Τα ${k} μέρη μαζί είναι ${k} · ${show(360 / n)}° = ${show(total(n, k))}°`}, δηλαδή τα ${k}/${n} του κύκλου.`;
