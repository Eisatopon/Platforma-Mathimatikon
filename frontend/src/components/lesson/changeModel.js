import { fraction, less, same } from './equationModel';
import { show } from './unitsModel';

// Prices and percents are BigInt thousandths with at most two decimal digits. Money is shown to the cent.
const add = (a, b) => fraction(a.n * b.d + b.n * a.d, a.d * b.d), times = (a, b) => fraction(a.n * b.n, a.d * b.d), over = (a, b) => fraction(a.n * b.d, a.d * b.n);
const minus = (a, b) => fraction(a.n * b.d - b.n * a.d, a.d * b.d), HUNDRED = fraction(100n);
export const rounded = (value, digits) => {
  const scale = 10n ** BigInt(digits), n = (2n * value.n * scale + value.d) / (2n * value.d), exact = value.n * scale % value.d === 0n;
  return { text: show(n, scale).text, value: fraction(n, scale), exact, sign: exact ? '=' : '≈' };
};
const money = value => rounded(value, 2), T = t => fraction(t, 1000n), change = (value, p, up) => (up ? add : minus)(value, over(times(p, value), HUNDRED));

export function newPrice(up, percent, price) {
  const p = T(percent), a = T(price), final = change(a, p, up), back = p.n <= p.d * 100n ? change(final, p, !up) : null;
  return { decimal: show(percent, 100000n).text, amount: money(over(times(p, a), HUNDRED)), whole: show(up ? 100000n + percent : 100000n - percent).text, factor: show(up ? 100000n + percent : 100000n - percent, 100000n).text,
    final: money(final), slip: up || less(p, a) || same(p, a) ? money((up ? add : minus)(a, p)) : null, slipDiffers: !same(a, HUNDRED), back: back && final.n > 0n ? money(back) : null };
}

export function percentChange(before, after) {
  const a = T(before), b = T(after), up = less(a, b), difference = up ? minus(b, a) : minus(a, b);
  const part = over(difference, a), percent = v => rounded(times(v, HUNDRED), 1), right = percent(part), slip = b.n > 0n && !same(a, b) ? percent(over(difference, b)) : null;
  return { up, same: same(a, b), difference: show(difference.n, difference.d).text, decimal: rounded(part, 3), percent: right, wrong: slip && slip.text !== right.text ? slip : null };
}

// The price before the change. For a decrease the percent must be below 100.
export function priceBefore(up, percent, final) {
  const p = T(percent), b = T(final), factor = over((up ? add : minus)(HUNDRED, p), HUNDRED), x = over(b, factor), wrong = change(b, p, !up), shown = money(x);
  // The check starts from the price as it is written, so that the printed equality always holds.
  const amount = up ? minus(b, shown.value) : minus(shown.value, b);
  return { whole: show(up ? 100000n + percent : 100000n - percent).text, factor: show(factor.n, factor.d).text, x: shown, amount: { ...money(amount), exact: shown.exact }, tiny: shown.value.n === 0n, wrong: wrong.n >= 0n && money(wrong).text !== shown.text ? money(wrong) : null };
}
