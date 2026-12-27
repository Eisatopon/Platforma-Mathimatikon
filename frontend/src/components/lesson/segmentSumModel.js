export const cm = value => String(Math.round(value * 10) / 10).replace('.', ',');

/** Two segments that are carried along a ray with the compass. `want` says how many times each one is used. */
export const PIECES = { AB: 4, KE: 2.5 };
export const END = 14;
export const BUILDS = [{ text: 'AB + KE', want: { AB: 1, KE: 1 } }, { text: 'AB − KE', want: { AB: 1, KE: -1 } }, { text: '2·AB + KE', want: { AB: 2, KE: 1 } }, { text: '3·KE − AB', want: { AB: -1, KE: 3 } }];
export const reach = moves => moves.reduce((at, { piece, way }) => at + way * PIECES[piece], 0);
export const fits = (moves, move) => { const at = reach([...moves, move]); return at > 0 && at <= END; };
export const count = moves => moves.reduce((sum, { piece, way }) => ({ ...sum, [piece]: sum[piece] + way }), { AB: 0, KE: 0 });
export function write(sum) {
  const parts = Object.entries(sum).filter(([, n]) => n !== 0).sort((p, q) => q[1] - p[1]);
  return parts.map(([piece, n], i) => `${n < 0 ? (i ? ' − ' : '−') : i ? ' + ' : ''}${Math.abs(n) === 1 ? '' : `${Math.abs(n)}·`}${piece}`).join('');
}
export function judgeBuild({ text, want }, moves) {
  const sum = count(moves);
  if (sum.AB === want.AB && sum.KE === want.KE) return null;
  const length = piece => PIECES[piece] * (sum[piece] - want[piece]);
  if (length('AB') + length('KE') === 0) return `Το ON έχει το σωστό μήκος, αλλά το έφτιαξες ως ${write(sum)}. Φτιάξε το ως ${text}.`;
  return `Τώρα έχεις φτιάξει το ${write(sum)}. Θέλεις το ${text}.`;
}

/** Three points on one line: A is at 0 and B at 6. */
export const LINE = { A: 0, B: 6, from: -4, to: 10 };
export const PLACES = [{ AK: 8, BK: 2 }, { AK: 4.5, BK: 1.5 }, { AK: 2.5, BK: 8.5 }];
export const gaps = k => ({ AK: Math.abs(k - LINE.A), BK: Math.abs(k - LINE.B) });
export function between(k) {
  const { AK, BK } = gaps(k), AB = LINE.B - LINE.A;
  if (k > LINE.B) return { middle: 'B', others: 'A και K', sum: `AB + BK = AK, δηλαδή ${cm(AB)} + ${cm(BK)} = ${cm(AK)}` };
  if (k < LINE.A) return { middle: 'A', others: 'K και B', sum: `KA + AB = KB, δηλαδή ${cm(AK)} + ${cm(AB)} = ${cm(BK)}` };
  return { middle: 'K', others: 'A και B', sum: `AK + KB = AB, δηλαδή ${cm(AK)} + ${cm(BK)} = ${cm(AB)}` };
}
export function judgePlace(task, k) {
  const now = gaps(k), okA = now.AK === task.AK, okB = now.BK === task.BK;
  if (okA && okB) return null;
  const says = `Τώρα είναι AK = ${cm(now.AK)} cm και BK = ${cm(now.BK)} cm.`;
  return okA ? `${says} Το AK είναι σωστό. Υπάρχει και άλλη θέση που απέχει τόσο από το A.` : okB ? `${says} Το BK είναι σωστό. Υπάρχει και άλλη θέση που απέχει τόσο από το B.` : says;
}

/** The route A, K, B on a grid of 1 cm. */
export const ROUTE = { A: [3, 3], B: [11, 3], start: [6, 7], x: [1, 14], y: [1, 9] };
const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
export const parts = K => [far(ROUTE.A, K), far(K, ROUTE.B)];
export const total = K => parts(K)[0] + parts(K)[1];
export const same = (a, b) => Math.abs(a - b) < 1e-9;
export const onLine = K => K[1] === ROUTE.A[1];
export const ROUTES = [
  { text: 'η διαδρομή A–K–B να έχει το ίδιο μήκος με το τμήμα AB', goal: 8, done: 'Το K είναι πάνω στο τμήμα AB. Μόνο τότε AK + KB = AB.' },
  { text: 'η διαδρομή A–K–B να είναι 10 cm, με το K έξω από την ευθεία AB', goal: 10, line: false, done: 'Η διαδρομή είναι τεθλασμένη με μήκος 5 + 5 = 10 cm. Είναι μεγαλύτερη από το AB, που είναι 8 cm.' },
  { text: 'η διαδρομή A–K–B να είναι 10 cm, με το K πάνω στην ευθεία AB', goal: 10, line: true, done: 'Το K είναι πάνω στην ευθεία, αλλά έξω από το τμήμα AB. Ο ένας δρόμος είναι 1 cm και ο άλλος 9 cm.' },
];
export function judgeRoute({ goal, line }, K) {
  if (parts(K).some(d => d === 0)) return 'Το K έπεσε πάνω σε ένα άκρο. Βάλε το σε άλλη θέση.';
  if (line === true && !onLine(K)) return 'Το K δεν είναι πάνω στην ευθεία AB.';
  if (line === false && onLine(K)) return 'Το K είναι πάνω στην ευθεία AB. Βάλε το έξω από αυτήν.';
  if (same(total(K), goal)) return null;
  return total(K) > goal ? `Η διαδρομή είναι μεγαλύτερη από ${goal} cm. Πώς θα μικρύνει;` : `Η διαδρομή είναι μικρότερη από ${goal} cm. Πώς θα μεγαλώσει;`;
}
