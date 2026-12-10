// Exact model for the three basic notable identities, with alpha = p·x and beta = q.
import { polynomial, termLatex } from './polynomialModel';
import { multiply, distributedLatex } from './polynomialProductModel';

export const IDENTITIES = [
  { id: 'sum', label: 'Τετράγωνο αθροίσματος', general: '(\\alpha+\\beta)^2=\\alpha^2+2\\alpha\\beta+\\beta^2' },
  { id: 'difference', label: 'Τετράγωνο διαφοράς', general: '(\\alpha-\\beta)^2=\\alpha^2-2\\alpha\\beta+\\beta^2' },
  { id: 'product', label: 'Άθροισμα επί διαφορά', general: '(\\alpha+\\beta)(\\alpha-\\beta)=\\alpha^2-\\beta^2' },
];

// The two factors as polynomials in x.
export function factors(type, p, q) {
  const plus = polynomial([q, p]), minus = polynomial([-q, p]);
  if (type === 'sum') return [plus, plus];
  if (type === 'difference') return [minus, minus];
  return [plus, minus];
}
export function expressionLatex(type, p, q) {
  const alpha = termLatex(p, 1);
  if (type === 'sum') return `(${alpha}+${q})^2`;
  if (type === 'difference') return `(${alpha}-${q})^2`;
  return `(${alpha}+${q})(${alpha}-${q})`;
}
// The expansion given by the identity: coefficients of x^2, x and the constant.
export function identityCoefficients(type, p, q) {
  if (type === 'sum') return polynomial([q * q, 2 * p * q, p * p]);
  if (type === 'difference') return polynomial([q * q, -2 * p * q, p * p]);
  return polynomial([-q * q, 0, p * p]);
}
export function expand(type, p, q) {
  const [first, second] = factors(type, p, q);
  return multiply(first, second);
}
export function fullExpansionLatex(type, p, q) {
  const [first, second] = factors(type, p, q);
  return distributedLatex(first, second);
}
// The steps of the identity, each as [description, latex].
export function identitySteps(type, p, q) {
  const alpha = termLatex(p, 1);
  const squared = p === 1 ? `\\alpha^2=x^{2}` : `\\alpha^2=(${alpha})^2=${termLatex(p * p, 2)}`;
  const steps = [
    ['Αναγνωρίζω τους δύο όρους.', `\\alpha=${alpha},\\quad \\beta=${q}`],
    ['Υψώνω ολόκληρο τον πρώτο όρο στο τετράγωνο.', squared],
  ];
  if (type !== 'product') steps.push(['Βρίσκω το διπλάσιο γινόμενο των δύο όρων.', `2\\alpha\\beta=2\\cdot ${alpha}\\cdot ${q}=${termLatex(2 * p * q, 1)}`]);
  steps.push(['Υψώνω τον δεύτερο όρο στο τετράγωνο.', `\\beta^2=${q}^2=${q * q}`]);
  return steps;
}
// A typical wrong expansion with the reason, always different from the correct one.
export function identityMistake(type, p, q) {
  if (type === 'sum') return { value: polynomial([q * q, 0, p * p]), reason: 'Λείπει το διπλάσιο γινόμενο των δύο όρων.' };
  if (type === 'difference') return { value: polynomial([-q * q, 0, p * p]), reason: 'Λείπει το διπλάσιο γινόμενο και το τετράγωνο του δεύτερου όρου πήρε μείον.' };
  return { value: polynomial([q * q, -2 * p * q, p * p]), reason: 'Αυτό είναι το τετράγωνο της διαφοράς. Στο γινόμενο αθροίσματος επί διαφορά τα μεσαία γινόμενα απαλείφονται.' };
}

// Mental arithmetic with a round number n and a small offset k.
export function mentalCalculation(type, n, k) {
  if (type === 'sum') return { left: `${n + k}^2`, rewritten: `(${n}+${k})^2`, parts: [n * n, 2 * n * k, k * k], signs: ['', '+', '+'], result: (n + k) ** 2 };
  if (type === 'difference') return { left: `${n - k}^2`, rewritten: `(${n}-${k})^2`, parts: [n * n, 2 * n * k, k * k], signs: ['', '-', '+'], result: (n - k) ** 2 };
  return { left: `${n + k}\\cdot ${n - k}`, rewritten: `(${n}+${k})(${n}-${k})`, parts: [n * n, k * k], signs: ['', '-'], result: (n + k) * (n - k) };
}
export function mentalLatex(type, n, k) {
  const { left, rewritten, parts, signs, result } = mentalCalculation(type, n, k);
  const symbolic = type === 'product' ? `${n}^2-${k}^2` : `${n}^2${signs[1]}2\\cdot ${n}\\cdot ${k}+${k}^2`;
  return `${left}=${rewritten}=${symbolic}=${parts.map((part, i) => signs[i] + part).join('')}=${result}`;
}

// Areas of the pieces in the three geometric pictures, for positive lengths a and b (b < a where needed).
export function sumSquareParts(a, b) {
  return { square: a * a, rectangle: a * b, small: b * b, total: (a + b) ** 2, withoutMiddle: a * a + b * b };
}
export function differenceSquareParts(a, b) {
  return { square: a * a, strip: a * b, small: b * b, total: (a - b) ** 2 };
}
export function differenceOfSquaresParts(a, b) {
  return { square: a * a, small: b * b, first: a * (a - b), second: b * (a - b), total: (a + b) * (a - b) };
}
export const CHECK_VALUES = [2, -1, 3];
