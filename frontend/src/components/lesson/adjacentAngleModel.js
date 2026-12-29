/** Every angle starts at the direction `from` and opens counter-clockwise by `size` degrees. */
export const move = ([x, y], angle, r) => [x + r * Math.cos((angle * Math.PI) / 180), y - r * Math.sin((angle * Math.PI) / 180)];
export const turn = v => ((v % 360) + 360) % 360;
/** Do the insides of two angles with the same vertex have common points? */
export const overlap = (p, q) => { const gap = turn(q.from - p.from); return gap < p.size || gap + q.size > 360; };
export const sharedSide = (p, q) => [p.from, p.from + p.size].some(a => [q.from, q.from + q.size].some(b => turn(a - b) === 0));
const sameVertex = (p, q) => p.at[0] === q.at[0] && p.at[1] === q.at[1];

export const REASONS = { yes: 'Είναι εφεξής', vertex: 'Δεν έχουν κοινή κορυφή', side: 'Δεν έχουν κοινή πλευρά', over: 'Η μία σκεπάζει μέρος της άλλης' };
export const CHECKS = [
  [{ at: [270, 330], from: 12, size: 58 }, { at: [270, 330], from: 70, size: 76 }],
  [{ at: [180, 340], from: 5, size: 95, tag: [74, 140] }, { at: [180, 340], from: 5, size: 42 }],
  [{ at: [110, 330], from: 0, size: 62 }, { at: [350, 330], from: 0, size: 55 }],
  [{ at: [290, 330], from: 15, size: 50 }, { at: [290, 330], from: 100, size: 62 }],
  [{ at: [300, 230], from: -48, size: 122 }, { at: [300, 230], from: 74, size: 105 }],
  [{ at: [280, 340], from: 10, size: 75, tag: [31, 160] }, { at: [280, 340], from: 52, size: 88, tag: [112, 130] }],
];
/** The first condition that fails, in the order: vertex, side, no common inside. */
export const reason = ([p, q]) => (!sameVertex(p, q) ? 'vertex' : !sharedSide(p, q) ? 'side' : overlap(p, q) ? 'over' : 'yes');
const ORDER = ['vertex', 'side', 'over', 'yes'];
export function judgeCheck(pair, answer) {
  const right = reason(pair);
  if (answer === right) return null;
  if (ORDER.indexOf(answer) < ORDER.indexOf(right)) return { vertex: 'Οι πλευρές και των δύο γωνιών ξεκινούν από το ίδιο σημείο.', side: 'Υπάρχει μια πλευρά που ανήκει και στις δύο γωνίες.', over: 'Κανένα μέρος του επιπέδου δεν έχει και τα δύο χρώματα.' }[answer];
  return { vertex: 'Κοίτα πρώτα από ποιο σημείο ξεκινούν οι πλευρές κάθε γωνίας.', side: 'Κοίτα πρώτα αν κάποια πλευρά ανήκει και στις δύο γωνίες.', over: 'Κοίτα αν κάποιο μέρος του επιπέδου ανήκει και στις δύο γωνίες.' }[right];
}
export const SAYS = {
  yes: 'Έχουν κοινή κορυφή και μία κοινή πλευρά και δεν έχουν άλλο κοινό σημείο.',
  vertex: 'Κάθε γωνία έχει τη δική της κορυφή. Δεν χρειάζεται να ελέγξω τα υπόλοιπα.',
  side: 'Έχουν κοινή κορυφή, αλλά οι πλευρές τους είναι τέσσερις διαφορετικές ημιευθείες.',
  over: 'Έχουν κοινή κορυφή και κοινή πλευρά, αλλά έχουν και κοινό εσωτερικό.',
};

/** The second angle turns around the common vertex. `r` is the turn from the first side of angle 1 to the first side of angle 2. */
export const STEP = 5;
export const PLACE = [
  { p: 65, q: 40, at: 10, start: 130, goal: 'sum' },
  { p: 125, q: 80, at: -20, start: 60, goal: 'sum' },
  { p: 130, q: 45, at: 15, start: 200, goal: 'difference' },
];
export function position({ p, q }, r) {
  if (r === p || r === 360 - q) return 'adjacent';
  if (r === 0 || r === p - q) return 'inside';
  return r < p || r > 360 - q ? 'over' : 'apart';
}
export function judgePlace(item, r) {
  const now = position(item, r);
  if (now === (item.goal === 'sum' ? 'adjacent' : 'inside')) return null;
  if (now === 'apart') return 'Ανάμεσα στις δύο γωνίες μένει κενό. Δεν έχουν κοινή πλευρά.';
  if (now === 'adjacent') return 'Τώρα οι γωνίες είναι εφεξής. Έτσι βλέπεις το άθροισμά τους και όχι τη διαφορά.';
  if (now === 'inside') return 'Έχουν κοινή πλευρά, αλλά η γωνία 2 βρίσκεται πάνω στη γωνία 1.';
  return item.goal === 'sum' ? 'Η γωνία 2 σκεπάζει μέρος της γωνίας 1.' : 'Η γωνία 2 πρέπει να βρίσκεται ολόκληρη μέσα στη γωνία 1 και να έχουν κοινή πλευρά.';
}
/** The violet arc: the whole angle for the sum, the part that is left for the difference. */
export function result({ p, q, at, goal }, r) {
  if (goal === 'sum') return { from: r === p ? at : at - q, size: p + q };
  return { from: r === 0 ? at + q : at, size: p - q };
}
export const explainPlace = ({ p, q, goal }) => (goal === 'difference' ? `Από τη γωνία 1 μένει ακάλυπτη η διαφορά: ${p}° − ${q}° = ${p - q}°.` : `Οι γωνίες είναι εφεξής και κάνουν μαζί ${p}° + ${q}° = ${p + q}°.${p + q > 180 ? ` Αυτή είναι μη κυρτή. Η κυρτή γωνία με τις ίδιες πλευρές είναι 360° − ${p + q}° = ${360 - p - q}°.` : ''}`);

/** Consecutive angles from the direction `at`. A null size is unknown; all unknown ones are equal. */
export const UNKNOWN = [
  { at: 12, sizes: [57, null], total: 136, text: 'Η ολόκληρη γωνία AOK είναι 136°.' },
  { at: 0, sizes: [49, null, 68], total: 180, text: 'Οι OA και OM είναι αντικείμενες ημιευθείες.' },
  { at: 20, sizes: [118, 87, null, 96], total: 360, text: 'Οι τέσσερις γωνίες κλείνουν μια ολόκληρη στροφή.' },
  { at: 14, sizes: [null, 58, null], total: 152, text: 'Η ολόκληρη γωνία AOM είναι 152°. Οι δύο άγνωστες γωνίες είναι ίσες.' },
];
export const NAMES = ['A', 'B', 'K', 'M'];
const known = item => item.sizes.reduce((n, v) => n + (v || 0), 0), count = item => item.sizes.filter(v => v === null).length;
export const unknown = item => (item.total - known(item)) / count(item);
export function judgeUnknown(item, text) {
  const match = text.trim().match(/^(\d+)(?:[.,](\d+))?\s*°?$/);
  if (!match) return 'Γράψε έναν αριθμό.';
  const value = Number(`${match[1]}.${match[2] || 0}`);
  if (value === unknown(item)) return null;
  const all = Math.round((known(item) + count(item) * value) * 1000) / 1000;
  return `Με αυτή την απάντηση όλες οι γωνίες μαζί κάνουν ${String(all).replace('.', ',')}°. Πόσο πρέπει να κάνουν;`;
}
export function explainUnknown(item) {
  const parts = item.sizes.filter(v => v !== null).map(v => `${v}°`), rest = item.total - known(item), n = count(item);
  return `${item.total}° − ${parts.length > 1 ? `(${parts.join(' + ')})` : parts[0]} = ${rest}°${n > 1 ? ` και ${rest}° : ${n} = ${rest / n}°` : ''}. Έλεγχος: ${item.sizes.map(v => `${v === null ? unknown(item) : v}°`).join(' + ')} = ${item.total}°.`;
}
