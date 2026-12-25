import { chainRounding, compareDecimals, digitsOf, formatDecimal, fromFraction, parseDecimal, roundDecimal } from './decimalModel';

test('reading and writing decimals', () => {
  expect(parseDecimal('0,50')).toEqual({ thousandths: 500, digits: 2 }); expect(parseDecimal(' 12.06 ')).toEqual({ thousandths: 12060, digits: 2 }); expect(parseDecimal('0.125')).toEqual({ thousandths: 125, digits: 3 }); expect(parseDecimal('1.000')).toBeNull(); expect(parseDecimal('1,000')).toEqual({ thousandths: 1000, digits: 3 }); expect(parseDecimal('7')).toEqual({ thousandths: 7000, digits: 0 });
  for (const bad of ['', ',5', '5,', '1,2345', '100', '-1', 'α', '1,2,3', '1e2']) expect(parseDecimal(bad)).toBeNull();
  expect(formatDecimal(4000, 2)).toBe('4,00'); expect(formatDecimal(4050)).toBe('4,05'); expect(formatDecimal(4000)).toBe('4'); expect(digitsOf(12064)).toEqual([1, 2, 0, 6, 4]);
  for (let t = 0; t < 100000; t += 7) if (parseDecimal(formatDecimal(t)).thousandths !== t || parseDecimal(formatDecimal(t, 3)).thousandths !== t) throw new Error(String(t));
});

test('decimal fractions', () => {
  expect(fromFraction(604, 1000)).toMatchObject({ text: '0,604', whole: 0, rest: 604, zeros: 0, mistake: null });
  expect(fromFraction(205, 100)).toMatchObject({ text: '2,05', whole: 2, rest: 5, zeros: 1, mistake: '2,5' });
  expect(fromFraction(30, 10)).toMatchObject({ text: '3,0', shortest: '3', mistake: null });
  for (const d of [10, 100, 1000]) for (let n = 0; n <= 9999; n += 3) {
    const item = fromFraction(n, d);
    if (Number(item.text.replace(',', '.')) !== n / d || (item.mistake && Number(item.mistake.replace(',', '.')) === n / d)) throw new Error([n, d].join());
  }
});

test('comparison and its usual mistake', () => {
  const compare = (x, y) => compareDecimals(parseDecimal(x), parseDecimal(y));
  expect(compare('3,8', '3,75')).toMatchObject({ symbol: '>', place: 2, digits: [8, 7], mistake: { symbol: '<', parts: [8, 75] } });
  expect(compare('0,5', '0,50')).toMatchObject({ symbol: '=', place: -1, mistake: { symbol: '<' } }); expect(compare('0,5', '0,05')).toMatchObject({ symbol: '>', mistake: { symbol: '=' } });
  expect(compare('4,1', '3,99').mistake).toBeNull(); expect(compare('0,12', '0,34').mistake).toBeNull();
  for (let x = 0; x < 3000; x += 37) for (let y = 0; y < 3000; y += 41) if (compare(formatDecimal(x), formatDecimal(y)).symbol !== (x < y ? '<' : x > y ? '>' : '=')) throw new Error([x, y].join());
});

test('rounding goes to the nearest, and the chain mistake is really wrong', () => {
  expect(roundDecimal(2647, 100)).toMatchObject({ rounded: 2600, decidingDigit: 4, keptDigit: 6, from: 2550, before: 2650 });
  expect(chainRounding(2647, 100)).toEqual([{ value: 2650, unit: 10 }, { value: 2700, unit: 100 }]); expect(chainRounding(2620, 100)).toBeNull();
  expect(roundDecimal(3996, 10)).toMatchObject({ rounded: 4000, carries: true });
  for (const unit of [10, 100, 1000]) for (let t = 0; t < 20000; t += 3) {
    const item = roundDecimal(t, unit), wrong = chainRounding(t, unit);
    if (item.rounded !== Math.floor((t + unit / 2) / unit) * unit || t < item.from || t >= item.before || (wrong && wrong[wrong.length - 1].value === item.rounded)) throw new Error([t, unit].join());
  }
});
