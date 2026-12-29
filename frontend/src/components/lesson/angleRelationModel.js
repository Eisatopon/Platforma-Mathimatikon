/** Every angle starts at the direction `from` and opens counter-clockwise by `size` degrees. */
export const RELATIONS = { comp: 'Συμπληρωματικές', supp: 'Παραπληρωματικές', none: 'Τίποτα από τα δύο' };
const LEFT = [150, 330], RIGHT = [400, 330], ONE = [300, 320];
export const PAIRS = [
  [{ at: LEFT, from: 8, size: 36 }, { at: RIGHT, from: 15, size: 54 }],
  [{ at: ONE, from: 5, size: 96 }, { at: ONE, from: 101, size: 74 }],
  [{ at: [200, 330], from: 20, size: 142 }, { at: [420, 330], from: 10, size: 38 }],
  [{ at: ONE, from: 40, size: 47 }, { at: ONE, from: 87, size: 53 }],
  [{ at: ONE, from: 30, size: 25 }, { at: ONE, from: 55, size: 65 }],
  [{ at: [300, 290], from: -12, size: 111 }, { at: [300, 290], from: 99, size: 69 }],
];
export const together = ([p, q]) => p.size + q.size;
export const relation = pair => ({ 90: 'comp', 180: 'supp' }[together(pair)] || 'none');
export function judgePair(pair, answer) {
  const right = relation(pair);
  if (answer === right) return null;
  if (answer === 'none') return 'Πρόσθεσε τα δύο μέτρα. Η θέση των γωνιών δεν παίζει ρόλο.';
  return `Μαζί κάνουν ${together(pair)}°. Πόσο πρέπει να κάνουν δύο ${answer === 'comp' ? 'συμπληρωματικές' : 'παραπληρωματικές'} γωνίες;`;
}
const LOOKS = [' Δεν χρειάζεται να είναι εφεξής.', ' Στο σχήμα μοιάζουν να κάνουν μαζί ευθεία γωνία. Τα μέτρα δείχνουν ότι δεν κάνουν.', ' Δεν χρειάζεται να έχουν κοινή κορυφή.', ' Στο σχήμα μοιάζουν να κάνουν μαζί ορθή γωνία. Τα μέτρα δείχνουν ότι δεν κάνουν.', ' Είναι και εφεξής, άρα οι εξωτερικές πλευρές τους είναι κάθετες.', ' Είναι και εφεξής, άρα οι εξωτερικές πλευρές τους είναι αντικείμενες.'];
export const explainPair = index => { const [p, q] = PAIRS[index]; return `${p.size}° + ${q.size}° = ${p.size + q.size}°.${LOOKS[index]}`; };

/** The line BM turns around O. `v` is the angle AOB, 10 to 170 degrees. */
export const STEP = 5;
export const TURNS = [
  { goal: 'η γωνία BOK να είναι διπλάσια από την AOB', start: 90, ok: v => 180 - v === 2 * v, done: v => `${180 - v}° = 2 · ${v}°.`, now: v => `Τώρα η AOB είναι ${v}° και η BOK είναι ${180 - v}°.` },
  { goal: 'οι γωνίες AOB και KOM να κάνουν μαζί 250°', start: 40, ok: v => 2 * v === 250, done: v => `${v}° + ${v}° = 250°.`, now: v => `Τώρα η AOB είναι ${v}° και η KOM είναι κι αυτή ${v}°.` },
  { goal: 'η γωνία MOA να είναι 40° μικρότερη από την AOB', start: 30, ok: v => v - (180 - v) === 40, done: v => `${v}° − ${180 - v}° = 40°.`, now: v => `Τώρα η AOB είναι ${v}° και η MOA είναι ${180 - v}°.` },
];
export const judgeTurn = (item, v) => (item.ok(v) ? null : item.now(v));
export const explainTurn = (item, v) => `${item.done(v)} Οι κατακορυφήν AOB και KOM είναι ${v}°. Οι κατακορυφήν BOK και MOA είναι 180° − ${v}° = ${180 - v}°.`;

/** The rays that are drawn, the known angles and the angle with the question mark. `add` is what the unknown angle completes to `total`. */
export const FIND = [
  { text: 'Οι ευθείες AK και BM τέμνονται στο O.', rays: { A: 10, B: 119, K: 190, M: 299 }, known: [[10, 109]], ask: [119, 71], o: 244, add: [109], total: 180, lead: 'Η AOB και η άγνωστη γωνία αποτελούν μαζί την ευθεία γωνία AOK.', why: '180° − 109° = 71°.' },
  { text: 'Οι OA και OE είναι κάθετες.', rays: { A: 15, B: 41, E: 105 }, square: 15, known: [[15, 26]], ask: [41, 64], add: [26], total: 90, lead: 'Η AOB και η άγνωστη γωνία αποτελούν μαζί την ορθή γωνία AOE.', why: '90° − 26° = 64°.' },
  { text: 'Οι ευθείες AK, BM και EZ περνούν από το O.', rays: { A: 10, B: 58, E: 129, K: 190, M: 238, Z: 309 }, known: [[10, 48], [238, 71]], ask: [129, 61], o: 93.5, add: [48, 71], total: 180, lead: 'Η BOE είναι κατακορυφήν της MOZ. Οι AOB, BOE και η άγνωστη αποτελούν μαζί ευθεία γωνία.', why: 'Η BOE είναι 71°, γιατί είναι κατακορυφήν της MOZ. Άρα 180° − 48° − 71° = 61°.' },
  { text: 'Οι ευθείες AK και BM τέμνονται στο O. Οι γωνίες AOB και KOM κάνουν μαζί 86°.', rays: { A: 10, B: 53, K: 190, M: 233 }, known: [], ask: [53, 137], o: 301.5, add: [43], total: 180, lead: 'Βρες πρώτα πόση είναι μόνη της η AOB. Αυτή και η άγνωστη γωνία είναι παραπληρωματικές.', why: 'Οι AOB και KOM είναι ίσες, άρα καθεμία είναι 86° : 2 = 43°. Η BOK είναι 180° − 43° = 137°.' },
];
export function judgeFind(item, text) {
  const match = text.trim().match(/^(\d+)(?:[.,](\d+))?\s*°?$/);
  if (!match) return 'Γράψε έναν αριθμό.';
  return Number(`${match[1]}.${match[2] || 0}`) === item.ask[1] ? null : item.lead;
}
