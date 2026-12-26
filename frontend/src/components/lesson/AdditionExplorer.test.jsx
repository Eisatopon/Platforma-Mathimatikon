import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { AdditionExplorer } from './AdditionExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('addition explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<AdditionExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const write = (...values) => values.forEach((value, i) => act(() => { const input = element.querySelectorAll('input')[i]; Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); }));
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));

  const times = (label, n) => { for (let i = 0; i < n; i++) click(label); };

  test('moving on the axis', () => {
    expect(element.textContent).toContain('−6 + 4'); expect(text()).toBe(''); click('Θετικό'); status('δεν ήταν σωστή', 'πηγαίνω 4 μονάδες δεξιά', 'Φτάνω στο −2', '6 − 4 = 2', '−6 + 4 = −2'); click('Αρνητικό'); status('Σωστή πρόβλεψη');
    const more = i => act(() => element.querySelectorAll('button[aria-label$="ένα περισσότερο"]')[i].click()); more(1); expect(text()).toBe(''); more(1); click('Μηδέν'); status('Σωστή πρόβλεψη', 'αντίθετοι', '−6 + 6 = 0'); show();
  });

  test('counters', () => {
    click('Μάρκες'); expect(button('Μέτρησε όσες έμειναν').disabled).toBe(true); times('Σβήσε ένα ζευγάρι + και −', 3); expect(button('Σβήσε ένα ζευγάρι + και −').disabled).toBe(true); status('Δεν υπάρχουν άλλα ζευγάρια'); click('Μέτρησε όσες έμειναν'); status('Έσβησες 3 ζευγάρια', '4 μάρκες −', '−7 + 3 = −4');
    times('Άλλο άθροισμα', 2); status('ίδιο πρόσημο'); click('Μέτρησε όσες έμειναν'); status('Υπάρχουν 8 μάρκες −', '−2 + (−6) = −8', '2 + 6 = 8'); click('Άλλο άθροισμα'); times('Σβήσε ένα ζευγάρι + και −', 5); click('Μέτρησε όσες έμειναν'); status('Δεν έμεινε καμία μάρκα', '5 + (−5) = 0');
  });

  test('pyramid', () => {
    click('Πυραμίδα'); expect(button('Έλεγξε').disabled).toBe(true); write('-1', '-2', '-3'); click('Έλεγξε'); status('Στο −3 + 5 ξανακοίταξε το πρόσημο'); write('-1', '2', '−3'); expect(text()).toBe(''); click('Έλεγξε'); status('Σωστά', 'κορυφή είναι το −1'); write('1,25'); expect(element.textContent).toContain('και ένα μετά'); expect(button('Έλεγξε').disabled).toBe(true);
    times('Άλλη πυραμίδα', 3); write('-2,'); expect(element.textContent).not.toContain('και ένα μετά'); write('-1', '-5', '-3'); click('Έλεγξε'); status('Σωστά'); show();
  });
});

describe('lesson g7-a7-3', () => {
  const lesson = content.lessonDetails['g7-a7-3'];
  const collect = value => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(collect) : []);
  const strings = collect(lesson);
  const formulas = value => collect(value).flatMap(text => [...text.matchAll(/\$([^$]+)\$/g)].map(m => m[1]));
  const code = source => source.replace(/\|\{?([^|]+?)\}?\|/g, 'Math.abs($1)').replace(/(\d)\.(?=\d{3})/g, '$1').replace(/\{,\}/g, '.').replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))').replace(/\\left|\\right|[{}]/g, '').replace(/\\%/g, '*0.01').replace(/([\dx])(?=[x(])/g, '$1*').replace(/\\cdot/g, '*').replace(/:/g, '/');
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
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|-\(-|\+-/i);
    expect(lesson.experienceVersion).toBe(2); expect(lesson.practiceQuestions).toHaveLength(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.id)).size).toBe(12); expect(new Set(lesson.practiceQuestions.map(q => q.skill)).size).toBe(12);
    const choices = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options);
    for (const q of choices) { expect(new Set(q.options).size).toBe(4); expect(q.options[q.correct]).toBeDefined(); }
    for (const q of lesson.practiceQuestions.filter(q => q.options)) q.optionFeedback.forEach((feedback, i) => expect(Boolean(feedback)).toBe(i !== q.correct));
    const positions = lesson.assessment.questions.map(q => q.correct);
    expect(positions).toHaveLength(6); expect(Math.max(...[0, 1, 2, 3].map(i => positions.filter(p => p === i).length))).toBeLessThanOrEqual(2);
    expect(lesson.theory).toHaveLength(9); expect(lesson.attention).toHaveLength(6); expect(lesson.solutions).toHaveLength(4);
    for (const level of ['A', 'B', 'C']) expect(lesson.worksheet[level]).toHaveLength(3);
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-a7-4']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  test('every relation between numbers is true', () => {
    let checked = 0; const wrong = [];
    for (const formula of formulas({ ...lesson, assessment: lesson.assessment.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]), diagnostic: lesson.diagnostic.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]) })) {
      const sides = formula.split('=').filter(side => side && !/^[a-z]$/.test(side));
      if (sides.length < 2 || /[abxyz]|square|[<>]/.test(sides.join('').replace(/\\(frac|cdot|begin|end|array)/g, ''))) continue;
      checked += 1; const v = sides.map(side => evaluate(side));
      if (!v.every(value => close(value, v[0]))) wrong.push(formula);
    }
    expect(wrong).toEqual(['-25+18=-43', '30+(-14)=44']); /* the mistakes to be found */ expect(checked).toBeGreaterThan(80);
  });

  test('answers of the problems are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const inner = s => s.match(/\$(.+?)\$/)[1], clean = s => s.replace(/\\left|\\right/g, ''), calc = s => evaluate(clean(s));
    for (const q of all.filter(q => q.options && /^Πόσο κάνει/.test(q.prompt))) { const v = calc(inner(q.prompt)); expect({ p: q.prompt, ok: q.options.map(o => close(calc(inner(o)), v)) }).toEqual({ p: q.prompt, ok: q.options.map((_, i) => i === q.correct) }); }
    expect(all.filter(q => /^Πόσο κάνει/.test(q.prompt))).toHaveLength(7);
    const only = (part, ok) => { const [q, ...rest] = all.filter(q => q.prompt.includes(part)); expect(rest).toEqual([]); expect(q.options.map(ok)).toEqual(q.options.map((_, i) => i === q.correct)); };
    only('θετικός αριθμός;', o => calc(inner(o)) > 0); only('ίσο με 0', o => close(calc(inner(o)), 0)); only('κάθε σωστή', o => Number(o.replace('−', '-')) === 50 - 28); only('Δύο αρνητικοί', o => calc(inner(o)) === -15 + 8); only('Αν $-', o => close(calc(inner(o)), 3 / 8)); only('μεγαλύτερος;', o => calc(inner(o)) === -0.85); only('4 μονάδες δεξιά', o => calc(inner(o)) === -3); only('απόλυτη τιμή;', o => calc(inner(o)) === -9);
    const typed = type => lesson.practiceQuestions.find(q => q.type === type); expect(Number(typed('input').acceptedAnswers[0])).toBe(-48 + 25 - 12 + 42); expect(Number(typed('fill').acceptedAnswers[0])).toBe(31 - 23); for (const { left, right } of typed('matching').pairs) expect(calc(inner(left))).toBe(Number(right.replace('−', '-')));
    const cards = [-8, -5, -1, 3, 6, 9], picks = n => (n === 0 ? [[]] : cards.flatMap((c, i) => picks(n - 1).filter(r => r.every(x => cards.indexOf(x) > i)).map(r => [c, ...r]))), sum = r => r.reduce((p, q) => p + q, 0);
    expect(picks(2).filter(r => sum(r) === -2)).toEqual([[-8, 6], [-5, 3]]); expect(picks(3).filter(r => sum(r) === 0)).toEqual([[-8, -1, 9], [-5, -1, 6]]); expect(sum(cards)).toBe(4);
  });
});
