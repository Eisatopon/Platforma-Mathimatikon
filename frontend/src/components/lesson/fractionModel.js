// Exact model for the meaning of a fraction: part of a whole, quotient, point on the number line. Only integer arithmetic.

const PART_NAMES = {
  1: ['ολόκληρο', 'ολόκληρα'], 2: ['μισό', 'μισά'], 3: ['τρίτο', 'τρίτα'], 4: ['τέταρτο', 'τέταρτα'], 5: ['πέμπτο', 'πέμπτα'],
  6: ['έκτο', 'έκτα'], 7: ['έβδομο', 'έβδομα'], 8: ['όγδοο', 'όγδοα'],
};
export const partsText = (count, denominator) => `${count} ${PART_NAMES[denominator][count === 1 ? 0 : 1]}`;

// Exact comparison of two fractions with positive denominators. It is used only to check that a mistake is really wrong.
export const sameValue = (a, b) => a.numerator * b.denominator === b.numerator * a.denominator;

export function describeFraction(numerator, denominator) {
  if (denominator === 0) return { defined: false };
  const whole = Math.floor(numerator / denominator), rest = numerator % denominator;
  return {
    defined: true, whole, rest,
    versusOne: numerator < denominator ? 'less' : numerator === denominator ? 'equal' : 'greater',
    isNatural: rest === 0,
    isMixed: whole > 0 && rest > 0,
  };
}

// A bar with `parts` pieces, the first `coloured` of them painted. In an unequal bar the first piece is twice as big as each other.
export function partOfWhole(parts, coloured, equal) {
  const widths = Array.from({ length: parts }, (_, i) => (!equal && i === 0 ? 2 : 1));
  const denominator = widths.reduce((sum, width) => sum + width, 0);
  const numerator = widths.slice(0, coloured).reduce((sum, width) => sum + width, 0);
  const counted = equal
    ? { numerator: coloured, denominator: parts - coloured } // coloured pieces against white pieces
    : { numerator: coloured, denominator: parts }; // pieces counted although they are not equal
  const wrong = counted.denominator > 0 && !sameValue(counted, { numerator, denominator });
  return { widths, numerator, denominator, restNumerator: denominator - numerator, mistake: wrong ? counted : null };
}

// Equal sharing of `items` bars among `people`: every bar is cut into `people` equal pieces.
export function share(items, people) {
  const value = describeFraction(items, people);
  if (!value.defined) return value;
  return { ...value, pieces: items * people, each: items, mistake: items > 0 && items !== people ? { numerator: people, denominator: items } : null };
}

export function onLine(numerator, denominator) {
  const value = describeFraction(numerator, denominator);
  const length = Math.max(2, value.whole + 1);
  let mistake = null;
  if (value.whole === 0 && value.rest > 0) {
    // The whole drawn line, not one unit, is cut into equal parts: the point lands on length·α/β.
    mistake = { kind: 'line', numerator: length * numerator, denominator };
  } else if (value.isMixed && value.whole !== value.rest) {
    mistake = { kind: 'swap', whole: value.rest, rest: value.whole, numerator: value.rest * denominator + value.whole, denominator };
  }
  return { ...value, length, ticks: length * denominator, mistake };
}
