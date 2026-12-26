import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { AnglesExplorer } from './AnglesExplorer';
import { crossing, side } from './linesModel';
import { ANGLES, FIGURES, PAIRS, coincide, equal, flip, inside, place, positions, sidesOf, splitting, turn } from './anglesModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('angles explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<AnglesExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));
  const pick = (...names) => names.forEach(click);

  test('points inside an angle', () => {
    expect(button('Έλεγξε').disabled).toBe(true); pick('A', 'N', 'Έλεγξε'); status('πάνω σε μια πλευρά'); pick('N', 'B', 'Έλεγξε'); status('άλλη γωνία'); pick('B', 'Έλεγξε'); status('πέρα από το σχέδιο'); pick('A', 'M', 'Έλεγξε'); status('ανάμεσα στις δύο πλευρές'); pick('M');
    for (const item of ANGLES) { expect(element.querySelectorAll('[data-inside]')).toHaveLength(0); pick(...inside(item), 'Έλεγξε'); status('Σωστά'); show(); expect(element.querySelectorAll('[data-inside]')).toHaveLength(1); click('Άλλο ερώτημα'); expect(text()).toBe(''); }
    expect(ANGLES.map(inside)).toEqual([['A', 'M'], ['A', 'K'], ['B', 'K', 'M']]);
  });

  test('convex or not', () => {
    click('Κυρτό ή μη κυρτό;'); expect(FIGURES.map(f => splitting(f).length > 0)).toEqual([false, true, false, true]);
    for (const figure of FIGURES) {
      const names = sidesOf(figure).map(pair => pair.join('')), convex = !splitting(figure).length; for (const name of names) { click(name); expect(element.querySelector('[data-extended]').getAttribute('data-extended')).toBe(name); }
      pick(convex ? 'Μη κυρτό' : 'Κυρτό', 'Έλεγξε'); status('Όχι ακόμη'); pick(convex ? 'Κυρτό' : 'Μη κυρτό'); expect(text()).toBe(''); click('Έλεγξε'); status('Σωστά', ...splitting(figure).map(pair => pair.join(''))); show(); click('Άλλο σχήμα'); expect(element.querySelectorAll('[data-extended]')).toHaveLength(0);
    }
  });

  test('a correct answer draws a side that shows it', () => { pick('Κυρτό ή μη κυρτό;', 'Άλλο σχήμα', 'AB', 'Μη κυρτό', 'Έλεγξε'); expect(element.querySelector('[data-extended]').getAttribute('data-extended')).toBe(splitting(FIGURES[1])[0].join('')); click('BK'); expect(element.querySelector('[data-extended]').getAttribute('data-extended')).toBe('BK'); status('Σωστά'); });

  test('equal figures', () => {
    click('Είναι ίσα;'); pick('Ίσα', 'Έλεγξε'); status('Δείξε το και στο σχέδιο'); pick('Όχι ίσα', 'Έλεγξε'); status('Υπάρχει μια θέση'); expect(PAIRS.map(equal)).toEqual([true, true, false, false, true]);
    for (const pair of PAIRS) {
      click('Βάλ’ το πάνω στο 2');
      if (equal(pair)) { let now = pair.first, moves = 0; while (!coincide(now, pair.second)) { const name = moves === 4 ? 'Αναποδογύρισε' : 'Στρίψε'; now = (moves === 4 ? flip : turn)(now); click(name); moves += 1; expect(moves).toBeLessThan(10); } expect(moves).toBeGreaterThan(0); expect(element.querySelector('[data-first]').getAttribute('d').split(/[MLZ]/).sort()).toEqual(element.querySelector('[data-second]').getAttribute('d').split(/[MLZ]/).sort()); pick('Όχι ίσα', 'Έλεγξε'); status('Τι σημαίνει αυτό'); click('Ίσα'); } else { pick('Ίσα', 'Έλεγξε'); status('Συμπίπτουν σε κάποια;'); click('Όχι ίσα'); expect(pair.why).toBeTruthy(); }
      click('Έλεγξε'); status('Σωστά'); show(); click('Άλλο ζευγάρι'); expect(text()).toBe(''); expect(button('Βάλ’ το πάνω στο 2')).toBeDefined();
    }
  });

  test('the pairs that are not equal differ in every position, with the stated area and perimeter', () => {
    const next = (f, i) => f[(i + 1) % f.length], area = f => Math.abs(f.reduce((n, p, i) => n + p[0] * next(f, i)[1] - p[1] * next(f, i)[0], 0)) / 2, lengths = f => f.map((p, i) => Math.hypot(p[0] - next(f, i)[0], p[1] - next(f, i)[1])).sort(), total = f => lengths(f).reduce((p, q) => p + q);
    for (const pair of PAIRS) { expect(area(pair.first)).toBe(area(pair.second)); if (equal(pair)) expect(lengths(pair.first)).toEqual(lengths(pair.second)); else { expect(lengths(pair.first)).not.toEqual(lengths(pair.second)); expect(total(pair.first) === total(pair.second)).toBe(pair.why.includes('περίμετρο')); } }
  });
});

describe('lesson g7-b1-2', () => {
  const lesson = content.lessonDetails['g7-b1-2'];
  const collect = value => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(collect) : []);
  const strings = collect(lesson);

  test('formulae typeset; structure, ids and timing are valid', () => {
    for (const value of strings) {
      for (const [, bold] of value.matchAll(/\*\*(.+?)\*\*/g)) expect(bold).not.toContain('$');
      expect(value.split('$').length % 2).toBe(1);
      for (const [, formula] of value.matchAll(/\$([^$]+)\$/g)) { expect(() => katex.renderToString(formula, { throwOnError: true })).not.toThrow(); expect(formula).not.toMatch(/[Α-Ωα-ω]|\d,\d/); }
    }
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|\\+-|--|cdot *-/i);
    expect(lesson.experienceVersion).toBe(2); expect(lesson.practiceQuestions).toHaveLength(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.id)).size).toBe(12); expect(new Set(lesson.practiceQuestions.map(q => q.skill)).size).toBe(12);
    const choices = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options);
    for (const q of choices) { expect(new Set(q.options).size).toBe(4); expect(q.options[q.correct]).toBeDefined(); }
    for (const q of lesson.practiceQuestions.filter(q => q.options)) q.optionFeedback.forEach((feedback, i) => expect(Boolean(feedback)).toBe(i !== q.correct));
    const positions = lesson.assessment.questions.map(q => q.correct);
    expect(positions).toHaveLength(6); expect(Math.max(...[0, 1, 2, 3].map(i => positions.filter(p => p === i).length))).toBeLessThanOrEqual(2);
    expect(lesson.theory).toHaveLength(9); expect(lesson.attention).toHaveLength(6); expect(lesson.solutions).toHaveLength(4);
    for (const level of ['A', 'B', 'C']) expect(lesson.worksheet[level]).toHaveLength(3);
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-b1-3']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  // The same questions, answered with coordinates.
  const solution = i => lesson.solutions[i].text, typed = type => lesson.practiceQuestions.find(q => q.type === type).acceptedAnswers;
  const question = part => { const found = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.prompt.includes(part)); expect(found).toHaveLength(1); return found[0]; };
  const meets = (figure, p, q) => figure.filter((a, i) => crossing(a, figure[(i + 1) % figure.length], p, q)).length;
  const simple = figure => figure.every((a, i) => figure.every((c, j) => { const b = figure[(i + 1) % figure.length], d = figure[(j + 1) % figure.length]; return i === j || (i + 1) % figure.length === j || (j + 1) % figure.length === i || side(a, b, c) * side(a, b, d) >= 0 || side(c, d, a) * side(c, d, b) >= 0; }));

  test('angles with one vertex', () => {
    const O = [0, 0], rays = { A: [5, 0], B: [4, 2], E: [2, 4], Z: [-1, 5] }, names = Object.keys(rays), pairs = names.flatMap((a, i) => names.slice(i + 1).map(b => [a, b])), hat = ([a, b]) => `$\\widehat{${a}O${b}}`;
    const [all, , second] = solution(1).match(/\*\*1\)\*\* α\)(.*?)β\)(.*?)Οι τρεις/).slice(1).flatMap((x, i) => (i ? ['', x] : [x])); pairs.forEach(pair => expect(all).toContain(hat(pair))); expect(pairs).toHaveLength(6);
    pairs.forEach(pair => expect([hat(pair), second.includes(hat(pair))]).toEqual([hat(pair), place(O, rays[pair[0]], rays[pair[1]], [3, 3]) === 'in']));
    expect(place(O, [5, 0], [0, 5], [2, 0])).toBe('side');
  });

  test('statements about a point inside an angle', () => {
    const O = [0, 0], A = [4, 0], B = [0, 4], points = [[1, 1], [2, 2], [5, 5], [1, 6]]; points.forEach(M => expect(place(O, A, B, M)).toBe('in'));
    const claims = [M => side(A, B, M) === 0, M => crossing(M, A, O, B) !== null, M => side(A, B, M) === side(A, B, O), M => side(O, A, M) === side(O, A, B)], q = question('Ποια πρόταση είναι σίγουρα σωστή;'); expect(claims.map(claim => points.every(claim))).toEqual(q.options.map((_, i) => i === q.correct));
  });

  test('counting and lengths', () => {
    expect(typed('input')).toEqual([String((5 * 4) / 2)]); expect(typed('fill')).toEqual([String(2 * (5 + 6))]); expect(solution(1)).toContain('$5+7+4=16\\text{ cm}');
    const opposite = { ZEZH: 'EH', ZEZM: 'EM', EEZH: 'ZH', EEMH: 'MH' };
    for (const { left, right } of question('Αντιστοίχισε κάθε γωνία').pairs) { const [, angle, triangle] = left.match(/hat\{(.)\}.*\$(...)\$/); expect(right).toBe(`η ${opposite[angle + triangle]}`); expect([...triangle].filter(x => x !== angle).join('')).toBe(right.slice(2)); }
  });

  test('shapes made of four squares', () => {
    const key = cells => positionsOf(cells).sort()[0], positionsOf = cells => [cells, cells.map(([x, y]) => [-x, y])].flatMap(start => [0, 1, 2, 3].map(n => { let now = start; for (let i = 0; i < n; i++) now = now.map(([x, y]) => [y, -x]); const x = Math.min(...now.map(c => c[0])), y = Math.min(...now.map(c => c[1])); return now.map(c => `${c[0] - x}:${c[1] - y}`).sort().join(' '); }));
    let shapes = [[[0, 0]]]; const sizes = []; let four; for (let n = 2; n <= 5; n++) { const found = new Map(); for (const cells of shapes) for (const [x, y] of cells) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const cell = [x + dx, y + dy]; if (!cells.some(c => String(c) === String(cell))) found.set(key([...cells, cell]), [...cells, cell]); } shapes = [...found.values()]; sizes.push(shapes.length); if (n === 4) four = shapes; }
    const around = cells => cells.reduce((n, [x, y]) => n + [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => !cells.some(c => c[0] === x + dx && c[1] === y + dy)).length, 0); expect(four.map(around).sort()).toEqual([10, 10, 10, 10, 8]);
    expect(sizes).toEqual([1, 2, 5, 12]); expect(solution(2)).toContain('Πέντε σχήματα'); expect(lesson.recap.furtherStudy[0]).toContain('12 διαφορετικά');
  });

  test('a line that meets every side', () => {
    const arrow = [[-3, -1], [0, 3], [3, -1], [0, 1]], bent = [[0, 0], [5, 1], [10, 0], [6, 4], [5, 10]]; expect(simple(bent)).toBe(true); expect(bent.map((p, i) => side(bent[(i + 4) % 5], p, bent[(i + 1) % 5]))).toEqual([1, -1, 1, -1, 1]); for (const figure of [arrow]) { expect(simple(figure)).toBe(true); expect(meets(figure, [0, 0], [1, 0])).toBe(figure.length); }
    const split = splitting({ A: arrow[0], B: arrow[1], K: arrow[2], M: arrow[3] }); expect(split.length).toBeGreaterThan(0);
    const exit = { A: [0, 0], B: [2, 0], K: [4, 2], M: [6, -3], N: [0, -3] }; expect(simple(Object.values(exit))).toBe(true); expect(splitting(exit).map(String)).toContain('A,B'); expect([exit.K, exit.M, exit.N].map(p => side(exit.A, exit.B, p))).toEqual([1, -1, -1]);
    expect(positions(PAIRS[0].first)).toHaveLength(8);
  });
});
