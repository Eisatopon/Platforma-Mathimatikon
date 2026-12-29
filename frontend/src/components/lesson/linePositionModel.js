/** Every line is { a, p }: its direction in degrees and one of its points, measured from the middle of the drawing with y upwards. */
const unit = a => [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
export const along = ([x, y], a, r) => { const [u, v] = unit(a); return [x + r * u, y + r * v]; };
export function meeting(l, m) {
  const [a, b] = unit(l.a), [c, d] = unit(m.a), det = a * d - b * c;
  if (Math.abs(det) < 1e-9) return null;
  const x = m.p[0] - l.p[0], y = m.p[1] - l.p[1];
  return along(l.p, l.a, (x * d - y * c) / det);
}
const through = ([x, y], a) => ({ a, p: Math.abs(Math.cos((a * Math.PI) / 180)) > 0.5 ? [0, y - x * Math.tan((a * Math.PI) / 180)] : [x - y / Math.tan((a * Math.PI) / 180), 0] });

/** Two lines in a small frame. `tag` says towards which end of the lines the names are written. */
export const ZOOM = 6, HALF = [300, 200];
const cross = (at, a, b, tag) => ({ lines: [through(at, a), through(at, b)], tag });
export const FAR = [
  { lines: [{ a: 14, p: [0, 70] }, { a: 14, p: [0, -60] }], tag: 1 },
  cross([950, 60], -5, 4, -1),
  cross([-60, -700], 97, 84, 1),
  { lines: [{ a: 100, p: [-50, 0] }, { a: 100, p: [55, 0] }], tag: 1 },
  cross([-1400, -250], 12, 8, 1),
  { lines: [{ a: -33, p: [0, 62] }, { a: -33, p: [0, -110] }], tag: -1 },
];
export const POSITIONS = { cross: 'Τέμνονται', parallel: 'Είναι παράλληλες' };
export const position = ({ lines }) => (meeting(...lines) ? 'cross' : 'parallel');
export const inside = (at, zoom, margin = 12) => at !== null && at.every((v, i) => Math.abs(v) <= HALF[i] * zoom - margin * zoom);
/** The smallest zoom that shows the common point. */
export const reveals = item => { const at = meeting(...item.lines); return at === null ? 1 : [...Array(ZOOM)].map((_, i) => i + 1).find(zoom => inside(at, zoom)); };
export function judgeFar(item, answer, zoom) {
  if (answer === position(item)) return null;
  if (answer === 'cross') return zoom < ZOOM ? 'Δεν φαίνεται κοινό σημείο. Κοίταξε όσο πιο μακριά γίνεται.' : 'Ούτε εδώ φαίνεται κοινό σημείο. Πλησιάζουν οι δύο ευθείες προς κάποια άκρη του σχεδίου;';
  return inside(meeting(...item.lines), zoom) ? 'Κοίταξε προσεκτικά όλο το σχέδιο. Έχουν κοινό σημείο οι δύο ευθείες;' : 'Το σχέδιο σταματά, οι ευθείες όχι. Κοίταξε πιο μακριά.';
}

/** The set square slides along the ruler. The ruler stands at `base`, a point of the line. M is `height` steps away from the line. */
export const UNIT = 10, TURN = 5, TURNS = 6, SLIDES = 16;
export const MOVES = [
  { direction: 12, base: [205, 330], height: 14, reach: 120, start: { turn: -3, slide: 0 } },
  { direction: -20, base: [170, 95], height: -13, reach: 130, start: { turn: 4, slide: 0 } },
  { direction: 35, base: [235, 325], height: 11, reach: 110, start: { turn: 2, slide: 0 } },
];
export function judgeMove(item, { turn, slide }) {
  if (turn !== 0) return slide === 0 ? 'Η πλευρά του γνώμονα δεν είναι ολόκληρη πάνω στην ε. Στρίψε πρώτα τον γνώμονα μαζί με τον χάρακα.' : 'Ο γνώμονας ξεκίνησε στραβά: η πλευρά του δεν ήταν ολόκληρη πάνω στην ε. Διόρθωσε το στρίψιμο.';
  return slide === item.height ? null : slide === 0 ? 'Η πλευρά είναι πάνω στην ε. Τώρα μετακίνησε τον γνώμονα κατά μήκος του χάρακα.' : 'Η πλευρά του γνώμονα δεν περνά ακόμη από το M. Μετακίνησέ τον κατά μήκος του χάρακα.';
}

/** What follows from the data for the two lines asked. Each drawing agrees with the data; two drawings show that both cases are possible. */
export const ANSWERS = { parallel: 'Παράλληλες', square: 'Κάθετες', cross: 'Τέμνονται, όχι κάθετα', unknown: 'Δεν μπορώ να ξέρω' };
const flat = y => ({ a: 0, p: [0, y] }), up = (x, a = 90) => ({ a, p: [x, 0] });
export const FACTS = [
  { data: 'ε ∥ ζ και η ⊥ ε', ask: ['ζ', 'η'], drawings: [{ ε: flat(60), ζ: flat(-60), η: up(0) }], marks: ['εη', 'ζη'], hint: 'Η η είναι κάθετη στη μία από δύο παράλληλες. Τι ξέρεις για την άλλη;', why: 'Η η είναι κάθετη στη μία από δύο παράλληλες, άρα είναι κάθετη και στην άλλη.' },
  { data: 'η ε τέμνει τη ζ και η ζ τέμνει την η', ask: ['ε', 'η'], drawings: [{ ε: up(-100, 65), ζ: flat(0), η: up(100, 65) }, { ε: up(-60, 60), ζ: flat(-20), η: up(60, 120) }], marks: [], hint: 'Σχεδίασε την ε και τη ζ. Μετά δοκίμασε δύο διαφορετικές θέσεις για την η.', why: 'Τα δύο σχήματα έχουν τα ίδια δεδομένα. Στο πρώτο οι ε και η είναι παράλληλες, στο δεύτερο τέμνονται.' },
  { data: 'ε ⊥ η και ζ ⊥ η', ask: ['ε', 'ζ'], drawings: [{ ε: up(-110), ζ: up(110), η: flat(-20) }], marks: ['εη', 'ζη'], hint: 'Αν οι ε και ζ είχαν κοινό σημείο, πόσες κάθετες στην η θα περνούσαν από αυτό;', why: 'Είναι κάθετες στην ίδια ευθεία και είναι διαφορετικές.' },
  { data: 'ε ∥ ζ και η η σχηματίζει με την ε γωνία 70°', ask: ['ζ', 'η'], drawings: [{ ε: flat(60), ζ: flat(-60), η: up(0, 70) }], marks: [], hint: 'Η η τέμνει την ε. Μπορεί να μην τέμνει τη ζ; Και αν ήταν κάθετη στη ζ, τι γωνία θα σχημάτιζε με την ε;', why: 'Η η τέμνει την ε, άρα και τη ζ. Αν ήταν κάθετη στη ζ, θα ήταν κάθετη και στην ε.' },
  { data: 'ε ∥ ζ και ζ ∥ η', ask: ['ε', 'η'], drawings: [{ ε: flat(75), ζ: flat(0), η: flat(-75) }], marks: [], hint: 'Αν οι ε και η είχαν κοινό σημείο, πόσες παράλληλες στη ζ θα περνούσαν από αυτό;', why: 'Είναι παράλληλες στην ίδια ευθεία και είναι διαφορετικές.' },
  { data: 'ε ⊥ ζ και η η σχηματίζει με τη ζ γωνία 50°', ask: ['ε', 'η'], drawings: [{ ε: up(-60), ζ: flat(-20), η: up(40, 50) }], marks: ['εζ'], hint: 'Δοκίμασε: αν ήταν ε ∥ η, τι γωνία θα σχημάτιζε η η με τη ζ; Και αν ήταν ε ⊥ η, ποια θέση θα είχαν οι ζ και η;', why: 'Αν ήταν παράλληλες, η ζ θα ήταν κάθετη και στην η. Αν ήταν κάθετες, οι ζ και η θα ήταν παράλληλες. Τίποτα από τα δύο δεν συμβαίνει.' },
];
export function between(l, m) { const d = (((l.a - m.a) % 180) + 180) % 180; return d === 0 ? 'parallel' : d === 90 ? 'square' : 'cross'; }
export const conclusion = ({ ask: [p, q], drawings }) => { const found = new Set(drawings.map(d => between(d[p], d[q]))); return found.size === 1 ? [...found][0] : 'unknown'; };
export const judgeFact = (item, answer) => (answer === conclusion(item) ? null : item.hint);
