import { divide, describeDivision, describeDivisibility, PROBLEMS, solveProblem, WEEKDAYS } from './divisionModel';

const problem = id => PROBLEMS.find(item => item.id === id);

test('quotient and remainder satisfy both conditions, division by 0 is undefined', () => {
  expect(divide(23, 4)).toEqual({ quotient: 5, remainder: 3 });
  expect(divide(3, 8)).toEqual({ quotient: 0, remainder: 3 });
  expect(divide(0, 5)).toEqual({ quotient: 0, remainder: 0 });
  expect(divide(12, 0)).toBeNull();
  expect(describeDivision(0, 0)).toBeNull();
  for (let a = 0; a <= 300; a++) for (let b = 1; b <= 60; b++) {
    const { quotient, remainder } = divide(a, b);
    expect(b * quotient + remainder === a && remainder >= 0 && remainder < b && Number.isInteger(quotient)).toBe(true);
  }
});

test('describeDivision explains why no other quotient fits', () => {
  expect(describeDivision(23, 4)).toEqual({
    quotient: 5, remainder: 3, exact: false, line: '23 = 4·5 + 3',
    tooSmall: { quotient: 4, remainder: 7, line: '23 = 4·4 + 7' },
    tooLarge: { quotient: 6, product: 24, missing: 1 },
    exchanged: { divisor: 5, valid: true },
  });
  expect(describeDivision(3, 8)).toMatchObject({ tooSmall: null, exchanged: null });
  expect(describeDivision(25, 5).exchanged).toBeNull();
  expect(describeDivision(125, 35).exchanged).toEqual({ divisor: 3, valid: false });
  for (let a = 0; a <= 60; a++) for (let b = 1; b <= 12; b++) {
    const item = describeDivision(a, b);
    if (item.tooSmall) expect(b * item.tooSmall.quotient + item.tooSmall.remainder === a && item.tooSmall.remainder >= b).toBe(true);
    expect(item.tooLarge.product - a).toBe(item.tooLarge.missing);
    expect(item.tooLarge.product).toBeGreaterThan(a);
    if (item.exchanged) expect(item.exchanged.valid).toBe(divide(a, item.quotient).quotient === b);
  }
});

test('divisibility and the nearest multiples', () => {
  expect(describeDivisibility(86, 7)).toEqual({ quotient: 12, remainder: 2, divides: false, lower: 84, upper: 91, toLower: 2, toUpper: 5, from: 77, to: 91 });
  expect(describeDivisibility(84, 7)).toMatchObject({ divides: true, toLower: 0, toUpper: 0, from: 77, to: 91 });
  expect(describeDivisibility(3, 8)).toMatchObject({ divides: false, lower: 0, upper: 8, from: 0, to: 8 });
  for (let a = 1; a <= 200; a++) for (let b = 1; b <= 20; b++) {
    const item = describeDivisibility(a, b);
    expect((a - item.toLower) % b).toBe(0);
    expect((a + item.toUpper) % b).toBe(0);
    expect(item.from <= a && a <= item.to).toBe(true);
  }
});

test('the same division answers different questions', () => {
  expect(solveProblem(problem('pack'), 130, 50)).toMatchObject({ answer: '2 γεμάτες θήκες', mistake: { value: '3 θήκες' }, line: '130 = 50·2 + 30' });
  expect(solveProblem(problem('carry'), 130, 50)).toMatchObject({ answer: '3 λεωφορεία', mistake: { value: '2 λεωφορεία' } });
  expect(solveProblem(problem('carry'), 100, 50)).toMatchObject({ answer: '2 λεωφορεία', mistake: null });
  expect(solveProblem(problem('share'), 130, 50)).toMatchObject({ answer: '30 κάρτες', mistake: { value: '2 κάρτες' } });
  expect(solveProblem(problem('week'), 247, 50, 1)).toMatchObject({ answer: 'Πέμπτη', divisor: 7, mistake: { value: 'Τετάρτη' } });
});

test('answers agree with counting, and a mistake never equals the answer', () => {
  for (let total = 10; total <= 300; total++) {
    for (let size = 2; size <= 60; size++) {
      let buses = 0; while (buses * size < total) buses++;
      expect(parseInt(solveProblem(problem('carry'), total, size).answer, 10)).toBe(buses);
      for (const id of ['pack', 'carry', 'share']) {
        const { answer, mistake } = solveProblem(problem(id), total, size);
        if (mistake) expect(parseInt(mistake.value, 10)).not.toBe(parseInt(answer, 10));
      }
    }
    for (let start = 0; start < 7; start++) {
      let day = start; for (let i = 0; i < total; i++) day = day === 6 ? 0 : day + 1;
      const { answer, mistake } = solveProblem(problem('week'), total, 7, start);
      expect(answer).toBe(WEEKDAYS[day]);
      expect(mistake.value).not.toBe(answer);
    }
  }
});
