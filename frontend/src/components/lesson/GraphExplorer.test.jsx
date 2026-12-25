import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { GraphExplorer } from './GraphExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('graph explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<GraphExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const write = (...values) => values.forEach((value, i) => act(() => { const input = element.querySelectorAll('input')[i]; Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); }));
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));

  const go = (label, times) => { for (let i = 0; i < times; i++) click(label); }, lines = () => element.querySelectorAll('svg line[stroke-width="4"]').length;
  const slide = (label, value) => act(() => { const input = element.querySelector(`input[aria-label="${label}"]`); Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); });

  test('find a point', () => {
    click('Έλεγξε'); status('Το O ανήκει'); go('Δεξιά', 7); go('Πάνω', 2); expect(text()).toBe(''); click('Έλεγξε'); status('αντάλλαξες'); go('Αριστερά', 6); click('Έλεγξε'); status('Για x = 1 είναι y = 3,5, όχι 2', 'φυσικός αριθμός'); expect(lines()).toBe(0);
    go('Δεξιά', 1); go('Πάνω', 5); click('Έλεγξε'); status('y = 3,5 · 2 = 7'); expect(lines()).toBe(1); go('Δεξιά', 2); click('Έλεγξε'); status('y = 14', 'μικρότερη τιμή'); go('Αριστερά', 4); click('Έλεγξε'); status('Για x = 0 είναι y = 0, όχι 7.'); click('Άλλη σχέση'); expect(element.textContent).toContain('y = 0,25x'); go('Άλλη σχέση', 3); expect(element.textContent).toContain('της y = x,');
  });

  test('compare', () => {
    click('Σύγκρινε'); expect(lines()).toBe(0); show(); expect(lines()).toBe(2); status('9 : 4 = 2,25', '7 : 10 = 0,7', 'περνά από το A'); slide('Τετμημένη του A', 9); expect(text()).toBe(''); slide('Τεταγμένη του A', 1); show(); status('1 : 9 ≈ 0,111', 'περνά από το B'); slide('Τεταγμένη του A', 9); slide('Τεταγμένη του B', 10); show(); status('ίδια ημιευθεία'); slide('Τετμημένη του A', 10); slide('Τεταγμένη του A', 10); show(); status('ίδιο σημείο');
  });

  test('start', () => {
    click('Αρχίζει από το O;'); expect(element.querySelectorAll('circle')).toHaveLength(4); show(); status('y = 2x + 3', 'αρχίζει από το (0, 3)', '5 cm και μετά από 2 είναι 7 cm, όχι 10 cm'); slide('Ύψος στην αρχή (cm)', 0); slide('Πόσο ψηλώνει κάθε εβδομάδα (cm)', 1); expect(text()).toBe(''); show(); status('y = xΤα', 'είναι ανάλογα');
  });
});

describe('lesson g7-a6-4', () => {
  const lesson = content.lessonDetails['g7-a6-4'];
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
      for (const [, bold] of value.matchAll(/\*\*(.+?)\*\*/g)) expect(bold).not.toContain('$');
      expect(value.split('$').length % 2).toBe(1);
      for (const [, formula] of value.matchAll(/\$([^$]+)\$/g)) { expect(() => katex.renderToString(formula, { throwOnError: true })).not.toThrow(); expect(formula).not.toMatch(/[Α-Ωα-ω]|\d,\d/); }
    }
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|αρνητικ|τεταρτημ|κλίση/i);
    expect(lesson.experienceVersion).toBe(2); expect(lesson.practiceQuestions).toHaveLength(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.id)).size).toBe(12); expect(new Set(lesson.practiceQuestions.map(q => q.skill)).size).toBe(12);
    const choices = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options);
    for (const q of choices) { expect(new Set(q.options).size).toBe(4); expect(q.options[q.correct]).toBeDefined(); }
    for (const q of lesson.practiceQuestions.filter(q => q.options)) q.optionFeedback.forEach((feedback, i) => expect(Boolean(feedback)).toBe(i !== q.correct));
    const positions = lesson.assessment.questions.map(q => q.correct);
    expect(positions).toHaveLength(6); expect(Math.max(...[0, 1, 2, 3].map(i => positions.filter(p => p === i).length))).toBeLessThanOrEqual(2);
    expect(lesson.theory).toHaveLength(9); expect(lesson.attention).toHaveLength(6); expect(lesson.solutions).toHaveLength(4);
    for (const level of ['A', 'B', 'C']) expect(lesson.worksheet[level]).toHaveLength(3);
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-a6-5']); expect(lesson.figures[0].caption).not.toContain('$');
  });

  test('every relation between numbers is true', () => {
    let checked = 0; const wrong = [];
    for (const formula of formulas({ ...lesson, diagnostic: lesson.diagnostic.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]) })) {
      const sides = formula.split('=').filter(side => !/^[a-z]$/.test(side));
      if (sides.length < 2 || /[axyz]|square|>/.test(sides.join('').replace(/\\(frac|cdot|begin|end|array)/g, ''))) continue;
      checked += 1; const v = sides.map(side => evaluate(side));
      if (!v.every(value => close(value, v[0]))) wrong.push(formula);
    }
    expect(wrong).toEqual([]); expect(checked).toBeGreaterThan(30);
  });

  test('answers of the problems are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const pick = part => { const found = all.filter(q => q.prompt.includes(part)); expect({ part, n: found.length }).toEqual({ part, n: 1 }); return found[0]; };
    const only = (part, test) => { const q = pick(part); expect({ part, ok: q.options.map(test) }).toEqual({ part, ok: q.options.map((_, i) => i === q.correct) }); };
    const right = (part, answer) => only(part, o => close(N(o), answer));
    const point = o => o.match(/\((.+),\\ (.+)\)/).slice(1).map(v => Number(v.replace('\\ ', '').replace('{,}', '.'))), slope = o => Number(o.match(/y=([\d{},]+)x\$/)?.[1].replace('{,}', '.'));
    right('$x=5$ είναι $y=4$', 0.8); right('y=4{,}5x', 27); right('(8,\\ 6)', 0.75); only('ψηλότερα', o => point(o)[1] > 1.4 * point(o)[0] + 1e-9); right('(5,\\ 45)', 72); right('(10,\\ \\square)', 35);
    only('ανήκει στη γραφική παράσταση της $y=3x$', o => point(o)[1] === 3 * point(o)[0]); only('δεν ανήκει στη γραφική παράσταση της $y=6x$', o => point(o)[1] !== 6 * point(o)[0]); only('(6,\\ 3)', o => slope(o) === 0.5); only('ανάμεσά τους', o => slope(o) > 2 && slope(o) < 3);
    const steep = pick('η πιο απότομη'); expect(slope(steep.options[steep.correct])).toBe(Math.max(...steep.options.map(slope)));
    const typed = type => lesson.practiceQuestions.find(q => q.type === type); expect(N(typed('input').acceptedAnswers[0])).toBeCloseTo(1.6 * 7); expect(N(typed('fill').acceptedAnswers[0]) * 4).toBe(10);
    for (const { left, right: r } of typed('matching').pairs) { const [x, y] = point(left); expect(N(r.match(/= ([\d,]+)x/)[1])).toBeCloseTo(y / x); }
    const tables = strings.flatMap(item => [...item.matchAll(/x & ([^\\]+) \\\\ \\hline y & (.+?) \\end/g)].map(m => [m[1], m[2]].map(row => row.split(' & ').map(v => N(v.replace('{,}', ',')))))); expect(tables.map(([x, y]) => x.every((v, i) => close(y[i] / v, y[0] / x[0])))).toEqual([true, false, true, false, false]);
    for (const [e, x] of Object.entries({ '1{,}2x=18': 15, '4x=28': 7, '4x=10': 2.5 })) { expect({ e, ok: holds(e, x) }).toEqual({ e, ok: true }); expect(strings.some(item => item.includes(e))).toBe(true); }
  });
});
