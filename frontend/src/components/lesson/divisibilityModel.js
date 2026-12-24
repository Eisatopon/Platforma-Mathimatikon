// Exact model for divisibility rules, prime factorisation, greatest common divisor (ΜΚΔ) and least common multiple (ΕΚΠ).
import { formatNumber } from './naturalNumberModel';

export const DIVISORS = [2, 3, 4, 5, 9, 10, 25];
const KIND = { 2: 'last', 5: 'last', 10: 'last', 3: 'sum', 9: 'sum', 4: 'lastTwo', 25: 'lastTwo' };
const digitsOf = number => String(number).split('').map(Number);

export const RULES = {
  2: 'Κοιτάμε το τελευταίο ψηφίο. Πρέπει να είναι 0, 2, 4, 6 ή 8.',
  5: 'Κοιτάμε το τελευταίο ψηφίο. Πρέπει να είναι 0 ή 5.',
  10: 'Κοιτάμε το τελευταίο ψηφίο. Πρέπει να είναι 0.',
  3: 'Προσθέτουμε όλα τα ψηφία. Το άθροισμα πρέπει να διαιρείται με το 3.',
  9: 'Προσθέτουμε όλα τα ψηφία. Το άθροισμα πρέπει να διαιρείται με το 9.',
  4: 'Κοιτάμε τον αριθμό που σχηματίζουν τα δύο τελευταία ψηφία. Πρέπει να διαιρείται με το 4.',
  25: 'Κοιτάμε τον αριθμό που σχηματίζουν τα δύο τελευταία ψηφία. Πρέπει να διαιρείται με το 25.',
};

// A usual wrong argument. It is null when the wrong argument would lead to the right conclusion.
function usualMistake(number, divisor, divides) {
  if (number === 0) return null;
  const last = number % 10;
  if (divisor === 10 && last === 5) return 'τελειώνει σε 5, άρα διαιρείται με το 10';
  if (divisor === 25 && !divides && last % 5 === 0) return `τελειώνει σε ${last}, άρα διαιρείται με το 25`;
  if (divisor === 4 && !divides && last % 2 === 0) return 'είναι άρτιος, άρα διαιρείται με το 4';
  if (divisor === 4 && divides && last % 4 !== 0) return `τελειώνει σε ${last}, άρα δεν διαιρείται με το 4`;
  if (divisor === 9 && !divides && number % 3 === 0) return 'διαιρείται με το 3, άρα διαιρείται και με το 9';
  if (KIND[divisor] === 'sum') {
    const looksRight = last !== 0 && last % divisor === 0;
    if (looksRight !== divides) return `τελειώνει σε ${last}, άρα ${looksRight ? 'διαιρείται' : 'δεν διαιρείται'} με το ${divisor}`;
  }
  return null;
}

export function checkRule(number, divisor) {
  const kind = KIND[divisor], digits = digitsOf(number);
  const looked = kind === 'last' ? number % 10 : kind === 'lastTwo' ? number % 100 : digits.reduce((sum, digit) => sum + digit, 0);
  const divides = looked % divisor === 0;
  return {
    kind, digits, looked, divides,
    usedDigits: kind === 'sum' ? digits.length : Math.min(digits.length, kind === 'last' ? 1 : 2),
    quotient: Math.floor(number / divisor), remainder: number % divisor,
    // Keep the other digits: which last digits make the number divisible?
    lastDigits: Array.from({ length: 10 }, (_, i) => i).filter(i => (number - (number % 10) + i) % divisor === 0),
    mistake: usualMistake(number, divisor, divides),
  };
}

export function divisorsOf(number) {
  return Array.from({ length: number }, (_, i) => i + 1).filter(i => number % i === 0);
}

const SUPERSCRIPTS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const powerText = (prime, exponent) => `${prime}${exponent === 1 ? '' : String(exponent).split('').map(d => SUPERSCRIPTS[d]).join('')}`;
export const productText = factors => (factors.length === 0 ? '1' : factors.map(f => powerText(f.prime, f.exponent)).join('·'));

// Successive divisions, always by the smallest prime that fits.
export function factorise(number) {
  const steps = [], factors = [];
  for (let rest = number, prime = 2; rest > 1;) {
    if (rest % prime !== 0) { prime += 1; continue; }
    steps.push({ number: rest, prime, quotient: rest / prime });
    const last = factors[factors.length - 1];
    if (last && last.prime === prime) last.exponent += 1; else factors.push({ prime, exponent: 1 });
    rest /= prime;
  }
  return { steps, factors };
}

export function describeFactors(number) {
  const { steps, factors } = factorise(number), divisors = divisorsOf(number);
  const kind = number === 1 ? 'one' : divisors.length === 2 ? 'prime' : 'composite';
  // A product that is right but not finished: one of its factors is composite.
  const composite = divisors.find(d => d !== number && divisorsOf(d).length > 2);
  // Primes that are enough to try: those whose square does not exceed the number.
  const tried = Array.from({ length: number }, (_, i) => i + 1).filter(p => p * p <= number && divisorsOf(p).length === 2);
  return { kind, steps, factors, divisors, tried, text: productText(factors), unfinished: composite ? { left: composite, right: number / composite } : null };
}

export function compareNumbers(a, b) {
  const first = factorise(a).factors, second = factorise(b).factors;
  const exponent = (factors, prime) => factors.find(f => f.prime === prime)?.exponent || 0;
  const primes = [...new Set([...first, ...second].map(f => f.prime))].sort((x, y) => x - y);
  const columns = primes.map(prime => ({ prime, a: exponent(first, prime), b: exponent(second, prime) }));
  const gcdFactors = columns.map(c => ({ prime: c.prime, exponent: Math.min(c.a, c.b) })).filter(f => f.exponent > 0);
  const lcmFactors = columns.map(c => ({ prime: c.prime, exponent: Math.max(c.a, c.b) }));
  const value = factors => factors.reduce((product, f) => product * f.prime ** f.exponent, 1);
  const gcd = value(gcdFactors), lcm = value(lcmFactors);
  const multiples = n => Array.from({ length: lcm / n }, (_, i) => n * (i + 1));
  return {
    columns, gcd, lcm, gcdText: productText(gcdFactors), lcmText: productText(lcmFactors),
    coprime: gcd === 1,
    divisorsA: divisorsOf(a), divisorsB: divisorsOf(b), multiplesA: multiples(a), multiplesB: multiples(b),
  };
}

const count = (n, one, many) => `${formatNumber(n)} ${n === 1 ? one : many}`;
export const SITUATIONS = [
  {
    id: 'packs', label: 'Ίδια πακέτα', uses: 'ΜΚΔ', first: 'Μολύβια', second: 'Γόμες',
    question: (a, b) => `Έχουμε ${count(a, 'μολύβι', 'μολύβια')} και ${count(b, 'γόμα', 'γόμες')}. Θέλουμε όσο γίνεται περισσότερα ίδια πακέτα, χωρίς να περισσέψει τίποτα. Πόσα πακέτα θα φτιάξουμε;`,
    solve: (a, b, { gcd, lcm }) => ({
      answer: count(gcd, 'πακέτο', 'πακέτα'),
      why: 'Το πλήθος των πακέτων πρέπει να διαιρεί και τους δύο αριθμούς. Θέλουμε το μεγαλύτερο, άρα τον ΜΚΔ.',
      check: `Κάθε πακέτο έχει ${count(a / gcd, 'μολύβι', 'μολύβια')} και ${count(b / gcd, 'γόμα', 'γόμες')}.`,
      mistake: gcd === lcm ? null : { value: count(lcm, 'πακέτο', 'πακέτα'), why: 'Αυτό είναι το ΕΚΠ. Δεν φτάνουν τα πράγματα για τόσα πακέτα.' },
    }),
  },
  {
    id: 'lights', label: 'Ξανά μαζί', uses: 'ΕΚΠ', first: 'Πρώτο φως', second: 'Δεύτερο φως',
    question: (a, b) => `Ένα φως ανάβει κάθε ${count(a, 'δευτερόλεπτο', 'δευτερόλεπτα')} και ένα άλλο κάθε ${count(b, 'δευτερόλεπτο', 'δευτερόλεπτα')}. Τώρα άναψαν μαζί. Σε πόσα δευτερόλεπτα θα ανάψουν ξανά μαζί για πρώτη φορά;`,
    solve: (a, b, { gcd, lcm }) => ({
      answer: count(lcm, 'δευτερόλεπτο', 'δευτερόλεπτα'),
      why: 'Ο χρόνος πρέπει να είναι πολλαπλάσιο και των δύο αριθμών. Θέλουμε τον μικρότερο, άρα το ΕΚΠ.',
      check: `Το πρώτο φως θα έχει ανάψει άλλες ${count(lcm / a, 'φορά', 'φορές')} και το δεύτερο άλλες ${count(lcm / b, 'φορά', 'φορές')}.`.replace(/άλλες 1 φορά/g, 'άλλη 1 φορά'),
      mistake: gcd === 1 ? null : { value: count(a * b, 'δευτερόλεπτο', 'δευτερόλεπτα'), why: `Το γινόμενο ${a}·${b} είναι κοινό πολλαπλάσιο, αλλά όχι το μικρότερο.` },
    }),
  },
];
