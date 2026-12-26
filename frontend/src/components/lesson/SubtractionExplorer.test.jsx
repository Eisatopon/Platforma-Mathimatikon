import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { SubtractionExplorer } from './SubtractionExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('subtraction explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<SubtractionExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const write = (...values) => values.forEach((value, i) => act(() => { const input = element.querySelectorAll('input')[i]; Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); }));
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));

  const times = (label, n) => { for (let i = 0; i < n; i++) click(label); };

  test('moving on the axis', () => {
    expect(element.textContent).toContain('1 − (−4)'); expect(text()).toBe(''); click('Αριστερά'); status('δεν ήταν σωστή', 'πηγαίνω 4 μονάδες δεξιά', 'Φτάνω στο 5', '1 + 4 = 5', '1 − (−4) = 5'); click('Δεξιά'); status('Σωστή πρόβλεψη');
    const more = i => act(() => element.querySelectorAll('button[aria-label$="ένα περισσότερο"]')[i].click()); for (let i = 0; i < 4; i++) more(1); expect(text()).toBe(''); click('Θα μείνω εκεί'); status('Σωστή πρόβλεψη', 'μένω εκεί', '1 − 0 = 1'); more(1); click('Αριστερά'); status('Σωστή πρόβλεψη', 'πηγαίνω 1 μονάδα αριστερά', '1 − 1 = 0'); show();
  });

  test('taking counters away', () => {
    click('Μάρκες'); expect(button('Βάλε ένα ζευγάρι + και −').disabled).toBe(true); click('Βγάλε 2 μάρκες −'); status('Έμειναν 5 μάρκες −', '−7 − (−2) = −5', '−7 + 2 = −5');
    click('Άλλη αφαίρεση'); expect(text()).toBe(''); click('Βγάλε 6 μάρκες +'); status('Δεν φτάνουν', 'Έχεις 4 μάρκες + και θέλεις 6'); click('Βάλε ένα ζευγάρι + και −'); status('Έβαλες 1 ζευγάρι.', 'ακόμα τον αριθμό 4'); click('Βάλε ένα ζευγάρι + και −'); status('Έβαλες 2 ζευγάρια', 'Τώρα φτάνουν'); click('Βγάλε 6 μάρκες +'); status('Έμειναν 2 μάρκες −', '4 − 6 = −2');
    click('Άλλη αφαίρεση'); click('Βγάλε 3 μάρκες −'); status('Δεν έχεις καμία μάρκα −'); times('Βάλε ένα ζευγάρι + και −', 3); click('Βγάλε 3 μάρκες −'); status('Έμειναν 5 μάρκες +', '2 − (−3) = 5'); times('Άλλη αφαίρεση', 2); click('Βγάλε 5 μάρκες −'); status('Έχεις 1 μάρκα −'); click('Άλλη αφαίρεση'); click('Βγάλε 5 μάρκες +'); status('Δεν έμεινε καμία μάρκα', '5 − 5 = 0'); show();
  });

  test('removing parentheses', () => {
    click('Βγάλε τις παρενθέσεις'); expect(button('Έλεγξε').disabled).toBe(true); const turn = (n, k = 1) => { for (let i = 0; i < k; i++) act(() => element.querySelector(`button[aria-label^="Πρόσημο του ${n}:"]`).click()); };
    turn(2); turn(5); click('Έλεγξε'); status('Όχι ακόμη', 'μόνο το πρώτο πρόσημο'); turn(5); expect(text()).toBe(''); click('Έλεγξε'); status('Σωστά', '8 + 2 − 5 = 5', '8 − 3 = 5'); click('Άλλη παράσταση'); expect(button('Έλεγξε').disabled).toBe(true); turn(4); turn(9); click('Έλεγξε'); status('μπροστά είναι +'); turn(9); click('Έλεγξε'); status('−6 + 4 − 9 = −11', '−6 + (−5) = −11'); show();
  });
});

describe('lesson g7-a7-4', () => {
  const lesson = content.lessonDetails['g7-a7-4'];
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
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|\+-|--/i);
    expect(lesson.experienceVersion).toBe(2); expect(lesson.practiceQuestions).toHaveLength(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.id)).size).toBe(12); expect(new Set(lesson.practiceQuestions.map(q => q.skill)).size).toBe(12);
    const choices = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options);
    for (const q of choices) { expect(new Set(q.options).size).toBe(4); expect(q.options[q.correct]).toBeDefined(); }
    for (const q of lesson.practiceQuestions.filter(q => q.options)) q.optionFeedback.forEach((feedback, i) => expect(Boolean(feedback)).toBe(i !== q.correct));
    const positions = lesson.assessment.questions.map(q => q.correct);
    expect(positions).toHaveLength(6); expect(Math.max(...[0, 1, 2, 3].map(i => positions.filter(p => p === i).length))).toBeLessThanOrEqual(2);
    expect(lesson.theory).toHaveLength(9); expect(lesson.attention).toHaveLength(6); expect(lesson.solutions).toHaveLength(4);
    for (const level of ['A', 'B', 'C']) expect(lesson.worksheet[level]).toHaveLength(3);
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-a7-5']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  test('every relation between numbers is true', () => {
    let checked = 0; const wrong = [];
    for (const formula of formulas({ ...lesson, assessment: lesson.assessment.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]), diagnostic: lesson.diagnostic.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]) })) {
      const sides = formula.split('=').filter(side => side && !/^[a-z]$/.test(side));
      if (sides.length < 2 || /[abxyz]|square|[<>]/.test(sides.join('').replace(/\\(frac|cdot|begin|end|array)/g, ''))) continue;
      checked += 1; const v = sides.map(side => evaluate(side));
      if (!v.every(value => close(value, v[0]))) wrong.push(formula);
    }
    expect(wrong).toEqual(['20-(-6+11)=20+6+11=37', '7-(4-6)=7-4-6=-3']); /* the mistakes to be found */ expect(checked).toBeGreaterThan(80);
  });

  test('answers of the problems are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const inner = s => s.match(/\$(.+?)\$/)[1], calc = s => evaluate(s), num = o => Number(o.replace('−', '-'));
    for (const q of all.filter(q => q.options && /^Πόσο κάνει/.test(q.prompt))) { const v = calc(inner(q.prompt)); expect({ p: q.prompt, ok: q.options.map(o => close(calc(inner(o)), v)) }).toEqual({ p: q.prompt, ok: q.options.map((_, i) => i === q.correct) }); }
    expect(all.filter(q => /^Πόσο κάνει/.test(q.prompt))).toHaveLength(7);
    const only = (part, ok) => { const [q, ...rest] = all.filter(q => q.prompt.includes(part)); expect(rest).toEqual([]); expect(q.options.map(ok)).toEqual(q.options.map((_, i) => i === q.correct)); };
    only('λείπει στο $12', o => 12 + calc(inner(o)) === 5); only('Ο αντίθετος ενός', o => calc(inner(o)) === -3.1); only('Ποια πρόσθεση', o => calc(inner(o)) === -14); only('αρνητικός αριθμός;', o => calc(inner(o)) < 0); only('Αντώνης', o => num(o) === 20 + 15); only('Από ποιον αριθμό', o => calc(inner(o)) + 6 === -1); only('Ναταλίας', o => close(calc(inner(o)), -2.5 + 1.75)); only('ποιο άθροισμα', o => calc(inner(o)) === -4);
    const letters = (s, a, b, c = 0) => Function('a', 'b', 'c', 'x', `return ${s.replace(/−/g, '-')};`)(a, b, c, a), same = (s, t) => [[3, 7, 20], [-4, 11, 1.5], [8, -5, -31]].every(v => close(letters(s, ...v), letters(t, ...v)));
    only('$9-(x-2)$', o => same(inner(o), '9-(x-2)')); only('$-(a-5)', o => same(inner(o), '-(a-5)+(3-b)'));
    const typed = type => lesson.practiceQuestions.find(q => q.type === type), { pairs } = typed('matching'); expect(Number(typed('input').acceptedAnswers[0])).toBe(-16 + 30 - 5); expect(Number(typed('fill').acceptedAnswers[0])).toBe(4 + 11);
    for (const { left } of pairs) expect(pairs.filter(p => same(inner(left), p.right)).map(p => p.left)).toEqual([left]);
    const signs = Array.from({ length: 32 }, (_, m) => [2, 3, 4, 5, 6].reduce((s, n, i) => s + ((m >> i) & 1 ? n : -n), 1)); expect(Math.min(...signs)).toBe(-19); expect(signs.filter(s => s === -7)).toHaveLength(2); expect(signs).not.toContain(0);
for (const s of ['1-(2-(3-(4-5)))', '1-(2-(3-(4-(5-6))))']) expect(calc(s)).toBe(s.includes('6') ? -3 : 3); expect(same('a-(b-(c-x))', 'a-b+c-x')).toBe(true); expect(12 - (10 + 5)).toBe(-3);
  });
});
