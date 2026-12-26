import { DIVISIONS, FRACTIONS, PERIODICS, divisionAt, expand, judgeFraction, kindOf, primeFactors, reasonFor } from './decimalFormModel';

const value = (n, d) => { const { negative, whole, digits, start } = expand(n, d); let text = digits.join(''); if (start !== null) while (text.length < 14) text += digits.slice(start).join(''); return (negative ? -1 : 1) * Number(`${whole}.${text.slice(0, 14)}`); };

test('expansions agree with the quotient and with the denominator rule', () => {
  for (let d = 1; d <= 60; d++) for (let n = -70; n <= 70; n++) {
    const { digits, start, remainders } = expand(n, d); expect(Math.abs(value(n, d) - n / d)).toBeLessThan(1e-10); expect(digits.length).toBeLessThan(d + 1);
    if (start !== null) expect(remainders[start]).toBe(remainders[digits.length]);
    const g = (a, b) => (b ? g(b, a % b) : a); expect(start === null).toBe(primeFactors(d / g(Math.abs(n), d)).every(p => p === 2 || p === 5));
  }
});
test('step by step division', () => {
  for (const item of DIVISIONS) {
    const { digits, start, whole } = expand(...item), { last } = divisionAt(item, 0);
    for (let k = 0; k <= last; k++) { const { steps, remainder, repeated, ended } = divisionAt(item, k); let r = item[0] % item[1]; for (const step of steps) { expect(step.remainder).toBe(r); expect(step.digit).toBe(Math.floor(r * 10 / item[1])); r = r * 10 % item[1]; } expect(remainder).toBe(r); expect(ended).toBe(r === 0); expect(repeated).toBe(start !== null && k >= digits.length); }
    expect(whole).toBe(Math.floor(item[0] / item[1]));
  }
});
test('kinds and reasons', () => { expect(FRACTIONS.map(kindOf)).toEqual([0, 1, 0, 1, 0, 0]); FRACTIONS.forEach(f => expect(reasonFor(f)).toContain(kindOf(f) ? 'είναι περιοδικός' : 'είναι δεκαδικός')); });
test('fractions of periodic numbers', () => {
  for (const item of PERIODICS) { const [n, d] = item; expect(kindOf(item)).toBe(1); expect(judgeFraction(item, n, d)).toBe('right'); expect(judgeFraction(item, -n, -d)).toBe('right'); expect(judgeFraction(item, 3 * n, 3 * d)).toBe('reducible'); expect(judgeFraction(item, n, -d)).toBe('sign'); expect(judgeFraction(item, n + d, d)).toBe('wrong'); expect(judgeFraction(item, n, 0)).toBe('zero'); }
});
