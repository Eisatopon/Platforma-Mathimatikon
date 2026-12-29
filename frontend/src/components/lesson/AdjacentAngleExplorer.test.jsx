import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { AdjacentAngleExplorer } from './AdjacentAngleExplorer';
import { CHECKS, PLACE, REASONS, UNKNOWN, judgePlace, judgeUnknown, position, reason, unknown } from './adjacentAngleModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('adjacent angle explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<AdjacentAngleExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const text = () => element.querySelector('[role="status"]').textContent.replace(/\u00a0/g, ' ');
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));
  const pick = (...names) => names.forEach(click);

  const type = (node, value) => act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(node, value); node.dispatchEvent(new Event('input', { bubbles: true })); });

  const slide = (i, v) => { const node = element.querySelectorAll('input[type="range"]')[i]; act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(node, String(v)); node.dispatchEvent(new Event('input', { bubbles: true })); }); };

  test('are they adjacent?', () => {
    const right = CHECKS.map(reason); expect(right).toEqual(['yes', 'over', 'vertex', 'side', 'yes', 'side']);
    right.forEach(kind => { for (const id of Object.keys(REASONS)) { click(REASONS[id]); expect(text()).toBe(''); click('Έλεγξε'); status(id === kind ? 'Σωστά' : 'Όχι ακόμη'); show(); } click('Άλλο ζευγάρι'); expect(button('Έλεγξε').disabled).toBe(true); });
  });

  test('sum and difference', () => {
    click('Άθροισμα και διαφορά');
    const covers = ({ p, q }, r) => [...Array(720)].some((_, i) => { const d = i / 2 + 0.25; return d < p && (((d - r) % 360) + 360) % 360 < q; });
    PLACE.forEach(item => {
      const all = [...Array(72)].map((_, i) => 5 * i), good = all.filter(r => judgePlace(item, r) === null); expect(good).toHaveLength(2); expect(judgePlace(item, item.start)).not.toBeNull();
      for (const r of all) expect(covers(item, r)).toBe(['over', 'inside'].includes(position(item, r)));
      for (const r of all) { slide(0, r / 5); click('Έλεγξε'); status(good.includes(r) ? 'Σωστά' : 'Όχι ακόμη'); show(); expect(element.querySelectorAll('[data-result]')).toHaveLength(good.includes(r) ? 1 : 0); }
      slide(0, good[0] / 5); click('Έλεγξε'); status(`= ${item.goal === 'sum' ? item.p + item.q : item.p - item.q}°`); click('Άλλο ερώτημα');
    });
  });

  test('the unknown angle', () => {
    click('Βρες την άγνωστη'); expect(UNKNOWN.map(unknown)).toEqual([79, 63, 59, 47]);
    const field = () => element.querySelector('input[type="text"]');
    UNKNOWN.forEach(item => { const x = unknown(item); expect(button('Έλεγξε').disabled).toBe(true); for (const v of ['λ', '-5', String(x + 1), String(x), `${x},0`, ` ${x}° `]) { type(field(), v); expect(text()).toBe(''); click('Έλεγξε'); status(judgeUnknown(item, v) === null ? 'Σωστά' : 'Όχι ακόμη'); show(); } status('Σωστά', `= ${item.total}°.`); expect(judgeUnknown(item, String(x + 1))).toContain(`${item.total + item.sizes.filter(v => v === null).length}°`); click('Άλλο σχήμα'); });
  });
});

describe('lesson g7-b1-7', () => {
  const lesson = content.lessonDetails['g7-b1-7'];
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
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-b1-8']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  // The same questions, computed again.
  const solution = i => lesson.solutions[i].text, practice = id => lesson.practiceQuestions.find(q => q.id === `g7-b1-7-${id}`);
  const question = part => { const found = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.prompt.includes(part)); expect(found).toHaveLength(1); return found[0]; };
  const chosen = part => { const q = question(part); return q.options[q.correct]; }, number = part => Number(chosen(part).match(/\d+/)[0]);

  test('answers of the questions', () => {
    expect(number('67+58+46')).toBe(67 + 58 + 46); expect(number('$29^')).toBe(29 + 64); const small = number('31^'); expect(small + (small + 31)).toBe(127);
    expect(74 + 61 + 45).toBe(180); expect(chosen('=74^')).toContain('αντικείμενες'); expect(number('=148^')).toBe(360 - 148 - 113); expect(number('=54^')).toBe((3 * 54) / 2); const third = number('η μισή από καθεμία'); expect(third + 2 * third + 2 * third).toBe(360);
    const AOB = Number(practice('input').acceptedAnswers[0]); expect(AOB + (138 - AOB) / 2).toBe(97); expect(96 + 3 * Number(practice('fill').acceptedAnswers[0])).toBe(360);
    expect(practice('matching').pairs.map(p => p.right)).toEqual([94 + 19, 94 - 19, 360 - 94 - 171, 3 * 29].map(v => `${v}°`));
  });

  test('worksheet, example and investigation', () => {
    const says = (i, ...values) => values.forEach(v => expect(solution(i)).toContain(`${v}^\\circ`));
    says(0, 46 + 67, 148 - 46 - 67, 148 - 46, 83 + 31, 83 - 31, 83 - 2 * 31); expect(2 * 28 + 9 + 3 * 28 - 12).toBe(137); says(1, 2 * 28 + 9, 3 * 28 - 12, 107 + 38, 107 - 38, 360 - 107 - 95, 107 - 95);
    const bed = [51, 102, 3 * 51 - 30, 84]; expect(bed.reduce((p, q) => p + q)).toBe(360); expect(bed.map((v, i) => v + bed[(i + 1) % 4] < 180)).toEqual([true, false, false, true]); says(1, ...bed);
    says(2, (134 - 46) / 2); const fill = total => [...Array(6)].flatMap((_, b) => (total - 70 * b >= 0 && (total - 70 * b) % 40 === 0 ? [[(total - 70 * b) / 40, b]] : [])); expect(fill(180)).toEqual([[1, 2]]); expect(fill(360)).toEqual([[9, 0], [2, 4]]);
    const five = d => [-2, -1, 0, 1, 2].map(k => 72 + k * d); says(2, ...five(8), ...five(35)); for (const d of [8, 35]) expect(five(d).reduce((p, q) => p + q)).toBe(360); expect(five(36)[0]).toBe(0);
    says(3, 129 - 36 - 55, 360 - 134 - 79); expect(43 + 58 + 57).toBe(158); expect(lesson.guidedPractice.solution).toContain(`${360 - 77 - 94 - 128}^\\circ`);
    const sums = list => list.flatMap((_, i) => list.slice(i).map((_, j) => list.slice(i, i + j + 1).reduce((p, q) => p + q))).sort((p, q) => p - q); expect([[30, 20, 50], [20, 30, 50], [20, 50, 30]].map(sums)).toEqual([[20, 30, 50, 50, 70, 100], [20, 30, 50, 50, 80, 100], [20, 30, 50, 70, 80, 100]]);
  });
});
