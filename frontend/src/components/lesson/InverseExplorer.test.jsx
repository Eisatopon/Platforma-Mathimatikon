import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { InverseExplorer } from './InverseExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('inverse explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<InverseExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const write = (...values) => values.forEach((value, i) => act(() => { const input = element.querySelectorAll('input')[i]; Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); }));
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));

  const slide = (label, value) => act(() => { const input = element.querySelector(`input[aria-label="${label}"]`); Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); });

  test('equal products', () => {
    expect(text()).toBe(''); show(); status('y = 8 : 2 = 4', '8 : 4 = 2', 'το μισό'); expect(element.querySelector('svg').getAttribute('aria-label')).toContain('πλάτος 2 και ύψος 4'); slide('Πλάτος x', 3); status('8 : 3 ≈ 2,667'); slide('Πλάτος x', 6); status('8 : 12 ≈ 0,667'); click('10 τετραγωνάκια'); expect(text()).toBe(''); show(); status('10 : 6 ≈ 1,667');
  });

  test('tables', () => {
    click('Έλεγξε πίνακα'); show(); status('αντιστρόφως ανάλογες', 'x · y = 150'); write('1', '2', '3', '2', '4', '6'); expect(text()).toBe(''); show(); status('Το γινόμενο αλλάζει', 'y : x = 2', 'Οι τιμές είναι ανάλογες'); write('1', '2', '3', '9', '8', '7'); show(); status('x + y = 10'); write('1', '2', '3', '9', '8', '1'); show(); status('ούτε ανάλογες'); write('2', '2', '3'); show(); status('το ίδιο x'); write('2', '2', '2'); show(); status('Βάλε διαφορετικές'); write('0'); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined();
  });

  test('pairs', () => {
    click('Ποια σχέση έχουν;'); click('Ανάλογα'); status('Σκέψου ξανά', 'Διπλασιάζεται πάντα'); click('Τίποτα από τα δύο'); status('Σκέψου ξανά', 'Δοκίμασε με αριθμούς'); click('Αντιστρόφως ανάλογα'); status('Σωστά', '600'); for (let i = 0; i < 7; i++) { click('Επόμενη κατάσταση'); expect(text()).toBe(''); } expect(element.textContent).toContain('Κατάσταση 8 από 8'); click('Επόμενη κατάσταση'); expect(element.textContent).toContain('Κατάσταση 1 από 8');
  });
});

describe('lesson g7-a6-6', () => {
  const lesson = content.lessonDetails['g7-a6-6'];
  const collect = value => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(collect) : []);
  const strings = collect(lesson);
  const formulas = value => collect(value).flatMap(text => [...text.matchAll(/\$([^$]+)\$/g)].map(m => m[1]));
  const code = source => source.replace(/(\d)\.(?=\d{3})/g, '$1').replace(/\{,\}/g, '.').replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))').replace(/\\%/g, '*0.01').replace(/([\dx])(?=[x(])/g, '$1*').replace(/\\cdot/g, '*').replace(/:/g, '/');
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
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-a7-1']); expect(lesson.figures[0].caption).not.toContain('$');
  });

  test('every relation between numbers is true', () => {
    let checked = 0; const wrong = [];
    for (const formula of formulas({ ...lesson, diagnostic: lesson.diagnostic.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]) })) {
      const sides = formula.split('=').filter(side => side && !/^[a-z]$/.test(side));
      if (sides.length < 2 || /[axyz]|square|>/.test(sides.join('').replace(/\\(frac|cdot|begin|end|array)/g, ''))) continue;
      checked += 1; const v = sides.map(side => evaluate(side));
      if (!v.every(value => close(value, v[0]))) wrong.push(formula);
    }
    expect(wrong).toEqual([]); expect(checked).toBeGreaterThan(60);
  });

  test('tables and answers of the problems are recomputed', () => {
    const tables = value => collect(value).flatMap(item => [...item.matchAll(/x & (.+?) \\\\ \\hline y & (.+?) \\end/g)]).map(m => m.slice(1).map(row => row.split(' & ').map(v => Number(v.replace('{,}', '.')))));
    const product = ([xs, ys]) => (xs.every((x, i) => close(x * ys[i], xs[0] * ys[0])) ? xs[0] * ys[0] : null);
    expect(tables(lesson.theory).map(product)).toEqual([120, null]); expect(tables(lesson.worksheet).map(product)).toEqual([70, null, 6]);
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const pick = part => { const found = all.filter(q => q.prompt.includes(part)); expect({ part, n: found.length }).toEqual({ part, n: 1 }); return found[0]; };
    const only = (part, test) => { const q = pick(part); expect({ part, ok: q.options.map(test) }).toEqual({ part, ok: q.options.map((_, i) => i === q.correct) }); };
    const right = (part, answer) => only(part, o => close(N(o), answer));
    right('6x=45', 7.5); right('$x=4$ είναι $y=10$', 30); right('$1{,}2$ ώρες', 72); right('$x=8$ είναι $y=9$', 6); right('$x=2$;', 20); right('λεωφορείο', 72); right('φορτηγά', 3 * 16 / 6 - 3); right('χυμό', 7); right('καθίσματα', 12); right('ποδήλατο', 12); right('πούλμαν', 15);
    only('με τη σειρά 2, 3 και 6', o => { const v = o.split(', ').map(Number); return v[0] * 2 === v[1] * 3 && v[1] * 3 === v[2] * 6; }); only('$(6,', o => { const [x, y] = o.match(/\d+/g).map(Number); return x * y !== 54; });
    const typed = type => lesson.practiceQuestions.find(q => q.type === type); expect(typed('input').acceptedAnswers).toEqual([String(140 * 12 / 15)]); expect(N(typed('fill').acceptedAnswers[0])).toBeCloseTo(1 / 5);
    expect(typed('matching').pairs.map(p => p.left.match(/=([\d{},]+)/g).map(v => Number(v.slice(1).replace('{,}', '.'))).reduce((a, b) => a * b) / 2)).toEqual(typed('matching').pairs.map(p => N(p.right.slice(4))));
    const solved = { '50y=120': 2.4, '8y=60': 7.5, '4x=60': 15, '15y=240': 16, '0{,}9x=36': 40, '10{,}5x=42': 4, '12y=72': 6, '5x=360': 72, '15x=1.680': 112, '6x=144': 24, '75y=60': 0.8, '300y=18.000': 60 };
    for (const [e, x] of Object.entries(solved)) { const [l, r] = e.replace('y', 'x').split('='); expect({ e, d: close(evaluate(l, x), evaluate(r, x)) }).toEqual({ e, d: true }); expect({ e, found: strings.some(item => item.includes(`$${e}$`)) }).toEqual({ e, found: true }); }
  });
});
