import { PAIRS, PRODUCTS, countRule, judgePair, parseInteger, placeText, productOf, productText, questionText, signRule, speedText } from './multiplicationModel';
const calc = s => Function(`return (${s.replace(/−/g, '-').replace(/·/g, '*').replace(/,/g, '.')});`)();

test('the robot: every text agrees with the product', () => {
  for (let t = -3; t <= 3; t++) for (let v = -4; v <= 4; v++) {
    const at = t * v + 0, place = placeText(t, v);
    expect(calc(productText([t, v])) + 0).toBe(at); expect(calc(place.match(/στο (−?\d+)/)[1])).toBe(at);
    expect(signRule(t, v)).toContain(at > 0 ? 'είναι θετικό' : at < 0 ? 'είναι αρνητικό' : 'είναι 0');
    for (const s of [place, speedText(v), questionText(t)]) expect(s).not.toMatch(/ 1 (μονάδες|δευτερόλεπτα)|[02-9] (μονάδα |δευτερόλεπτο)|undefined|-/);
    if (t < 0 && v) expect(place).toContain(at > 0 ? 'κινήθηκε αριστερά' : 'κινήθηκε δεξιά');
  }
});

test('many factors: the rule gives the sign, whatever signs are flipped', () => {
  for (const factors of PRODUCTS) for (let m = 0; m < 2 ** factors.length; m++) {
    const f = factors.map((n, i) => ((m >> i) & 1 ? -n : n) + 0), p = productOf(f);
    expect(calc(productText(f)) + 0).toBeCloseTo(p); expect(countRule(f)).toContain(p > 0 ? 'είναι θετικό' : p < 0 ? 'είναι αρνητικό' : 'γινόμενο είναι 0');
  }
});

test('pairs: one solution each, and no wrong pair is accepted', () => {
  for (const q of PAIRS) {
    const found = []; for (let a = -40; a <= 40; a++) for (let b = a; b <= 40; b++) { const hint = judgePair(q, a, b); if (hint === null) found.push([a, b]); else expect(hint).not.toMatch(/undefined|NaN| -/); }
    expect(found).toHaveLength(1); expect(found[0][0] * found[0][1] + 0).toBe(q.product); expect(found[0][0] + found[0][1]).toBe(q.sum);
  }
  expect(judgePair(PAIRS[0], -4, 3)).toContain('αλλάξεις τα πρόσημα'); expect(judgePair(PAIRS[0], 4, 3)).toContain('Τι πρόσημα'); expect(judgePair(PAIRS[0], 0, 3)).toContain('βγαίνει 0'); expect(judgePair(PAIRS[0], 2, -1)).toContain('Το άθροισμα είναι σωστό');
  expect(['−4', '+3', '- 5', '2,5', '-', '1000'].map(parseInteger)).toEqual([-4, 3, -5, null, null, null]);
});
