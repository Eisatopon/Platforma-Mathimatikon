import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { RightAngleExplorer } from './RightAngleExplorer';
import { ANSWERS, BUILD, DRAWS, PAIRS, SLIDES, TURNS, between, footOf, judgeBuild, judgeDraw, kind, move, pointOf } from './rightAngleModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('right angle explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<RightAngleExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const text = () => element.querySelector('[role="status"]').textContent.replace(/\u00a0/g, ' ');
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));
  const pick = (...names) => names.forEach(click);

  const type = (node, value) => act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(node, value); node.dispatchEvent(new Event('input', { bubbles: true })); });

  const slide = (i, v) => { const node = element.querySelectorAll('input[type="range"]')[i]; act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(node, String(v)); node.dispatchEvent(new Event('input', { bubbles: true })); }); };

  test('building every kind of angle', () => {
    expect([0, 5, 90, 95, 175, 180, 185, 355, 360].map(kind)).toEqual(['μηδενική', 'οξεία', 'ορθή', 'αμβλεία', 'αμβλεία', 'ευθεία', 'μη κυρτή', 'μη κυρτή', 'πλήρης']);
    const all = task => [...Array(73)].map((_, i) => 5 * i).filter(v => judgeBuild(task, v) === null), range = (p, q) => [...Array((q - p) / 5 + 1)].map((_, i) => p + 5 * i);
    expect(BUILD.map(all)).toEqual([range(95, 175), [180], [270], [145]]);
    click('Έλεγξε'); status('Όχι ακόμη', '30°, δηλαδή οξεία');
    BUILD.forEach((task, i) => { for (const v of [0, 45, 90, 180, 185, 360]) { slide(0, v / 5); expect(text()).toBe(''); show(); click('Έλεγξε'); status(all(task).includes(v) ? 'Σωστά' : 'Όχι ακόμη'); show(); } slide(0, all(task)[0] / 5); click('Έλεγξε'); status('Σωστά', ['95°', 'αντικείμενες', '360° − 270° = 90°', '180° − 145° = 35°'][i]); click('Άλλη γωνία'); });
  });

  test('drawing the perpendicular with the set square', () => {
    click('Φέρε την κάθετη'); click('Έλεγξε'); status('Όχι ακόμη', 'Στρίψε τον γνώμονα');
    DRAWS.forEach((item, i) => { slide(0, 0); click('Έλεγξε'); status('Όχι ακόμη', 'δεν περνά από το M'); expect(element.querySelector('[data-perpendicular]')).toBeNull(); slide(1, item.foot); click('Έλεγξε'); status('Σωστά', 'ζ ⊥ ε'); expect(element.querySelector('[data-perpendicular]')).not.toBeNull(); show(); click('Άλλο σημείο'); });
    for (const item of DRAWS) {
      const M = pointOf(item), F = footOf(item), u = move([0, 0], item.direction, 1); expect((M[0] - F[0]) * u[0] + (M[1] - F[1]) * u[1]).toBeCloseTo(0); expect(M[0] > 40 && M[0] < 560 && M[1] > 30 && M[1] < 390).toBe(true);
      const good = []; for (let t = -TURNS; t <= TURNS; t++) for (let s = -SLIDES; s <= SLIDES; s++) if (judgeDraw(item, { turn: 5 * t, slide: s }) === null) good.push([t, s]); expect(good).toHaveLength(1); expect(judgeDraw(item, item.start)).not.toBeNull();
    }
  });

  test('checking with the set square', () => {
    click('Είναι κάθετα;'); expect(PAIRS.map(between)).toEqual([90, 86, 90]);
    ['yes', 'no', 'yes'].forEach((right, i) => { click(ANSWERS[right === 'yes' ? 'no' : 'yes']); expect(button('Έλεγξε').disabled).toBe(true); expect(element.querySelector('[data-reminder]')).not.toBeNull(); click('Βάλε τον γνώμονα'); expect(element.querySelector('[data-reminder]')).toBeNull(); expect(element.querySelectorAll('[data-extension]')).toHaveLength(i === 2 ? 2 : 0); click('Έλεγξε'); status('Όχι ακόμη'); click(ANSWERS[right]); click('Έλεγξε'); status('Σωστά', ['πλάγια', '86°', 'δεν έχουν κοινό σημείο'][i]); show(); click('Άλλο ζευγάρι'); expect(element.querySelector('[data-tool="false"]')).not.toBeNull(); });
  });
});

describe('lesson g7-b1-6', () => {
  const lesson = content.lessonDetails['g7-b1-6'];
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
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-b1-7']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  // The same questions, computed again.
  const solution = i => lesson.solutions[i].text, practice = id => lesson.practiceQuestions.find(q => q.id === `g7-b1-6-${id}`);
  const question = part => { const found = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.prompt.includes(part)); expect(found).toHaveLength(1); return found[0]; };
  const chosen = part => { const q = question(part); return q.options[q.correct]; }, number = part => Number(chosen(part).match(/\d+/)[0]);

  test('answers of the questions', () => {
    expect(number('360-145')).toBe(360 - 145); expect(3 * number('3x+12') + 12).toBe(72); expect(number('=52^')).toBe(180 - 52); expect(chosen('=52^')).toContain(kind(128)); expect(number('τιμόνι')).toBe((360 * 7) / 12); expect(chosen('τιμόνι')).toContain(kind(210)); expect(number('το 112')).toBe(180 - 112); expect(number('75^')).toBe(360 - 75);
    expect(number('κάθετη στην $OA$ και η')).toBe(90 + 45); expect(chosen('τριπλάσια').toLowerCase()).toBe(kind(360 / 4)); expect(5 * number('τετραπλάσια')).toBe(180);
    const [AOB] = practice('input').acceptedAnswers.map(Number); expect(AOB).toBe(6 * (AOB - 90)); expect(practice('fill').acceptedAnswers).toEqual([String([...Array(90).keys()].filter(v => kind(2 * v) === 'οξεία').pop())]);
    expect(practice('matching').pairs.map(p => p.right.toLowerCase())).toEqual([180 / 3, (3 * 180) / 4, 360 / 4, (2 * 360) / 3].map(kind)); const sizes = [45, 72, 90, 150, 180]; expect([...sizes].sort((p, q) => p - q)).toEqual(sizes); expect(practice('ordering').steps).toHaveLength(5);
  });

  test('worksheet, example and investigation', () => {
    const says = (i, ...values) => values.forEach(v => expect(solution(i)).toContain(`${String(v).replace('.', '{,}')}^\\circ`));
    for (const v of [97, 342, 8, 90, 265, 180]) expect(solution(0)).toContain(`$${v}^\\circ:$ ${kind(v)}`); says(0, 360 - 342, 360 - 265, 37 + 90, 180 - 37, 37 + 180); expect(5 * 21 - 15).toBe(90); says(1, 5 * 20 - 15, 95, 360 - 276, 84 / 2, 180 - 42); says(3, Math.round((Math.atan(6 / 4) * 180) / Math.PI)); says(2, 126 - 90, 90 - 36, 90 - 40 + 90); for (const v of [91, 179, 181]) expect(solution(3)).toContain(`$${v}^\\circ:$ ${kind(v)}`);
    const hands = (h, m) => { const d = Math.abs(30 * h + m / 2 - 6 * m) % 360; return Math.min(d, 360 - d); }, hours = k => [...Array(12)].map((_, i) => i + 1).filter(h => kind(hands(h, 0)) === k); expect(hours('ορθή')).toEqual([3, 9]); expect(hours('αμβλεία')).toEqual([4, 5, 7, 8]); expect(hands(3, 30)).toBe(75);
    const dot = ([a, b], [c, d]) => a * c + b * d; expect([dot([3, 1], [-1, 3]), dot([5, 2], [-2, 5]), dot([5, 2], [2, -5]), dot([4, 1], [-1, 4])]).toEqual([0, 0, 0, 0]); expect(dot([4, 1], [-1, 3])).not.toBe(0);
    expect(lesson.example.text).toContain(`${19 * 12}^\\circ`); expect(360 - 19 * 12).toBe(11 * 12);
    const pairs = n => { let k = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if ((j - i) * 360 === 90 * n || (j - i) * 360 === 270 * n) k++; return k; }; expect([4, 6, 8, 10, 20, 30].map(pairs)).toEqual([4, 0, 8, 0, 20, 0]);
  });
});
