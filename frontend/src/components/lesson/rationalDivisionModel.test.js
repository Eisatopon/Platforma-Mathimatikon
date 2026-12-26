import { DIVISIONS, MISSING, OUTCOMES, REASONS, choices, equationText, judgeMissing, outcome, quotient, quotientRule, ratio, ratioText, solution } from './rationalDivisionModel';
const calc = s => Function(`return (${s.replace(/−/g, '-').replace(/·/g, '*').replace(/:/g, '/').replace(/,/g, '.')});`)();

test('sign of a quotient: name, rule and value agree', () => {
  for (let a = -12; a <= 12; a++) for (let b = -6; b <= 6; b++) {
    const name = OUTCOMES[outcome(a, b)], rule = quotientRule(a, b); expect(rule).not.toMatch(/undefined|NaN| -/);
    if (b === 0) { expect(name).toBe('Δεν γίνεται'); expect(rule).toContain('δεν γίνεται'); continue; }
    expect(name).toBe(a === 0 ? 'Μηδέν' : a / b > 0 ? 'Θετικό' : 'Αρνητικό'); expect(rule).toContain(a === 0 ? 'κάνει 0' : a / b > 0 ? 'είναι θετικό' : 'είναι αρνητικό');
    const q = ratio(a, b); expect(q.d).toBeGreaterThan(0); expect(q.n * b - a * q.d === 0).toBe(true); expect(calc(ratioText(q))).toBeCloseTo(a / b);
  }
});

test('fractions: only the right product is equal to the quotient', () => {
  for (const item of DIVISIONS) {
    const [[a, b], [c, d]] = item, q = quotient(item); expect(q.n / q.d).toBeCloseTo(a / b / (c / d));
    const values = choices(item).map(({ kind, factors: [[n, m], [k, l]] }) => { expect(m > 0 && l > 0).toBe(true); expect(kind === 'right' || !!REASONS[kind]).toBe(true); return (n * k) / (m * l); });
    expect(values.map(v => Math.abs(v - q.n / q.d) < 1e-9)).toEqual([true, false, false, false]);
  }
});

test('missing number: one solution, true hints that do not give it away', () => {
  for (const item of MISSING) {
    const x = solution(item), [left, right] = equationText(item, x).split('='); expect(Number.isInteger(x)).toBe(true); expect(calc(left)).toBe(calc(right)); expect(equationText(item, '□')).not.toMatch(/undefined|NaN/);
    for (let v = -999; v <= 999; v++) {
      const hint = judgeMissing(item, v); if (v === x) { expect(hint).toBeNull(); continue; }
      expect(hint).not.toMatch(/undefined|NaN| -/); const shown = hint.match(/(?:Είναι|έλεγχο:) (.+?) = (−?\d+)/); if (shown) expect(calc(shown[1]) + 0).toBe(calc(shown[2]) + 0);
    }
  }
});
