import { move } from './adjacentAngleModel';

export const show = v => String(Math.round(v * 10) / 10).replace('.', ',');

/** K slides along the line, one centimetre at a time. `foot` is the position under A, `drawn` the part of the line that is drawn at first. */
export const CM = 40, LAST = 12;
export const NEAR = [
  { tilt: 8, first: [60, 370], foot: 7, d: 5, side: 1, start: 1, reads: 'length', drawn: LAST },
  { tilt: -25, first: [70, 110], foot: 4, d: 4, side: -1, start: 10, reads: 'angle', drawn: LAST },
  { tilt: 20, first: [50, 400], foot: 10, d: 5.5, side: 1, start: 2, reads: 'length', drawn: 7 },
];
export const spot = (item, k) => move(item.first, item.tilt, k * CM);
export const top = item => move(spot(item, item.foot), item.tilt + 90 * item.side, item.d * CM);
export const length = (item, k) => Math.hypot(item.d, k - item.foot);
export const angle = (item, k) => (k === item.foot ? 90 : (Math.atan(item.d / Math.abs(k - item.foot)) * 180) / Math.PI);
export function judgeNear(item, k) {
  if (k === item.foot) return null;
  if (item.reads === 'angle') return 'Υπάρχει πιο σύντομο τμήμα. Θυμήσου τι γωνία σχημάτιζε το AK με την ε στην προηγούμενη ευθεία, όταν ήταν το πιο σύντομο.';
  return item.drawn < item.foot && k <= item.drawn ? 'Υπάρχει πιο σύντομο τμήμα. Η ευθεία συνεχίζεται και πέρα από τη συνεχή γραμμή. Δοκίμασε και εκεί.' : 'Υπάρχει πιο σύντομο τμήμα. Μετακίνησε το K και σύγκρινε τα μήκη.';
}

/** ζ lies D centimetres under ε. M is y centimetres above ε. `want` holds its distances from ε and ζ. */
export const PLACE = [
  { D: 6, want: [2, 4], range: [-9, 3], start: 1, tilt: 6 },
  { D: 5, want: [2, 7], range: [-8, 4], start: -3, tilt: -7 },
  { D: 8, want: [4, 4], range: [-10, 2], start: -7, tilt: 9 },
];
export const SIDEWAYS = 5;
export const distances = ({ D }, y) => [Math.abs(y), Math.abs(y + D)];
export function judgePlace(item, y) {
  const [p, q] = distances(item, y), [a, b] = item.want;
  if (p === a && q === b) return null;
  const now = p === 0 ? `Το M βρίσκεται πάνω στην ε και απέχει ${q} cm από τη ζ.` : q === 0 ? `Το M βρίσκεται πάνω στη ζ και απέχει ${p} cm από την ε.` : `Το M απέχει ${p} cm από την ε και ${q} cm από τη ζ.`;
  if (p === a) return `${now} Δοκίμασε την άλλη μεριά της ε.`;
  if (q === b) return `${now} Δοκίμασε την άλλη μεριά της ζ.`;
  return `${now} Μέτρησε τα σημάδια και από τις δύο ευθείες.`;
}

/** Parallel lines at the given heights. Each gap joins two of them; `ask` is the unknown one. */
export const GAPS = [
  { lines: { ε: 0, ζ: -7, η: -11.5 }, given: ['εζ', 'ζη'], ask: 'εη', text: 'Οι ευθείες ε, ζ και η είναι παράλληλες, με τη ζ ανάμεσα στις άλλες δύο. Οι ε και ζ απέχουν 7 cm. Οι ζ και η απέχουν 4,5 cm.', traps: { 2.5: 'Αφαίρεσες. Η ζ όμως είναι ανάμεσα στις άλλες δύο.' }, hint: 'Ποια δύο κάθετα τμήματα αποτελούν μαζί την απόσταση που ζητάς;', why: 'Η ζ είναι ανάμεσα, άρα οι δύο αποστάσεις προστίθενται: 7 + 4,5 = 11,5 cm.' },
  { lines: { ε: 0, η: -2.5, ζ: -8.1 }, given: ['εζ', 'εη'], ask: 'ηζ', text: 'Οι ευθείες ε, ζ και η είναι παράλληλες, με την η ανάμεσα στις άλλες δύο. Οι ε και ζ απέχουν 8,1 cm. Οι ε και η απέχουν 2,5 cm.', traps: { 10.6: 'Πρόσθεσες. Τα 8,1 cm όμως είναι ήδη ολόκληρη η απόσταση των δύο ακριανών ευθειών.' }, hint: 'Τα 8,1 cm είναι η απόσταση των δύο ακριανών ευθειών. Ποιο μέρος της ξέρεις;', why: 'Η η χωρίζει την απόσταση των ε και ζ σε δύο μέρη: 8,1 − 2,5 = 5,6 cm.' },
  { lines: { ε: 0, μ: -2.6, ζ: -5.2 }, given: ['εμ'], ask: 'εζ', text: 'Η μ είναι η μεσοπαράλληλη των παράλληλων ευθειών ε και ζ. Οι ε και μ απέχουν 2,6 cm.', traps: { 1.3: 'Πήρες το μισό. Τα 2,6 cm όμως είναι ήδη η μισή απόσταση.', 2.6: 'Αυτή είναι η απόσταση ως τη μεσοπαράλληλη.' }, hint: 'Πόσο απέχει η μ από τη ζ;', why: 'Η μ απέχει το ίδιο από τις δύο ευθείες: 2 · 2,6 = 5,2 cm.' },
  { lines: { ε: 0, η: -2.1, μ: -4.2, ζ: -8.4 }, given: ['εζ'], ask: 'ηζ', text: 'Οι παράλληλες ευθείες ε και ζ απέχουν 8,4 cm. Η μ είναι η μεσοπαράλληλή τους. Η η είναι η μεσοπαράλληλη των ε και μ.', traps: { 4.2: 'Αυτή είναι η απόσταση της μ από τη ζ. Η η είναι πιο μακριά.', 2.1: 'Αυτή είναι η απόσταση της η από την ε.' }, hint: 'Βρες πρώτα πόσο απέχει η μ από την ε και μετά πόσο απέχει η η από την ε.', why: 'Η μ απέχει 8,4 : 2 = 4,2 cm από την ε και η η απέχει 4,2 : 2 = 2,1 cm. Άρα 8,4 − 2,1 = 6,3 cm.' },
];
export const gap = ({ lines }, [p, q]) => Math.round(Math.abs(lines[p] - lines[q]) * 10) / 10;
export const parse = text => { const s = text.trim().replace(/\s*cm$/i, '').replace(',', '.'); return /^\d+(\.\d+)?$/.test(s) ? Number(s) : null; };
export function judgeGap(item, text) {
  const v = parse(text);
  if (v === null) return 'Γράψε έναν αριθμό, π.χ. 3 ή 3,8.';
  return v === gap(item, item.ask) ? null : item.traps[v] || item.hint;
}
