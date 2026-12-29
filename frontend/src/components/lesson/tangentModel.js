export const show = v => String(Math.round(v * 10) / 10).replace('.', ',');
export const cm = v => `${show(v)}\u00a0cm`;
export const KINDS = { out: 'Εξωτερική', touch: 'Εφαπτομένη', cut: 'Τέμνουσα', unknown: 'Δεν μπορώ να ξέρω' };
/** The position of a line at distance d from the centre of a circle with radius r. */
export const kind = (d, r) => (d > r ? 'out' : d === r ? 'touch' : 'cut');
export const COMMON = { out: 'δεν έχει κανένα κοινό σημείο', touch: 'έχει ένα κοινό σημείο', cut: 'έχει δύο κοινά σημεία' };
export const compare = (d, r) => (d > r ? 'μεγαλύτερη από την ακτίνα' : d === r ? 'ίση με την ακτίνα' : 'μικρότερη από την ακτίνα');

/** Distances are kept in halves of a centimetre. */
export const FARTHEST = 12, START = 10;
export const SLIDE = [
  { r: 3.5, want: 3.5, wish: 'να είναι εφαπτομένη του κύκλου', found: 'Μόνο το σημείο H είναι κοινό.' },
  { r: 4, want: 3.5, before: 'Η ε μετακινείται με βήματα του μισού εκατοστού.', wish: 'να βρεθεί στην πιο μακρινή από το O θέση όπου έχει ακόμη δύο κοινά σημεία με τον κύκλο', found: 'Με το επόμενο βήμα η ε γίνεται εφαπτομένη. Με πιο μικρά βήματα θα πήγαινε και πιο κοντά στα 4 cm, αλλά ποτέ στα 4 cm.', near: 'Έχει δύο κοινά σημεία, αλλά μπορεί να πάει και πιο μακριά από το O.' },
  { r: 2.5, want: 4, wish: 'να είναι εξωτερική και το σημείο του κύκλου που είναι πιο κοντά στην ε να απέχει από αυτήν 1,5 cm', found: 'Από το O ως τον κύκλο είναι 2,5 cm και από εκεί ως την ε άλλα 1,5 cm.', near: 'Είναι εξωτερική, αλλά όχι στη σωστή απόσταση. Κοίτα το κομμάτι του OH που είναι έξω από τον κύκλο.' },
  { r: 4.5, want: 0, wish: 'να τέμνει τον κύκλο στη μεγαλύτερη χορδή που γίνεται', found: 'Η ε περνά από το κέντρο και η χορδή είναι διάμετρος, 9 cm.', near: 'Η χορδή γίνεται και μεγαλύτερη. Μετακίνησε την ε και κοίτα το μήκος της.' },
];
// On the centre there is no segment OH to speak of.
const far = d => (d ? 'απόσταση OH' : 'απόσταση του O από την ε');
export function judgeSlide({ r, want, near }, d) {
  if (d === want) return null;
  const now = kind(d, r);
  return near && now === kind(want, r) ? near : `Τώρα η ${far(d)} είναι ${cm(d)}, δηλαδή ${compare(d, r)}. Η ε είναι ${KINDS[now].toLowerCase()} και ${COMMON[now]} με τον κύκλο.`;
}
export const explainSlide = ({ r, found }, d) => `Η ${far(d)} είναι ${cm(d)}, δηλαδή ${compare(d, r)}. ${found}`;

/** After a right answer every line of `lines` is drawn, at that many radii from O. */
export const FACTS = [
  { fact: 'Ο κύκλος έχει διάμετρο 14 cm. Η ε απέχει 7,5 cm από το κέντρο O.', answer: 'out', lines: [7.5 / 7], hint: 'Σύγκρινε την απόσταση με την ακτίνα, όχι με τη διάμετρο.', why: 'Η ακτίνα είναι 7 cm και η απόσταση είναι 7,5 cm, δηλαδή μεγαλύτερη.' },
  { fact: 'Ο κύκλος έχει ακτίνα 5,5 cm. Το K είναι σημείο της ε και OK = 4 cm.', answer: 'cut', lines: [0.55], point: ['K', 4 / 5.5], hint: 'Η απόσταση του O από την ε μπορεί να είναι μεγαλύτερη από το OK;', why: 'Η απόσταση του O από την ε είναι το πολύ 4 cm, γιατί το κάθετο τμήμα είναι το πιο σύντομο. Άρα είναι μικρότερη από την ακτίνα. Το σχήμα δείχνει μία από τις δυνατές θέσεις.' },
  { fact: 'Το A είναι σημείο του κύκλου. Η ε περνά από το A και είναι κάθετη στην ακτίνα OA.', answer: 'touch', lines: [1], hint: 'Ποιο τμήμα δείχνει εδώ την απόσταση του O από την ε;', why: 'Το OA είναι κάθετο στην ε, άρα η απόσταση του O από την ε είναι όση η ακτίνα.' },
  { fact: 'Το A είναι σημείο του κύκλου. Η ε είναι κάθετη στην ακτίνα OA σε ένα σημείο της, αλλά δεν ξέρω σε ποιο.', answer: 'unknown', lines: [0.5, 1], hint: 'Σχεδίασε την κάθετη σε διάφορα σημεία της ακτίνας, και στα άκρα της. Βγαίνει πάντα το ίδιο;', why: 'Αν η ε περνά από το A, είναι εφαπτομένη. Αν περνά από οποιοδήποτε άλλο σημείο της ακτίνας, είναι τέμνουσα.' },
  { fact: 'Το A είναι σημείο του κύκλου. Η ε περνά από το A και σχηματίζει με την OA γωνία 60°.', answer: 'cut', lines: [Math.sin((60 * Math.PI) / 180)], point: ['A', 1], hint: 'Είναι το OA το πιο σύντομο τμήμα από το O ως την ε;', why: 'Το OA δεν είναι κάθετο στην ε. Το κάθετο τμήμα είναι πιο σύντομο από την ακτίνα OA, άρα η απόσταση είναι μικρότερη από την ακτίνα. Η ε συναντά τον κύκλο και σε ένα δεύτερο σημείο, το B.' },
];
export const judgeFact = (item, answer) => (answer === item.answer ? null : item.hint);

/** The parallel lines ε and ζ are GAP apart. The centre is `h` above ε, between the two lines. */
export const GAP = 6, HIGHEST = 11, WIDEST = 9, FIRST = [4, 2];
export const MAKE = [
  { wish: 'να εφάπτεται στην ε και να έχει διάμετρο 5 cm', e: 'touch', diameter: 5 },
  { wish: 'να εφάπτεται και στην ε και στη ζ', e: 'touch', z: 'touch' },
  { wish: 'να εφάπτεται στην ε και να τέμνει τη ζ', e: 'touch', z: 'cut' },
  { wish: 'να εφάπτεται στη ζ, να μην έχει κοινό σημείο με την ε και το O να απέχει 4 cm από την ε', e: 'out', z: 'touch', height: 4 },
];
const SAYS = { out: 'δεν έχει κοινό σημείο με', touch: 'εφάπτεται', cut: 'τέμνει' };
const ON = { out: ['την ε', 'τη ζ'], touch: ['στην ε', 'στη ζ'], cut: ['την ε', 'τη ζ'] };
const said = (which, i) => `${SAYS[which]} ${ON[which][i]}`;
export const state = (h, r) => ({ e: kind(h, r), z: kind(GAP - h, r) });
export function judgeMake(item, h, r) {
  const now = state(h, r);
  if (now.e !== item.e) return `Το O απέχει ${cm(h)} από την ε και η ακτίνα είναι ${cm(r)}. Ο κύκλος ${said(now.e, 0)}.`;
  if (item.z && now.z !== item.z) return `Το O απέχει ${cm(GAP - h)} από τη ζ και η ακτίνα είναι ${cm(r)}. Ο κύκλος ${said(now.z, 1)}.`;
  if (item.diameter && 2 * r !== item.diameter) return `Εφάπτεται στην ε, αλλά η διάμετρος είναι ${cm(2 * r)}.`;
  if (item.height && h !== item.height) return `Οι θέσεις είναι σωστές, αλλά το O απέχει ${cm(h)} από την ε.`;
  return null;
}
export const explainMake = (h, r) => `Η ακτίνα είναι ${cm(r)}. Το O απέχει ${cm(h)} από την ε και ${cm(GAP - h)} από τη ζ. Ο κύκλος ${said(state(h, r).e, 0)} και ${said(state(h, r).z, 1)}.`;
