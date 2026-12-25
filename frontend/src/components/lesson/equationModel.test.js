import { TYPES, fraction, fromThousandths, mistake, same, solve, text, tryValue } from './equationModel';
const F = (n, d = 1) => fraction(BigInt(n), BigInt(d)), type = id => TYPES.find(t => t.id === id), num = v => Number(v.n) / Number(v.d);

test('solutions satisfy the equation and mistakes do not', () => {
  for (const t of TYPES) for (let a = 0; a <= 12; a += 1) for (let b = 0; b <= 12; b += 1) {
    const A = fromThousandths(a * 750), B = F(b), answer = solve(t, A, B);
    if (answer.kind === 'one') { expect(same(t.left(A, answer.x), B)).toBe(true); expect(tryValue(t, A, B, answer.x).right).toBe(true); const m = mistake(t, A, B); if (m && m.left) expect(same(m.left, B)).toBe(false); }
    for (let k = 0; k <= 60; k += 1) {
      const x = F(k, 4), item = answer.kind === 'zero' ? null : tryValue(t, A, B, x);
      if (!item || !item.left) continue;
      if (answer.kind === 'none' || answer.kind === 'later') expect(item.right).toBe(false); if (answer.kind === 'all') expect(item.right).toBe(true);
      if (answer.kind === 'one' && !item.right) expect(item.more).toBe(num(x) < num(answer.x));
    }
  }
});

test('special cases and writing', () => {
  expect(solve(type('add'), F(9), F(4)).kind).toBe('later'); expect(solve(type('subx'), F(4), F(9)).kind).toBe('later'); expect(solve(type('mul'), F(0), F(5)).kind).toBe('none'); expect(solve(type('mul'), F(0), F(0)).kind).toBe('all'); expect(solve(type('div'), F(0), F(5)).kind).toBe('zero');
  expect(solve(type('divx'), F(6), F(0)).kind).toBe('none'); expect(solve(type('divx'), F(0), F(6)).kind).toBe('none'); expect(solve(type('divx'), F(0), F(0)).kind).toBe('all');
  expect(text(F(10, 3))).toEqual({ text: '3,333', exact: false, sign: '≈' }); expect(text(F(15, 2)).text).toBe('7,5'); expect(tryValue(type('divx'), F(6), F(2), F(0)).left).toBeNull();
  expect(num(mistake(type('mul'), F(5), F(40)).x)).toBe(35); expect(num(mistake(type('mul'), F(5), F(2)).x)).toBe(10); expect(mistake(type('add'), F(0), F(4))).toBeNull(); expect(mistake(type('sub'), F(5), F(2))).toBeNull();
});
