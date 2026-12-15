import {
  MAX_NUMBER, PLACES, ROUNDING_UNITS, clampNumber, formatNumber, digitsOf, digitCount, expandedParts, expandedText, expandedSum,
  numberToWords, compareNumbers, sortAscending, roundNumber, chainRounding, ORDERING_SETS,
} from './naturalNumberModel';

test('clamps input and formats with dots between groups of three digits', () => {
  expect(clampNumber(-12)).toBe(0);
  expect(clampNumber(120000)).toBe(MAX_NUMBER);
  expect(clampNumber('4628')).toBe(4628);
  expect(clampNumber(12.9)).toBe(12);
  expect(clampNumber(Number.NaN)).toBe(0);
  expect(clampNumber('abc')).toBe(0);
  expect([0, 7, 999, 1000, 4628, 30407, 99999].map(formatNumber)).toEqual(['0', '7', '999', '1.000', '4.628', '30.407', '99.999']);
});

test('place value and expanded form keep zeros in their place', () => {
  expect(digitsOf(30407)).toEqual([3, 0, 4, 0, 7]);
  expect(digitsOf(62)).toEqual([0, 0, 0, 6, 2]);
  expect(digitCount(999)).toBe(3);
  expect(digitCount(0)).toBe(1);
  expect(expandedParts(30407)).toEqual([[3, 10000], [4, 100], [7, 1]]);
  expect(expandedText(30407)).toBe('3·10.000 + 4·100 + 7');
  expect(expandedText(4628)).toBe('4·1.000 + 6·100 + 2·10 + 8');
  expect(expandedSum(30407)).toBe('30.000 + 400 + 7');
  expect(expandedText(0)).toBe('0');
  expect(expandedSum(0)).toBe('0');
  for (let n = 0; n <= MAX_NUMBER; n += 37) {
    expect(expandedParts(n).reduce((total, [digit, place]) => total + digit * place, 0)).toBe(n);
    expect(digitsOf(n).reduce((total, digit, i) => total + digit * PLACES[i].value, 0)).toBe(n);
  }
});

test('writes numbers in Greek words with the right forms', () => {
  const cases = {
    0: 'μηδέν', 7: 'επτά', 10: 'δέκα', 13: 'δεκατρία', 20: 'είκοσι', 21: 'είκοσι ένα', 62: 'εξήντα δύο',
    100: 'εκατό', 101: 'εκατόν ένα', 107: 'εκατόν επτά', 110: 'εκατόν δέκα', 200: 'διακόσια', 307: 'τριακόσια επτά',
    562: 'πεντακόσια εξήντα δύο', 1000: 'χίλια', 1001: 'χίλια ένα', 1100: 'χίλια εκατό', 2000: 'δύο χιλιάδες',
    3000: 'τρεις χιλιάδες', 4000: 'τέσσερις χιλιάδες', 5062: 'πέντε χιλιάδες εξήντα δύο', 6020: 'έξι χιλιάδες είκοσι',
    11000: 'έντεκα χιλιάδες', 13000: 'δεκατρείς χιλιάδες', 14000: 'δεκατέσσερις χιλιάδες', 20048: 'είκοσι χιλιάδες σαράντα οκτώ',
    21000: 'είκοσι μία χιλιάδες', 23482: 'είκοσι τρεις χιλιάδες τετρακόσια ογδόντα δύο', 40305: 'σαράντα χιλιάδες τριακόσια πέντε',
    42107: 'σαράντα δύο χιλιάδες εκατόν επτά', 99999: 'ενενήντα εννέα χιλιάδες εννιακόσια ενενήντα εννέα',
  };
  for (const [number, words] of Object.entries(cases)) expect(numberToWords(Number(number))).toBe(words);
  const seen = new Set(), malformed = [];
  for (let n = 0; n <= MAX_NUMBER; n++) {
    const words = numberToWords(n);
    if (words !== words.trim() || /\s{2,}|undefined/.test(words)) malformed.push(n);
    seen.add(words);
  }
  expect(malformed).toEqual([]);
  expect(seen.size).toBe(MAX_NUMBER + 1);
  expect(roundNumber(99999, 1000)).toMatchObject({ rounded: 100000, interval: [99500, 99999] });
});

test('compares by digit count first, then by the first different digit from the left', () => {
  expect(compareNumbers(999, 1001)).toEqual({ symbol: '<', reason: 'length', place: null });
  expect(compareNumbers(6213, 6231)).toEqual({ symbol: '<', reason: 'digit', place: 3, digits: [1, 3] });
  expect(compareNumbers(5482, 5428)).toEqual({ symbol: '>', reason: 'digit', place: 3, digits: [8, 2] });
  expect(compareNumbers(700, 700)).toEqual({ symbol: '=', reason: 'equal', place: null });
  for (const a of [0, 9, 10, 99, 100, 4628, 4682, 30407, 99999]) for (const b of [0, 5, 10, 101, 4628, 4630, 30470, 99998]) {
    const result = compareNumbers(a, b);
    expect(result.symbol).toBe(a < b ? '<' : a > b ? '>' : '=');
    if (result.reason === 'digit') expect(result.digits[0] < result.digits[1]).toBe(a < b);
  }
  expect(sortAscending([8099, 8909, 8990, 8900])).toEqual([8099, 8900, 8909, 8990]);
  ORDERING_SETS.forEach(set => { expect(set.numbers).toHaveLength(4); expect(new Set(set.numbers).size).toBe(4); });
});

test('rounds to the nearest unit and reports the deciding digit', () => {
  expect(roundNumber(3482, 100)).toMatchObject({ lower: 3400, upper: 3500, middle: 3450, rounded: 3500, up: true, decidingDigit: 8, keptDigit: 4, carries: false, interval: [3450, 3549] });
  expect(roundNumber(3482, 1000)).toMatchObject({ rounded: 3000, up: false, decidingDigit: 4, keptDigit: 3, interval: [2500, 3499] });
  expect(roundNumber(384, 10)).toMatchObject({ rounded: 380, decidingDigit: 4 });
  expect(roundNumber(3962, 100)).toMatchObject({ rounded: 4000, carries: true, keptDigit: 9 });
  expect(roundNumber(8450, 100).rounded).toBe(8500);
  expect(roundNumber(28465, 10000).rounded).toBe(30000);
  expect(roundNumber(30, 100)).toMatchObject({ rounded: 0, interval: [0, 49] });
  expect(roundNumber(3482, 100).position).toBe(82);
  for (const { value: unit } of ROUNDING_UNITS) for (let n = 0; n <= MAX_NUMBER; n += 89) {
    const result = roundNumber(n, unit);
    expect(result.rounded % unit).toBe(0);
    expect(result.rounded).toBe(Math.floor(n / unit + 0.5) * unit);
    expect(Math.abs(result.rounded - n)).toBeLessThanOrEqual(unit / 2);
    expect(result.interval[0] <= n && n <= result.interval[1]).toBe(true);
    expect(roundNumber(result.interval[0], unit).rounded).toBe(result.rounded);
    expect(roundNumber(result.interval[1], unit).rounded).toBe(result.rounded);
    if (result.interval[0] > 0) expect(roundNumber(result.interval[0] - 1, unit).rounded).not.toBe(result.rounded);
    if (result.interval[1] < MAX_NUMBER) expect(roundNumber(result.interval[1] + 1, unit).rounded).not.toBe(result.rounded);
  }
});

test('step-by-step rounding is reported only when it gives a wrong answer', () => {
  expect(chainRounding(3449, 100)).toEqual({ steps: [3450, 3500], result: 3500 });
  expect(chainRounding(3482, 100)).toBeNull();
  expect(chainRounding(3449, 10)).toBeNull();
  expect(chainRounding(2445, 1000)).toEqual({ steps: [2450, 2500, 3000], result: 3000 });
  for (const { value: unit } of ROUNDING_UNITS) for (let n = 0; n <= MAX_NUMBER; n += 7) {
    const mistake = chainRounding(n, unit);
    if (mistake) expect(mistake.result).not.toBe(roundNumber(n, unit).rounded);
  }
});
