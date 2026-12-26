import { ratio } from './rationalDivisionModel';

/** Long division of |n| by d: the digits after the decimal mark, the remainder before each digit
 *  and the place where the period starts (null when the division ends). */
export function expand(n, d) {
  const size = Math.abs(n), digits = [], remainders = [size % d];
  while (remainders[digits.length] !== 0) {
    const rest = remainders[digits.length] * 10; digits.push(Math.floor(rest / d));
    const next = rest % d, start = remainders.indexOf(next); remainders.push(next);
    if (start >= 0) return { negative: n < 0, whole: Math.floor(size / d), digits, remainders, start };
  }
  return { negative: n < 0, whole: Math.floor(size / d), digits, remainders, start: null };
}
export const primeFactors = n => { const list = []; for (let p = 2; n > 1; p++) while (n % p === 0) { list.push(p); n /= p; } return list; };

export const DIVISIONS = [[7, 22], [9, 16], [4, 7], [13, 12], [7, 13]];
/** The division after `count` digits; the digits go on after the period, too. */
export function divisionAt([n, d], count) {
  const { whole, digits, remainders, start } = expand(n, d), period = start === null ? 0 : digits.length - start;
  const at = i => (i < digits.length ? i : start + ((i - start) % period));
  const steps = Array.from({ length: count }, (_, i) => ({ remainder: remainders[at(i)], digit: digits[at(i)] }));
  const remainder = start === null || count < digits.length ? remainders[count] : remainders[at(count)];
  return { whole, steps, remainder, ended: remainder === 0, repeated: steps.some(step => step.remainder === remainder), last: start === null ? digits.length : digits.length + Math.min(period, 3) };
}

export const KINDS = ['Δεκαδικός', 'Περιοδικός'];
export const FRACTIONS = [[7, 40], [35, 42], [18, 75], [5, 24], [22, 55], [9, 64]];
export const kindOf = ([n, d]) => (expand(n, d).start === null ? 0 : 1);
export function reasonFor([n, d]) {
  const { d: bottom } = ratio(n, d), factors = primeFactors(bottom), other = factors.find(p => p !== 2 && p !== 5);
  return `${bottom === d ? `Το κλάσμα είναι ανάγωγο. ` : ''}Ο παρονομαστής ${factors.length > 1 ? `${bottom} = ${factors.join(' · ')}` : bottom} ${other ? `έχει πρώτο παράγοντα το ${other}, άρα ο αριθμός είναι περιοδικός.` : 'δεν έχει άλλους πρώτους παράγοντες εκτός από το 2 και το 5, άρα ο αριθμός είναι δεκαδικός.'}`;
}

/** Periodic numbers, given by the fraction that has to be found. */
export const PERIODICS = [[2, 9], [6, 11], [5, 3], [5, 37], [-5, 33], [25, 11]];
export function judgeFraction([n, d], a, b) {
  if (b === 0) return 'zero';
  const p = ratio(a, b);
  if (p.n === n && p.d === d) return p.d === Math.abs(b) ? 'right' : 'reducible';
  return p.n === -n && p.d === d ? 'sign' : 'wrong';
}
