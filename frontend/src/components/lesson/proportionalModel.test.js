import { checkTable, missing, withFixed } from './proportionalModel';
const B = v => BigInt(Math.round(v * 1000)), N = t => Number(t.replace(/\./g, '').replace(',', '.'));

test('tables', () => {
  expect(checkTable([2, 5, 8].map(B), [7, 17.5, 28].map(B))).toMatchObject({ proportional: true, ratios: [{ text: '3,5' }, { text: '3,5' }, { text: '3,5' }] });
  expect(checkTable([3, 6, 9].map(B), [1, 2, 3].map(B))).toMatchObject({ proportional: true, ratios: [{ text: '0,333', sign: '≈' }, {}, {}] });
  expect(checkTable([2, 5, 8].map(B), [8, 11, 14].map(B))).toMatchObject({ proportional: false, agree: [true, false, false], sameDifference: true, expected: [{ text: '8' }, { text: '20' }, { text: '32' }] });
  // Ratios that look the same when rounded are still told apart.
  expect(checkTable([3000, 3000, 3].map(B), [1000, 1000.01, 1].map(B)).agree).toEqual([true, false, true]);
  expect(checkTable([2, 5, 8].map(B), [8, 17.5, 28].map(B))).toMatchObject({ base: 1, agree: [false, true, true], expected: [{ text: '7' }, {}, {}] }); expect(checkTable([2, 2, 2].map(B), [4, 4, 4].map(B)).oneColumn).toBe(true);
});

test('fixed amount', () => {
  expect(withFixed(3, 4).map(c => c.y)).toEqual(['7', '10', '16', '28']); expect(withFixed(3, 4).map(c => c.ratio.text)).toEqual(['7', '5', '4', '3,5']);
  for (let price = 1; price <= 10; price++) for (let fixed = 0; fixed <= 10; fixed++) expect(new Set(withFixed(price, fixed).map(c => c.ratio.text)).size).toBe(fixed ? 4 : 1);
});

test('missing value', () => {
  expect(missing(B(4), B(26), B(7), true)).toMatchObject({ coefficient: { text: '6,5' }, value: { text: '45,5' }, wrong: '29', difference: '3', grows: true });
  expect(missing(B(4), B(26), B(39), false)).toMatchObject({ value: { text: '6' }, wrong: '17', difference: '13' });
  expect(missing(B(4), B(26), B(4), true).wrong).toBeNull(); expect(missing(B(5), B(5), B(9), true).wrong).toBeNull(); expect(missing(B(9), B(2), B(1), true).wrong).toBeNull();
  for (const x of [0.5, 3, 12]) for (const y of [0.25, 7, 40]) for (const g of [1, 9.5, 100]) { expect(N(missing(B(x), B(y), B(g), true).value.text)).toBeCloseTo(g * y / x, 2); expect(N(missing(B(x), B(y), B(g), false).value.text)).toBeCloseTo(g * x / y, 2); }
});
