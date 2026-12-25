import { INTEGERS, PAIRS, PLACES, RULES, explain, judgePlace, judgeSet, relation } from './absoluteModel';

test('places', () => {
  expect(PLACES.map(p => p.q)).toEqual([-2.5, 5.5, 3, -1.5, -2, 4.5]);
  expect([-2.5, 2.5, 0, -2].map(at => judgePlace(-2.5, at))).toEqual(['right', 'side', 'start', 'distance']);
});

test('pairs', () => {
  expect(PAIRS.map(({ a, b }) => relation(a.v, b.v))).toEqual(['<', '>', '>', '<', '=', '>', '<']);
  expect(explain(PAIRS[0])).toBe('Είναι δύο αρνητικοί. Ο −4 απέχει 4 από το 0 και ο −1,5 απέχει 1,5. Ο −4 είναι πιο μακριά, άρα πιο αριστερά.');
  expect(explain(PAIRS[2])).toBe('Είναι −3/4 = −0,75. Είναι δύο αρνητικοί. Ο −1,25 απέχει 1,25 από το 0 και ο −0,75 απέχει 0,75. Ο −1,25 είναι πιο μακριά, άρα πιο αριστερά.'); expect(explain(PAIRS[1])).toContain('μικρότερος από το 0'); expect(explain(PAIRS[4])).toBe('Και οι δύο είναι ίσοι με 3.'); expect(explain(PAIRS[6])).toContain('Ο −6 είναι αρνητικός και ο 1 θετικός');
});

test('sets', () => {
  expect(RULES.map(r => INTEGERS.filter(r.fits))).toEqual([[-5, 5], [-4], [-4, -3, -2, -1], [-2, -1, 0, 1, 2], [-6, -5, 5, 6], [-1, 0, 1, 2], [0, 1, 2, 3, 4, 5, 6]]);
  expect(judgeSet(RULES[0], [])).toEqual({ kind: 'empty' }); expect(judgeSet(RULES[0], [5])).toEqual({ kind: 'missing', side: 'left' }); expect(judgeSet(RULES[0], [5, 4])).toEqual({ kind: 'extra', extra: 4 }); expect(judgeSet(RULES[0], [5, -5])).toEqual({ kind: 'right' });
  expect(judgeSet(RULES[3], [1, 2, -1, -2])).toEqual({ kind: 'missing', side: 'zero' }); expect(judgeSet(RULES[3], [0])).toEqual({ kind: 'missing', side: 'both' });
});
