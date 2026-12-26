import { RULES, STEPS, judgeTriangles, powerRule, powerValue, productOf, signOf, triangles } from './rationalPowersModel';

const value = part => { const [base, exponent] = part; return (Array.isArray(base) ? value(base) : base) ** exponent; };
const total = expression => expression.reduce((sum, part, i) => (typeof part === 'string' ? sum : i === 0 ? value(part) : { ' · ': sum * value(part), ' : ': sum / value(part), ' + ': sum + value(part) }[expression[i - 1]]), 0);

test('signs, rules and products of powers', () => {
  for (let b = -6; b <= 6; b++) for (let n = 1; n <= 6; n++) for (const brackets of [true, false]) {
    const v = powerValue(b, n, brackets), rule = powerRule(b, n, brackets), product = productOf(b, n, brackets);
    expect(v).toBe(b < 0 && !brackets ? -(Math.abs(b) ** n) : Math.pow(b, n) + 0); expect(rule).toContain(['αρνητικ', 'είναι 0', 'θετικ'][signOf(v)]);
    if (n > 1) expect(Function(`return ${product.replace(/·/g, '*').replace(/−/g, '-')}`)() + 0).toBe(v); else expect(product).toBeNull();
  }
});
test('only the marked answer equals the expression', () => {
  for (const { expression, options } of RULES) { const t = total(expression); expect(options).toHaveLength(4); expect(options.filter(o => o.right)).toHaveLength(1); for (const o of options) if (o.power) expect(Math.abs(value(o.power) / t - 1) < 1e-9).toBe(Boolean(o.right)); else expect(Boolean(o.right)).toBe(!options.some(q => q.power && q.right)); }
});
test('triangles', () => {
  for (let n = 0; n <= STEPS; n++) { const list = triangles(n); expect(list).toHaveLength(3 ** n); expect(list.reduce((s, [, , side]) => s + side * side, 0)).toBeCloseTo(0.75 ** n, 10); for (const [x, y, side] of list) { expect(x).toBeGreaterThanOrEqual(0); expect(x + side).toBeLessThanOrEqual(1); expect(y - side).toBeGreaterThanOrEqual(0); } }
  for (let n = 1; n <= STEPS; n++) for (let c = 0; c <= 999; c++) { const hint = judgeTriangles(n, c); expect(hint === null).toBe(c === 3 ** n); if (hint) expect(hint).not.toMatch(new RegExp(`(^|\\D)${3 ** n}(\\D|$)`.replace('(^|\\D)3(', '(^|\\D)#('))); }
});
