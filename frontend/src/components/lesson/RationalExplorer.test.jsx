import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { RationalExplorer } from './RationalExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('rational explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<RationalExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const write = (...values) => values.forEach((value, i) => act(() => { const input = element.querySelectorAll('input')[i]; Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); }));
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));

  const times = (label, n) => { for (let i = 0; i < n; i++) click(label); };

  test('placing on the axis', () => {
    click('Έλεγξε'); status('ακόμη στο 0'); times('1 δεξιά', 3); expect(text()).toBe(''); click('Έλεγξε'); status('στην άλλη πλευρά'); times('1 αριστερά', 5); click('Έλεγξε'); status('Μέτρησε ξανά'); click('1 αριστερά'); click('Έλεγξε'); status('Σωστά', '3 μονάδες αριστερά'); expect(text()).not.toContain('ανάμεσα');
    click('Άλλος αριθμός'); click('Άλλος αριθμός'); expect(element.textContent).toContain('−1,5'); times('0,25 αριστερά', 2); click('Έλεγξε'); status('γύρισες προς το 0'); times('0,25 αριστερά', 4); click('Έλεγξε'); status('Σωστά', 'ανάμεσα στο −2 και στο −1'); click('Άλλος αριθμός'); times('0,25 δεξιά', 3); click('Έλεγξε'); status('= 0,75', 'ανάμεσα στο 0 και στο 1'); click('Άλλος αριθμός'); click('0,25 αριστερά'); click('Έλεγξε'); status('= −0,25', 'ανάμεσα στο −1 και στο 0'); times('1 αριστερά', 9); expect(element.querySelector('svg').getAttribute('aria-label')).toContain('στο −5');
  });

  test('reading the axis', () => {
    click('Διάβασε τον άξονα'); expect(button('Έλεγξε').disabled).toBe(true); write('4'); expect(button('Έλεγξε').disabled).toBe(true); click('+ θετικός'); click('Έλεγξε'); status('σε ποια πλευρά'); click('− αρνητικός'); expect(text()).toBe(''); click('Έλεγξε'); status('Σωστά', 'είναι −4'); click('Άλλος άξονας'); write('3'); click('+ θετικός'); click('Έλεγξε'); status('Έλεγξε και το πρόσημο'); click('− αρνητικός'); click('Έλεγξε'); status('Μέτρησες σωστά 3 διαστήματα'); expect(text()).not.toContain('Έλεγξε και το πρόσημο'); write('1,5'); click('Έλεγξε'); status('3 · 0,5 = 1,5', 'είναι −1,5'); write('7'); click('Έλεγξε'); status('Βρες πόσο αξίζει');
  });

  test('quadrants', () => {
    click('Τεταρτημόρια'); click('Έλεγξε'); status('ακόμη στο O'); times('Δεξιά', 1); times('Πάνω', 4); click('Έλεγξε'); status('πρόσημο της τετμημένης'); times('Αριστερά', 2); click('Έλεγξε'); status('Σωστά', '1 μονάδα αριστερά και 4 μονάδες πάνω', '(−, +)', '2ο τεταρτημόριο'); times('Άλλο σημείο', 3); expect(element.textContent).toContain('(0, −4)'); times('Κάτω', 4); click('Έλεγξε'); status('δεν πήγες ούτε δεξιά ούτε αριστερά. Πήγες 4 μονάδες κάτω.', 'κατακόρυφο', 'κανένα τεταρτημόριο'); times('Άλλο σημείο', 2); times('Αριστερά', 2); click('Έλεγξε'); status('πήγες 2 μονάδες αριστερά. Δεν πήγες ούτε πάνω ούτε κάτω.', 'οριζόντιο');
  });
});

describe('lesson g7-a7-1', () => {
  const lesson = content.lessonDetails['g7-a7-1'];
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
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|απόλυτη τιμή|αντίθετοι αριθμοί/i);
    expect(lesson.experienceVersion).toBe(2); expect(lesson.practiceQuestions).toHaveLength(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.id)).size).toBe(12); expect(new Set(lesson.practiceQuestions.map(q => q.skill)).size).toBe(12);
    const choices = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options);
    for (const q of choices) { expect(new Set(q.options).size).toBe(4); expect(q.options[q.correct]).toBeDefined(); }
    for (const q of lesson.practiceQuestions.filter(q => q.options)) q.optionFeedback.forEach((feedback, i) => expect(Boolean(feedback)).toBe(i !== q.correct));
    const positions = lesson.assessment.questions.map(q => q.correct);
    expect(positions).toHaveLength(6); expect(Math.max(...[0, 1, 2, 3].map(i => positions.filter(p => p === i).length))).toBeLessThanOrEqual(2);
    expect(lesson.theory).toHaveLength(9); expect(lesson.attention).toHaveLength(6); expect(lesson.solutions).toHaveLength(4);
    for (const level of ['A', 'B', 'C']) expect(lesson.worksheet[level]).toHaveLength(3);
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-a7-2']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  test('every relation between numbers is true', () => {
    let checked = 0; const wrong = [];
    for (const formula of formulas({ ...lesson, diagnostic: lesson.diagnostic.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]) })) {
      const sides = formula.split('=').filter(side => side && !/^[a-z]$/.test(side));
      if (sides.length < 2 || /[axyz]|square|>/.test(sides.join('').replace(/\\(frac|cdot|begin|end|array)/g, ''))) continue;
      checked += 1; const v = sides.map(side => evaluate(side));
      if (!v.every(value => close(value, v[0]))) wrong.push(formula);
    }
    expect(wrong).toEqual([]); expect(checked).toBeGreaterThan(20);
  });

  test('answers of the problems are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const pick = part => { const found = all.filter(q => q.prompt.includes(part)); expect({ part, n: found.length }).toEqual({ part, n: 1 }); return found[0]; };
    const only = (part, test) => { const q = pick(part); expect({ part, ok: q.options.map(test) }).toEqual({ part, ok: q.options.map((_, i) => i === q.correct) }); };
    const value = o => evaluate((o.match(/\$(.+?)\$/) || [0, o.replace(',', '{,}')])[1]), numbers = o => o.match(/-?[\d{},]*\d/g).map(v => Number(v.replace('{,}', '.'))), right = (part, answer) => only(part, o => close(value(o), answer));
    right('$\\frac{3}{4}$;', 0.75); right('10 ίσα μέρη. Από', 2.7); right('11 μονάδες αριστερά', -4 + 11); right('$x=5$', 7.5); right('Ο Πάνος', 18 - 30); right('καταψύκτης', -13); right('$0{,}3$ μονάδες', -1.7); right('άλλα 3 σημάδια', -30);
    only('ρολόι της κουζίνας', o => { const [a, b] = numbers(o); return a === 4 && b === -10; }); only('$-5{,}3$', o => { const [a, b] = numbers(o); return a < -5.3 && b > -5.3 && b - a === 1; }); only('ετερόσημοι', o => { const [a, b] = numbers(o); return a * b < 0; });
    only('δεν είναι φυσικός', o => Number.isInteger(value(o)) && value(o) < 0); only('δεν είναι ακέραιος', o => !Number.isInteger(value(o))); only('πιο κοντά στο', o => Math.abs(value(o)) === 1.2); only('βρίσκεται στο 3ο', o => { const [x, y] = o.match(/-?\d+/g).map(Number); return x < 0 && y < 0; }); only('4 μονάδες κάτω', o => o === '$(-3,\\ -3)$');
    const typed = type => lesson.practiceQuestions.find(q => q.type === type); expect(N(typed('input').acceptedAnswers[0])).toBe(9.5); expect(N(typed('fill').acceptedAnswers[0])).toBe(4.5);
  });
});
