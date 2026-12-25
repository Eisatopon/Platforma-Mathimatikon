import { fraction, same } from './equationModel';
import { show } from './unitsModel';

// Lengths are BigInt thousandths; every result is an exact fraction until it is written.
export const CM = { cm: 1n, m: 100n };
const write = (n, d) => { const item = show(n, d); return { ...item, sign: item.exact ? '=' : '≈' }; };

/** Ratio of two positive lengths, each in its own unit. */
export function ratio(a, unitA, b, unitB) {
  const converted = unitA !== unitB, p = a * CM[unitA], q = b * CM[unitB], value = fraction(p, q);
  // Lengths of the same unit stay as they are written; otherwise both become centimetres.
  const [top, bottom] = converted ? [p, q] : [a, b];
  return { converted, top: show(top).text, bottom: show(bottom).text, reduced: value, isReduced: top === value.n * 1000n && bottom === value.d * 1000n, decimal: write(p, q), inverse: fraction(q, p), slip: converted ? write(a, b) : null };
}

/** Scale 1 : n. From the drawing (cm) to reality, or from reality (m) to the drawing. */
export function scale(n, value, toReality) {
  if (toReality) {
    const cm = value * n;
    return { cm: show(cm).text, m: show(cm, 100000n).text, km: cm >= 100000000n ? write(cm, 100000000n) : null, slip: n > 1n ? write(value, 1000n * n) : null };
  }
  const cm = value * 100n;
  return { cm: show(cm).text, drawing: write(cm, 1000n * n), slip: write(value, 1000n * n) };
}

/** a / b = x / d. The mistake keeps the difference instead of the ratio. */
export function proportion(a, b, d) {
  const x = fraction(a * d, 1000n * b), added = a + d - b, wrong = added > 0n && !same(fraction(added, 1000n), x) ? added : null;
  return { product: show(a * d, 1000000n).text, x: write(x.n, x.d), size: Number(x.n) / Number(x.d), wrong: wrong && show(wrong).text, wrongSize: wrong && Number(wrong) / 1000 };
}
