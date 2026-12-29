import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { SymmetryAxisExplorer } from './SymmetryAxisExplorer';
import { COUNTS, PAINT, SHAPES, STEP, TURN, axesOf, complete, isAxis, judgeCount, judgePaint, judgeTurn } from './symmetryAxisModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('symmetry axis explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<SymmetryAxisExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const text = () => element.querySelector('[role="status"]').textContent.replace(/\u00a0/g, ' ');
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));
  const slide = (i, v) => { const node = element.querySelectorAll('input[type="range"]')[i]; act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(node, String(v)); node.dispatchEvent(new Event('input', { bubbles: true })); }); };

  test('find an axis', () => {
    const right = [[0, 90], [45, 135], [30, 150], [30, 90, 150]], axes = [2, 4, 3, 6];
    TURN.forEach((item, n) => {
      expect(axesOf(item.points)).toHaveLength(axes[n]); const found = []; for (let v = 0; v < 180 / STEP; v += 1) if (judgeTurn(item, v * STEP) === null) found.push(v * STEP);
      expect(found).toEqual(right[n]); click('Έλεγξε'); status('Όχι ακόμη', 'μοβ'); show(); expect(element.querySelector('[data-image]')).not.toBeNull(); slide(0, right[n][0] / STEP); expect(text()).toBe(''); click('Έλεγξε'); status('Σωστά'); show(); click('Άλλο σχήμα');
    });
    expect(judgeTurn(TURN[0], 30)).toContain('δεν πέφτει'); expect(judgeTurn(TURN[1], 0)).toContain('δεν είναι πλάγια'); expect(judgeTurn(TURN[3], 60)).toContain('δύο κορυφές');
  });

  test('count the axes', () => {
    click('Πόσους άξονες έχει;'); const right = [1, 0, 4, 2, 3, 0];
    SHAPES.forEach((item, n) => {
      const axes = axesOf(item.points); expect(axes).toHaveLength(right[n]); let many = 0; for (let d = 0; d < 1800; d += 1) if (isAxis(item.points, d / 10)) many += 1; expect(many).toBeLessThanOrEqual(right[n]);
      expect(button('Έλεγξε').disabled).toBe(true); expect(element.querySelector('[data-name]').textContent).toContain(item.name);
      for (const id of Object.keys(COUNTS)) { click(COUNTS[id]); click('Έλεγξε'); expect(judgeCount(item, id) === null).toBe(Number(id) === right[n]); status(Number(id) === right[n] ? 'Σωστά' : 'Όχι ακόμη'); show(); expect(element.querySelectorAll('[data-axis]')).toHaveLength(Number(id) === right[n] ? right[n] : 0); } click('Επόμενο σχήμα');
    });
  });

  test('complete the drawing', () => {
    click('Συμπλήρωσε το σχέδιο'); const need = [5, 4, 4, 9];
    const press = k => act(() => element.querySelector(`[data-cell="${k}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true })));
    PAINT.forEach((item, n) => {
      const given = item.given.map(String), rest = [...complete(item)].filter(k => !given.includes(k)); expect(rest).toHaveLength(need[n]); expect(button('Έλεγξε').disabled).toBe(true); expect(judgePaint(item, rest)).toBeNull();
      press(given[0]); expect(button('Έλεγξε').disabled).toBe(true); rest.slice(1).forEach(press); click('Έλεγξε'); status('Όχι ακόμη', 'Λείπουν'); press('7,0'); click('Έλεγξε'); status('ένα τετραγωνάκι που δεν χρειάζεται'); press('7,0'); press(rest[0]); const more = [...complete({ axes: item.axes, given: [[7, 0]] })]; more.forEach(press); click('Έλεγξε'); status('Όχι ακόμη', 'με λιγότερα'); more.forEach(press); click('Έλεγξε'); status('Σωστά'); show(); click('Άλλο σχέδιο');
    });
  });
});

describe('lesson g7-b2-2', () => {
  const lesson = content.lessonDetails['g7-b2-2'];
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
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-b2-3']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  // The same questions, computed again.
  const solution = i => lesson.solutions[i].text, practice = id => lesson.practiceQuestions.find(q => q.id === `g7-b2-2-${id}`);
  const chosen = q => q.options[q.correct], value = o => Number(o.replace('{,}', '.').match(/\d+(\.\d+)?/)[0]);
  const words = { Κανέναν: 0, Έναν: 1, Μία: 1, Δύο: 2, Τέσσερις: 4 };

  test('answers of the questions', () => {
    const [d, q, a] = [lesson.diagnostic.questions, lesson.questions, lesson.assessment.questions];
    expect(chosen(d[0])).toContain('στο μέσο'); expect(value(chosen(d[1]))).toBe(2 * 37); expect(chosen(d[2])).toBe('Η $BC$');
    expect(value(chosen(q[0]))).toBe(9); expect(words[chosen(q[1])]).toBe(1); expect(value(chosen(q[2]))).toBe((8 - 2) / 2);
    expect(value(chosen(practice('q1')))).toBe(130 / 2); expect(words[chosen(practice('q2'))]).toBe(7 % 2); expect(words[chosen(practice('q3'))]).toBe(1); expect([2 * (10 + 3), 2 * (5 + 6)].filter(v => practice('q4').options.some(o => value(o) === v))).toEqual([value(chosen(practice('q4')))]); expect(chosen(practice('q5'))).toContain('απέχει'); expect(value(chosen(practice('recall-g7-b2-1')))).toBe(28);
    expect(practice('input').acceptedAnswers).toEqual([String(4 * 11.5)]); expect(practice('fill').acceptedAnswers).toEqual([String(2 * (2 * 3.5 + 2 * 6))]);
    expect(chosen(a[0])).toContain('Κάθε σημείο'); expect(words[chosen(a[1])]).toBe(1); expect(value(chosen(a[2]))).toBe(2 * 7.5 + 4); expect(chosen(a[3])).toBe('Το 3'); expect(chosen(a[4])).toContain('ADC'); expect(chosen(a[5])).toContain(`(${(1 + 5) / 2},`);
  });

  test('answers of the worksheet', () => {
    // The painted square: which of its four axes keep the painted corners.
    const flips = [([r, c]) => [r, 3 - c], ([r, c]) => [3 - r, c], ([r, c]) => [c, r], ([r, c]) => [3 - c, 3 - r]], count = cells => flips.filter(f => cells.every(p => cells.some(q => String(q) === String(f(p))))).length;
    expect([[[0, 0]], [[0, 0], [0, 3]], [[0, 0], [3, 3]], [[0, 0], [0, 3], [3, 0], [3, 3]]].map(count)).toEqual([1, 1, 2, 4]); expect(count([[0, 1]])).toBe(0); expect(flips[0]([0, 1])).toEqual([0, 2]);
    // The five squares.
    const five = [[[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]], [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], [[0, 0], [0, 1], [0, 2], [1, 1], [2, 1]], [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0]]];
    const norm = cells => { const [r, c] = [0, 1].map(i => Math.min(...cells.map(p => p[i]))); return cells.map(p => [p[0] - r, p[1] - c].join()).sort().join(' '); };
    expect(five.map(cells => [([r, c]) => [r, -c], ([r, c]) => [-r, c], ([r, c]) => [c, r], ([r, c]) => [-c, -r]].filter(f => norm(cells.map(f)) === norm(cells)).length)).toEqual([4, 2, 1, 1, 0]);
    // The house: A(0, 9), B(-4, 6), C(-4, 0); the angles agree with the lengths.
    expect(Math.hypot(4, 3)).toBe(5); expect(Math.round((Math.atan2(4, 3) * 180) / Math.PI)).toBe(53); expect(180 - 53).toBe(127); expect(2 * (5 + 6 + 4)).toBe(30); expect(127 * 2 + 90 * 2 + 106).toBe(540);
    expect(3 * 7 + 4).toBe(25); expect(2 * (25 + 14)).toBe(78); expect(solution(1)).toContain('=78'); expect(solution(3)).toContain('=26');
  });
});
