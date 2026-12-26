// A positive number is { m, e } and means m · 10^e, with a natural m, so everything is exact.
export function normal({ m, e }) { while (m && m % 10 === 0) { m /= 10; e += 1; } return { m, e }; }
const same = (p, q) => { const a = normal(p), b = normal(q); return a.m === b.m && a.e === b.e; };
/** The exponent of 10 in the standard form. */
export const orderOf = ({ m, e }) => String(m).length - 1 + e;
export const shift = ({ m, e }, k) => ({ m, e: e + k });
export const multiply = (p, q) => ({ m: p.m * q.m, e: p.e + q.e });
/** The number with all its digits, e.g. 0,00038 or 5.400.000. */
export function fullText(number) {
  const { m, e } = normal(number), digits = String(m).padStart(Math.max(1, 1 - e), '0');
  const whole = e >= 0 ? digits + '0'.repeat(e) : digits.slice(0, digits.length + e), rest = e >= 0 ? '' : digits.slice(e);
  return whole.replace(/\B(?=(\d{3})+$)/g, '.') + (rest && `,${rest}`);
}
/** "4,7" or "4.7" -> { m, e }. */
export function parseFactor(text) {
  const match = text.trim().match(/^(\d{1,4})(?:[.,](\d{1,4}))?$/);
  return match ? { m: Number(match[1] + (match[2] || '')), e: -(match[2] || '').length } : null;
}

export const NUMBERS = [{ m: 83, e: -6 }, { m: 54, e: 5 }, { m: 207, e: -4 }, { m: 912, e: -8 }, { m: 6, e: -1 }, { m: 1045, e: 1 }];
export const LIMIT = 9;
/** After k places to the right the number is written as first factor times 10^-k. */
export function judgeShift(number, k) {
  const order = orderOf(shift(number, k));
  return order === 0 ? null : order < 0 ? 'Ο πρώτος παράγοντας είναι μικρότερος από 1.' : 'Ο πρώτος παράγοντας δεν είναι μικρότερος από το 10.';
}

export const SIZES = [
  { name: 'Διάμετρος ατόμου', e: -10 }, { name: 'Διάμετρος ιού', e: -7 }, { name: 'Διάμετρος κόκκου άμμου', e: -3 },
  { name: 'Ύψος παιδιού', e: 0 }, { name: 'Ύψος βουνού', e: 3 }, { name: 'Διάμετρος της Γης', e: 7 },
];
export const PAIRS = [[1, 4], [0, 2], [2, 4], [4, 5], [1, 5]];
export function judgeRatio([small, big], x) {
  const p = SIZES[small].e, q = SIZES[big].e;
  if (x === q - p) return null;
  if (x === p - q) return 'Έλεγξε το πρόσημο. Ο αριθμός που ψάχνεις είναι μεγαλύτερος από 1.';
  if (x === p + q) return 'Πρόσθεσες τους εκθέτες. Για το «πόσες φορές μεγαλύτερο» διαιρώ.';
  return 'Διαίρεσε το μεγαλύτερο μήκος με το μικρότερο. Τι κάνω με τους εκθέτες στο πηλίκο;';
}

const f = (m, e, n) => ({ factor: { m, e }, exponent: n });
export const TASKS = [
  { times: true, p: f(3, 0, -4), q: f(2, 0, 9), raw: { m: 6, e: 0 } },
  { times: true, p: f(7, 0, -7), q: f(6, 0, -2), raw: { m: 42, e: 0 } },
  { times: false, p: f(8, 0, -3), q: f(4, 0, 5), raw: { m: 2, e: 0 } },
  { times: false, p: f(3, 0, -2), q: f(6, 0, -7), raw: { m: 5, e: -1 } },
  { times: true, p: f(25, -1, 6), q: f(4, 0, -3), raw: { m: 10, e: 0 } },
  { times: false, p: f(7, 0, -5), q: f(2, 0, -9), raw: { m: 35, e: -1 } },
];
export const rawExponent = ({ times, p, q }) => (times ? p.exponent + q.exponent : p.exponent - q.exponent);
export function answerOf(task) {
  const value = normal(shift(task.raw, rawExponent(task))), exponent = orderOf(value);
  return { factor: shift(value, -exponent), exponent };
}
/** Null when factor · 10^x is the result in standard form. */
export function judgeResult(task, factor, x) {
  const answer = answerOf(task), equal = same(shift(factor, x), shift(answer.factor, answer.exponent));
  if (factor.m === 0) return 'Ο πρώτος παράγοντας δεν μπορεί να είναι 0.';
  if (equal) return orderOf(factor) === 0 ? null : 'Η τιμή είναι σωστή, αλλά ο πρώτος παράγοντας πρέπει να είναι από το 1 ως το 10, χωρίς το 10.';
  if (normal(factor).m !== answer.factor.m) return `Έλεγξε την πράξη με τους πρώτους παράγοντες. ${task.times ? 'Τους πολλαπλασιάζω.' : 'Διαιρώ τον πρώτο με τον δεύτερο.'}`;
  if (same(factor, answer.factor) && x === rawExponent(task)) return 'Ο πρώτος παράγοντας είναι σωστός. Όταν όμως διόρθωσες τη μορφή, έπρεπε να αλλάξει και ο εκθέτης.';
  if (same(factor, answer.factor) && x - rawExponent(task) === rawExponent(task) - answer.exponent) return 'Ο πρώτος παράγοντας είναι σωστός. Στη διόρθωση όμως ο εκθέτης άλλαξε προς τη λάθος κατεύθυνση. Όταν ο πρώτος παράγοντας μικραίνει, ο εκθέτης μεγαλώνει, και αντίστροφα.';
  if (x === rawExponent(task)) return 'Τα ψηφία είναι σωστά. Έλεγξε τη θέση της υποδιαστολής στον πρώτο παράγοντα.';
  return `Τα ψηφία είναι σωστά. Έλεγξε τον εκθέτη. ${task.times ? 'Στο γινόμενο προσθέτω τους εκθέτες.' : 'Στο πηλίκο αφαιρώ τους εκθέτες.'}`;
}
