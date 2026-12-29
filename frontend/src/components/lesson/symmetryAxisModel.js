const R3 = Math.sqrt(3), near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.01;
/** Points around the origin, y downwards. `radii` repeat around the turn, starting from the angle `from` in degrees. */
const around = (count, radii, from) => Array.from({ length: count }, (_, i) => { const t = ((from + (360 / count) * i) * Math.PI) / 180, r = radii[i % radii.length]; return [r * Math.cos(t), -r * Math.sin(t)]; });
/** The image of a point in the line through the origin that leans `degrees` from the horizontal. */
export const mirror = (degrees, [x, y]) => { const t = (-2 * degrees * Math.PI) / 180; return [x * Math.cos(t) + y * Math.sin(t), x * Math.sin(t) - y * Math.cos(t)]; };
/** Every vertex must fall on a vertex and every side on a side. */
export function isAxis(points, degrees) {
  const to = points.map(p => points.findIndex(q => near(mirror(degrees, p), q))), n = points.length;
  return to.every((j, i) => { const k = to[(i + 1) % n]; return j >= 0 && k >= 0 && [1, n - 1].includes((k - j + n) % n); });
}
export const meetsVertex = (points, degrees) => points.some(p => near(mirror(degrees, p), p));
/** All the axes: each one passes through a vertex or through the middle of a side. */
export function axesOf(points) {
  const middles = points.map((p, i) => { const q = points[(i + 1) % points.length]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; });
  const angles = [...points, ...middles].map(([x, y]) => Math.round(((Math.atan2(-y, x) * 180) / Math.PI + 360) * 1000) / 1000 % 180);
  return [...new Set(angles)].filter(a => isAxis(points, a)).sort((a, b) => a - b);
}

export const STEP = 15, STARTS = 1;
const box = (w, h) => [[-w, -h], [w, -h], [w, h], [-w, h]];
const leans = degrees => degrees % 90 !== 0;
export const TURN = [
  { name: 'ορθογώνιο με διαφορετικό μήκος και πλάτος', points: box(75 * R3, 75), wish: 'να είναι άξονας συμμετρίας του σχήματος', fits: () => true, found: 'Η ε περνά από τα μέσα δύο απέναντι πλευρών. Κάθε κορυφή πέφτει σε κορυφή.' },
  { name: 'τετράγωνο', points: box(95, 95), wish: 'να είναι πλάγια και να είναι άξονας συμμετρίας του σχήματος', fits: (_, a) => leans(a), but: 'Είναι άξονας, αλλά δεν είναι πλάγια. Βρες έναν άλλον.', found: 'Η ε περνά από δύο απέναντι κορυφές. Οι άλλες δύο κορυφές αλλάζουν θέση μεταξύ τους.' },
  { name: 'τρίγωνο με τρεις ίσες πλευρές', points: around(3, [130], 90), wish: 'να είναι πλάγια και να είναι άξονας συμμετρίας του σχήματος', fits: (_, a) => leans(a), but: 'Είναι άξονας, αλλά δεν είναι πλάγια. Βρες έναν άλλον.', found: 'Η ε περνά από μια κορυφή και από το μέσο της απέναντι πλευράς.' },
  { name: 'σχήμα με έξι ίσες πλευρές και έξι ίσες γωνίες', points: around(6, [130], 0), wish: 'να είναι άξονας συμμετρίας του σχήματος και να μην περνά από κορυφή', fits: (points, a) => !meetsVertex(points, a), but: 'Είναι άξονας, αλλά περνά από δύο κορυφές. Βρες έναν άλλον.', found: 'Η ε περνά από τα μέσα δύο απέναντι πλευρών και από καμία κορυφή.' },
];
export function judgeTurn({ points, fits, but }, degrees) {
  if (!isAxis(points, degrees)) return 'Το συμμετρικό του σχήματος, με μοβ γραμμή, δεν πέφτει ακριβώς πάνω στο σχήμα.';
  return fits(points, degrees) ? null : but;
}

export const COUNTS = { 0: 'Κανέναν', 1: 'Έναν', 2: 'Δύο', 3: 'Τρεις', 4: 'Τέσσερις' };
const a = 42;
export const SHAPES = [
  { name: 'τετράπλευρο. Οι δύο πάνω πλευρές είναι ίσες, οι δύο κάτω είναι ίσες και πιο μεγάλες', points: [[0, -100], [75, -30], [0, 130], [-75, -30]], found: 'Άξονας είναι μόνο η κατακόρυφη ευθεία. Οι πάνω πλευρές είναι μικρότερες από τις κάτω, άρα το πάνω μέρος δεν πέφτει πάνω στο κάτω.' },
  { name: 'πλάγιο τετράπλευρο με απέναντι πλευρές παράλληλες, χωρίς ορθές γωνίες και με άνισες διπλανές πλευρές', points: [[-60, -65], [140, -65], [60, 65], [-140, 65]], found: 'Όπως κι αν το διπλώσω, κάποια κορυφή δεν πέφτει σε κορυφή. Το σχήμα χωρίζεται σε ίσα μέρη, αλλά αυτά δεν είναι συμμετρικά ως προς ευθεία.' },
  { name: 'αστέρι με τέσσερις ίσες μύτες', points: around(8, [135, 60], 90), found: 'Δύο άξονες περνούν από απέναντι μύτες και δύο περνούν ανάμεσα στις μύτες.' },
  { name: 'τετράπλευρο με τέσσερις ίσες πλευρές, χωρίς ορθές γωνίες', points: [[0, -75], [135, 0], [0, 75], [-135, 0]], found: 'Άξονες είναι οι δύο ευθείες που περνούν από απέναντι κορυφές.' },
  { name: 'αστέρι με τρεις ίσες μύτες', points: around(6, [135, 48], 90), found: 'Από κάθε μύτη περνά ένας άξονας.' },
  { name: 'σχήμα σαν το γράμμα Ζ με τετράγωνες γωνίες', points: [[-3 * a, -2 * a], [a, -2 * a], [a, 0], [3 * a, 0], [3 * a, 2 * a], [-a, 2 * a], [-a, 0], [-3 * a, 0]], found: 'Όποια ευθεία κι αν δοκιμάσω, το ένα μέρος δεν πέφτει πάνω στο άλλο.' },
];
export function judgeCount({ points }, answer) {
  const right = axesOf(points).length;
  if (Number(answer) === right) return null;
  return Number(answer) < right ? 'Υπάρχουν περισσότεροι. Δοκίμασε οριζόντιες, κατακόρυφες και πλάγιες ευθείες.' : 'Δεν είναι τόσοι. Για κάθε ευθεία που σκέφτηκες, έλεγξε αν κάθε κορυφή πέφτει σε κορυφή.';
}

/** A board of SIDE by SIDE small squares; a cell is [row, column] from the top left. */
export const SIDE = 8;
const FLIPS = { upright: ([r, c]) => [r, SIDE - 1 - c], level: ([r, c]) => [SIDE - 1 - r, c], slanted: ([r, c]) => [c, r] };
export const key = cell => cell.join();
export const PAINT = [
  { axes: ['upright'], given: [[1, 3], [2, 2], [3, 1], [3, 2], [5, 3]] },
  { axes: ['level'], given: [[0, 4], [1, 2], [2, 5], [3, 3], [4, 3], [6, 6]] },
  { axes: ['slanted'], given: [[0, 3], [1, 1], [1, 4], [2, 5], [6, 5]] },
  { axes: ['upright', 'level'], given: [[0, 3], [1, 1], [2, 5]] },
];
/** The fewest cells that hold the given ones and stay the same in every axis. */
export function complete({ axes, given }) {
  const all = new Map(given.map(cell => [key(cell), cell]));
  for (const cell of all.values()) for (const axis of axes) { const image = FLIPS[axis](cell); all.set(key(image), image); }
  return new Set(all.keys());
}
export function judgePaint(item, painted) {
  const want = complete(item), given = new Set(item.given.map(key)), extra = painted.filter(k => !want.has(k)).length, missing = [...want].filter(k => !given.has(k) && !painted.includes(k)).length;
  const two = item.axes.length > 1, all = [...given, ...painted], closed = all.every(k => item.axes.every(axis => all.includes(key(FLIPS[axis](k.split(',').map(Number))))));
  if (extra && closed) return 'Το σχέδιο έχει την ιδιότητα που ζητάμε, αλλά γίνεται και με λιγότερα τετραγωνάκια.';
  if (extra) return `${extra === 1 ? 'Έβαψες ένα τετραγωνάκι που δεν χρειάζεται' : `Έβαψες ${extra} τετραγωνάκια που δεν χρειάζονται`}. Ξεκίνα από κάθε πράσινο και βρες πού πέφτει, όταν διπλώνω πάνω ${two ? 'σε κάθε άξονα' : 'στην ε'}.`;
  if (missing) return item.axes.length > 1 ? 'Λείπουν τετραγωνάκια. Κάθε βαμμένο πρέπει να έχει το συμμετρικό του και ως προς τους δύο άξονες.' : 'Λείπουν τετραγωνάκια. Κάποιο βαμμένο δεν έχει το συμμετρικό του.';
  return null;
}
