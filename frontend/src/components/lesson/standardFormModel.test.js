import { appendMistake, compare, digitsOf, full, parseExponent, parseNatural, power, standard, zerosMistake } from './standardFormModel';

const N = text => Number(text.replace(/\./g, '').replace(',', '.')), form = value => { const s = standard(value); return s && `${s.coefficient}·${s.exponent}`; };

test('reading and writing', () => {
  expect(full(parseNatural('3.450.000'))).toBe('3.450.000'); expect(full(parseNatural(' 3450000 '))).toBe('3.450.000'); expect(full(power(1234, 2))).toBe('123,4'); expect(full(400n)).toBe('0,4'); expect(full(0n)).toBe('0');
  for (const bad of ['', '7', '0', '012', '3.45', '3,5', '34.50.000', '1'.repeat(14), '-20']) expect(parseNatural(bad)).toBeNull();
  expect(['1', '12', '0', '13', 'x', '1,5'].map(parseExponent)).toEqual([1, 12, null, null, null, null]);
});

test('standard form', () => {
  expect(['3.450.000', '50.300', '10', '100.000', '1.234.567.890.123'].map(t => form(parseNatural(t)))).toEqual(['3,45·6', '5,03·4', '1·1', '1·5', '1,234567890123·12']);
  expect([form(power(45000, 3)), form(power(300, 4)), form(power(1234, 2)), form(power(9999, 1))]).toEqual(['4,5·4', '3·3', '1,234·2', '9,999·1']); expect(standard(9999n)).toBeNull();
  for (let k = 0; k < 400; k += 1) {
    const value = power((k * 7919) % 99999 + 1, k % 12 + 1), s = standard(value); if (!s) { expect(value < 10000n).toBe(true); continue; }
    const a = N(s.coefficient); expect(a >= 1 && a < 10).toBe(true); expect(Math.abs(a * 10 ** s.exponent / (Number(value) / 1000) - 1)).toBeLessThan(1e-12);
    if (value % 1000n === 0n) expect(digitsOf(value).digits.length).toBe(s.exponent + 1);
  }
});

test('mistakes are wrong and comparisons right', () => {
  expect(zerosMistake(parseNatural('3.450.000'))).toMatchObject({ exponent: 4, value: 34500000n, exact: true }); expect(zerosMistake(parseNatural('5000'))).toBeNull(); expect(zerosMistake(parseNatural('123'))).toBeNull();
  expect(appendMistake(3450, 2, 6)).toBe('345.000.000'); expect(appendMistake(3000, 0, 6)).toBeNull(); expect(appendMistake(3500, 2, 6)).toBeNull(); expect(appendMistake(1234, 3, 2)).toBe('123.400');
  expect(compare(power(9800, 6), power(1200, 7))).toMatchObject({ sign: '<', by: 'exponent' }); expect(compare(power(6300, 4), power(6410, 4))).toMatchObject({ sign: '<', by: 'coefficient' });
  expect(compare(power(45000, 3), power(4500, 4))).toMatchObject({ sign: '=', by: 'equal' }); expect(compare(power(1, 1), power(4500, 4))).toMatchObject({ sign: '<', by: 'size' });
});
