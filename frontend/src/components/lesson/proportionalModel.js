import { fraction, same } from './equationModel';
import { show } from './unitsModel';

// Values are BigInt thousandths, above 0. Every ratio is an exact fraction until it is written.
const write = value => { const item = show(value.n, value.d); return { ...item, sign: item.exact ? '=' : '≈' }; };
export const HEADERS = [1n, 2n, 4n, 8n];

/** A table of x and y: the ratio of every column. The base is the first column, unless only the other two agree. */
export function checkTable(xs, ys) {
  const ratios = xs.map((x, i) => fraction(ys[i], x)), base = !same(ratios[0], ratios[1]) && same(ratios[1], ratios[2]) ? 1 : 0, first = ratios[base], agree = ratios.map(r => same(r, first)), written = ratios.map(write), proportional = agree.every(Boolean);
  const differences = xs.map((x, i) => ys[i] - x);
  return { ratios: written, base, lookAlike: agree.some((fine, i) => !fine && written[i].text === written[base].text), proportional, agree, expected: xs.map(x => write(fraction(x * first.n, 1000n * first.d))), oneColumn: xs.every(x => x === xs[0]), sameDifference: !proportional && differences.every(d => d === differences[0]) };
}

/** Cost with a price for each item and a fixed amount. */
export const withFixed = (price, fixed) => HEADERS.map(x => { const y = BigInt(price) * x + BigInt(fixed); return { x: String(x), y: String(y), ratio: write(fraction(y, x)) }; });

/** The missing value of two proportional quantities. The mistake keeps the difference. */
export function missing(x1, y1, given, findY) {
  const from = findY ? x1 : y1, to = findY ? y1 : x1, value = fraction(to * given, 1000n * from), added = to + given - from;
  return { coefficient: write(fraction(y1, x1)), value: write(value), wrong: added > 0n && !same(fraction(added, 1000n), value) ? show(added).text : null, difference: show(given > from ? given - from : from - given).text, grows: given > from };
}
