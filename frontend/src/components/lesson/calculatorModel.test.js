import { estimate, firstDigit, isNear, press, remainder, roundedText, scientific, screen, simple, toFraction, written } from './calculatorModel';

const F = toFraction, number = v => Number(v.n) / Number(v.d), show = entry => screen(scientific(entry).value).text;
const type = keys => [...keys].reduce(press, '');

test('writing and screen', () => {
  expect(written(F('0,75'))).toBe('0,75'); expect(written(F('1250'))).toBe('1.250'); expect(written(scientific('2÷3').value)).toBe('0,666…'); expect(written(scientific('1÷3000').value)).toBe('0,000333…'); expect(written(scientific('0.00001²').value)).toBe('0,0000000001');
  expect(show('5÷7')).toBe('0.714285714'); expect(show('500÷36')).toBe('13.88888889'); expect(show('2÷3')).toBe('0.666666667'); expect(show('1250')).toBe('1250');
  expect(screen(F('9999999999')).text).toBe('9999999999'); expect(screen(F('10000000000'))).toBeNull(); expect(roundedText(scientific('50÷3').value, 1)).toBe('16,7');
});

test('order of operations, steps and errors', () => {
  expect(scientific('3+5×4').steps).toEqual(['5 · 4 = 20', '3 + 20 = 23']); expect(simple('3+5×4').steps).toEqual(['3 + 5 = 8', '8 · 4 = 32']);
  expect(show('(1+2)²×2')).toBe('18'); expect(show('5÷7×21')).toBe('15'); expect(show('((2))')).toBe('2');
  for (const bad of ['', '2+', '(2+3', '2+3)', '2(3)', '2..3', '.', '()', '²']) expect(scientific(bad)).toEqual({ error: 'syntax' });
  expect(scientific('4÷(2−2)')).toEqual({ error: 'zero' }); expect(scientific('2−5')).toEqual({ error: 'negative' }); expect(simple('(2)')).toEqual({ error: 'keys' }); expect(simple('2×')).toEqual({ error: 'syntax' });
});

test('random entries agree with ordinary arithmetic', () => {
  let seed = 7; const pick = list => { seed = (seed * 16807) % 2147483647; return list[seed % list.length]; };
  const part = depth => (depth && pick([0, 1]) ? `(${line(depth - 1)})` : pick(['3', '0.5', '12', '7.25', '40'])) + pick(['', '', '', '²']);
  const line = depth => { let s = part(depth); for (let k = pick([1, 2, 3]); k > 0; k -= 1) s += pick(['+', '−', '×', '÷']) + part(depth); return s; };
  let good = 0;
  for (let k = 0; k < 600; k += 1) {
    const entry = line(2), item = scientific(entry), real = Function(`return ${entry.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/²/g, '**2')}`)();
    if (item.error) continue;
    expect(Math.abs(number(item.value) - real) <= 1e-9 * Math.max(1, Math.abs(real))).toBe(true); good += 1;
  }
  expect(good).toBeGreaterThan(200);
});

test('keys', () => {
  expect(type('3+5×4')).toBe('3+5×4'); expect(type('3+×4')).toBe('3×4'); expect(type('.5')).toBe('0.5'); expect(type('1.2.3')).toBe('1.23'); expect(type('007')).toBe('7'); expect(type(')×+')).toBe('');
  expect(type('(2+3)4')).toBe('(2+3)'); expect(type('(2+3))')).toBe('(2+3)'); expect(type('5²²')).toBe('5²'); expect(type('12⌫')).toBe('1'); expect(type('12C')).toBe(''); expect(type('1234567')).toBe('123456');
  expect(type('12+'.repeat(20)).length).toBeLessThanOrEqual(24);
});

test('estimates and remainders', () => {
  expect([['48,6', '50'], ['0,35', '0,4'], ['9,6', '10'], ['0,096', '0,1'], ['1', '1'], ['99,999', '100'], ['0', '0']].map(([x]) => written(firstDigit(F(x))))).toEqual(['50', '0,4', '10', '0,1', '1', '100', '0']);
  const item = estimate('29,4', '×', '6,5'); expect(written(item.value)).toBe('191,1'); expect(written(item.about)).toBe('210'); expect(written(item.mistake.value)).toBe('1.911'); expect(item.mistake).toMatchObject({ typed: '294', times: 10, larger: true });
  expect(estimate('9', '÷', '0,45').mistake).toMatchObject({ typed: '45', times: 100, larger: false }); expect(estimate('9', '÷', '0,0')).toEqual({ error: 'zero' }); expect(estimate('3', '×', '4').mistake).toBeNull();
  for (const x of ['0,5', '12,064', '7', '2,50']) for (const y of ['0,25', '3', '40', '1,1']) for (const sign of ['×', '÷']) { const { value, mistake } = estimate(x, sign, y); if (mistake) expect(number(mistake.value) / number(value)).toBeCloseTo(mistake.larger ? mistake.times : 1 / mistake.times); }
  expect(isNear(F('200'), item.value)).toBe(true); expect(isNear(F('20'), item.value)).toBe(false); expect(isNear(F('0'), F('0'))).toBe(true);
  expect(remainder(500, 36)).toMatchObject({ quotient: 13, product: 468, rest: 32 });
  for (let d = 1; d < 999; d += 7) for (const n of [1, 998, 99999]) { const r = remainder(n, d); expect(r.quotient * d + r.rest).toBe(n); expect(r.rest).toBeLessThan(d); expect(r.screen.text.split('.')[0]).toBe(String(r.quotient)); }
});
