import { move } from './adjacentAngleModel';

export const show = v => String(Math.round(v * 10) / 10).replace('.', ',');

/** Points are kept as [turns, halves]: `turns` of 15 degrees and `halves` of a centimetre from the centre O. */
export const TURN = 15, DIRECTIONS = 24, FAR = 12, NEEDED = 6;
export const COLLECT = [
  { least: 4.5, most: 4.5, wish: 'απέχουν ακριβώς 4,5 cm από το O', found: 'Όλα τα σημεία που απέχουν 4,5 cm από το O σχηματίζουν τον κύκλο με κέντρο το O και ακτίνα 4,5 cm.' },
  { least: 0, most: 3, wish: 'απέχουν το πολύ 3 cm από το O', found: 'Όλα τα σημεία που απέχουν το πολύ 3 cm από το O είναι ο κύκλος με ακτίνα 3 cm μαζί με όλα τα σημεία μέσα του. Αυτό το σχήμα λέγεται κυκλικός δίσκος.' },
  { least: 2, most: 5, wish: 'απέχουν τουλάχιστον 2 cm και το πολύ 5 cm από το O', found: 'Όλα αυτά τα σημεία βρίσκονται ανάμεσα σε δύο κύκλους με το ίδιο κέντρο, ή πάνω σε αυτούς. Οι ακτίνες τους είναι 2 cm και 5 cm.' },
];
export const START = [3, 11];
export const same = ([t, h], [u, k]) => h === k && (h === 0 || t === u);
export const fits = ({ least, most }, [, halves]) => halves / 2 >= least && halves / 2 <= most;
export function judgeCollect(item, kept) {
  const wrong = kept.filter(p => !fits(item, p));
  if (wrong.length > 0) {
    const [turns, halves] = wrong[0], where = halves === 0 ? 'είναι πάνω στο O' : `απέχει ${show(halves / 2)} cm από το O, στις ${turns * TURN}°`;
    return wrong.length === 1 ? `Ένα σημείο δεν ταιριάζει: ${where}.` : `${wrong.length} σημεία δεν ταιριάζουν. Για παράδειγμα, το ένα ${where}.`;
  }
  if (kept.length < NEEDED) return `Τα σημεία που κράτησες ταιριάζουν. Χρειάζονται τουλάχιστον ${NEEDED}, για να φανεί το σχήμα.`;
  if (item.least === item.most) return null;
  if (new Set(kept.map(p => p[1])).size < 2) return 'Τα σημεία ταιριάζουν, αλλά απέχουν όλα το ίδιο από το O. Ψάξε και σε άλλες αποστάσεις.';
  return new Set(kept.filter(p => p[1] > 0).map(p => p[0])).size < 3 ? 'Τα σημεία ταιριάζουν, αλλά είναι σε πολύ λίγες κατευθύνσεις. Γύρισε το M γύρω από το O.' : null;
}

/** An end of a segment is [distance from O in radii, direction in degrees]. */
export const KINDS = ['Ακτίνα', 'Διάμετρος', 'Χορδή που δεν είναι διάμετρος', 'Κανένα από τα τρία'];
export const NAME = [
  { ends: [[0, 0], [1, 35]], names: 'OA', why: 'Ξεκινά από το κέντρο και το άλλο άκρο του είναι πάνω στον κύκλο. Είναι ακτίνα.' },
  { ends: [[1, 200], [1, 320]], names: 'XY', why: 'Έχει και τα δύο άκρα του πάνω στον κύκλο και δεν περνά από το O. Είναι χορδή.' },
  { ends: [[1, 65], [1, 245]], names: 'EZ', why: 'Έχει και τα δύο άκρα του πάνω στον κύκλο και περνά από το O. Είναι διάμετρος.' },
  { ends: [[1, 160], [0.6, 340]], names: 'PT', why: 'Περνά από το O, αλλά το T είναι μέσα στον κύκλο. Δεν είναι ούτε ακτίνα ούτε χορδή ούτε διάμετρος.' },
  { ends: [[1, 8], [1, 156]], names: 'EH', why: 'Τα άκρα του είναι πάνω στον κύκλο, αλλά δεν περνά από το O. Είναι χορδή, όχι διάμετρος.' },
  { ends: [[0, 0], [1.3, 125]], names: 'OZ', why: 'Ξεκινά από το κέντρο, αλλά το Z είναι έξω από τον κύκλο. Δεν είναι ακτίνα.' },
];
export function features({ ends: [p, q] }) {
  const on = [p, q].filter(e => e[0] === 1).length, centre = p[0] === 0 || q[0] === 0;
  return { on, centre, through: centre || Math.abs(p[1] - q[1]) === 180 };
}
/** The drawing in words, for a pupil who cannot see it. */
export function describe(item) {
  const spot = ([far], i) => `το ${item.names[i]} είναι ${far === 0 ? 'το κέντρο' : far < 1 ? 'μέσα στον κύκλο' : far > 1 ? 'έξω από τον κύκλο' : 'πάνω στον κύκλο'}`, { centre, through } = features(item);
  return `Κύκλος με κέντρο το O και το τμήμα ${item.names}: ${item.ends.map(spot).join(' και ')}.${centre ? '' : through ? ' Το τμήμα περνά από το O.' : ' Το τμήμα δεν περνά από το O.'}`;
}
export const kindOf = item => { const { on, centre, through } = features(item); return centre && on === 1 ? 0 : on === 2 ? (through ? 1 : 2) : 3; };
export function judgeName(item, answer) {
  const { on, centre } = features(item);
  if (answer === kindOf(item)) return null;
  if (answer === 0) return centre ? 'Το ένα άκρο είναι στο O. Κοίτα πού βρίσκεται το άλλο.' : 'Η ακτίνα έχει το ένα άκρο της στο κέντρο. Κοίτα πάλι τα δύο άκρα.';
  if (answer === 1) return on === 2 ? 'Τα άκρα είναι πάνω στον κύκλο. Κοίτα προσεκτικά αν το τμήμα περνά από το O.' : 'Η διάμετρος έχει και τα δύο άκρα της πάνω στον κύκλο. Κοίτα πάλι τα δύο άκρα.';
  if (answer === 2) return on === 2 ? 'Τα άκρα είναι πάνω στον κύκλο. Κοίτα προσεκτικά αν το τμήμα περνά από το O.' : 'Η χορδή έχει και τα δύο άκρα της πάνω στον κύκλο. Κοίτα πάλι τα δύο άκρα.';
  return 'Κάποιο από τα τρία ονόματα ταιριάζει. Κοίτα πού βρίσκεται καθένα από τα δύο άκρα.';
}
export const place = (centre, radius, [far, angle]) => move(centre, angle, far * radius);

/** A and B are `AB` centimetres apart. The circles that are wanted have the radii in `want`. */
export const TWO = [{ AB: 6, want: [5, 3] }, { AB: 7, want: [5, 2] }, { AB: 9, want: [4, 3] }, { AB: 2, want: [6, 3] }];
export const COUNTS = ['Κανένα', 'Ένα', 'Δύο'], LARGEST = 6;
export function common(AB, [a, b]) {
  if (AB > a + b || AB < Math.abs(a - b)) return [];
  const x = (AB * AB + a * a - b * b) / (2 * AB), high = a * a - x * x;
  return high <= 0 ? [[x, 0]] : [[x, Math.sqrt(high)], [x, -Math.sqrt(high)]];
}
export function judgeTwo({ AB, want }, radii, answer) {
  for (const i of [0, 1]) if (radii[i] !== want[i]) return `Ο κύκλος με κέντρο το ${'AB'[i]} έχει τώρα ακτίνα ${radii[i]} cm. Πόσο θέλουμε να απέχουν τα σημεία από το ${'AB'[i]};`;
  return answer === common(AB, want).length ? null : 'Οι δύο κύκλοι είναι σωστοί. Κοίτα πάλι πόσα κοινά σημεία έχουν.';
}
export function explainTwo({ AB, want: [a, b] }) {
  const n = common(AB, [a, b]).length;
  if (n === 2) return `Οι δύο κύκλοι έχουν δύο κοινά σημεία, το K και το M. Καθένα απέχει ${a} cm από το A και ${b} cm από το B.`;
  if (n === 1) return `Είναι ${a} + ${b} = ${AB}, όσο ακριβώς το AB. Το μοναδικό κοινό σημείο K βρίσκεται πάνω στο τμήμα AB.`;
  return AB > a + b ? `Είναι ${a} + ${b} = ${a + b} και το AB είναι ${AB} cm. Οι δύο κύκλοι δεν φτάνουν ο ένας τον άλλον.` : 'Ο κύκλος με κέντρο το B βρίσκεται ολόκληρος μέσα στον άλλον. Δεν έχουν κοινό σημείο.';
}
