import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { PercentExplorer } from './PercentExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('percent explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<PercentExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const write = (...values) => values.forEach((value, i) => act(() => { const input = element.querySelectorAll('input')[i]; Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); }));
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  test('grid', () => {
    const slide = value => act(() => { const input = element.querySelector('input[type="range"]'); Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); });
    expect(text()).toBe(''); expect(element.querySelectorAll('[data-painted]')).toHaveLength(44); show(); expect(text()).toContain('44% = 0,44'); expect(text()).toContain('11/25'); expect(text()).toContain('υπόλοιπο 56%'); expect(text()).not.toContain('Συχνό');
    slide('6'); expect(text()).toBe(''); show(); expect(text()).toContain('6% = 0,06'); expect(text()).toContain('Το 0,6 όμως είναι 60%'); slide('100'); show(); expect(text()).toContain('100% = 1'); slide('0'); show(); expect(text()).toContain('0% = 0');
  });

  test('from a fraction', () => {
    click('Από κλάσμα'); show(); expect(text()).toContain('= 22%'); expect(text()).toContain('Συχνό λάθος: 11%'); write('1', '3'); show(); expect(text()).toContain('≈ 33,3%'); expect(text()).toContain('Στρογγυλοποίησα'); write('1', '9999'); show(); expect(text()).toContain('λίγο μεγαλύτερο από 0%'); write('9', '6'); show(); expect(text()).toContain('= 150%'); expect(text()).toContain('σύγκριση'); write('7', '7'); show(); expect(text()).toContain('= 100%'); write('0', '5'); show(); expect(text()).not.toContain('Συχνό'); write('3', '0'); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined();
  });

  test('percent of an amount', () => {
    click('Ποσοστό ποσότητας'); show(); expect(text()).toContain('0,55 · 140 = 77'); expect(text()).toContain('5,5 · 14 = 77'); expect(text()).toContain('140 : 55 ≈ 2,545'); write('10', '35'); show(); expect(text()).toContain('ήδη η απάντηση'); expect(text()).not.toContain('Συχνό'); write('7,25', '80'); show(); expect(text()).toContain('0,0725 · 80 = 5,8'); write('130', '50'); show(); expect(text()).toContain('1,3 · 50 = 65'); expect(text()).toContain('περισσότερο'); write('1000'); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined();
  });
});

describe('lesson g7-a5-1', () => {
  const lesson = content.lessonDetails['g7-a5-1'];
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
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|αρνητικ|περιοδικ|αναλογί|συντελεστή/i);
    expect(lesson.experienceVersion).toBe(2); expect(lesson.practiceQuestions).toHaveLength(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.id)).size).toBe(12); expect(new Set(lesson.practiceQuestions.map(q => q.skill)).size).toBe(12);
    const choices = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options);
    for (const q of choices) { expect(new Set(q.options).size).toBe(4); expect(q.options[q.correct]).toBeDefined(); }
    for (const q of lesson.practiceQuestions.filter(q => q.options)) q.optionFeedback.forEach((feedback, i) => expect(Boolean(feedback)).toBe(i !== q.correct));
    const positions = lesson.assessment.questions.map(q => q.correct);
    expect(positions).toHaveLength(6); expect(Math.max(...[0, 1, 2, 3].map(i => positions.filter(p => p === i).length))).toBeLessThanOrEqual(2);
    expect(lesson.theory).toHaveLength(9); expect(lesson.attention).toHaveLength(6); expect(lesson.solutions).toHaveLength(4);
    for (const level of ['A', 'B', 'C']) expect(lesson.worksheet[level]).toHaveLength(3);
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-a5-2']); expect(lesson.figures[0].caption).not.toContain('$');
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
    right('0{,}4', 28); right('με το $250', 2.5); right('43}{50', 0.86); right('45\\%$ του 80', 36); right('μπλούζα', 180 * 0.15); right('σαπούνια', 100); right('0{,}64$;', 0.64); right('των 45', 27); right('ίσος με το $20{,}5', 0.205); right('21}{30', 0.7); right('του 350', 84); right('τετράδια', 12); right('είναι 14.', 49);
    const typed = type => lesson.practiceQuestions.find(q => q.type === type); expect(N(typed('input').acceptedAnswers[0])).toBe(0.025 * 400); expect(N(typed('fill').acceptedAnswers[0]) * 0.25).toBe(9);
    for (const { left, right: answer } of typed('matching').pairs) expect(close(evaluate(left.slice(1, -1)), N(answer))).toBe(true);
    const biggest = lesson.assessment.questions.find(q => q.prompt.includes('μεγαλύτερος')).options.map(o => evaluate(o.slice(1, -1))); expect(biggest.indexOf(Math.max(...biggest))).toBe(0);
    expect(0.05 * 170).toBeCloseTo(8.5); expect(0.35 * 0.4 * 200).toBeCloseTo(28); expect(13 / 50).toBe(0.26); expect(0.62 * 150).toBeCloseTo(93); expect(0.1 * 300).toBeCloseTo(30);
  });
});
