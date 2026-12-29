import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { LineDistanceExplorer } from './LineDistanceExplorer';
import { GAPS, NEAR, PLACE, angle, distances, gap, length, show as cm } from './lineDistanceModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('line distance explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<LineDistanceExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const text = () => element.querySelector('[role="status"]').textContent.replace(/\u00a0/g, ' ');
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));
  const slide = (i, v) => { const node = element.querySelectorAll('input[type="range"]')[i]; act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(node, String(v)); node.dispatchEvent(new Event('input', { bubbles: true })); }); };

  const type = v => { const node = element.querySelector('input[type="text"]'); act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(node, v); node.dispatchEvent(new Event('input', { bubbles: true })); }); };

  test('the nearest point', () => {
    NEAR.forEach(item => {
      const all = [...Array(13)].map((_, k) => k), least = Math.min(...all.map(k => length(item, k)));
      for (const k of all) {
        slide(0, k); expect(text()).toBe(''); expect(element.querySelector('[data-reading]').textContent.replace(/\u00a0/g, ' ')).toContain(item.reads === 'length' ? `${cm(length(item, k))} cm` : `${Math.round(angle(item, k))}°`);
        const good = length(item, k) === least; if (!good) expect(cm(length(item, k))).not.toBe(cm(least)); click('Έλεγξε'); status(good ? 'Σωστά' : 'Όχι ακόμη'); if (good) status(`${cm(item.d)} cm`); show();
      }
      click('Άλλη ευθεία');
    });
  });

  test('place the point', () => {
    click('Τοποθέτησε το M');
    PLACE.forEach(item => {
      let found = 0; expect(distances(item, item.start)).not.toEqual(item.want);
      for (let y = item.range[0]; y <= item.range[1]; y++) for (const x of [0, 5]) { slide(1, x); slide(0, y); click('Έλεγξε'); const good = Math.abs(y) === item.want[0] && Math.abs(y + item.D) === item.want[1]; found += good && x === 0 ? 1 : 0; status(good ? 'Σωστά' : 'Όχι ακόμη'); show(); if (good) { slide(1, -3); status('Σωστά'); } expect(element.querySelectorAll('[data-trace]')).toHaveLength(good ? 1 : 0); }
      expect(found).toBe(1); click('Άλλο σημείο');
    });
  });

  test('find the distance', () => {
    click('Βρες την απόσταση'); expect(GAPS.map(item => gap(item, item.ask))).toEqual([11.5, 5.6, 5.2, 6.3]);
    expect([7 + 4.5, 9 - 3.4, 2 * 2.6, 8.4 - 8.4 / 4].map(v => Math.round(v * 10) / 10)).toEqual([11.5, 5.6, 5.2, 6.3]);
    GAPS.forEach(item => {
      const answer = gap(item, item.ask); expect(button('Έλεγξε').disabled).toBe(true);
      for (const [value, good] of [[cm(answer), true], [String(answer), true], [`${cm(answer)} cm`, true], ['x', false], ['100', false], ...Object.keys(item.traps).map(v => [v, false])]) { type(value); click('Έλεγξε'); status(good ? 'Σωστά' : 'Όχι ακόμη'); show(); if (item.traps[value]) status(item.traps[value]); expect(element.querySelector('svg').textContent.includes('?')).toBe(!good); }
      click('Άλλο ερώτημα');
    });
  });
});

describe('lesson g7-b1-10', () => {
  const lesson = content.lessonDetails['g7-b1-10'];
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
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-b1-11']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  // The same questions, computed again.
  const solution = i => lesson.solutions[i].text, practice = id => lesson.practiceQuestions.find(q => q.id === `g7-b1-10-${id}`);
  const chosen = q => q.options[q.correct], number = q => Number(chosen(q).replace('{,}', '.').match(/\d+(\.\d+)?/)[0]);

  test('answers of the questions', () => {
    const [d, q, a] = [lesson.diagnostic.questions, lesson.questions, lesson.assessment.questions];
    expect(chosen(d[0])).toContain('Το μήκος του τμήματος'); expect(chosen(d[1])).toContain('Πάνω στην'); expect(chosen(d[2])).toBe('Είναι κάθετες.');
    expect(chosen(q[0])).toBe('Κάθετα στην ακτή'); expect(chosen(q[1])).toBe('Ένα μόνο'); expect(number(q[2])).toBe(8);
    expect(chosen(practice('q1'))).toContain('μικρότερη'); expect(number(practice('q2'))).toBe(35 / 10); for (const o of practice('q3').options) { const v = Number(o.replace('{,}', '.').match(/\d+(\.\d+)?/)[0]); expect(v < 6).toBe(o === chosen(practice('q3'))); }
    for (const o of practice('q4').options) { const v = Number(o.replace('{,}', '.').match(/\d+(\.\d+)?/)[0]); expect([7 + 4, 7 - 4].includes(v)).toBe(o === chosen(practice('q4'))); }
    expect(chosen(practice('q5'))).toContain('$B$'); expect(number(practice('recall-g7-b1-9'))).toBe((4 * 3) / 2 + 1);
    expect(practice('input').acceptedAnswers).toEqual([String((24 / 4) * 3)]); expect(practice('fill').acceptedAnswers).toContain(cm(3.4 + 2.7));
    for (const v of [35 * 40, 20 * 40, (42 - 35) * 40, 35 + 20]) expect(practice('investigation').modelAnswer).toContain(`=${v}`);
    expect(number(a[0])).toBe(6.2); expect(chosen(a[1])).toContain('κάθετο'); expect(chosen(a[2])).toBe('Είναι παράλληλες.'); expect(number(a[3])).toBe(8); expect(number(a[4])).toBe(13 / 2); expect(number(a[5])).toBe(8 - 3);
  });

  test('answers of the worksheet', () => {
    expect(Math.hypot(3.5, 2)).toBeCloseTo(4, 1); expect(solution(0)).toContain('περίπου 4'); expect(cm(4 * Math.sin(Math.PI / 3))).toBe('3,5');
    expect(2 * 4 + 3).toBe(11); for (const v of [3 * 4, 2 * 4 + 2, 3.6 * 50, 180 - 100, 180 + 100]) expect(solution(1)).toContain(`=${v}`);
    const free = [...Array(121)].map((_, i) => i / 10).filter(v => v >= 3 && v <= 9 && (v <= 4 || v >= 8)); expect([free[0], free[free.length - 1]]).toEqual([3, 9]); let last = -9, rows = 0; for (const v of free) if (v - last >= 1) { rows += 1; last = v; } expect(rows).toBe(4); expect(solution(2)).toContain('=4');
    expect(solution(3)).toContain('=4{,}2'); expect(solution(3)).toContain('=3{,}5');
  });
});
