import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { PointsExplorer } from './PointsExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('points explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<PointsExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const write = (...values) => values.forEach((value, i) => act(() => { const input = element.querySelectorAll('input')[i]; Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); }));
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = value => expect(text()).toContain(value), go = (label, times) => { for (let i = 0; i < times; i++) click(label); };

  test('place a point', () => {
    expect(text()).toBe(''); click('Έλεγξε'); status('ακόμη στο O'); go('Δεξιά', 8); expect(text()).toBe(''); go('Πάνω', 5); click('Έλεγξε'); status('(8, 5). Αντάλλαξες'); go('Αριστερά', 3); click('Έλεγξε'); status('Η τετμημένη είναι σωστή'); go('Πάνω', 9); go('Κάτω', 2); click('Έλεγξε'); status('Από το O πήγες 5 μονάδες δεξιά και 8 μονάδες πάνω');
    click('Άλλο σημείο'); expect(text()).toBe(''); click('Άλλο σημείο'); expect(element.querySelector('svg').getAttribute('aria-label')).toContain('0 δεξιά και 0 πάνω'); go('Πάνω', 3); click('Έλεγξε'); status('καθόλου δεξιά'); status('πάνω στον Oy');
    const svg = element.querySelector('svg'); svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 440, height: 424 });
    click('Άλλο σημείο'); act(() => svg.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 46 + 9 * 36 + 10, clientY: 24 + 360 - 12 }))); click('Έλεγξε'); status('πάνω στον Ox'); act(() => svg.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 46 + 36, clientY: 24 + 72 }))); click('Έλεγξε'); status('(1, 8)');
  });

  test('read a point', () => {
    click('Διάβασε'); expect(button('Έλεγξε')).toBeUndefined(); write('10', '3'); click('Έλεγξε'); status('Αντάλλαξες'); write('3', '9'); click('Έλεγξε'); status('Η τετμημένη είναι σωστή'); write('3', '10'); click('Έλεγξε'); status('P(3, 10)'); write('3', '1,5'); expect(button('Έλεγξε')).toBeUndefined();
    go('Άλλο σημείο', 2); write('0', '2'); click('Έλεγξε'); status('δίπλα του'); click('Άλλο σημείο'); write('6', '2'); click('Έλεγξε'); status('τετραγωνάκια μέτρησες'); write('30', '40'); click('Έλεγξε'); status('6 · 5 = 30'); status('2 · 20 = 40');
  });

  test('two points', () => {
    click('Δύο σημεία'); show(); status('παράλληλο στον Ox'); status('AB = 9 − 3 = 6 μονάδες'); write('3', '4', '9', '0'); expect(text()).toBe(''); show(); status('πλάγιο'); write('3', '4', '3', '3'); show(); status('παράλληλο στον Oy'); status('AB = 4 − 3 = 1 μονάδα.'); write('3', '4', '3', '4'); show(); status('ίδιο σημείο'); write('0', '4', '0', '0'); show(); status('πάνω στον Oy');
  });
});

describe('lesson g7-a6-1', () => {
  const lesson = content.lessonDetails['g7-a6-1'];
  const collect = value => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(collect) : []);
  const strings = collect(lesson);
  const formulas = value => collect(value).flatMap(text => [...text.matchAll(/\$([^$]+)\$/g)].map(m => m[1]));
  const code = source => source.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))').replace(/(\d)\.(?=\d{3})/g, '$1').replace(/\{,\}/g, '.').replace(/\\%/g, '*0.01').replace(/([\dx])(?=[x(])/g, '$1*').replace(/\\cdot/g, '*').replace(/:/g, '/');
  const evaluate = (source, x) => Function('x', `"use strict"; return (${code(source)});`)(x);
  const close = (p, q) => Math.abs(p - q) < 1e-9;
  const holds = (equation, x) => { const [left, right] = equation.split('='); return close(evaluate(left, x), evaluate(right, x)); };
  const N = text => (text.endsWith('%') ? 0.01 : 1) * Number(text.replace('%', '').replace(/\./g, '').replace(',', '.'));

  test('formulae typeset; structure, ids and timing are valid', () => {
    for (const value of strings) {
      expect(value.split('$').length % 2).toBe(1);
      for (const [, formula] of value.matchAll(/\$([^$]+)\$/g)) { expect(() => katex.renderToString(formula, { throwOnError: true })).not.toThrow(); expect(formula).not.toMatch(/[Α-Ωα-ω]|\d,\d/); }
    }
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|αρνητικ|τεταρτημ/i);
    expect(lesson.experienceVersion).toBe(2); expect(lesson.practiceQuestions).toHaveLength(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.id)).size).toBe(12); expect(new Set(lesson.practiceQuestions.map(q => q.skill)).size).toBe(12);
    const choices = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options);
    for (const q of choices) { expect(new Set(q.options).size).toBe(4); expect(q.options[q.correct]).toBeDefined(); }
    for (const q of lesson.practiceQuestions.filter(q => q.options)) q.optionFeedback.forEach((feedback, i) => expect(Boolean(feedback)).toBe(i !== q.correct));
    const positions = lesson.assessment.questions.map(q => q.correct);
    expect(positions).toHaveLength(6); expect(Math.max(...[0, 1, 2, 3].map(i => positions.filter(p => p === i).length))).toBeLessThanOrEqual(2);
    expect(lesson.theory).toHaveLength(9); expect(lesson.attention).toHaveLength(6); expect(lesson.solutions).toHaveLength(4);
    for (const level of ['A', 'B', 'C']) expect(lesson.worksheet[level]).toHaveLength(3);
    expect(lesson.plan.phases.reduce((n, p) => n + p.minutes, 0)).toBe(45); expect(lesson.minutes).toBe(45); expect(lesson.recap.nextLessonIds).toEqual(['g7-a6-2']); expect(lesson.figures[0].caption).not.toContain('$');
  });

  test('every relation between numbers is true', () => {
    let checked = 0; const wrong = [];
    for (const formula of formulas({ ...lesson, diagnostic: lesson.diagnostic.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]) })) {
      const sides = formula.split('=').filter(side => !/^[A-Z]+$/.test(side));
      if (sides.length < 2 || /x|square|[A-Z]/.test(sides.join(''))) continue;
      checked += 1; const v = sides.map(side => evaluate(side));
      if (!v.every(value => close(value, v[0]))) wrong.push(formula);
    }
    expect(wrong).toEqual([]); expect(checked).toBeGreaterThan(20);
  });

  test('answers of the problems are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const point = formula => { const m = formula.match(/\((\d+),\\ (\d+)\)/); return [Number(m[1]), Number(m[2])]; };
    const only = (part, rule) => { const found = all.filter(q => q.prompt.includes(part)); expect({ part, n: found.length }).toEqual({ part, n: 1 }); expect({ part, ok: found[0].options.map(rule) }).toEqual({ part, ok: found[0].options.map((_, i) => i === found[0].correct) }); };
    const right = (part, answer) => only(part, o => close(N(o), answer)), at = (part, x, y) => only(part, o => point(o)[0] === x && point(o)[1] === y);
    at('2 μονάδες αριστερά και 5', 5, 3); at('αξίζει 10 στον', 30, 8); at('2 μονάδες δεξιά και 9', 2, 9); at('απέναντι από το', 6, 6);
    only('πάνω στον ημιάξονα $Ox$;', o => point(o)[1] === 0); const two = o => o.split(' και ').map(point); only('πάνω στον ίδιο ημιάξονα', o => [0, 1].some(i => two(o).every(p => p[i] === 0))); only('στο ίδιο ύψος;', o => two(o)[0][1] === two(o)[1][1]);
    const best = (part, pick) => { const q = all.find(item => item.prompt.includes(part)), v = q.options.map(o => pick(point(o))); only(part, (_, i) => v[i] === Math.max(...v)); expect(v.filter(n => n === Math.max(...v))).toHaveLength(1); };
    best('πιο κοντά στον', p => -p[0]);
    right('A(2,', 5); right('E(1,', 9); right('πατίνια', 138); right('αξίζει 25', 6); right('από τον ημιάξονα $Ox$;', 3);
    const typed = type => lesson.practiceQuestions.find(q => q.type === type); expect(typed('input').acceptedAnswers).toEqual(['9']); expect(typed('fill').acceptedAnswers).toEqual(['0']);
    expect(typed('matching').pairs.map(p => p.right)).toEqual(['(2, 0)', '(0, 2)', '(2, 2)', '(1, 2)']);
    // C1: perimeter and area of the figure from its corners
    const corners = [...lesson.worksheet.C[0].matchAll(/\((\d+),\\ (\d+)\)/g)].map(m => [Number(m[1]), Number(m[2])]); let area = 0, perimeter = 0;
    corners.forEach(([x, y], i) => { const [p, q] = corners[(i + 1) % corners.length]; area += (x * q - p * y) / 2; perimeter += Math.hypot(p - x, q - y); }); expect([corners.length, perimeter, area]).toEqual([6, 30, 36]);
    // Knight moves from d4 and from a corner
    const moves = (x, y) => [[2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [-1, 2], [1, -2], [-1, -2]].map(([a, b]) => [x + a, y + b]).filter(p => p.every(n => n >= 1 && n <= 8)), knight = lesson.practiceQuestions.find(q => q.activityKind === 'transfer').modelAnswer;
    expect(moves(4, 4)).toHaveLength(8); expect(moves(1, 1)).toHaveLength(2); for (const [x, y] of [...moves(4, 4), ...moves(1, 1)]) expect(knight).toContain(`(${x},\\ ${y})`);
  });
});
