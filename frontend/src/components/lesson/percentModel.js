import { fraction, same, text } from './equationModel';

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
// p out of 100 equal squares; `simple` is the simplest fraction, when it differs from p/100.
export function squares(p) {
  const g = gcd(100, p), simple = p > 0 && p < 100 && g > 1 ? { n: p / g, d: 100 / g } : null;
  return { simple, decimal: text(fraction(BigInt(p), 100n)).text, slip: p > 0 && p < 10 ? { decimal: `0,${p}`, percent: p * 10 } : null };
}

// Percent and amount are BigInt thousandths with at most two decimal digits, so every result is an exact decimal; only the mistake can be rounded.
export function percentOf(percent, amount) {
  const p = fraction(percent, 1000n), a = fraction(amount, 1000n), result = fraction(percent * amount, 100n * 1000000n);
  const divided = fraction(amount, percent);
  return { decimal: text(fraction(percent, 100000n)), result: text(result), tenth: text(fraction(amount, 10000n)), times: text(fraction(percent, 10000n)),
    mistake: same(divided, result) ? null : text(divided), size: Math.sign(Number(percent - 100000n)), p: text(p), a: text(a) };
}

// part out of whole. Exact up to five decimal digits (1/16 = 0,0625 = 6,25%), otherwise rounded to the thousandth: 0,333 and 33,3%.
// `edge` warns when rounding gives 0% or 100% for a fraction that is only close to it.
export function asPercent(part, whole) {
  const exact = (part * 100000) % whole === 0, t = Math.floor((part * 2000 + whole) / (2 * whole)), value = exact ? fraction(BigInt(part), BigInt(whole)) : fraction(BigInt(t), 1000n);
  return { exact, decimal: text(value).text, percent: text(fraction(value.n * 100n, value.d)).text,
    edge: exact ? null : t === 0 ? 'λίγο μεγαλύτερο από 0%' : t === 1000 ? `λίγο ${part < whole ? 'μικρότερο' : 'μεγαλύτερο'} από 100%` : null,
    hundredths: whole !== 100 && 100 % whole === 0 ? { factor: 100 / whole, n: part * 100 / whole } : null, slip: part > 0 && whole !== 100, size: Math.sign(part - whole) };
}
