import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { ChangeExplorer } from './ChangeExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('change explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<ChangeExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const write = (...values) => values.forEach((value, i) => act(() => { const input = element.querySelectorAll('input')[i]; Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); }));
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  test('new price', () => {
    expect(text()).toBe(''); show(); expect(text()).toContain('0,28 · 75 = 21'); expect(text()).toContain('75 − 21 = 54'); expect(text()).toContain('0,72 · 75 = 54'); expect(text()).toContain('βρίσκω 69,12 €'); expect(text()).toContain('75 − 28 = 47'); write('1', '5'); show(); expect(text()).not.toContain('Και πίσω');
    write('28', '75'); click('Αύξηση'); expect(text()).toBe(''); show(); expect(text()).toContain('1,28 · 75 = 96'); write('30', '20'); show(); expect(text()).toContain('20 + 30 = 50'); click('Μείωση'); show(); expect(text()).toContain('ούτε γίνεται'); write('100', '20'); show(); expect(text()).toContain('20 − 20 = 0'); expect(text()).not.toContain('Και πίσω'); write('101'); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined(); write('20', '100'); show(); expect(text()).not.toContain('Συχνό');
  });

  test('percent change', () => {
    click('Πόσο άλλαξε'); show(); expect(text()).toContain('Αύξηση 36%'); expect(text()).toContain('περίπου 26,5%'); write('30', '20'); show(); expect(text()).toContain('Μείωση ≈ 33,3%'); expect(text()).toContain('50%'); write('30', '30'); show(); expect(text()).toContain('δεν άλλαξε'); write('30', '60'); show(); expect(text()).toContain('διπλασιάστηκε'); write('30', '0'); show(); expect(text()).toContain('Μείωση 100%');
  });

  test('price before', () => {
    click('Αρχική τιμή'); show(); expect(text()).toContain('0,88x = 110'); expect(text()).toContain('x = 110 : 0,88 = 125'); expect(text()).toContain('125 − 15 = 110'); expect(text()).toContain('123,2 €'); click('Αύξηση'); write('24', '10'); show(); expect(text()).toContain('x = 10 : 1,24 ≈ 8,06'); expect(text()).toContain('8,06 + 1,94 = 10'); write('200', '0,01'); show(); expect(text()).toContain('μικρότερη από μισό λεπτό'); expect(text()).not.toContain('Έλεγχος'); click('Μείωση'); write('100'); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined();
  });
});

describe('lesson g7-a5-2', () => {
  const lesson = content.lessonDetails['g7-a5-2'];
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
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|αρνητικ|περιοδικ|αναλογί/i);
    expect(lesson.experienceVersion).toBe(2); expect(lesson.practiceQuestions).toHaveLength(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.id)).size).toBe(12); expect(new Set(lesson.practiceQuestions.map(q => q.skill)).size).toBe(12);
    const choices = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options);
    for (const q of choices) { expect(new Set(q.options).size).toBe(4); expect(q.options[q.correct]).toBeDefined(); }
    for (const q of lesson.practiceQuestions.filter(q => q.options)) q.optionFeedback.forEach((feedback, i) => expect(Boolean(feedback)).toBe(i !== q.correct));
    const positions = lesson.assessment.questions.map(q => q.correct);
    expect(positions).toHaveLength(6); expect(Math.max(...[0, 1, 2, 3].map(i => positions.filter(p => p === i).length))).toBeLessThanOrEqual(2);
    expect(lesson.theory).toHaveLength(9); expect(lesson.attention).toHaveLength(6); expect(lesson.solutions).toHaveLength(4);
    for (const level of ['A', 'B', 'C']) expect(lesson.worksheet[level]).toHaveLength(3);
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-a6-1']); expect(lesson.figures[0].caption).not.toContain('$');
  });

  test('every relation between numbers is true', () => {
    let checked = 0; const wrong = [];
    for (const formula of formulas({ ...lesson, diagnostic: lesson.diagnostic.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]) })) {
      const sides = formula.split('=').filter(side => side !== 'x');
      if (sides.length < 2 || /x|square|>/.test(sides.join(''))) continue;
      checked += 1; const v = sides.map(side => evaluate(side));
      if (!v.every(value => close(value, v[0]))) wrong.push(formula);
    }
    expect(wrong).toEqual([]); expect(checked).toBeGreaterThan(40);
  });

  test('answers of the problems are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const right = (part, answer) => { const found = all.filter(q => q.prompt.includes(part)); expect({ part, n: found.length }).toEqual({ part, n: 1 }); const q = found[0]; expect({ part, ok: q.options.map(o => close(N(o), answer)) }).toEqual({ part, ok: q.options.map((_, i) => i === q.correct) }); };
    right('$18', 0.82); right('$107', 1.07); right('0{,}5x', 80); right('βολές', 0.68); right('πατίνι', 0.65 * 140); right('καταλόγου', 1.03); right('συλλόγου', 0.25); right('συνδρομή κοστίζει', 80); right('ανηφόρα', 27); right('του 90', 0.3); right('μισθός', 1.12); right('μολύβια', 0.44); right('μπλούζες', 56); right('φυτό', 0.24); right('πάγου', 120); right('600 €', 693);
    const typed = type => lesson.practiceQuestions.find(q => q.type === type); expect(typed('input').acceptedAnswers.slice(0, 2).map(N)).toEqual([12.6, 12.6]); expect(typed('fill').acceptedAnswers[0]).toBe('45');
    for (const { left, right: answer } of typed('matching').pairs) { const p = Number(left.match(/\d+/)[0]) / 100; expect(N(answer)).toBeCloseTo(left.startsWith('Αύξηση') ? 1 + p : 1 - p); }
    for (const [e, x] of Object.entries({ '0{,}7x=63': 90, '0{,}8x=36': 45, '1{,}24x=93': 75, '0{,}35x=14': 40, '0{,}2x=10': 50, '1{,}15x=92': 80, '0{,}9x=108': 120 })) { expect({ e, ok: holds(e, x) }).toEqual({ e, ok: true }); expect(JSON.stringify(lesson)).toContain(e); }
    expect(36 * 1.2).toBeCloseTo(43.2); expect(0.8 * 0.9).toBeCloseTo(0.72); expect(70 * 0.85).toBeCloseTo(70 - 10.5);
  });
});
