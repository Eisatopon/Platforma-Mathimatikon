import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { SymmetryExplorer } from './SymmetryExplorer';
import { FIND, MOVE, PAIRS, REASONS, SHAPE, at, axisAt, judgeFind, judgeMove, nameSpot, reason, reflect, tellAxis } from './symmetryModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('symmetry explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<SymmetryExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const text = () => element.querySelector('[role="status"]').textContent.replace(/\u00a0/g, ' ');
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));
  const slide = (i, v) => { const node = element.querySelectorAll('input[type="range"]')[i]; act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(node, String(v)); node.dispatchEvent(new Event('input', { bubbles: true })); }); };

  test('find the image', () => {
    const right = [[10, 6], [5, 1], [9, 7], [9, 3]];
    FIND.forEach((item, n) => {
      expect(reflect(item.axis, item.A)).toEqual(right[n]); expect(reflect(item.axis, right[n])).toEqual(item.A);
      for (let x = 0; x <= 16; x += 1) for (let y = 0; y <= 9; y += 1) expect(judgeFind(item, [x, y]) === null).toBe(x === right[n][0] && y === right[n][1]);
      click('Έλεγξε'); status('Όχι ακόμη'); show(); slide(0, right[n][0]); expect(text()).toBe(''); slide(1, right[n][1]); click('Έλεγξε'); status('Σωστά', n === 2 ? 'εαυτός του' : 'μέσο'); show(); click('Άλλο σημείο');
    });
    expect(judgeFind(FIND[0], [1, 6])).toContain('ίδια μεριά'); expect(judgeFind(FIND[0], [9, 6])).toContain('δεν περνά από το μέσο'); expect(judgeFind(FIND[3], [9, 7])).toContain('δεν είναι κάθετο'); expect(judgeFind(FIND[0], [4, 6])).toContain('πάνω στο A');
  });

  test('the names stay on the board and off the points', () => {
    const gap = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), plus = (p, by) => [p[0] + by[0], p[1] + by[1]];
    for (const { A } of FIND) for (let x = 0; x <= 16; x += 1) for (let y = 0; y <= 9; y += 1) for (const checked of [false, true]) {
      const P = [x, y], [a, p] = [at(A), at(P)], d = gap(a, p); if (!d) continue;
      const wish = (s, t) => (checked ? [((s[0] - t[0]) / d) * 26, ((s[1] - t[1]) / d) * 26] : [0, -28]);
      const nameA = plus(a, nameSpot(A, wish(a, p), [p])), nameP = plus(p, nameSpot(P, wish(p, a), [a, nameA]));
      expect(nameP[0] >= 18 && nameP[0] <= 582 && nameP[1] >= 14 && nameP[1] <= 334).toBe(true); expect(Math.min(gap(nameA, p), gap(nameP, a), gap(nameP, nameA))).toBeGreaterThanOrEqual(25);
    }
    expect([FIND[0], FIND[1], FIND[2], PAIRS[5]].map(item => tellAxis(item.axis).replace(/\u00a0cm/g, ''))).toEqual(['κατακόρυφη ευθεία ε, 7 δεξιά από την αριστερή άκρη', 'οριζόντια ευθεία ε, 4 πάνω από την κάτω άκρη', 'πλάγια ευθεία ε, από το σημείο 2 δεξιά και 0 πάνω ως το σημείο 11 δεξιά και 9 πάνω', 'πλάγια ευθεία ε, από το σημείο 4 δεξιά και 0 πάνω ως το σημείο 8,5 δεξιά και 9 πάνω']);
  });

  test('are they symmetric', () => {
    click('Είναι συμμετρικά;'); const right = ['perp', 'yes', 'mid', 'perp', 'mid', 'yes'];
    PAIRS.forEach((item, n) => {
      expect(reason(item)).toBe(right[n]); const image = reflect(item.axis, item.A); expect(image[0] === item.B[0] && image[1] === item.B[1]).toBe(right[n] === 'yes'); expect(button('Έλεγξε').disabled).toBe(true);
      for (const id of Object.keys(REASONS)) { click(REASONS[id]); click('Έλεγξε'); status(id === right[n] ? 'Σωστά' : 'Όχι ακόμη'); show(); } click('Άλλο ζευγάρι');
    });
  });

  test('move the axis', () => {
    click('Μετακίνησε την ευθεία');
    const goals = [x => 2 * Math.abs(x - 2) === 8, x => x === 5, x => 2 * x - 2 === 5, x => x > 5 && 2 * (x - 2) === 6 * (x - 5)];
    MOVE.forEach((item, n) => {
      const found = []; for (let v = 6; v <= 17; v += 1) { expect(judgeMove(item, v / 2) === null).toBe(goals[n](v / 2)); if (goals[n](v / 2)) found.push(v); for (const p of Object.values(SHAPE)) { const [x] = reflect(axisAt(v / 2), p); expect(x >= 0 && x <= 16).toBe(true); } }
      expect(found).toHaveLength(1); click('Έλεγξε'); status('Όχι ακόμη'); show(); slide(0, found[0]); click('Έλεγξε'); status('Σωστά'); show(); click('Άλλο ερώτημα');
    });
  });
});

describe('lesson g7-b2-1', () => {
  const lesson = content.lessonDetails['g7-b2-1'];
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
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-b2-2']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  // The same questions, computed again.
  const solution = i => lesson.solutions[i].text, practice = id => lesson.practiceQuestions.find(q => q.id === `g7-b2-1-${id}`);
  const chosen = q => q.options[q.correct], value = o => Number(o.replace('{,}', '.').match(/\d+(\.\d+)?/)[0]);
  const acrossY = p => reflect({ at: [0, 0], along: [0, 1] }, p).map(v => v + 0), acrossX = p => reflect({ at: [0, 0], along: [1, 0] }, p).map(v => v + 0), points = text => [...text.replace(/−/g, '-').replace(/\\ /g, ' ').matchAll(/\((-?\d+), +(-?\d+)\)/g)].map(m => [Number(m[1]), Number(m[2])]);

  test('answers of the questions', () => {
    const [d, q, a] = [lesson.diagnostic.questions, lesson.questions, lesson.assessment.questions];
    expect(value(chosen(d[0]))).toBe(7 / 2); expect(value(chosen(d[1]))).toBe(180 / 2); expect(points(chosen(d[2]))).toEqual([[-4, 3]]);
    expect(value(chosen(q[0]))).toBe(5.4); expect(chosen(q[1])).toBe('Στη θέση τους'); expect(value(chosen(q[2]))).toBe(2 * 3.5);
    expect(value(chosen(practice('q1')))).toBe(13 / 2); expect(value(chosen(practice('q2')))).toBe(2 * 28); expect(value(chosen(practice('q3')))).toBe(12 - 8); expect(value(chosen(practice('q4')))).toBe(Math.abs(-3 - reflect(axisAt(0), [5, 0])[0])); expect(value(chosen(practice('q5')))).toBe(2 * (3 + 6 + 5)); expect(chosen(practice('recall-g7-b1-13'))).toBe('Κανένα');
    expect(practice('input').acceptedAnswers).toEqual([String(reflect(axisAt(1), [-6, 5])[0])]); expect(practice('fill').acceptedAnswers).toEqual([String(9 + 9 + 2 * 8.5)]);
    for (const { left, right } of practice('matching').pairs) expect(points(right)[0]).toEqual((left.includes('y΄y') ? acrossY : acrossX)(points(left)[0]));
    expect(chosen(a[0])).toContain('κάθετη στο'); expect(points(chosen(a[1]))[0]).toEqual(acrossX([-9, 4])); expect(value(chosen(a[2]))).toBe(23 - 7 - 6); expect(a[3].options.map(o => points(o)[0][0] === 0)).toEqual([false, true, false, false]); expect(a[3].correct).toBe(1); expect(chosen(a[4])).toContain('κάθετη'); expect(value(chosen(a[5]))).toBe(6 + 2);
  });

  test('answers of the worksheet', () => {
    expect(solution(0)).toContain('7{,}6'); expect(Math.hypot(4, 3)).toBe(5);
    expect([[-5, 2], [3, -4]].map(acrossY)).toEqual([[5, 2], [-3, -4]]); expect([[-5, 2], [3, -4], [0, 6]].map(acrossX)).toEqual([[-5, -2], [3, 4], [0, -6]]); expect(acrossY([7, -1])).toEqual([-7, -1]);
    expect(4 * 11 + 6).toBe(2 * 25); expect(3 * 11 - 8).toBe(25); expect(2 * (2 + 7)).toBe(18); expect(2 * 14 - 2 * 10).toBe(8);
    // The image of the line through (-6, 2) and (-2, 6) meets the line through (1, 1) and (7, 4) at one point.
    const on = (p, q, [x, y]) => (q[0] - p[0]) * (y - p[1]) === (q[1] - p[1]) * (x - p[0]), B = [5, 3];
    expect([[-6, 2], [-2, 6]].map(acrossY)).toEqual([[6, 2], [2, 6]]); expect([on([6, 2], [2, 6], B), on([1, 1], [7, 4], B), on([-6, 2], [-2, 6], acrossY(B))]).toEqual([true, true, true]); expect(solution(2)).toContain('B(5,\\ 3)');
    const twice = (a, first, second) => reflect(axisAt(second), reflect(axisAt(first), [a, 0]))[0] - a; expect([twice(-1, 0, 4.5), twice(-2.5, 0, 4.5), twice(-1, 4.5, 0)]).toEqual([9, 9, -9]);
    // The triangle of the example exists: A(2.4, 3.2), B(2.4, -1), C(0, 0).
    expect([Math.hypot(2.4, 3.2), Math.hypot(2.4, 1), 3.2 + 1].map(v => Math.round(v * 10) / 10)).toEqual([4, 2.6, 4.2]);
    expect(acrossX([2, 3])).toEqual([2, -3]); expect(acrossY([-4, 1])).toEqual([4, 1]); expect(solution(3)).toContain('6{,}8');
  });
});
