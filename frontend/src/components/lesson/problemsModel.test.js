import { MEANINGS, STORIES, meaning, parts, tellStory } from './problemsModel';
import { parseAmount } from './unitsModel';
const N = text => Number(text.replace(/\./g, '').replace(',', '.'));
// Evaluates "x − 12 = 31" for a given x.
const holds = (equation, x) => { const [l, r] = equation.replace(/(\d)x/, '$1*x').split(' = ').map(side => side.replace(/x/, `(${x})`).replace(/−/g, '-').replace(/:/g, '/').replace(/,/g, '.')); return Math.abs(Function(`return ${l}`)() - Number(r)) < 1e-6; };

test('stories: the solution fits the equation, the slip does not', () => {
  for (const story of STORIES) for (let a = 2; a <= 20; a += 1) for (const b of ['0,5', '2', '7,25', '18', '40']) {
    const A = BigInt(a) * 1000n, item = tellStory(story, A, parseAmount(b));
    if (item.fault) { expect(item.fault).toMatch(/Δεν γίνεται|καθόλου/); continue; }
    const equation = story.equation(...item.texts); if (item.x.exact) expect(holds(equation, N(item.x.text))).toBe(true); if (item.wrong?.exact) expect(holds(equation, N(item.wrong.text))).toBe(false);
  }
  expect(tellStory(STORIES[0], 12000n, 31000n)).toMatchObject({ x: { text: '43' }, wrong: { text: '19' } }); expect(tellStory(STORIES[0], 5000n, 3000n).wrong).toBeNull(); expect(tellStory(STORIES[1], 9000n, 4000n).fault).toBeDefined(); expect(tellStory(STORIES[2], 4000n, 9000n).fault).toBeDefined();
});

test('parts and meanings', () => {
  for (let k = 2; k <= 5; k += 1) for (let t = 1; t <= 200; t += 1) { const p = parts(k, t); expect(p.exact).toBe(Number.isInteger(t / (k + 1))); if (p.exact) expect([p.small + p.large, p.large / p.small]).toEqual([t, k]); else { expect(p.near[0]).toBeLessThan(t); expect(p.near[1]).toBeGreaterThan(t); } }
  for (let s = 2; s <= 60; s += 1) for (let t = 1; t <= 200; t += 1) { expect(meaning('up', s, t).answer).toBe(Math.ceil(t / s)); const d = meaning('down', s, t); expect(d.answer * s + d.rest).toBe(t); }
  expect(MEANINGS).toHaveLength(3); expect(meaning('keep', 8, 90)).toMatchObject({ x: { text: '11,25', exact: true }, answer: null });
});
