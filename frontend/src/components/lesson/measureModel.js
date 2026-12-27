/** All lengths on the ruler are whole millimetres, so that no rounding error appears. */
export const show = mm => String(mm / 10).replace('.', ',');
export const RULER = 100;
/** `start` is the reading at A when the activity opens and `from` is the first mark that the ruler still has. */
export const LENGTHS = [{ length: 67, start: 12, from: 0 }, { length: 39, start: 5, from: 0 }, { length: 52, start: 36, from: 30 }];
export const reach = ({ length, from }) => [from, from + Math.min(30, RULER - length - from)];

export function readNumber(text) {
  const clean = text.trim().replace(/\s*(cm|εκ)\.?$/, '').replace(',', '.');
  return /^\d+(\.\d+)?$/.test(clean) ? Number(clean) : null;
}

export function judgeLength({ length, from }, reading, text) {
  if (/\d\s*(mm|χιλ)/.test(text)) return 'Έγραψες χιλιοστά. Γράψε το μήκος σε εκατοστά.';
  const value = readNumber(text), mm = value === null ? null : Math.round(value * 1000) / 100;
  if (mm === null) return 'Γράψε το μήκος με έναν αριθμό.';
  if (mm === length) return null;
  if (mm === length * 10) return 'Αυτό είναι το μήκος σε χιλιοστά. Γράψε το σε εκατοστά.';
  if (reading && mm === reading + length) return `Αυτή είναι η ένδειξη στο B. Το A όμως βρίσκεται στο ${show(reading)}, όχι στο 0.`;
  if (reading && mm === reading * 2 + length) return 'Πρόσθεσες τις δύο ενδείξεις. Το μήκος είναι όσο απέχουν μεταξύ τους.';
  if (Math.abs(mm - length) <= 2) return 'Είσαι πολύ κοντά. Ξαναμέτρησε τα χιλιοστά στις δύο μεγεθύνσεις.';
  if (!reading) return 'Το 0 είναι ήδη στο A. Διάβασε προσεκτικά την ένδειξη στο B.';
  return from ? 'Διάβασε την ένδειξη στο A και την ένδειξη στο B. Πόσο απέχουν;' : 'Φέρε το 0 του χάρακα στο A ή διάβασε και τις δύο ενδείξεις. Πόσο απέχουν;';
}

/** Segments on the drawing board. `fins` are the small lines that trick the eye. */
export const COMPARE = [
  { AB: [[7.5, 1.5], [7.5, 7.5]], KM: [[4.5, 1.5], [10.5, 1.5]], labels: { A: [-10, 42], B: [-10, -18], K: [-40, 8], M: [30, 8] } },
  { AB: [[4, 7.5], [10, 7.5]], KM: [[4, 3], [9.2, 3]], labels: { A: [-40, 9], B: [18, 9], K: [-10, 46], M: [-10, 46] }, fins: { AB: 1, KM: -1 } },
  { AB: [[1.5, 2], [5.5, 7.5]], KM: [[6.5, 2], [14, 2]], labels: { A: [-10, 42], B: [-10, -18], K: [-10, 42], M: [-10, 42] } },
  { AB: [[1.5, 8.5], [7.5, 5.5]], KM: [[9, 1.5], [12, 7.5]], labels: { A: [-10, -18], B: [16, 8], K: [-36, 8], M: [-10, -18] } },
];
export const size = ([p, q]) => Math.hypot(q[0] - p[0], q[1] - p[1]);
export const relation = ({ AB, KM }) => { const gap = size(AB) - size(KM); return Math.abs(gap) < 1e-9 ? 'equal' : gap < 0 ? 'less' : 'more'; };
/** Where the second leg lands when the opening AB is carried to K, on the ray KM. */
export const landing = ({ AB, KM }) => { const k = size(AB) / size(KM), [K, M] = KM; return [K[0] + (M[0] - K[0]) * k, K[1] + (M[1] - K[1]) * k]; };
/** The hinge of the compass: its legs always have length 5 and it stays on the board. */
export function hinge(p, q) {
  const d = size([p, q]), h = Math.sqrt(25 - (d * d) / 4), n = [-(q[1] - p[1]) / d, (q[0] - p[0]) / d], mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  return [1, -1].map(s => [mid[0] + s * n[0] * h, mid[1] + s * n[1] * h]).find(([x, y]) => x > 0.4 && x < 14.6 && y > 0.4 && y < 9.6);
}
export const LANDS = { less: 'πριν από το M', equal: 'πάνω στο M', more: 'πέρα από το M' };
export function judgeCompare(pair, answer, carried) {
  if (!carried) return 'Το μάτι μπορεί να ξεγελαστεί. Άνοιξε τον διαβήτη στο AB και μετάφερέ τον στο KM.';
  return answer === relation(pair) ? null : `Η άκρη του διαβήτη έπεσε ${LANDS[relation(pair)]}. Τι σημαίνει αυτό για το AB;`;
}

/** `find` is the point to place: the midpoint M or the end B. */
export const MIDDLES = [{ A: 0, B: 86, find: 'M' }, { A: 14, B: 96, find: 'M' }, { A: 24, M: 53, find: 'B' }];
export const placeOf = ({ A, B, M, find }) => (find === 'M' ? (A + B) / 2 : 2 * M - A);
export function judgeMiddle(task, at) {
  const { A, B, M, find } = task, goal = placeOf(task);
  if (at === goal) return null;
  if (find === 'M') {
    if (A && at === (B - A) / 2) return 'Βρήκες το μισό μήκος. Αυτό όμως το μετρώ από το A, όχι από το 0.';
    if (A && at === B / 2) return 'Πήρες το μισό της ένδειξης του B. Το A όμως δεν βρίσκεται στο 0.';
    return `Το M είναι πιο κοντά στο ${at < goal ? 'A' : 'B'}. Βρες πρώτα πόσο είναι το AB.`;
  }
  if (at === 2 * M) return 'Διπλασίασες την ένδειξη του M. Το A όμως δεν βρίσκεται στο 0.';
  return `Τώρα το MB είναι ${at < goal ? 'μικρότερο' : 'μεγαλύτερο'} από το AM. Βρες πρώτα πόσο είναι το AM.`;
}
