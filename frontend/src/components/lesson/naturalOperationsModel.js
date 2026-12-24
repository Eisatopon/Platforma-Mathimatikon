// Exact model for addition, subtraction and multiplication of natural numbers:
// properties of the operations, the distributive property and the order of operations.
import { formatNumber } from './naturalNumberModel';

export const SYMBOL = { '+': '+', '-': '−', '*': '·' };
export const OPERATION_NAMES = { '+': 'Πρόσθεση', '*': 'Πολλαπλασιασμός', '-': 'Αφαίρεση' };

// In the natural numbers a subtraction is defined only when the result is not negative.
export function operate(a, b, op) {
  if (a === null || b === null) return null;
  if (op === '+') return a + b;
  if (op === '*') return a * b;
  return a >= b ? a - b : null;
}
const shown = value => (value === null ? 'δεν γίνεται' : formatNumber(value));

// Both sides of the commutative or associative property for one operation, with their values.
export function propertyCheck(op, property, a, b, c) {
  const s = SYMBOL[op];
  if (property === 'commutative') {
    const left = operate(a, b, op), right = operate(b, a, op);
    return {
      left: { text: `${a} ${s} ${b}`, steps: [], value: left },
      right: { text: `${b} ${s} ${a}`, steps: [], value: right },
      holds: left !== null && left === right,
    };
  }
  const inner1 = operate(a, b, op), left = operate(inner1, c, op);
  const inner2 = operate(b, c, op), right = operate(a, inner2, op);
  return {
    left: { text: `(${a} ${s} ${b}) ${s} ${c}`, steps: [`${shown(inner1)} ${s} ${c}`], value: left, inner: inner1 },
    right: { text: `${a} ${s} (${b} ${s} ${c})`, steps: [`${a} ${s} ${shown(inner2)}`], value: right, inner: inner2 },
    holds: left !== null && left === right,
  };
}

// a·(b + c) = a·b + a·c, with every intermediate value.
export function distributive(a, b, c) {
  return { sum: b + c, whole: a * (b + c), first: a * b, second: a * c };
}
// Mental multiplication near a round number: factor·(round ± offset).
export function mentalProduct(factor, round, offset) {
  const number = round + offset, size = Math.abs(offset), sign = offset < 0 ? '−' : '+';
  const big = factor * round, small = factor * size;
  return {
    number, result: factor * number, big, small, sign,
    line: [
      `${factor}·${number}`,
      `${factor}·(${round} ${sign} ${size})`,
      `${factor}·${round} ${sign} ${factor}·${size}`,
      `${formatNumber(big)} ${sign} ${small}`,
      formatNumber(factor * number),
    ].join(' = '),
  };
}

// Expressions are flat token lists: numbers, '+', '-', '*', '(' and ')'.
export const TEMPLATES = [
  { id: 'plain', label: 'α + β·γ', build: ([a, b, c]) => [a, '+', b, '*', c] },
  { id: 'grouped', label: '(α + β)·γ', build: ([a, b, c]) => ['(', a, '+', b, ')', '*', c] },
  { id: 'chain', label: 'α − β + γ', build: ([a, b, c]) => [a, '-', b, '+', c] },
  { id: 'mixed', label: 'α·β − γ·δ', build: ([a, b, c, d]) => [a, '*', b, '-', c, '*', d] },
  { id: 'nested', label: 'α·(β + γ·δ)', build: ([a, b, c, d]) => [a, '*', '(', b, '+', c, '*', d, ')'] },
];
export function expressionText(tokens) {
  return tokens.map(token => (typeof token === 'number' ? formatNumber(token) : SYMBOL[token] || token)).join(' ')
    .replace(/\( /g, '(').replace(/ \)/g, ')').replace(/ · /g, '·');
}

// The range to work in next: the innermost pair of parentheses, or the whole expression.
function innermost(tokens) {
  const close = tokens.indexOf(')');
  if (close === -1) return [0, tokens.length - 1, false];
  const open = tokens.lastIndexOf('(', close);
  return [open + 1, close - 1, true];
}
function reduceAt(tokens, index, value, from, to, grouped) {
  const next = [...tokens.slice(0, index - 1), value, ...tokens.slice(index + 2)];
  // A pair of parentheses around a single number is dropped.
  if (grouped && to - from === 2) next.splice(from - 1, 3, value);
  return next;
}
// One step with the usual order (multiplications first) or strictly from the left.
function step(tokens, strictlyLeft) {
  const [from, to, grouped] = innermost(tokens);
  let index = -1;
  for (let i = from; i <= to && index === -1; i++) if (tokens[i] === '*' || (strictlyLeft && (tokens[i] === '+' || tokens[i] === '-'))) index = i;
  for (let i = from; i <= to && index === -1; i++) if (tokens[i] === '+' || tokens[i] === '-') index = i;
  const op = tokens[index], a = tokens[index - 1], b = tokens[index + 1];
  const value = operate(a, b, op);
  return { op, a, b, value, inParentheses: grouped, tokens: value === null ? null : reduceAt(tokens, index, value, from, to, grouped) };
}
function run(tokens, strictlyLeft) {
  const steps = [];
  let current = tokens;
  while (current.length > 1) {
    const next = step(current, strictlyLeft);
    steps.push(next);
    if (next.tokens === null) return { steps, value: null };
    current = next.tokens;
  }
  return { steps, value: current[0] };
}
export const evaluateSteps = tokens => run(tokens, false);
// The usual error: working from left to right and ignoring that multiplication comes first.
export function leftToRight(tokens) {
  const wrong = run(tokens, true), right = run(tokens, false);
  return wrong.value !== null && wrong.value !== right.value ? wrong : null;
}
export function describeStep({ op, a, b, value, inParentheses }) {
  const what = op === '*' ? 'Πολλαπλασιασμός' : op === '+' ? 'Πρόσθεση' : 'Αφαίρεση';
  const where = inParentheses ? ' μέσα στην παρένθεση' : '';
  const result = value === null ? 'δεν γίνεται στους φυσικούς αριθμούς' : formatNumber(value);
  return `${what}${where}: ${formatNumber(a)} ${SYMBOL[op]} ${formatNumber(b)} = ${result}`.replace(/ · /g, '·');
}
