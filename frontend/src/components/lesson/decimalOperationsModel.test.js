import { parseDecimal } from './decimalModel';
import { addOrSubtract, divide, formatScaled, multiply } from './decimalOperationsModel';

const P = parseDecimal, N = text => Number(text.replace(/\./g, '').replace(',', '.')), close = (x, y) => Math.abs(x - y) < 1e-9;
const VALUES = ['0', '0,5', '0,05', '0,125', '1', '1,20', '2,45', '7', '7,8', '10', '12,064', '25', '99,999'];

test('writing scaled numbers', () => {
  expect(formatScaled(372, 3)).toBe('0,372'); expect(formatScaled(5, 4)).toBe('0,0005'); expect(formatScaled(2960, 3, true)).toBe('2,96'); expect(formatScaled(1234500, 2, true)).toBe('12.345'); expect(formatScaled(40, 0, true)).toBe('40');
});

test('examples', () => {
  expect(addOrSubtract(P('7,8'), P('2,45'), '+')).toMatchObject({ rows: ['7,80', '2,45'], text: '10,25', mistake: '3,23' });
  expect(addOrSubtract(P('7,8'), P('2,45'), '−')).toMatchObject({ text: '5,35', mistake: null }); expect(addOrSubtract(P('1'), P('2'), '−').possible).toBe(false);
  expect(multiply(P('2,6'), P('0,35'))).toMatchObject({ a: 26, b: 35, product: 910, digits: 3, text: '0,910', shortest: '0,91', mistake: '9,10' });
  expect(divide(P('3,9'), P('0,15'))).toMatchObject({ factor: 100, dividend: '390', divisor: 15, text: '26', mistake: '0,26' });
  expect(divide(P('2'), P('3'))).toMatchObject({ exact: false, start: '0,666', rounded: '0,67', mistake: null }); expect(divide(P('2'), P('0,00')).possible).toBe(false);
});

test('every result is exact and every shown mistake is wrong', () => {
  for (const x of VALUES) for (const y of VALUES) {
    const a = P(x), b = P(y), u = N(x), v = N(y);
    for (const sign of ['+', '−']) {
      const item = addOrSubtract(a, b, sign), real = sign === '+' ? u + v : u - v;
      if (!item.possible) { expect(real).toBeLessThan(0); continue; }
      expect(close(N(item.text), real) && close(N(item.shortest), real)).toBe(true);
      if (item.mistake) expect({ x, y, same: close(N(item.mistake), real) }).toEqual({ x, y, same: false });
    }
    const m = multiply(a, b); expect(close(N(m.text), u * v) && close(N(m.shortest), u * v)).toBe(true); if (m.mistake) expect(close(N(m.mistake), u * v)).toBe(false);
    const q = divide(a, b);
    if (!q.possible) { expect(v).toBe(0); continue; }
    expect(close(N(q.dividend) / q.divisor, u / v)).toBe(true);
    if (q.exact) expect(close(N(q.text), u / v)).toBe(true); else expect(Math.abs(N(q.rounded) - u / v)).toBeLessThanOrEqual(0.005 + 1e-9);
    if (q.mistake) expect(close(N(q.mistake), u / v)).toBe(false);
  }
});
