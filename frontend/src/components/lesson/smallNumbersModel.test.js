import { LIMIT, NUMBERS, PAIRS, SIZES, TASKS, answerOf, fullText, judgeRatio, judgeResult, judgeShift, orderOf, parseFactor, rawExponent, shift } from './smallNumbersModel';

const num = ({ m, e }) => Number(`${m}e${e}`), back = text => Number(text.replace(/\./g, '').replace(',', '.')), near = (p, q) => Math.abs(p / q - 1) < 1e-9;
test('full text and parsing', () => {
  for (const m of [1, 38, 207, 5400, 1045]) for (let e = -12; e <= 9; e++) expect(near(back(fullText({ m, e })), num({ m, e }))).toBe(true);
  expect(fullText({ m: 38, e: -5 })).toBe('0,00038'); expect(fullText({ m: 54, e: 5 })).toBe('5.400.000'); expect(fullText({ m: 20, e: -1 })).toBe('2');
  expect(num(parseFactor('4,7'))).toBe(4.7); expect(num(parseFactor(' 3.5 '))).toBe(3.5); for (const bad of ['', '-3', 'x', '4,', '1,2,3']) expect(parseFactor(bad)).toBeNull();
});
test('one position of the decimal point is right and can be reached', () => {
  for (const n of NUMBERS) { const ok = []; for (let k = -LIMIT; k <= LIMIT; k++) { const v = num(shift(n, k)), hint = judgeShift(n, k); expect(hint === null).toBe(v >= 1 && v < 10); if (!hint) ok.push(k); } expect(ok).toEqual([-orderOf(n)]); }
});
test('sizes', () => { for (const pair of PAIRS) for (let x = -20; x <= 20; x++) expect(judgeRatio(pair, x) === null).toBe(x === SIZES[pair[1]].e - SIZES[pair[0]].e); });
test('a correction in the wrong direction has its own hint', () => {
  for (const [i, m, e, x] of [[1, 42, -1, -10], [3, 5, 0, 6], [4, 1, 0, 2]]) expect(judgeResult(TASKS[i], { m, e }, x)).toContain('λάθος κατεύθυνση');
  expect(judgeResult(TASKS[0], { m: 6, e: 0 }, -5)).toContain('προσθέτω');
});
test('products and quotients', () => {
  for (const task of TASKS) {
    const p = num(shift(task.p.factor, task.p.exponent)), q = num(shift(task.q.factor, task.q.exponent)), v = task.times ? p * q : p / q, answer = answerOf(task);
    expect(near(num(shift(answer.factor, answer.exponent)), v)).toBe(true); expect(near(num(shift(task.raw, rawExponent(task))), v)).toBe(true);
    for (const m of [1, 2, 3, 5, 6, 10, 20, 30, 35, 50]) for (const e of [-1, 0]) for (let x = -12; x <= 12; x++) expect(judgeResult(task, { m, e }, x) === null).toBe(num({ m, e }) >= 1 && num({ m, e }) < 10 && near(num({ m, e: e + x }), v));
  }
});
