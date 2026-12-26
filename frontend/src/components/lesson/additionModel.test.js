import { COUNTERS, PYRAMIDS, bricks, judgePyramid, pairsOf, parseTenths, rule, steps, sumText } from './additionModel';

test('words for a sum', () => {
  expect(sumText(3, -8)).toBe('3 + (−8)'); expect(steps(3, -1)).toBe('Ξεκινώ από το 3 και πηγαίνω 1 μονάδα αριστερά.'); expect(steps(-2, 0)).toContain('μένω εκεί');
  expect(rule(3, -8)).toContain('8 − 3 = 5. Βάζω το πρόσημο του −8'); expect(rule(-6, 5)).toContain('6 − 5 = 1. Βάζω το πρόσημο του −6'); expect(rule(-3, -4)).toContain('3 + 4 = 7'); expect(rule(4, -4)).toContain('αντίθετοι'); expect(rule(0, -4)).toContain('δεν αλλάζει');
  expect(COUNTERS.map(([a, b]) => pairsOf(a, b))).toEqual([3, 4, 0, 5, 3, 2]);
});

test('signed numbers', () => {
  expect(['-3', '−3,5', '+2', ' 0 ', '-0', '3.5', '', '-', '1,25', 'a'].map(parseTenths)).toEqual([-30, -35, 20, 0, 0, 35, null, null, null, null]);
});

test('pyramids', () => {
  expect(PYRAMIDS.map(p => bricks(p.base).slice(3))).toEqual([[20, -30, -10], [-100, 50, -50], [-10, -25, -35], [40, -50, -10]]);
  for (const p of PYRAMIDS) expect(judgePyramid(p, bricks(p.base))).toBeNull();
  const hint = (p, ...rest) => judgePyramid(p, [...p.base, ...rest]), [one, two] = PYRAMIDS;
  expect(hint(one, -20, -30, -10)).toEqual({ at: 3, hint: 'Στο −3 + 5 ξανακοίταξε το πρόσημο του αποτελέσματος.' }); expect(hint(one, 20, -130, 0).hint).toContain('5 + (−8) οι αριθμοί είναι ετερόσημοι'); expect(hint(two, -20, 50, 0).hint).toContain('ομόσημοι'); expect(hint(one, 20, -30, 70)).toEqual({ at: 5, hint: 'Υπολόγισε ξανά το 2 + (−3).' });
  expect(judgePyramid(PYRAMIDS[3], [70, 30, -20, 40, -50, -10])).toEqual({ at: 1, hint: 'Ποιον αριθμό πρέπει να προσθέσω στο 7, για να βρω 4;' });
});
