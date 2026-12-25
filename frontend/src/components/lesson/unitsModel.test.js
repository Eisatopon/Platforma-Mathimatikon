import { QUANTITIES, convert, hours, parseAmount, show } from './unitsModel';
const [LENGTH, AREA, VOLUME, MASS, TIME] = QUANTITIES;
const go = (text, quantity, from, to) => convert(parseAmount(text), quantity, from, to).result;

test('reading amounts', () => {
  expect(['2,5', '2.5', '1.250', '12.500,75', '0.125', '0', '1234.5', '9999999'].map(t => show(parseAmount(t)).text)).toEqual(['2,5', '2,5', '1.250', '12.500,75', '0,125', '0', '1.234,5', '9.999.999']);
  for (const bad of ['', '-3', '2,5,1', '1.25.000', '1,2345', '12345678', 'a', '2,', '10.000.000']) expect(parseAmount(bad)).toBeNull();
});

test('conversions', () => {
  expect(go('3,4', LENGTH, 'm', 'cm')).toEqual({ text: '340', exact: true }); expect(go('0,001', AREA, 'mm²', 'km²').text).toBe('0,000000000000001'); expect(go('9999999', AREA, 'km²', 'mm²').text).toBe('9.999.999.000.000.000.000');
  expect(go('2,4', VOLUME, 'm³', 'L').text).toBe('2.400'); expect(go('650', MASS, 'g', 'kg').text).toBe('0,65'); expect(go('100', TIME, 'min', 'h')).toEqual({ text: '1,667', exact: false }); expect(go('90', TIME, 'min', 'h')).toEqual({ text: '1,5', exact: true });
  expect(convert(1000n, VOLUME, 'L', 'dm³')).toMatchObject({ same: true, steps: [], mistake: null }); expect(convert(5000n, AREA, 'm²', 'cm²')).toMatchObject({ factor: 10000n, mistake: { kind: 'edge', factor: 100n, result: { text: '500' } } });
  expect(convert(5000n, AREA, 'στρέμμα', 'm²').mistake).toMatchObject({ kind: 'opposite', result: { text: '0,005' } }); expect(convert(1000n, AREA, 'km²', 'm²').steps.map(s => s.factor)).toEqual([1000n, 1000n]);
  for (const q of QUANTITIES) for (const a of q.units) for (const b of q.units) {
    const item = convert(7300n, q, a.name, b.name), value = Number(item.result.text.replace(/\./g, '').replace(',', '.')), real = 7.3 * Number(a.size) / Number(b.size);
    if (item.result.exact) expect(Math.abs(value / real - 1)).toBeLessThan(1e-9); else expect(Math.abs(value - real)).toBeLessThanOrEqual(0.0005001);
    expect(item.steps.reduce((p, s) => p * s.factor, 1n)).toBe(item.factor); if (item.mistake) expect(item.mistake.result.text).not.toBe(item.result.text);
  }
});

test('decimal hours', () => {
  expect(hours(2300n)).toMatchObject({ whole: 2, minutes: 18, seconds: 0 }); expect(hours(1750n)).toMatchObject({ whole: 1, minutes: 45 }); expect(hours(10n)).toMatchObject({ whole: 0, minutes: 0, seconds: 36 }); expect(hours(1255n)).toBeNull();
  for (let k = 0; k < 300; k += 1) { const h = hours(BigInt(k) * 10n); expect(h.whole * 3600 + h.minutes * 60 + h.seconds).toBe(k * 36); expect(h.seconds).toBeLessThan(60); }
});
