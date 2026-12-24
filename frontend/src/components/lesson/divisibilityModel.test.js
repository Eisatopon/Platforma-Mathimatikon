import { checkRule, compareNumbers, describeFactors, DIVISORS, divisorsOf, factorise, SITUATIONS } from './divisibilityModel';

const situation = id => SITUATIONS.find(item => item.id === id);

test('every rule agrees with the division, and a usual mistake is really wrong', () => {
  let wrong = 0;
  for (let n = 0; n <= 9999; n++) for (const d of DIVISORS) {
    const item = checkRule(n, d);
    if (item.divides !== (n % d === 0) || d * item.quotient + item.remainder !== n) wrong++;
    // The mistake always claims the opposite of the truth.
    if (item.mistake && /άρα δεν διαιρείται/.test(item.mistake) !== item.divides) wrong++;
    for (let last = 0; last < 10; last++) if (item.lastDigits.includes(last) !== ((n - (n % 10) + last) % d === 0)) wrong++;
  }
  expect(wrong).toBe(0);
  expect(checkRule(1314, 3)).toMatchObject({ divides: true, looked: 9, usedDigits: 4, lastDigits: [1, 4, 7], mistake: 'τελειώνει σε 4, άρα δεν διαιρείται με το 3' });
  expect(checkRule(1314, 4)).toMatchObject({ divides: false, looked: 14, usedDigits: 2, mistake: 'είναι άρτιος, άρα διαιρείται με το 4' });
  expect(checkRule(1314, 25).lastDigits).toEqual([]);
  expect(checkRule(12, 9).mistake).toBe('διαιρείται με το 3, άρα διαιρείται και με το 9');
  expect(checkRule(20, 10).mistake).toBeNull();
  expect(checkRule(7, 4).usedDigits).toBe(1);
});

test('prime factorisation, primes, composites and 1', () => {
  expect(describeFactors(1)).toMatchObject({ kind: 'one', steps: [], unfinished: null });
  expect(describeFactors(84)).toMatchObject({ kind: 'composite', text: '2²·3·7', unfinished: { left: 4, right: 21 } });
  expect(describeFactors(15).unfinished).toBeNull();
  expect(describeFactors(97)).toMatchObject({ kind: 'prime', tried: [2, 3, 5, 7] });
  for (let n = 1; n <= 200; n++) {
    const { kind, steps, factors, tried, unfinished } = describeFactors(n);
    expect(factors.reduce((p, f) => p * f.prime ** f.exponent, 1)).toBe(n);
    factors.forEach(f => expect(divisorsOf(f.prime)).toHaveLength(2));
    steps.forEach(s => expect(s.prime * s.quotient).toBe(s.number));
    if (kind !== 'one') expect(tried.every(p => n % p !== 0)).toBe(kind === 'prime'); // the primes we try are enough
    if (unfinished) expect(unfinished.left * unfinished.right === n && divisorsOf(unfinished.left).length > 2).toBe(true);
  }
  expect(factorise(128).factors).toEqual([{ prime: 2, exponent: 7 }]);
});

test('ΜΚΔ and ΕΚΠ agree with the lists of divisors and multiples', () => {
  expect(compareNumbers(18, 24)).toMatchObject({ gcd: 6, lcm: 72, gcdText: '2·3', lcmText: '2³·3²', coprime: false });
  expect(compareNumbers(8, 15)).toMatchObject({ gcd: 1, lcm: 120, gcdText: '1', coprime: true });
  expect(compareNumbers(1, 1)).toMatchObject({ columns: [], gcd: 1, lcm: 1 });
  let wrong = 0;
  for (let a = 1; a <= 60; a++) for (let b = 1; b <= 60; b++) {
    const item = compareNumbers(a, b);
    let gcd = 1; for (let d = 1; d <= a; d++) if (a % d === 0 && b % d === 0) gcd = d;
    let lcm = a; while (lcm % b !== 0) lcm += a;
    if (item.gcd !== gcd || item.lcm !== lcm) wrong++;
    if (item.multiplesA.at(-1) !== lcm || item.multiplesB.at(-1) !== lcm) wrong++;
    for (const { solve } of SITUATIONS) { const s = solve(a, b, item); if (s.mistake && s.mistake.value === s.answer) wrong++; }
  }
  expect(wrong).toBe(0);
});

test('the same numbers, two different questions', () => {
  const item = compareNumbers(18, 24);
  expect(situation('packs').solve(18, 24, item)).toMatchObject({ answer: '6 πακέτα', check: 'Κάθε πακέτο έχει 3 μολύβια και 4 γόμες.', mistake: { value: '72 πακέτα' } });
  expect(situation('lights').solve(18, 24, item)).toMatchObject({ answer: '72 δευτερόλεπτα', mistake: { value: '432 δευτερόλεπτα' } });
  expect(situation('lights').solve(6, 12, compareNumbers(6, 12)).check).toBe('Το πρώτο φως θα έχει ανάψει άλλες 2 φορές και το δεύτερο άλλη 1 φορά.');
  expect(situation('lights').solve(4, 9, compareNumbers(4, 9)).mistake).toBeNull();
  expect(situation('packs').solve(7, 7, compareNumbers(7, 7)).mistake).toBeNull();
});
