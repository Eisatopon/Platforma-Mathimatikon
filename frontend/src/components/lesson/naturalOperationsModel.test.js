import {
  operate, propertyCheck, distributive, mentalProduct, TEMPLATES, expressionText, evaluateSteps, leftToRight, describeStep,
} from './naturalOperationsModel';

const tokensOf = (id, values) => TEMPLATES.find(template => template.id === id).build(values);
// Reference value computed by JavaScript itself, to check the hand-made evaluator.
const reference = tokens => Function(`"use strict"; return (${tokens.join(' ')});`)();

test('subtraction is defined only when the result is a natural number', () => {
  expect(operate(9, 5, '-')).toBe(4);
  expect(operate(5, 9, '-')).toBeNull();
  expect(operate(7, 7, '-')).toBe(0);
  expect(operate(3, 4, '+')).toBe(7);
  expect(operate(3, 4, '*')).toBe(12);
  expect(operate(null, 4, '+')).toBeNull();
});

test('commutative and associative properties hold for + and ·, not for −', () => {
  for (let a = 0; a <= 12; a += 3) for (let b = 0; b <= 12; b += 4) for (let c = 0; c <= 12; c += 5) {
    for (const op of ['+', '*']) for (const property of ['commutative', 'associative']) expect(propertyCheck(op, property, a, b, c).holds).toBe(true);
  }
  const commutative = propertyCheck('-', 'commutative', 9, 5, 0);
  expect(commutative).toMatchObject({ left: { text: '9 − 5', value: 4 }, right: { text: '5 − 9', value: null }, holds: false });
  expect(propertyCheck('-', 'commutative', 6, 6, 0).holds).toBe(true);
  const associative = propertyCheck('-', 'associative', 10, 4, 3);
  expect(associative).toMatchObject({
    left: { text: '(10 − 4) − 3', steps: ['6 − 3'], value: 3 }, right: { text: '10 − (4 − 3)', steps: ['10 − 1'], value: 9 }, holds: false,
  });
  expect(propertyCheck('-', 'associative', 5, 2, 9)).toMatchObject({ left: { steps: ['3 − 9'], value: null }, right: { steps: ['5 − δεν γίνεται'], value: null }, holds: false });
  expect(propertyCheck('+', 'associative', 2, 3, 4)).toMatchObject({ left: { text: '(2 + 3) + 4', steps: ['5 + 4'], value: 9 }, right: { steps: ['2 + 7'], value: 9 } });
  expect(propertyCheck('*', 'commutative', 3, 4, 0).left.text).toBe('3 · 4');
});

test('the distributive property and mental products are exact', () => {
  expect(distributive(3, 5, 2)).toEqual({ sum: 7, whole: 21, first: 15, second: 6 });
  for (let a = 1; a <= 9; a++) for (let b = 1; b <= 12; b++) for (let c = 1; c <= 9; c++) {
    const parts = distributive(a, b, c);
    expect(parts.first + parts.second).toBe(parts.whole);
  }
  expect(mentalProduct(7, 100, 2).line).toBe('7·102 = 7·(100 + 2) = 7·100 + 7·2 = 700 + 14 = 714');
  expect(mentalProduct(9, 100, -1).line).toBe('9·99 = 9·(100 − 1) = 9·100 − 9·1 = 900 − 9 = 891');
  expect(mentalProduct(25, 50, -2).line).toBe('25·48 = 25·(50 − 2) = 25·50 − 25·2 = 1.250 − 50 = 1.200');
  for (let factor = 2; factor <= 9; factor++) for (const round of [20, 50, 100]) for (const offset of [-3, -2, -1, 1, 2, 3]) {
    const product = mentalProduct(factor, round, offset);
    expect(product.result).toBe(factor * (round + offset));
    expect(offset < 0 ? product.big - product.small : product.big + product.small).toBe(product.result);
  }
});

test('expressions are written and evaluated with the right order of operations', () => {
  expect(TEMPLATES.map(template => expressionText(template.build([3, 5, 2, 4])))).toEqual(['3 + 5·2', '(3 + 5)·2', '3 − 5 + 2', '3·5 − 2·4', '3·(5 + 2·4)']);
  expect(evaluateSteps(tokensOf('plain', [10, 2, 5])).value).toBe(20);
  expect(evaluateSteps(tokensOf('grouped', [4, 1, 6])).value).toBe(30);
  expect(evaluateSteps(tokensOf('chain', [20, 8, 3])).value).toBe(15);
  const nested = evaluateSteps(tokensOf('nested', [3, 5, 2, 4]));
  expect(nested.value).toBe(39);
  expect(nested.steps.map(describeStep)).toEqual([
    'Πολλαπλασιασμός μέσα στην παρένθεση: 2·4 = 8', 'Πρόσθεση μέσα στην παρένθεση: 5 + 8 = 13', 'Πολλαπλασιασμός: 3·13 = 39',
  ]);
  expect(nested.steps.map(item => expressionText(item.tokens))).toEqual(['3·(5 + 8)', '3·13', '39']);
  const undefinedCase = evaluateSteps(tokensOf('chain', [3, 5, 2]));
  expect(undefinedCase.value).toBeNull();
  expect(describeStep(undefinedCase.steps[0])).toBe('Αφαίρεση: 3 − 5 = δεν γίνεται στους φυσικούς αριθμούς');
  for (const template of TEMPLATES) for (let a = 1; a <= 10; a += 3) for (let b = 1; b <= 10; b += 2) for (let c = 1; c <= 10; c += 4) for (let d = 1; d <= 10; d += 3) {
    const tokens = template.build([a, b, c, d]);
    const result = evaluateSteps(tokens);
    if (result.value !== null) expect(result.value).toBe(reference(tokens));
    else expect(result.steps[result.steps.length - 1].op).toBe('-');
  }
});

test('the left-to-right error is reported only when it gives a wrong answer', () => {
  expect(leftToRight(tokensOf('plain', [10, 2, 5])).value).toBe(60);
  expect(leftToRight(tokensOf('grouped', [4, 1, 6]))).toBeNull();
  expect(leftToRight(tokensOf('chain', [20, 8, 3]))).toBeNull();
  expect(leftToRight(tokensOf('nested', [3, 5, 2, 4])).value).toBe(84);
  expect(leftToRight(tokensOf('mixed', [3, 5, 2, 4])).value).toBe(52);
  expect(leftToRight(tokensOf('plain', [10, 2, 1]))).toBeNull();
  for (const template of TEMPLATES) for (let a = 1; a <= 10; a += 3) for (let b = 1; b <= 10; b += 3) for (let c = 1; c <= 10; c += 3) {
    const tokens = template.build([a, b, c, 2]);
    const mistake = leftToRight(tokens);
    if (mistake) expect(mistake.value).not.toBe(evaluateSteps(tokens).value);
  }
});
