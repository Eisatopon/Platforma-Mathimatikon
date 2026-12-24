import { describeFraction, onLine, partOfWhole, partsText, sameValue, share } from './fractionModel';

test('special values and mixed numbers', () => {
  expect(describeFraction(3, 0)).toEqual({ defined: false });
  expect(describeFraction(0, 5)).toMatchObject({ whole: 0, rest: 0, versusOne: 'less', isNatural: true, isMixed: false });
  expect(describeFraction(5, 5)).toMatchObject({ whole: 1, versusOne: 'equal', isNatural: true, isMixed: false });
  expect(describeFraction(11, 4)).toMatchObject({ whole: 2, rest: 3, versusOne: 'greater', isMixed: true });
  expect(partsText(1, 4)).toBe('1 τέταρτο'); expect(partsText(3, 4)).toBe('3 τέταρτα'); expect(partsText(0, 2)).toBe('0 μισά');
});

test('part of a whole, with equal and with unequal pieces', () => {
  expect(partOfWhole(8, 3, true)).toMatchObject({ numerator: 3, denominator: 8, restNumerator: 5, mistake: { numerator: 3, denominator: 5 } });
  expect(partOfWhole(4, 2, false)).toMatchObject({ widths: [2, 1, 1, 1], numerator: 3, denominator: 5, mistake: { numerator: 2, denominator: 4 } });
  expect(partOfWhole(4, 4, true).mistake).toBeNull();
  for (const equal of [true, false]) for (let n = 2; n <= 12; n++) for (let k = 0; k <= n; k++) {
    const item = partOfWhole(n, k, equal);
    expect(item.numerator + item.restNumerator).toBe(item.denominator);
    expect(item.mistake === null).toBe(k === 0 || k === n);
    if (item.mistake) expect(sameValue(item.mistake, item)).toBe(false);
  }
});

test('sharing: the shares together give all the bars', () => {
  expect(share(3, 0)).toEqual({ defined: false });
  expect(share(3, 4)).toMatchObject({ pieces: 12, each: 3, whole: 0, rest: 3, mistake: { numerator: 4, denominator: 3 } });
  for (let a = 0; a <= 8; a++) for (let b = 1; b <= 8; b++) {
    const item = share(a, b);
    expect(item.each * b).toBe(item.pieces);
    expect(item.whole * b + item.rest).toBe(a);
    expect(item.mistake === null).toBe(a === 0 || a === b);
  }
});

test('number line: the point is on the line and every mistake is really wrong', () => {
  expect(onLine(11, 4)).toMatchObject({ length: 3, ticks: 12, whole: 2, rest: 3, mistake: { kind: 'swap', whole: 3, rest: 2 } });
  expect(onLine(3, 4)).toMatchObject({ length: 2, mistake: { kind: 'line', numerator: 6 } });
  expect(onLine(9, 4).mistake).toMatchObject({ whole: 1, rest: 2 });
  expect(onLine(10, 4).mistake).toBeNull();
  for (let a = 0; a <= 24; a++) for (let b = 1; b <= 8; b++) {
    const item = onLine(a, b);
    expect(a).toBeLessThanOrEqual(item.ticks);
    if (item.mistake) expect(sameValue(item.mistake, { numerator: a, denominator: b })).toBe(false);
  }
});
