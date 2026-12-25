import { FORMS, KINDS, consecutive, solveTwo, unequal } from './twoStepModel';
import { fraction, fromThousandths, same } from './equationModel';
const F = (n, d = 1) => fraction(BigInt(n), BigInt(d)), num = v => Number(v.n) / Number(v.d);

test('two steps back give the number that goes forward to γ', () => {
  for (const form of FORMS) for (let a = 1; a <= 9; a += 1) for (let b = 0; b <= 9; b += 1) for (let c = 0; c <= 30; c += 1) {
    const A = fromThousandths(a * 500), item = solveTwo(form, A, F(b), F(c));
    if (!item) { expect(form.plus && c < b).toBe(true); continue; }
    expect(same(item.back, F(c))).toBe(true);
    if (item.wrongBack) expect(same(item.wrongBack, F(c))).toBe(false);
  }
  const start = FORMS.map(f => { const [a, b, c] = f.start.map(n => F(n)), item = solveTwo(f, a, b, c); return [num(item.x), item.wrong && num(item.wrong)]; });
  expect(start.map(s => s[0])).toEqual([6, 7, 24, 56]); expect(start[2][1]).toBe(33);
});

test('unequal amounts', () => {
  expect(unequal(4000n, 5000n)).toBeNull(); expect(num(unequal(5000n, 5000n).small)).toBe(0); const u = unequal(50000n, 12000n); expect([num(u.small), num(u.large), num(u.half), u.whole]).toEqual([19, 31, 25, true]); expect(unequal(10010n, 5000n).whole).toBe(false); expect(unequal(10020n, 5000n).whole).toBe(true);
});

test('consecutive numbers against a search', () => {
  for (const kind of KINDS) for (let n = 2; n <= 5; n += 1) {
    const sums = new Set(); for (let x = kind.first; x <= 200; x += kind.step) sums.add(Array.from({ length: n }, (_, i) => x + i * kind.step).reduce((p, q) => p + q));
    for (let s = 1; s <= 150; s += 1) {
      const item = consecutive(kind, n, s); expect(item.possible).toBe(sums.has(s));
      if (item.possible) { expect(item.numbers.reduce((p, q) => p + q)).toBe(s); expect(item.numbers[0] % kind.step).toBe(kind.step === 1 ? 0 : kind.first); }
      else { const all = [...sums].sort((p, q) => p - q); expect(item.near).toEqual([all.filter(v => v < s).pop() ?? null, all.find(v => v > s)]); }
    }
  }
});
