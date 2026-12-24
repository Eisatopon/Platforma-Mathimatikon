// Exact model for powers of natural numbers: meaning of the exponent, powers of 10 and order of operations.
// In text, '^' is followed by an exponent (a number or a Greek letter); the explorer shows it as a superscript.
import { digitsOf, formatNumber, PLACES } from './naturalNumberModel';

export const SYMBOL = { '+': '+', '-': '−', '*': '·' };

// α^ν as a product of ν equal factors. The exponent 0 is not taught in this lesson, so it is not defined here.
export function power(base, exponent) {
  if (exponent < 1) return null;
  let value = 1;
  for (let i = 0; i < exponent; i++) value *= base;
  return value;
}
export const factorsText = (base, exponent) => Array(exponent).fill(formatNumber(base)).join('·');

export function describePower(base, exponent) {
  const value = power(base, exponent), product = base * exponent;
  const running = Array.from({ length: exponent }, (_, i) => power(base, i + 1));
  // ν^α, to show that the base and the exponent do not change places. It needs α ≥ 1.
  const swapped = base >= 1 && base !== exponent ? power(exponent, base) : null;
  return {
    value, running, swapped,
    line: `${formatNumber(base)}^${exponent} = ${exponent > 1 ? `${factorsText(base, exponent)} = ` : ''}${formatNumber(value)}`,
    // The usual error, base times exponent, only when it gives a wrong value.
    mistake: product === value ? null : product,
  };
}

const POWER_OF_TEN_NAMES = ['δέκα', 'εκατό', 'χίλια', 'δέκα χιλιάδες', 'εκατό χιλιάδες', 'ένα εκατομμύριο', 'δέκα εκατομμύρια', 'εκατό εκατομμύρια', 'ένα δισεκατομμύριο'];
export function powerOfTen(exponent) {
  return { value: power(10, exponent), name: POWER_OF_TEN_NAMES[exponent - 1], zeros: exponent, mistake: exponent > 1 ? 10 * exponent : null };
}

// Expanded form with powers of 10. The units have no power of 10 and 10^1 is written as 10.
export function expansion(value) {
  const digits = digitsOf(value);
  const rows = digits.map((digit, i) => {
    const exponent = digits.length - 1 - i;
    return { digit, exponent, place: PLACES[i].name, power: exponent === 0 ? '1' : exponent === 1 ? '10' : `10^${exponent}`, value: digit * PLACES[i].value };
  });
  const first = rows.findIndex(row => row.digit !== 0);
  const written = first === -1 ? rows.slice(-1) : rows.slice(first);
  const terms = written.filter(row => row.digit !== 0).map(row => (row.exponent === 0 ? String(row.digit) : `${row.digit}·${row.power}`));
  return {
    rows: written,
    text: terms.join(' + ') || '0',
    innerZeros: written.filter(row => row.digit === 0 && value !== 0).map(row => row.place),
    // The usual error: the number of digits is taken as the first exponent.
    mistake: written.length > 1 ? { digits: written.length, exponent: written.length - 1, term: `${written[0].digit}·10^${written.length}`, value: written[0].value * 10 } : null,
  };
}

// Expressions are flat token lists: numbers, '+', '-', '*', '^', '(' and ')'.
// `mistakes` lists the usual errors, each written as an expression that shows what was really computed.
export const TEMPLATES = [
  {
    id: 'product', label: 'α·β^ν', letters: 2,
    build: ([a, b], n) => [a, '*', b, '^', n],
    mistakes: ([a, b], n) => [{ tokens: ['(', a, '*', b, ')', '^', n], why: 'Ο εκθέτης ανήκει μόνο στον αριθμό που βρίσκεται ακριβώς πριν από αυτόν.' }],
  },
  {
    id: 'sum', label: '(α + β)^ν', letters: 2,
    build: ([a, b], n) => ['(', a, '+', b, ')', '^', n],
    mistakes: ([a, b], n) => [{ tokens: [a, '^', n, '+', b, '^', n], why: 'Πρώτα βρίσκουμε το άθροισμα και μετά υψώνουμε όλο το άθροισμα σε δύναμη.' }],
  },
  {
    id: 'plain', label: 'α + β·γ^ν', letters: 3,
    build: ([a, b, c], n) => [a, '+', b, '*', c, '^', n],
    mistakes: ([a, b, c], n) => [
      { tokens: ['(', a, '+', b, ')', '*', c, '^', n], why: 'Δεν υπάρχει παρένθεση, άρα η πρόσθεση γίνεται τελευταία.' },
      { tokens: [a, '+', '(', b, '*', c, ')', '^', n], why: 'Ο εκθέτης ανήκει μόνο στον αριθμό που βρίσκεται ακριβώς πριν από αυτόν.' },
    ],
  },
  {
    id: 'difference', label: 'α^ν − β^ν', letters: 2,
    build: ([a, b], n) => [a, '^', n, '-', b, '^', n],
    mistakes: ([a, b], n) => [{ tokens: ['(', a, '-', b, ')', '^', n], why: 'Δεν υπάρχει παρένθεση, άρα πρώτα υπολογίζουμε τις δύο δυνάμεις και μετά αφαιρούμε.' }],
  },
  {
    id: 'nested', label: 'α·(β + γ)^ν', letters: 3,
    build: ([a, b, c], n) => [a, '*', '(', b, '+', c, ')', '^', n],
    mistakes: ([a, b, c], n) => [
      { tokens: ['(', a, '*', '(', b, '+', c, ')', ')', '^', n], why: 'Ο εκθέτης ανήκει μόνο στην παρένθεση, όχι στον πρώτο παράγοντα.' },
      { tokens: [a, '*', '(', b, '^', n, '+', c, '^', n, ')'], why: 'Πρώτα βρίσκουμε το άθροισμα της παρένθεσης και μετά το υψώνουμε σε δύναμη.' },
    ],
  },
];

export function expressionText(tokens) {
  return tokens.map(token => (typeof token === 'number' ? formatNumber(token) : SYMBOL[token] || token)).join(' ')
    .replace(/\( /g, '(').replace(/ \)/g, ')').replace(/ \^ /g, '^').replace(/ · /g, '·');
}

function operate(a, b, op) {
  if (op === '^') return power(a, b);
  if (op === '*') return a * b;
  if (op === '+') return a + b;
  return a >= b ? a - b : null;
}
// One step: innermost parentheses first; inside them powers, then products, then sums and differences from the left.
function step(tokens) {
  const close = tokens.indexOf(')'), grouped = close !== -1;
  const from = grouped ? tokens.lastIndexOf('(', close) + 1 : 0, to = grouped ? close - 1 : tokens.length - 1;
  const inside = tokens.slice(from, to + 1);
  const level = [['^'], ['*'], ['+', '-']].find(ops => inside.some(token => ops.includes(token)));
  const index = from + inside.findIndex(token => level.includes(token));
  const op = tokens[index], a = tokens[index - 1], b = tokens[index + 1], value = operate(a, b, op);
  let next = null;
  if (value !== null) {
    next = [...tokens.slice(0, index - 1), value, ...tokens.slice(index + 2)];
    // A pair of parentheses around a single number is dropped.
    if (grouped && inside.length === 3) next.splice(from - 1, 3, value);
  }
  return { op, a, b, value, inParentheses: grouped, tokens: next };
}
export function evaluateSteps(tokens) {
  const steps = [];
  let current = tokens;
  while (current.length > 1) {
    const next = step(current);
    steps.push(next);
    if (next.tokens === null) return { steps, value: null };
    current = next.tokens;
  }
  return { steps, value: current[0] };
}
// Only the errors that give a different, defined result, each value once.
export function mistakesOf(template, values, exponent) {
  const right = evaluateSteps(template.build(values, exponent)).value;
  const found = template.mistakes(values, exponent).map(item => ({ text: expressionText(item.tokens), why: item.why, value: evaluateSteps(item.tokens).value }));
  return right === null ? [] : found.filter(item => item.value !== null && item.value !== right);
}
const STEP_NAMES = { '^': 'Δύναμη', '*': 'Πολλαπλασιασμός', '+': 'Πρόσθεση', '-': 'Αφαίρεση' };
export function describeStep({ op, a, b, value, inParentheses }) {
  const result = value === null ? 'δεν γίνεται στους φυσικούς αριθμούς' : formatNumber(value);
  const middle = op === '^' && b > 1 ? ` = ${factorsText(a, b)}` : '';
  return `${STEP_NAMES[op]}${inParentheses ? ' μέσα στην παρένθεση' : ''}: ${expressionText([a, op, b])}${middle} = ${result}`;
}
