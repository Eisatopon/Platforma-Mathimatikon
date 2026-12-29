/** Turning a ray: the angle grows from 0 to 360 degrees in steps of 5. */
export const STEP = 5;
export function kind(v) { return v === 0 ? 'μηδενική' : v < 90 ? 'οξεία' : v === 90 ? 'ορθή' : v < 180 ? 'αμβλεία' : v === 180 ? 'ευθεία' : v < 360 ? 'μη κυρτή' : 'πλήρης'; }
export const BUILD = [
  { at: 20, start: 30, text: 'μια αμβλεία γωνία', fits: v => kind(v) === 'αμβλεία', says: v => `Οι ${v}° είναι ανάμεσα στις 90° και τις 180°.`, hint: () => 'Χρειάζεσαι γωνία μεγαλύτερη από την ορθή και μικρότερη από την ευθεία.' },
  { at: 35, start: 60, text: 'μια ευθεία γωνία', fits: v => v === 180, says: () => 'Οι OA και OB είναι αντικείμενες ημιευθείες. Η γωνία είναι 180°.', hint: () => 'Η OB πρέπει να γίνει αντικείμενη ημιευθεία της OA.' },
  { at: 10, start: 120, text: 'μια μη κυρτή γωνία, ώστε η κυρτή γωνία με τις ίδιες πλευρές να είναι ορθή', fits: v => v === 270, says: () => '360° − 270° = 90°, άρα η κυρτή γωνία με τις ίδιες πλευρές είναι ορθή.', hint: v => (v > 180 && v < 360 ? `Η κυρτή γωνία με τις ίδιες πλευρές είναι 360° − ${v}° = ${360 - v}°.` : v === 360 ? 'Έκανες ολόκληρη στροφή. Στρίψε την OB λίγο πίσω.' : 'Στρίψε την OB περισσότερο από μισή στροφή.') },
  { at: 50, start: 100, text: 'μια αμβλεία γωνία, ώστε να της λείπουν 35° για να γίνει ευθεία', fits: v => v === 145, says: () => '180° − 145° = 35°.', hint: v => (v < 180 ? `Της λείπουν ${180 - v}° για να γίνει ευθεία.` : 'Χρειάζεσαι γωνία μικρότερη από την ευθεία.') },
];
export const judgeBuild = (task, v) => (task.fits(v) ? null : `Τώρα η γωνία είναι ${v}°, δηλαδή ${kind(v)}. ${task.hint(v)}`);

/** The line passes through CENTRE with the given direction. The point M is `height` away from its foot, which is `foot` steps from CENTRE. `side` is the half-plane of the set square. */
export const UNIT = 10, CENTRE = [300, 210];
export const DRAWS = [
  { direction: 15, foot: 7, height: 150, side: 1, start: { turn: -20, slide: -9 } },
  { direction: -20, foot: -4, height: 0, side: 1, start: { turn: 15, slide: 9 } },
  { direction: 28, foot: -5, height: 140, side: -1, start: { turn: 25, slide: 8 } },
];
export const TURNS = 6, SLIDES = 16;
export const move = ([x, y], angle, r) => [x + r * Math.cos((angle * Math.PI) / 180), y - r * Math.sin((angle * Math.PI) / 180)];
export const footOf = item => move(CENTRE, item.direction, item.foot * UNIT);
export const pointOf = item => move(footOf(item), item.direction + 90 * item.side, item.height);
export function judgeDraw(item, { turn, slide }) {
  if (turn !== 0) return 'Η μία πλευρά της ορθής γωνίας δεν είναι ολόκληρη πάνω στην ε. Στρίψε τον γνώμονα.';
  return slide === item.foot ? null : 'Η μία πλευρά είναι πάνω στην ε, αλλά η άλλη πλευρά της ορθής γωνίας δεν περνά από το M. Μετακίνησε τον γνώμονα κατά μήκος της ε.';
}

/** Two segments on lines that meet at `at`. Each one starts and ends at the given distances from that point. */
export const PAIRS = [
  { at: [290, 220], first: { direction: 25, from: -200, to: 210 }, second: { direction: 115, from: -130, to: 170 } },
  { at: [250, 250], first: { direction: 8, from: -170, to: 270 }, second: { direction: 94, from: -100, to: 205 } },
  { at: [190, 288], first: { direction: -20, from: 90, to: 290 }, second: { direction: 70, from: 110, to: 260 } },
];
export const between = ({ first, second }) => second.direction - first.direction;
export const ANSWERS = { yes: 'Είναι κάθετα', no: 'Δεν είναι κάθετα' };
export const apart = ({ first }) => first.from > 0;
export function judgePair(pair, answer) {
  const right = between(pair) === 90 ? 'yes' : 'no';
  if (answer === right) return null;
  return right === 'no' ? 'Κοίτα τη δεύτερη πλευρά της ορθής γωνίας του γνώμονα. Δεν πέφτει πάνω στο KM.' : apart(pair) ? 'Τα τμήματα δεν συναντιούνται, αλλά κοίτα τις ευθείες πάνω στις οποίες βρίσκονται.' : 'Κοίτα τον γνώμονα: οι δύο πλευρές της ορθής γωνίας του πέφτουν πάνω στα δύο τμήματα.';
}
