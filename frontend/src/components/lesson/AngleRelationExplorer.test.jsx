import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { AngleRelationExplorer } from './AngleRelationExplorer';
import { FIND, PAIRS, RELATIONS, TURNS, judgeFind, judgeTurn, relation } from './angleRelationModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('angle relation explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<AngleRelationExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const text = () => element.querySelector('[role="status"]').textContent.replace(/\u00a0/g, ' ');
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));
  const pick = (...names) => names.forEach(click);

  const type = (node, value) => act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(node, value); node.dispatchEvent(new Event('input', { bubbles: true })); });

  const slide = (i, v) => { const node = element.querySelectorAll('input[type="range"]')[i]; act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(node, String(v)); node.dispatchEvent(new Event('input', { bubbles: true })); }); };

  test('pairs of angles', () => {
    expect(PAIRS.map(relation)).toEqual(['comp', 'none', 'supp', 'none', 'comp', 'supp']);
    PAIRS.forEach(pair => { for (const id of Object.keys(RELATIONS)) { click(RELATIONS[id]); expect(text()).toBe(''); click('Έλεγξε'); status(id === relation(pair) ? 'Σωστά' : 'Όχι ακόμη'); show(); } click('Άλλο ζευγάρι'); expect(button('Έλεγξε').disabled).toBe(true); });
  });

  test('turn the line', () => {
    click('Στρίψε την ευθεία');
    TURNS.forEach((item, i) => {
      const good = [...Array(33)].map((_, k) => 5 * (k + 2)).filter(v => judgeTurn(item, v) === null); expect(good).toEqual([[60], [125], [110]][i]); expect(judgeTurn(item, item.start)).not.toBeNull();
      for (let v = 10; v <= 170; v += 5) { slide(0, v / 5); click('Έλεγξε'); status(good.includes(v) ? 'Σωστά' : 'Όχι ακόμη'); show(); const marks = [...element.querySelectorAll('[data-mark]')].map(m => Number(m.dataset.mark)); expect(marks).toEqual(good.includes(v) ? [v, 180 - v, v, 180 - v] : [v]); }
      click('Άλλο ερώτημα');
    });
  });

  test('find the angle', () => {
    click('Βρες τη γωνία'); expect(FIND.map(item => item.ask[1])).toEqual([180 - 109, 90 - 26, 180 - 48 - 71, 180 - 86 / 2]);
    const field = () => element.querySelector('input[type="text"]');
    FIND.forEach(item => {
      const at = Object.values(item.rays), x = item.ask[1]; for (const [from, size] of [...item.known, item.ask]) { expect(at).toContain(from); expect(at).toContain((from + size) % 360); }
      expect(item.add.reduce((n, v) => n + v, x)).toBe(item.total); expect(item.why).toContain(`= ${x}°.`);
      for (const v of ['λ', '-5', String(x + 1), String(x), `${x},0`, ` ${x}° `]) { type(field(), v); expect(text()).toBe(''); click('Έλεγξε'); status(judgeFind(item, v) === null ? 'Σωστά' : 'Όχι ακόμη'); show(); } status('Σωστά'); click('Άλλο σχήμα');
    });
  });
});

describe('lesson g7-b1-8', () => {
  const lesson = content.lessonDetails['g7-b1-8'];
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
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-b1-9']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  // The same questions, computed again.
  const solution = i => lesson.solutions[i].text, practice = id => lesson.practiceQuestions.find(q => q.id === `g7-b1-8-${id}`);
  const chosen = q => q.options[q.correct], number = q => Number(chosen(q).match(/\d+/)[0]);

  test('answers of the questions', () => {
    const [d, q, a] = [lesson.diagnostic.questions, lesson.questions, lesson.assessment.questions];
    expect([number(d[0]), number(d[1]), Number(chosen(d[2]).match(/=(\d+)/)[1])]).toEqual([180, 180 - 126, (90 - 18) / 4]);
    expect(108 + 72).toBe(180); expect(chosen(q[0])).toContain('παραπληρωματικές'); expect(number(q[1])).toBe(90 - 14); expect(chosen(q[2])).toContain('PNZ');
    const sums = practice('q1').options.map(o => o.match(/\d+/g).reduce((n, v) => n + Number(v), 0)); expect(sums).toEqual([90, 180, 190, 360]); expect(sums[practice('q1').correct]).toBe(180);
    expect(practice('q2').options.map(o => Number(o.match(/\d+/)[0])).filter(v => v < 90 - v)).toEqual([number(practice('q2'))]);
    const fourth = 360 - 237; expect(number(practice('q3'))).toBe(Math.min(fourth, 180 - fourth)); expect(number(practice('q4'))).toBe(44 + (180 - 44) / 2); expect(number(practice('recall-g7-b1-7'))).toBe(92 - 39);
    expect(Number(practice('input').acceptedAnswers[0])).toBe(180 - (90 - 24)); expect(Number(practice('fill').acceptedAnswers[0])).toBe(2 * (180 - 99));
    expect(practice('matching').pairs.map(p => p.right)).toEqual([90 - 32, 180 - 32, 32, (180 - 32) / 2].map(v => `${v}°`)); expect(64 + 2 * 64 - 12).toBe(180);
    expect(number(a[1])).toBe(180 - 58 / 2); expect(number(a[3])).toBe(90 - 106 / 2); expect(2 * 13 + 12 + 4 * 13).toBe(90); expect(number(a[2])).toBe(Math.max(2 * 13 + 12, 4 * 13)); expect(number(a[4])).toBe(90 - (180 - 100) / 2);
  });

  test('worksheet, example and investigation', () => {
    const says = (i, ...values) => values.forEach(v => expect(solution(i)).toContain(`${v}^\\circ`));
    says(0, 90 - 17, 180 - 17, 180 - 45, 180 - 112, 180 - 65, 90 - 39, 180 - 39, 180 - (90 - 39));
    says(1, 21 + 14, 3 * 21 - 8, 145, 125, 145 + 125, 180 - 74, 180 - 154, 81, 9, 102, 78); expect([21 + 14 + 3 * 21 - 8, 4 * 23 - 18, 4 * 11 - 18, 9 * 9 + 9, 102 + 102 - 24]).toEqual([90, 74, 180 - 154, 90, 180]);
    says(2, 118 / 2, (180 - 118) / 2); const four = [...Array(89)].map((_, k) => k + 1); expect(four.filter(v => 180 - v === 4 * (90 - v))).toEqual([60]); expect(four.filter(v => 180 - v === 2 * (90 - v))).toEqual([]);
    const pairs = n => { let found = 0; const at = [...Array(2 * n)].map((_, k) => (180 / n) * k); for (const p of at) for (const q of at) { const gap = (q - p + 360) % 360; if (gap > 0 && gap < 180) found += 1; } return found / 2; }; expect([2, 3, 4].map(pairs)).toEqual([2, 6, 12]); expect((180 / 12)).toBe(15);
    says(3, 90 - 83, 180 - 83, 180 - 139, 45, 135); expect(67 + 67 + 46).toBe(180); expect(practice('investigation').modelAnswer).toContain(`=${180 - 35 - 80}^`); expect(lesson.guidedPractice.solution).toContain(`${(180 / 6) * 5}^\\circ`);
  });
});
