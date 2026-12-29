import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { TangentExplorer } from './TangentExplorer';
import { FACTS, KINDS, MAKE, SLIDE, judgeMake, judgeSlide, kind } from './tangentModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('tangent explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<TangentExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const text = () => element.querySelector('[role="status"]').textContent.replace(/\u00a0/g, ' ');
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));
  const slide = (i, v) => { const node = element.querySelectorAll('input[type="range"]')[i]; act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(node, String(v)); node.dispatchEvent(new Event('input', { bubbles: true })); }); };

  test('move the line', () => {
    const goals = [3.5, 3.5, 4, 0]; expect(SLIDE.map(s => s.want)).toEqual(goals);
    // The second is the largest half centimetre below the radius, the third leaves 1.5 cm outside the circle.
    expect(SLIDE[1].r - 0.5).toBe(3.5); expect(goals[2] - SLIDE[2].r).toBe(1.5);
    expect(judgeSlide(SLIDE[0], 5)).toContain('εξωτερική και δεν έχει κανένα κοινό σημείο με'); expect(judgeSlide(SLIDE[0], 0)).toContain('του O από την ε είναι 0');
    goals.forEach((g, n) => {
      const cut = n === 1 || n === 3;
      for (let v = 0; v <= 12; v += 1) { slide(0, v); expect(text()).toBe(''); click('Έλεγξε'); status(v / 2 === g ? 'Σωστά' : 'Όχι ακόμη'); show(); if (v / 2 === g) expect(element.querySelectorAll('[data-common]')).toHaveLength(cut ? 2 : n === 0 ? 1 : 0); }
      click('Άλλο ερώτημα');
    });
  });

  test('what follows from the facts', () => {
    click('Τι θέση έχει;'); const right = ['out', 'cut', 'touch', 'unknown', 'cut'];
    FACTS.forEach((item, n) => {
      expect(item.answer).toBe(right[n]); if (n !== 3) expect(kind(Math.round(item.lines[0] * 1e6) / 1e6, 1)).toBe(right[n]); else expect(item.lines.map(d => kind(d, 1))).toEqual(['cut', 'touch']);
      expect(button('Έλεγξε').disabled).toBe(true);
      for (const id of Object.keys(KINDS)) { click(KINDS[id]); expect(element.querySelector('svg[role=img]')).toBeNull(); click('Έλεγξε'); status(id === right[n] ? 'Σωστά' : 'Όχι ακόμη'); show(); expect(element.querySelectorAll('[data-line]')).toHaveLength(id === right[n] ? item.lines.length : 0); }
      click('Άλλη ευθεία');
    });
  });

  test('make the circle', () => {
    click('Φτιάξε τον κύκλο');
    const good = [(h, r) => h === r && r === 2.5, (h, r) => h === r && 6 - h === r, (h, r) => h === r && 6 - h < r, (h, r) => h === 4 && r === 2];
    MAKE.forEach((item, n) => {
      const found = []; for (let h = 2; h <= 11; h += 1) for (let r = 2; r <= 9; r += 1) { expect(judgeMake(item, h / 2, r / 2) === null).toBe(good[n](h / 2, r / 2)); if (good[n](h / 2, r / 2)) found.push([h, r]); }
      expect(found).toHaveLength([1, 1, 3, 1][n]); slide(0, 9); slide(1, 2); click('Έλεγξε'); status('Όχι ακόμη'); show();
      for (const [h, r] of found) { slide(0, h); slide(1, r); click('Έλεγξε'); status('Σωστά'); show(); } click('Άλλο ερώτημα');
    });
    slide(0, 5); slide(1, 5); expect(judgeMake(MAKE[1], 2.5, 2.5)).toContain('δεν έχει κοινό σημείο με τη ζ'); expect(judgeMake(MAKE[0], 3, 3)).toContain('διάμετρος');
  });
});

describe('lesson g7-b1-13', () => {
  const lesson = content.lessonDetails['g7-b1-13'];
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
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-b2-1']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  // The same questions, computed again.
  const solution = i => lesson.solutions[i].text, practice = id => lesson.practiceQuestions.find(q => q.id === `g7-b1-13-${id}`);
  const chosen = q => q.options[q.correct], value = o => Number(o.replace('{,}', '.').match(/\d+(\.\d+)?/)[0]);
  const NAMES = { out: 'Εξωτερική', touch: 'Εφαπτομένη', cut: 'Τέμνουσα' };

  test('answers of the questions', () => {
    const [d, q, a] = [lesson.diagnostic.questions, lesson.questions, lesson.assessment.questions];
    expect(chosen(d[0])).toBe('$OT>OH$'); expect(d[1].options.map(o => value(o) > 6)).toEqual([true, false, false, false]); expect(chosen(d[2])).toContain('παράλληλες');
    expect(chosen(q[0])).toContain('κάθετες'); expect(q[1].options.map(o => (o.includes('διάμετρο') ? value(o) / 2 : value(o)) === 6.4)).toEqual([false, false, false, true]); expect(chosen(q[2])).toBe('Τέμνουσα');
    expect(practice('q1').options.map(o => kind(value(o), 9) === 'cut')).toEqual([false, false, true, false]); expect(practice('q1').correct).toBe(2);
    expect(value(chosen(practice('q2')))).toBe(90 - 35); expect(chosen(practice('q3'))).toContain('Δεν μπορώ'); expect(value(chosen(practice('q4')))).toBe(11 - 4); expect(chosen(practice('q5'))).toBe('Δύο'); expect(value(chosen(practice('recall-g7-b1-12')))).toBe(360 / 4);
    expect(practice('input').acceptedAnswers).toEqual([String([...Array(16).keys()].filter(v => kind(v, 7.5) === 'cut').length)]);
    const common = { out: 0, touch: 1, cut: 2 }; expect(practice('fill').acceptedAnswers).toEqual([String(common[kind(31, 31)] + common[kind(31, 52)])]);
    // The coin: how many lines, 30 mm apart, meet a circle whose centre is x from a line.
    const lines = (x, r) => [-60, -30, 0, 30, 60, 90].filter(y => Math.abs(x - y) <= r).length, all = r => [...new Set([...Array(31).keys()].map(x => lines(x, r)))].sort();
    expect(all(12)).toEqual([0, 1]); expect(all(15)).toEqual([1, 2]); expect(all(18)).toEqual([1, 2]); expect(practice('investigation').modelAnswer).toContain('=6'); expect([lines(10, 18), lines(14, 18)]).toEqual([1, 2]);
    expect(practice('matching').pairs.map(p => p.right).slice(0, 2)).toEqual([kind(41, 40), kind(8.5, 17 / 2)].map(k => (k === 'out' ? 'Εξωτερική ευθεία' : NAMES[k])));
    expect(kind(26, 25)).toBe('out'); expect(chosen(a[0])).toContain('εξωτερική'); expect(chosen(a[1])).toBe('Τέμνουσα'); expect(kind(7 - 3, 7)).toBe('cut'); expect(chosen(a[2])).toBe('Δύο'); expect(value(chosen(a[3]))).toBe(16); expect(chosen(a[4])).toBe('Δύο'); expect(chosen(a[5])).toContain('μία μόνο');
  });

  test('answers of the worksheet', () => {
    expect([kind(5.7, 6), kind(4.2, 8.4 / 2), kind(72, 70), kind(0, 5)]).toEqual(['cut', 'touch', 'out', 'cut']);
    const grid = r => { const all = [...Array(21).keys()].map(v => kind(Math.abs(v - 10), r)); return [all.filter(k => k === 'cut').length, all.filter(k => k === 'touch').length]; }; expect([grid(3), grid(3.5)]).toEqual([[5, 2], [7, 0]]);
    expect([kind(2, 3.6), kind(4.8, 3.6)]).toEqual(['cut', 'out']); expect(solution(0)).toContain('=2{,}8'); expect(4.8 - 2).toBeCloseTo(2.8);
    expect([kind(14, 20), kind(32 - 14, 20), kind(32 + 14, 20)]).toEqual(['cut', 'cut', 'out']); expect(2 * 9 + 5).toBe(46 / 2); expect([kind(23 - 20, 23), kind(50 - 23, 23), kind(50 + 23, 23)]).toEqual(['cut', 'out', 'out']); expect(64 / 2 - 50 / 2).toBe(7);
    expect(Math.hypot(3, 4)).toBe(5); expect([kind(4 - 1, 5), kind(4 + 1, 5)]).toEqual(['cut', 'touch']);
    expect([kind(4.9, 4.8), kind(48, 48), kind(3, 4.8)]).toEqual(['out', 'touch', 'cut']); expect(solution(3)).toContain('10{,}4');
  });
});
