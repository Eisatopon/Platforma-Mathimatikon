/** All directions are in degrees, counted from the right and upwards. */
export const TURN = { min: -30, max: 30, step: 5 };
export const MEASURES = [{ a: 0, b: 30 }, { a: 70, b: 180 }, { a: 25, b: 100 }, { a: 35, b: 130, fixed: true }];
export const size = ({ a, b }) => b - a;
/** The two readings of a direction when the protractor has been turned by `turn` degrees. Null when it is off the scale. */
export function readings(direction, turn) { const v = direction - turn; return v < 0 || v > 180 ? null : [v, 180 - v]; }
export const readNumber = text => (/^\s*\d{1,3}\s*°?\s*$/.test(text) ? parseInt(text, 10) : NaN);
export function judgeMeasure(item, turn, text) {
  const n = readNumber(text), right = size(item), A = readings(item.a, turn), B = readings(item.b, turn);
  if (n === right) return null;
  if (Number.isNaN(n)) return 'Γράψε έναν ακέραιο αριθμό από το 0 ως το 180.';
  if (!A || !B) return 'Η μία πλευρά είναι έξω από την κλίμακα. Στρίψε το μοιρογνωμόνιο, ώστε να περνούν και οι δύο πλευρές από την κλίμακα.';
  if ([A, B].some(r => r.includes(0)) && n === 180 - right) return 'Διάβασες την άλλη κλίμακα. Βρες ποια κλίμακα έχει το 0 πάνω στη μία πλευρά και διάβασε σε αυτήν την άλλη πλευρά.';
  if ([...A, ...B].includes(n)) return 'Αυτή είναι η ένδειξη μίας πλευράς. Η άλλη πλευρά δεν είναι στο 0 αυτής της κλίμακας, άρα χρειάζεσαι και τις δύο ενδείξεις.';
  if ([Math.abs(A[0] - B[1]), Math.abs(A[1] - B[0])].includes(n)) return 'Πήρες τη μία ένδειξη από τη μία κλίμακα και την άλλη από την άλλη. Διάβασε και τις δύο πλευρές στην ίδια κλίμακα.';
  return 'Διάβασε και τις δύο πλευρές στην ίδια κλίμακα και βρες πόσες μοίρες απέχουν. Από τη μία γραμμή ως την επόμενη είναι 5 μοίρες.';
}
export function explain(item, turn) {
  const A = readings(item.a, turn), B = readings(item.b, turn), m = size(item);
  if (!A || !B) return `Η γωνία είναι ${m}°.`;
  const zero = [0, 1].find(i => A[i] === 0 || B[i] === 0);
  if (zero !== undefined) return `Η μία πλευρά είναι στο 0. Στην ίδια κλίμακα η άλλη είναι στο ${Math.max(A[zero], B[zero])}, άρα η γωνία είναι ${m}°.`;
  return `Στη μέσα κλίμακα οι ενδείξεις είναι ${A[0]} και ${B[0]}: ${B[0]} − ${A[0]} = ${m}, άρα η γωνία είναι ${m}°. Στην έξω κλίμακα βγαίνει η ίδια διαφορά.`;
}

/** Two angles with sides of different drawn length. `at` is the direction of the first side. */
export const PAIRS = [
  { first: { size: 48, at: 10, side: 6 }, second: { size: 57, at: 5, side: 3.4 } },
  { first: { size: 70, at: 30, side: 3.2 }, second: { size: 70, at: 0, side: 5.6 } },
  { first: { size: 116, at: 20, side: 3.4 }, second: { size: 105, at: 0, side: 5.4 } },
];
export const RELATIONS = { first: 'Η γωνία 1', second: 'Η γωνία 2', equal: 'Είναι ίσες' };
export const relation = ({ first, second }) => (first.size === second.size ? 'equal' : first.size > second.size ? 'first' : 'second');
export function judgePair(pair, answer) {
  if (answer === relation(pair)) return null;
  return answer === 'equal' ? 'Οι δεύτερες πλευρές δεν πέφτουν η μία πάνω στην άλλη.' : relation(pair) === 'equal' ? 'Κοίτα τις δεύτερες πλευρές: πέφτουν στην ίδια ημιευθεία. Το μήκος που φαίνεται στο σχέδιο δεν παίζει ρόλο.' : 'Κοίτα ποια δεύτερη πλευρά πέφτει στο εσωτερικό της άλλης γωνίας. Μη συγκρίνεις τα μήκη των πλευρών.';
}

/** A bisector to be placed, or the second side when the bisector is known. */
export const BISECT = [{ a: 20, b: 112, start: 40, max: 106 }, { a: 0, b: 134, start: 90, max: 96 }, { a: 15, k: 70, start: 100 }];
export const goal = ({ a, b, k }) => (k === undefined ? (a + b) / 2 : 2 * k - a);
export const range = ({ a, b, k, max = b - 1 }) => (k === undefined ? [a + 1, max] : [k + 1, 179]);
export const rays = (item, value) => (item.k === undefined ? { a: item.a, k: value, b: item.b } : { a: item.a, k: item.k, b: value });
export function judgeBisector(item, value) {
  if (value === goal(item)) return null;
  const { a, k, b } = rays(item, value);
  return `Τώρα η γωνία AOK είναι ${k - a}° και η γωνία KOB είναι ${b - k}°. Αν διπλώσω το χαρτί κατά μήκος της OK, η OA πέφτει στη διακεκομμένη ημιευθεία και όχι πάνω στην OB.`;
}
