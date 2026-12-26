import { EXPRESSIONS, REMOVALS, diffText, expressionText, flat, insideText, judgeSigns, moveText, pairsNeeded, reason, valueOf } from './subtractionModel';
const calc = s => Function(`return (${s.replace(/−/g, '-').replace(/- ?-/g, '- -')});`)();

test('texts agree with the arithmetic for every pair of the sliders', () => {
  for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) {
    expect(calc(diffText(a, b))).toBe(a - b);
    expect(moveText(a, b)).toContain(b === 0 ? 'μένω εκεί' : b > 0 ? 'αριστερά' : 'δεξιά'); expect(moveText(a, b)).toContain(Math.abs(b) === 1 ? '1 μονάδα ' : b ? `${Math.abs(b)} μονάδες` : 'μένω');
    if (b) { const [left, right] = reason(a, b).split(': ')[1].slice(0, -1).split(' = '); expect(calc(left)).toBe(a - b); expect(calc(right)).toBe(a - b); }
  }
});

test('the pairs are just enough to take the counters away', () => {
  expect(REMOVALS.map(([a, b]) => pairsNeeded(a, b))).toEqual([0, 2, 3, 3, 4, 0]);
  for (const [a, b] of REMOVALS) { const p = pairsNeeded(a, b), plus = Math.max(a, 0) + p - Math.max(b, 0), minus = Math.max(-a, 0) + p - Math.max(-b, 0); expect(Math.min(plus, minus)).toBe(0); expect(plus - minus).toBe(a - b); expect(Math.abs(b)).toBeGreaterThan(1); }
});

test('parentheses: texts, values and hints for every choice of signs', () => {
  expect(EXPRESSIONS.map(expressionText)).toEqual(['8 − (−2 + 5)', '−6 + (4 − 9)', '3 − (7 − 1 − 4)', '−(−5 + 8) + (−2 + 6)', '10 − (6 − 9) − (−1 + 4)']);
  expect(EXPRESSIONS.map(insideText)).toEqual(['8 − 3', '−6 + (−5)', '3 − 2', '−3 + 4', '10 − (−3) − 3']); expect(EXPRESSIONS.map(valueOf)).toEqual([5, -11, 1, 1, 10]);
  for (const e of EXPRESSIONS) {
    expect(calc(expressionText(e))).toBe(valueOf(e)); expect(calc(insideText(e))).toBe(valueOf(e));
    const right = flat(e).map(Math.sign);
    for (let m = 0; m < 2 ** right.length; m++) { const signs = right.map((s, i) => ((m >> i) & 1 ? -s : s)), fixed = e[0].sign === 0; if (fixed && m & 1) continue; expect(judgeSigns(e, signs) === null).toBe(m === 0); }
  }
  expect(judgeSigns(EXPRESSIONS[0], [1, 1, 1])).toContain('μόνο το πρώτο'); expect(judgeSigns(EXPRESSIONS[0], [1, -1, 1])).toContain('ένα ένα'); expect(judgeSigns(EXPRESSIONS[1], [-1, -1, 1])).toContain('μπροστά είναι +');
});
