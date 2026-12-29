import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { LinePositionExplorer } from './LinePositionExplorer';
import { ANSWERS, FACTS, FAR, MOVES, POSITIONS, conclusion, judgeMove, meeting, position, reveals } from './linePositionModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('line position explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<LinePositionExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const text = () => element.querySelector('[role="status"]').textContent.replace(/\u00a0/g, ' ');
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));
  const slide = (i, v) => { const node = element.querySelectorAll('input[type="range"]')[i]; act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(node, String(v)); node.dispatchEvent(new Event('input', { bubbles: true })); }); };

  test('look further', () => {
    expect(FAR.map(position)).toEqual(['parallel', 'cross', 'cross', 'parallel', 'cross', 'parallel']); expect(FAR.map(reveals)).toEqual([1, 4, 4, 1, 5, 1]);
    FAR.forEach(item => {
      const kind = position(item), seen = reveals(item);
      for (let zoom = 1; zoom <= 6; zoom++) for (const id of Object.keys(POSITIONS)) { slide(0, zoom); click(POSITIONS[id]); expect(text()).toBe(''); click('Έλεγξε'); status(id === kind ? 'Σωστά' : 'Όχι ακόμη'); show(); if (id === kind) { expect(Number(element.querySelector('[data-zoom]').dataset.zoom)).toBe(kind === 'cross' ? Math.max(seen, zoom) : 1); expect(element.querySelectorAll('[data-meeting]')).toHaveLength(kind === 'cross' ? 1 : 0); expect(element.querySelectorAll('[data-common]')).toHaveLength(kind === 'cross' ? 0 : 1); } }
      click('Άλλο ζευγάρι'); expect(button('Έλεγξε').disabled).toBe(true);
    });
  });

  test('draw the parallel', () => {
    click('Φέρε την παράλληλη');
    MOVES.forEach(item => {
      expect(judgeMove(item, item.start)).not.toBeNull();
      for (const turn of [-6, -1, 0, 2]) for (const at of [-16, 0, item.height - 1, item.height]) { slide(0, -turn); slide(1, at); click('Έλεγξε'); const good = turn === 0 && at === item.height; status(good ? 'Σωστά' : 'Όχι ακόμη'); show(); expect(element.querySelectorAll('[data-parallel]')).toHaveLength(good ? 1 : 0); }
      click('Άλλο σημείο');
    });
  });

  test('conclusions', () => {
    click('Τι συμπεραίνω;'); expect(FACTS.map(conclusion)).toEqual(['square', 'unknown', 'parallel', 'cross', 'parallel', 'cross']);
    FACTS.forEach(item => {
      for (const drawing of item.drawings) for (const [p, q] of item.marks) expect(Math.abs(drawing[p].a - drawing[q].a)).toBe(90);
      for (const id of Object.keys(ANSWERS)) { click(ANSWERS[id]); expect(text()).toBe(''); click('Έλεγξε'); const good = id === conclusion(item); status(good ? 'Σωστά' : 'Όχι ακόμη'); show(); expect(element.querySelectorAll('svg')).toHaveLength(good ? item.drawings.length : 0); }
      click('Άλλο ερώτημα');
    });
  });
});

describe('lesson g7-b1-9', () => {
  const lesson = content.lessonDetails['g7-b1-9'];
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
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-b1-10']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  // The same questions, computed again.
  const solution = i => lesson.solutions[i].text, practice = id => lesson.practiceQuestions.find(q => q.id === `g7-b1-9-${id}`);
  const chosen = q => q.options[q.correct], number = q => Number(chosen(q).match(/\d+/)[0]);
  /** The number of different points where the lines meet. */
  const points = lines => { const found = new Set(); lines.forEach((l, i) => lines.slice(i + 1).forEach(m => { const at = meeting(l, m); if (at) found.add(at.map(v => (Math.round(v * 1000) + 0) / 1000 || 0).join()); })); return found.size; };
  const flat = n => [...Array(n)].map((_, i) => ({ a: 0, p: [0, 40 * i] })), tall = n => [...Array(n)].map((_, i) => ({ a: 90, p: [40 * i, 0] })), star = n => [...Array(n)].map((_, i) => ({ a: 20 * i, p: [0, 0] })), free = n => [...Array(n)].map((_, i) => ({ a: 20 * i + 5, p: [0, 37 * i * i + 11 * i] }));

  test('counting points of intersection', () => {
    expect([flat(3), star(3), [...flat(2), ...tall(1)], free(3)].map(points)).toEqual([0, 1, 2, 3]); expect([star(5), [...flat(4), ...tall(1)], [...flat(3), ...tall(2)], free(5)].map(points)).toEqual([1, 4, 6, 10]);
    expect(practice('matching').pairs.map(p => p.right)).toEqual([tall(4), star(4), [...flat(2), { a: 50, p: [0, 0] }, { a: 110, p: [0, 0] }], [...flat(2), { a: 50, p: [0, 90] }, { a: 110, p: [0, 90] }]].map(l => ['Κανένα', 'Ένα', 'Δύο', 'Τρία', 'Τέσσερα', 'Πέντε'][points(l)]));
    const town = [...flat(4), ...tall(5)]; expect(points(town)).toBe(20); expect(points([...town, { a: 31, p: [3, 7] }])).toBe(29); expect(Math.max(...[1, 2, 3, 4, 5].map(n => n * (10 - n)))).toBe(25); for (const v of ['=20', '=29', '=25']) expect(practice('investigation').modelAnswer).toContain(v);
  });

  test('answers of the questions', () => {
    const [d, q, a] = [lesson.diagnostic.questions, lesson.questions, lesson.assessment.questions];
    expect(chosen(d[0])).toBe('Η ευθεία'); expect(chosen(d[1])).toContain('ορθές'); expect(chosen(d[2])).toBe('Μία μόνο'); expect(chosen(q[0])).toContain('ράγες'); expect(chosen(q[1])).toBe('Κανένα'); expect(number(q[2])).toBe(5 - 1);
    expect(chosen(practice('q1'))).toBe('$KM$'); expect(number(practice('q3'))).toBe(90 - 22); expect(chosen(practice('q4'))).toContain('όχι στο'); expect(number(practice('recall-g7-b1-8'))).toBe((90 + 26) / 2);
    expect(Number(practice('input').acceptedAnswers[0])).toBe([...Array(20)].findIndex((_, n) => (n * (n - 1)) / 2 === 21)); expect(Number(practice('fill').acceptedAnswers[0])).toBe(4 * 3 + 2);
    expect(chosen(a[0])).toContain('παράλληλες στην'); expect(chosen(a[1])).toContain('perp'); expect(chosen(a[2])).toContain('στο ίδιο'); expect(number(a[3])).toBe(90 / 2); expect(chosen(a[4])).toContain('κάθε σημείο'); expect(chosen(a[5])).toContain('κάθετες στην');
    expect([3 * 25 + 15, 2 * 25 + 40]).toEqual([90, 90]); for (const v of [3 * 20 + 15, 2 * 20 + 40]) expect(solution(1)).toContain(`=${v}^`);
  });
});
