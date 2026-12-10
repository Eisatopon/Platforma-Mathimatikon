import katex from 'katex';
import { evaluate, polynomialLatex } from './polynomialModel';
import {
  IDENTITIES, factors, expressionLatex, identityCoefficients, expand, fullExpansionLatex, identitySteps, identityMistake,
  mentalCalculation, mentalLatex, sumSquareParts, differenceSquareParts, differenceOfSquaresParts, CHECK_VALUES,
} from './identityModel';

const TYPES = IDENTITIES.map(item => item.id);
const typesets = latex => expect(() => katex.renderToString(latex, { throwOnError: true })).not.toThrow();

test('the identity gives exactly the full expansion for every p and q', () => {
  for (const type of TYPES) for (let p = 1; p <= 5; p++) for (let q = 1; q <= 9; q++) {
    expect(identityCoefficients(type, p, q)).toEqual(expand(type, p, q));
    const [first, second] = factors(type, p, q);
    for (const x of [...CHECK_VALUES, 0, -3]) expect(evaluate(expand(type, p, q), x)).toBe(evaluate(first, x) * evaluate(second, x) + 0);
  }
  expect(polynomialLatex(expand('sum', 2, 3))).toBe('4x^{2}+12x+9');
  expect(polynomialLatex(expand('difference', 3, 2))).toBe('9x^{2}-12x+4');
  expect(polynomialLatex(expand('product', 2, 5))).toBe('4x^{2}-25');
});

test('expressions, steps and expansions are written correctly', () => {
  expect(expressionLatex('sum', 1, 3)).toBe('(x+3)^2');
  expect(expressionLatex('difference', 2, 5)).toBe('(2x-5)^2');
  expect(expressionLatex('product', 3, 2)).toBe('(3x+2)(3x-2)');
  expect(fullExpansionLatex('sum', 1, 3)).toBe('x^{2}+3x+3x+9');
  expect(fullExpansionLatex('product', 2, 5)).toBe('4x^{2}-10x+10x-25');
  expect(identitySteps('sum', 2, 3).map(step => step[1])).toEqual([
    '\\alpha=2x,\\quad \\beta=3', '\\alpha^2=(2x)^2=4x^{2}', '2\\alpha\\beta=2\\cdot 2x\\cdot 3=12x', '\\beta^2=3^2=9',
  ]);
  expect(identitySteps('difference', 1, 4).map(step => step[1])).toEqual([
    '\\alpha=x,\\quad \\beta=4', '\\alpha^2=x^{2}', '2\\alpha\\beta=2\\cdot x\\cdot 4=8x', '\\beta^2=4^2=16',
  ]);
  expect(identitySteps('product', 2, 5)).toHaveLength(3);
  for (const type of TYPES) for (const [p, q] of [[1, 1], [5, 9], [2, 3]]) {
    typesets(expressionLatex(type, p, q)); typesets(fullExpansionLatex(type, p, q));
    identitySteps(type, p, q).forEach(step => typesets(step[1]));
  }
  IDENTITIES.forEach(item => typesets(item.general));
});

test('the reported mistake is always a wrong answer', () => {
  expect(polynomialLatex(identityMistake('sum', 1, 5).value)).toBe('x^{2}+25');
  expect(polynomialLatex(identityMistake('difference', 2, 3).value)).toBe('4x^{2}-9');
  expect(polynomialLatex(identityMistake('product', 1, 4).value)).toBe('x^{2}-8x+16');
  for (const type of TYPES) for (let p = 1; p <= 5; p++) for (let q = 1; q <= 9; q++) {
    const mistake = identityMistake(type, p, q);
    expect(polynomialLatex(mistake.value)).not.toBe(polynomialLatex(expand(type, p, q)));
    expect(mistake.reason.length).toBeGreaterThan(10);
  }
});

test('mental calculations agree with direct arithmetic', () => {
  expect(mentalLatex('sum', 100, 2)).toBe('102^2=(100+2)^2=100^2+2\\cdot 100\\cdot 2+2^2=10000+400+4=10404');
  expect(mentalLatex('difference', 100, 1)).toBe('99^2=(100-1)^2=100^2-2\\cdot 100\\cdot 1+1^2=10000-200+1=9801');
  expect(mentalLatex('product', 100, 3)).toBe('103\\cdot 97=(100+3)(100-3)=100^2-3^2=10000-9=9991');
  for (const type of TYPES) for (let n = 10; n <= 100; n += 10) for (let k = 1; k <= 5; k++) {
    const { parts, signs, result } = mentalCalculation(type, n, k);
    expect(parts.reduce((total, part, i) => total + (signs[i] === '-' ? -part : part), 0)).toBe(result);
    expect(result).toBe(type === 'sum' ? (n + k) * (n + k) : type === 'difference' ? (n - k) * (n - k) : (n + k) * (n - k));
    typesets(mentalLatex(type, n, k));
  }
});

test('the pieces of the geometric pictures add up', () => {
  expect(sumSquareParts(3, 4)).toEqual({ square: 9, rectangle: 12, small: 16, total: 49, withoutMiddle: 25 });
  for (let a = 1; a <= 7; a++) for (let b = 1; b <= 5; b++) {
    const sum = sumSquareParts(a, b);
    expect(sum.square + 2 * sum.rectangle + sum.small).toBe(sum.total);
    expect(sum.total - sum.withoutMiddle).toBe(2 * a * b);
    if (b >= a) continue;
    const difference = differenceSquareParts(a, b);
    expect(difference.square - 2 * difference.strip + difference.small).toBe(difference.total);
    const squares = differenceOfSquaresParts(a, b);
    expect(squares.first + squares.second).toBe(squares.square - squares.small);
    expect(squares.first + squares.second).toBe(squares.total);
  }
});
