import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { ProportionalExplorer } from './ProportionalExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('proportional explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<ProportionalExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const write = (...values) => values.forEach((value, i) => act(() => { const input = element.querySelectorAll('input')[i]; Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); }));
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));

  test('table', () => {
    expect(text()).toBe(''); show(); status('3,53,53,5', 'Οι τιμές του πίνακα είναι ανάλογες', 'y = 3,5x'); write('2', '5', '8', '8', '11', '14'); expect(text()).toBe(''); show(); status('δεν είναι ανάλογα', 'για x = 5 θα ήταν y = 20 και για x = 8 θα ήταν y = 32', 'η διαφορά του y από το x είναι ίδια'); write('2', '5', '8', '8', '17,5', '28'); show(); status('Οι άλλες δύο στήλες έχουν τον ίδιο λόγο. Με αυτόν για x = 2 θα ήταν y = 7.'); write('300', '600', '900', '1000', '2000', '3000,01'); show(); status('φαίνονται ίδιοι'); write('2', '5', '8', '2', '5', '8'); show(); status('y = x'); expect(text()).not.toContain('1x'); write('3', '6', '9', '1', '2', '3'); show(); status('≈ 0,333', 'y = (1 : 3) · x'); write('2', '2', '2', '4', '4', '4'); show(); status('στήλες είναι ίδιες'); write('0'); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined();
  });

  test('fixed amount', () => {
    click('Σταθερό ποσό'); show(); status('y = 3x + 5', 'δεν είναι ανάλογα', 'Για 1 παιχνίδι πληρώνω 8 €. Για 2 πληρώνω 11 €, όχι 16 €'); write('1', '0'); expect(text()).toBe(''); show(); status('Τα ποσά είναι ανάλογα', 'y = x');
  });

  test('missing value', () => {
    click('Τιμή που λείπει'); show(); status('26 : 4 = 6,5', 'y = 6,5 · 7 = 45,5', 'y = 29'); click('Ψάχνω το x'); expect(text()).toBe(''); show(); status('6,5x = 39', 'x = 39 : 6,5 = 6', 'x = 17'); write('3', '10', '4'); show(); status('4 : x = 10 : 3', 'χιαστί', '10 · x = 3 · 4', 'x = 1,2'); click('Ψάχνω το y'); write('3', '10', '4'); show(); status('3 · y = 10 · 4', 'y ≈ 13,333'); write('5', '5', '9'); show(); status('πάντα ίσα, άρα y = 9'); expect(text()).not.toContain('Συχνό'); write('9999', '0,01', '0,01'); show(); status('όχι ακριβώς 0'); write('4', '26', '2'); show(); status('αφαιρέσεις');
  });
});

describe('lesson g7-a6-3', () => {
  const lesson = content.lessonDetails['g7-a6-3'];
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
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|αρνητικ|ευθεία/i);
    expect(lesson.experienceVersion).toBe(2); expect(lesson.practiceQuestions).toHaveLength(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.id)).size).toBe(12); expect(new Set(lesson.practiceQuestions.map(q => q.skill)).size).toBe(12);
    const choices = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options);
    for (const q of choices) { expect(new Set(q.options).size).toBe(4); expect(q.options[q.correct]).toBeDefined(); }
    for (const q of lesson.practiceQuestions.filter(q => q.options)) q.optionFeedback.forEach((feedback, i) => expect(Boolean(feedback)).toBe(i !== q.correct));
    const positions = lesson.assessment.questions.map(q => q.correct);
    expect(positions).toHaveLength(6); expect(Math.max(...[0, 1, 2, 3].map(i => positions.filter(p => p === i).length))).toBeLessThanOrEqual(2);
    expect(lesson.theory).toHaveLength(9); expect(lesson.attention).toHaveLength(6); expect(lesson.solutions).toHaveLength(4);
    for (const level of ['A', 'B', 'C']) expect(lesson.worksheet[level]).toHaveLength(3);
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-a6-4']); expect(lesson.figures[0].caption).not.toContain('$');
  });

  test('every relation between numbers is true', () => {
    let checked = 0; const wrong = [];
    for (const formula of formulas({ ...lesson, diagnostic: lesson.diagnostic.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]) })) {
      const sides = formula.split('=').filter(side => !/^[a-z]$/.test(side));
      if (sides.length < 2 || /[axyz]|square|>/.test(sides.join('').replace(/\\(frac|cdot|begin|end|array)/g, ''))) continue;
      checked += 1; const v = sides.map(side => evaluate(side));
      if (!v.every(value => close(value, v[0]))) wrong.push(formula);
    }
    expect(wrong).toEqual([]); expect(checked).toBeGreaterThan(40);
  });

  test('answers of the problems are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const right = (part, answer) => { const found = all.filter(q => q.prompt.includes(part)); expect({ part, n: found.length }).toEqual({ part, n: 1 }); const q = found[0]; expect({ part, ok: q.options.map(o => close(N(o), answer)) }).toEqual({ part, ok: q.options.map((_, i) => i === q.correct) }); };
    right('στυλό', 1.5); right('{x}{24}', 20); right('0{,}4x=14', 35); right('$x=8$ είναι $y=20$', 2.5); right('$x=4$ είναι $y=7$', 12); right('$x=12$ είναι $y=18$', 6); right('πόρτα', 2.5); right('Μια εφαρμογή μετατρέπει', 0.001); right('υφάσματος', 4.5); right('y=1{,}8x', 15); right('θαλασσινό', 2.8);
    const tables = strings.flatMap(item => [...item.matchAll(/x & ([^\\]+) \\\\ \\hline y & (.+?) \\end/g)].map(m => [m[1], m[2]].map(row => row.split(' & ').map(v => N(v.replace('{,}', ',')))))), verdict = tables.map(([x, y]) => x.every((v, i) => close(y[i] / v, y[0] / x[0])));
    expect(tables).toHaveLength(8); expect(verdict.filter(Boolean)).toHaveLength(4); // tickets, two of the worksheet, exit ticket
    const choice = all.find(q => q.prompt.includes('2, 4 και 6')); expect(choice.options.map(o => { const y = o.split(', ').map(Number); return [2, 4, 6].every((x, i) => close(y[i] / x, y[0] / 2)); })).toEqual(choice.options.map((_, i) => i === choice.correct));
    const fix = all.find(q => q.prompt.includes('μία μόνο τιμή')); expect(fix.options.map(o => { const [from, to] = o.match(/\d+/g).map(Number), y = [14, 21, 36].map(v => (v === from ? to : v)); return [2, 3, 5].every((x, i) => close(y[i] / x, y[0] / 2)); })).toEqual(fix.options.map((_, i) => i === fix.correct));
    const typed = type => lesson.practiceQuestions.find(q => q.type === type); expect(typed('input').acceptedAnswers).toEqual(['12']); expect(7.2 / 3 * 5).toBeCloseTo(12); expect(typed('fill').acceptedAnswers[0]).toBe('0,08');
    for (const [e, x] of Object.entries({ '6x=54': 9, '0{,}15x=12': 80, '70x=490': 7, '1{,}5x=15': 10, '12x=300': 25, '0{,}18x=63': 350, '3x=12': 4, '1{,}6x=40': 25, '1{,}8x=27': 15, '3{,}2x=880': 275 })) { expect({ e, ok: holds(e, x) }).toEqual({ e, ok: true }); expect(strings.some(item => item.includes(e))).toBe(true); }
  });
});
