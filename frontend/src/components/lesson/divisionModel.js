// Exact model for Euclidean division of natural numbers: quotient and remainder, divisibility and word problems.
import { formatNumber } from './naturalNumberModel';

// Δ = δ·π + υ with 0 ≤ υ < δ. Division by 0 is not defined, so it gives null.
export function divide(dividend, divisor) {
  if (divisor === 0) return null;
  const remainder = dividend % divisor;
  return { quotient: (dividend - remainder) / divisor, remainder };
}
export function equalityText(dividend, divisor, quotient, remainder) {
  return `${formatNumber(dividend)} = ${formatNumber(divisor)}·${formatNumber(quotient)} + ${formatNumber(remainder)}`;
}

export function describeDivision(dividend, divisor) {
  const result = divide(dividend, divisor);
  if (result === null) return null;
  const { quotient, remainder } = result;
  return {
    quotient, remainder, exact: remainder === 0,
    line: equalityText(dividend, divisor, quotient, remainder),
    // One group fewer: the equality holds, but the remainder is too large.
    tooSmall: quotient > 0 ? { quotient: quotient - 1, remainder: remainder + divisor, line: equalityText(dividend, divisor, quotient - 1, remainder + divisor) } : null,
    // One group more: the product exceeds the dividend.
    tooLarge: { quotient: quotient + 1, product: divisor * (quotient + 1), missing: divisor - remainder },
    // The same equality read as a division by the quotient. It is one only when υ < π.
    exchanged: quotient > 0 && quotient !== divisor ? { divisor: quotient, valid: remainder < quotient } : null,
  };
}

// Does δ divide α? If not, how far are the multiples of δ on each side?
export function describeDivisibility(number, divisor) {
  const { quotient, remainder } = divide(number, divisor);
  const divides = remainder === 0, lower = divisor * quotient;
  return {
    quotient, remainder, divides, lower, upper: lower + divisor,
    toLower: remainder, toUpper: divides ? 0 : divisor - remainder,
    // Part of the number line that shows the number and the multiples around it.
    from: divisor * Math.max(0, quotient - 1), to: divisor * (quotient + 1),
  };
}

export const WEEKDAYS = ['Δευτέρα', 'Τρίτη', 'Τετάρτη', 'Πέμπτη', 'Παρασκευή', 'Σάββατο', 'Κυριακή'];
const count = (n, one, many) => `${formatNumber(n)} ${n === 1 ? one : many}`;

// Same division, different question: the answer may be π, π + 1 or υ.
// `mistake` is the usual wrong answer; it is null when it would be right.
export const PROBLEMS = [
  {
    id: 'pack', label: 'Γεμάτες θήκες',
    question: (total, size) => `Έχουμε ${total} αυγά και θήκες των ${size}. Πόσες θήκες γεμίζουν τελείως;`,
    solve: ({ quotient, remainder }) => ({
      uses: 'Το πηλίκο', answer: count(quotient, 'γεμάτη θήκη', 'γεμάτες θήκες'),
      why: remainder === 0 ? 'Το υπόλοιπο είναι 0, άρα δεν περισσεύει κανένα αυγό.' : `${remainder === 1 ? 'Το αυγό που περισσεύει δεν γεμίζει' : `Τα ${remainder} αυγά που περισσεύουν δεν γεμίζουν`} άλλη θήκη.`,
      mistake: remainder === 0 ? null : { value: count(quotient + 1, 'θήκη', 'θήκες'), why: 'Η τελευταία θήκη δεν θα ήταν γεμάτη.' },
    }),
  },
  {
    id: 'carry', label: 'Να χωρέσουν όλοι',
    question: (total, size) => `${total} άτομα θα πάνε εκδρομή με λεωφορεία. Κάθε λεωφορείο έχει ${size} θέσεις. Πόσα λεωφορεία χρειάζονται τουλάχιστον;`,
    solve: ({ quotient, remainder }) => ({
      uses: remainder === 0 ? 'Το πηλίκο' : 'Το πηλίκο συν 1',
      answer: remainder === 0 ? count(quotient, 'λεωφορείο', 'λεωφορεία') : count(quotient + 1, 'λεωφορείο', 'λεωφορεία'),
      why: remainder === 0 ? 'Το υπόλοιπο είναι 0, άρα όλοι χωρούν ακριβώς.' : `${remainder === 1 ? 'Περισσεύει 1 άτομο' : `Περισσεύουν ${remainder} άτομα`}, άρα χρειάζεται ακόμη ένα λεωφορείο.`,
      mistake: remainder === 0 ? null : { value: count(quotient, 'λεωφορείο', 'λεωφορεία'), why: `Τότε ${remainder === 1 ? '1 άτομο δεν θα είχε' : `${remainder} άτομα δεν θα είχαν`} θέση.` },
    }),
  },
  {
    id: 'share', label: 'Τι περισσεύει',
    question: (total, size) => `Μοιράζουμε ${total} κάρτες σε ${size} παιδιά. Όλα παίρνουν το ίδιο πλήθος και όσο γίνεται περισσότερες. Πόσες κάρτες περισσεύουν;`,
    solve: ({ quotient, remainder }) => ({
      uses: 'Το υπόλοιπο', answer: count(remainder, 'κάρτα', 'κάρτες'),
      why: quotient === 0 ? 'Οι κάρτες είναι λιγότερες από τα παιδιά, άρα δεν μοιράζεται καμία.' : `Κάθε παιδί παίρνει ${count(quotient, 'κάρτα', 'κάρτες')}.`,
      mistake: quotient === remainder || quotient === 0 ? null : { value: count(quotient, 'κάρτα', 'κάρτες'), why: 'Αυτό είναι το πηλίκο. Δείχνει πόσες κάρτες παίρνει κάθε παιδί.' },
    }),
  },
  {
    id: 'week', label: 'Ποια ημέρα θα είναι', fixedDivisor: 7,
    question: (total, size, start) => `Σήμερα είναι ${WEEKDAYS[start]}. Ποια ημέρα θα είναι μετά από ${total} ημέρες;`,
    solve: ({ quotient, remainder }, start) => ({
      uses: 'Το υπόλοιπο', answer: WEEKDAYS[(start + remainder) % 7],
      why: `${quotient === 0 ? 'Δεν συμπληρώνεται εβδομάδα.' : `${quotient === 1 ? 'Μετά από 1 ολόκληρη εβδομάδα' : `Μετά από ${quotient} ολόκληρες εβδομάδες`} είναι πάλι ${WEEKDAYS[start]}.`} ${remainder === 0 ? 'Δεν περισσεύει καμία ημέρα.' : `Μετράμε ακόμη ${count(remainder, 'ημέρα', 'ημέρες')}.`}`,
      mistake: { value: WEEKDAYS[(start + remainder + 6) % 7], why: 'Αυτό βγαίνει αν μετρήσεις τη σημερινή ημέρα ως πρώτη. Η πρώτη ημέρα που μετράμε είναι η αυριανή.' },
    }),
  },
];
export function solveProblem(problem, total, size, start = 0) {
  const divisor = problem.fixedDivisor || size, division = divide(total, divisor);
  return { ...problem.solve(division, start), divisor, division, question: problem.question(total, divisor, start), line: equalityText(total, divisor, division.quotient, division.remainder) };
}
