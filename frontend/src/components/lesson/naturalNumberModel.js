// Exact model for natural numbers from 0 to 99.999: place value, Greek number words, comparison and rounding.

export const MAX_NUMBER = 99999;
// Places from left to right, as they are written.
export const PLACES = [
  { name: 'Δεκάδες χιλιάδων', short: 'δεκάδες χιλιάδων', value: 10000 },
  { name: 'Χιλιάδες', short: 'χιλιάδες', value: 1000 },
  { name: 'Εκατοντάδες', short: 'εκατοντάδες', value: 100 },
  { name: 'Δεκάδες', short: 'δεκάδες', value: 10 },
  { name: 'Μονάδες', short: 'μονάδες', value: 1 },
];
export const ROUNDING_UNITS = [
  { value: 10, label: 'Στη δεκάδα', article: 'στη δεκάδα', kept: 'των δεκάδων', deciding: 'των μονάδων' },
  { value: 100, label: 'Στην εκατοντάδα', article: 'στην εκατοντάδα', kept: 'των εκατοντάδων', deciding: 'των δεκάδων' },
  { value: 1000, label: 'Στη χιλιάδα', article: 'στη χιλιάδα', kept: 'των χιλιάδων', deciding: 'των εκατοντάδων' },
  { value: 10000, label: 'Στη δεκάδα χιλιάδων', article: 'στη δεκάδα χιλιάδων', kept: 'των δεκάδων χιλιάδων', deciding: 'των χιλιάδων' },
];

export function clampNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(0, Math.min(MAX_NUMBER, Math.trunc(parsed))) : 0;
}
// Greek convention: groups of three digits separated by a dot.
export function formatNumber(value) {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
// Five digits, one per place, with leading zeros.
export function digitsOf(value) {
  return String(clampNumber(value)).padStart(5, '0').split('').map(Number);
}
export const digitCount = value => String(clampNumber(value)).length;
// Non-zero parts of the expanded form, e.g. 30.407 -> [[3, 10000], [4, 100], [7, 1]].
export function expandedParts(value) {
  return digitsOf(value).map((digit, i) => [digit, PLACES[i].value]).filter(([digit]) => digit !== 0);
}
export function expandedText(value) {
  const parts = expandedParts(value);
  if (!parts.length) return '0';
  return parts.map(([digit, place]) => (place === 1 ? String(digit) : `${digit}·${formatNumber(place)}`)).join(' + ');
}
export function expandedSum(value) {
  const parts = expandedParts(value);
  return parts.length ? parts.map(([digit, place]) => formatNumber(digit * place)).join(' + ') : '0';
}

const UNITS = ['', 'ένα', 'δύο', 'τρία', 'τέσσερα', 'πέντε', 'έξι', 'επτά', 'οκτώ', 'εννέα'];
const TEENS = ['δέκα', 'έντεκα', 'δώδεκα', 'δεκατρία', 'δεκατέσσερα', 'δεκαπέντε', 'δεκαέξι', 'δεκαεπτά', 'δεκαοκτώ', 'δεκαεννέα'];
const TENS = ['', '', 'είκοσι', 'τριάντα', 'σαράντα', 'πενήντα', 'εξήντα', 'εβδομήντα', 'ογδόντα', 'ενενήντα'];
const HUNDREDS = ['', 'εκατόν', 'διακόσια', 'τριακόσια', 'τετρακόσια', 'πεντακόσια', 'εξακόσια', 'επτακόσια', 'οκτακόσια', 'εννιακόσια'];
// "Χιλιάδες" is feminine, so the number in front of it changes form: τρεις χιλιάδες, είκοσι μία χιλιάδες.
const FEMININE = { 'ένα': 'μία', 'τρία': 'τρεις', 'τέσσερα': 'τέσσερις', 'δεκατρία': 'δεκατρείς', 'δεκατέσσερα': 'δεκατέσσερις' };

function belowHundred(n) {
  if (n < 10) return UNITS[n];
  if (n < 20) return TEENS[n - 10];
  return [TENS[Math.floor(n / 10)], UNITS[n % 10]].filter(Boolean).join(' ');
}
function belowThousand(n) {
  if (n === 100) return 'εκατό';
  return [HUNDREDS[Math.floor(n / 100)], belowHundred(n % 100)].filter(Boolean).join(' ');
}
export function numberToWords(value) {
  const n = clampNumber(value);
  if (n === 0) return 'μηδέν';
  const thousands = Math.floor(n / 1000), rest = n % 1000;
  const words = [];
  if (thousands === 1) words.push('χίλια');
  else if (thousands > 1) words.push(`${belowHundred(thousands).split(' ').map(word => FEMININE[word] || word).join(' ')} χιλιάδες`);
  if (rest) words.push(belowThousand(rest));
  return words.join(' ');
}

// Compares two numbers the way it is done by hand: digit count first, then digits from the left.
export function compareNumbers(first, second) {
  const a = clampNumber(first), b = clampNumber(second);
  const symbol = a < b ? '<' : a > b ? '>' : '=';
  if (a === b) return { symbol, reason: 'equal', place: null };
  if (digitCount(a) !== digitCount(b)) return { symbol, reason: 'length', place: null };
  const da = digitsOf(a), db = digitsOf(b);
  const index = da.findIndex((digit, i) => digit !== db[i]);
  return { symbol, reason: 'digit', place: index, digits: [da[index], db[index]] };
}
export const sortAscending = numbers => [...numbers].map(clampNumber).sort((a, b) => a - b);

// Rounding to the nearest multiple of unit (10, 100, 1000 or 10000), with the digit that decides.
export function roundNumber(value, unit) {
  const n = clampNumber(value);
  const lower = Math.floor(n / unit) * unit, upper = lower + unit;
  const decidingDigit = Math.floor((n % unit) / (unit / 10));
  const up = decidingDigit >= 5;
  const rounded = up ? upper : lower;
  const keptDigit = Math.floor(n / unit) % 10;
  return {
    number: n, unit, lower, upper, middle: lower + unit / 2, rounded, up, decidingDigit, keptDigit,
    carries: up && keptDigit === 9,
    position: ((n - lower) / unit) * 100,
    // All naturals of the model's range that round to the same result.
    interval: [Math.max(0, rounded - unit / 2), Math.min(MAX_NUMBER, rounded + unit / 2 - 1)],
  };
}
// Typical error: rounding step by step through the smaller places. Null when it gives the right answer.
export function chainRounding(value, unit) {
  let current = clampNumber(value);
  const steps = [];
  for (let step = 10; step <= unit; step *= 10) { current = roundNumber(current, step).rounded; steps.push(current); }
  return steps.length > 1 && current !== roundNumber(value, unit).rounded ? { steps, result: current } : null;
}

export const ORDERING_SETS = [
  { label: 'Ίδιο πλήθος ψηφίων', numbers: [8099, 8909, 8990, 8900] },
  { label: 'Διαφορετικό πλήθος ψηφίων', numbers: [999, 1001, 990, 10000] },
  { label: 'Ίδια ψηφία, άλλη σειρά', numbers: [582, 258, 825, 285] },
];
