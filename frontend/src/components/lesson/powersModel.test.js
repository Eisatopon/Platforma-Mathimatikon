import {
  power, factorsText, describePower, powerOfTen, expansion, TEMPLATES, expressionText, evaluateSteps, mistakesOf, describeStep,
} from './powersModel';

const template = id => TEMPLATES.find(item => item.id === id);
// Reference values computed by JavaScript itself, to check the hand-made evaluator.
const reference = source => Function(`"use strict"; return (${source.replace(/\^/g, '**').replace(/·/g, '*').replace(/−/g, '-').replace(/\./g, '')});`)();

test('powers are exact and the exponent 0 is left undefined', () => {
  expect(power(2, 5)).toBe(32);
  expect(power(0, 4)).toBe(0);
  expect(power(1, 6)).toBe(1);
  expect(power(7, 1)).toBe(7);
  expect(power(5, 0)).toBeNull();
  for (let a = 0; a <= 12; a++) for (let n = 1; n <= 12; n++) {
    expect(power(a, n)).toBe(Number(BigInt(a) ** BigInt(n)));
    expect(Number.isSafeInteger(power(a, n))).toBe(true);
  }
  expect(factorsText(2, 4)).toBe('2·2·2·2');
});

test('describePower gives the product, the usual error and the exchange of base and exponent', () => {
  expect(describePower(2, 4)).toEqual({ value: 16, running: [2, 4, 8, 16], swapped: 16, line: '2^4 = 2·2·2·2 = 16', mistake: 8 });
  expect(describePower(3, 4)).toMatchObject({ value: 81, swapped: 64, mistake: 12 });
  expect(describePower(5, 1)).toMatchObject({ line: '5^1 = 5', mistake: null, swapped: 1 });
  expect(describePower(2, 2)).toMatchObject({ value: 4, mistake: null, swapped: null });
  expect(describePower(0, 3)).toMatchObject({ line: '0^3 = 0·0·0 = 0', mistake: null, swapped: null });
  for (let a = 0; a <= 12; a++) for (let n = 1; n <= 6; n++) {
    const item = describePower(a, n);
    expect(item.mistake === null).toBe(a * n === a ** n);
    expect(item.running[n - 1]).toBe(item.value);
  }
});

test('powers of ten have as many zeros as the exponent', () => {
  for (let n = 1; n <= 9; n++) expect(String(powerOfTen(n).value)).toBe(`1${'0'.repeat(n)}`);
  expect(powerOfTen(6)).toEqual({ value: 1000000, name: 'ένα εκατομμύριο', zeros: 6, mistake: 60 });
  expect(powerOfTen(9).name).toBe('ένα δισεκατομμύριο');
  expect(powerOfTen(1).mistake).toBeNull();
});

test('the expanded form gives back the number', () => {
  expect(expansion(36052)).toMatchObject({
    text: '3·10^4 + 6·10^3 + 5·10 + 2', innerZeros: ['Εκατοντάδες'], mistake: { digits: 5, exponent: 4, term: '3·10^5', value: 300000 },
  });
  expect(expansion(7604).text).toBe('7·10^3 + 6·10^2 + 4');
  expect(expansion(34720)).toMatchObject({ text: '3·10^4 + 4·10^3 + 7·10^2 + 2·10', innerZeros: ['Μονάδες'] });
  expect(expansion(7)).toMatchObject({ text: '7', mistake: null, innerZeros: [] });
  expect(expansion(0)).toMatchObject({ text: '0', mistake: null, innerZeros: [] });
  for (let value = 0; value <= 99999; value += 37) {
    const item = expansion(value);
    expect(item.rows.reduce((sum, row) => sum + row.value, 0)).toBe(value);
    expect(reference(item.text)).toBe(value);
  }
});

test('expressions with powers are evaluated in the right order', () => {
  expect(TEMPLATES.map(item => expressionText(item.build([3, 5, 2], 2)))).toEqual(['3·5^2', '(3 + 5)^2', '3 + 5·2^2', '3^2 − 5^2', '3·(5 + 2)^2']);
  const nested = evaluateSteps(template('nested').build([2, 1, 4], 3));
  expect(nested.steps.map(describeStep)).toEqual(['Πρόσθεση μέσα στην παρένθεση: 1 + 4 = 5', 'Δύναμη: 5^3 = 5·5·5 = 125', 'Πολλαπλασιασμός: 2·125 = 250']);
  expect(nested.steps.map(item => expressionText(item.tokens))).toEqual(['2·5^3', '2·125', '250']);
  const impossible = evaluateSteps(template('difference').build([2, 3], 2));
  expect(impossible.value).toBeNull();
  expect(describeStep(impossible.steps[2])).toBe('Αφαίρεση: 4 − 9 = δεν γίνεται στους φυσικούς αριθμούς');
  expect(describeStep(evaluateSteps([4, '^', 1]).steps[0])).toBe('Δύναμη: 4^1 = 4');
  for (const item of TEMPLATES) for (let a = 1; a <= 10; a++) for (let b = 1; b <= 10; b++) for (let c = 1; c <= 10; c += 3) for (let n = 1; n <= 3; n++) {
    const tokens = item.build([a, b, c], n), result = evaluateSteps(tokens).value, expected = reference(expressionText(tokens));
    expect(result).toBe(expected < 0 ? null : expected);
  }
});

test('the usual errors are shown only when they give a wrong, defined value', () => {
  expect(mistakesOf(template('product'), [2, 3], 2)).toMatchObject([{ text: '(2·3)^2', value: 36 }]);
  expect(mistakesOf(template('product'), [1, 3], 2)).toEqual([]);
  expect(mistakesOf(template('product'), [2, 3], 1)).toEqual([]);
  expect(mistakesOf(template('sum'), [3, 4], 2)).toMatchObject([{ text: '3^2 + 4^2', value: 25 }]);
  expect(mistakesOf(template('difference'), [5, 3], 2)).toMatchObject([{ text: '(5 − 3)^2', value: 4 }]);
  expect(mistakesOf(template('difference'), [3, 5], 2)).toEqual([]);
  expect(mistakesOf(template('difference'), [4, 4], 2)).toEqual([]);
  for (const item of TEMPLATES) for (let a = 1; a <= 10; a++) for (let b = 1; b <= 10; b++) for (let c = 1; c <= 10; c += 3) for (let n = 1; n <= 3; n++) {
    const right = evaluateSteps(item.build([a, b, c], n)).value;
    for (const mistake of mistakesOf(item, [a, b, c], n)) { expect(mistake.value).not.toBe(right); expect(mistake.value).toBe(reference(mistake.text)); }
  }
});
