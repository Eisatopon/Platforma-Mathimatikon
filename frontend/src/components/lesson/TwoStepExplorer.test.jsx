import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { TwoStepExplorer } from './TwoStepExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('two step explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<TwoStepExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const write = (...values) => values.forEach((value, i) => act(() => { const input = element.querySelectorAll('input')[i]; Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); }));
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  test('machine', () => {
    expect(text()).toBe(''); show(); expect(text()).toContain('8x = 53 − 5 = 48'); expect(text()).toContain('x = 48 : 8 = 6'); expect(text()).toContain('8 · 6 + 5 = 53'); expect(text()).toContain('Συχνό λάθος: x = 1,625'); write('3', '7', '26'); expect(text()).toBe(''); show(); expect(text()).toContain('≈ 6,333'); expect(text()).toContain('Ακριβής λύση είναι το κλάσμα'); write('3', '7', '5'); show(); expect(text()).toContain('το άθροισμα 5 είναι μικρότερο'); write('0'); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined();
    click('αx − β = γ'); show(); expect(text()).toContain('7x = 40 + 9 = 49'); expect(text()).toContain('7 · 7 − 9 = 40'); click('x : α + β = γ'); show(); expect(text()).toContain('x = 6 · 4 = 24'); expect(text()).toContain('24 : 4 + 3 = 9'); expect(text()).toContain('x = 33'); click('x : α − β = γ'); show(); expect(text()).toContain('x = 7 · 8 = 56'); write('1,01', '0,01', '9999'); show(); expect(text()).not.toContain('Συχνό'); write('1', '3', '5'); show(); expect(text()).not.toContain('1x');
  });

  test('unequal amounts', () => {
    click('Κατά τόσο περισσότερα'); show(); expect(text()).toContain('2x + 12 = 50'); expect(text()).toContain('x = 38 : 2 = 19'); expect(text()).toContain('31 − 19 = 12'); expect(text()).toContain('25 € ο καθένας'); write('12', '12'); show(); expect(text()).toContain('δεν έχει καθόλου χρήματα'); expect(text()).not.toContain('δεν ταιριάζουν'); write('10', '12'); show(); expect(text()).toContain('Δεν γίνεται'); write('10,01', '5'); show(); expect(text()).toContain('δεν υπάρχει μισό λεπτό');
  });

  test('consecutive numbers', () => {
    click('Διαδοχικοί'); show(); expect(text()).toContain('4x + 12 = 52'); expect(text()).toContain('10 + 12 + 14 + 16 = 52'); click('Περιττοί'); show(); expect(text()).toContain('Το 10 δεν είναι περιττός'); expect(text()).toContain('48 ή 56');
    const sum = value => act(() => { const field = element.querySelector('input[type="text"]'); Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(field, value); field.dispatchEvent(new Event('input', { bubbles: true })); });
    sum('54'); show(); expect(text()).toContain('δεν είναι φυσικός'); sum('4'); show(); expect(text()).toContain('Το 4 είναι μικρότερο από το 12'); expect(text()).toContain('που γίνεται είναι 16'); click('Φυσικοί'); sum('54'); show(); expect(text()).toContain('12 + 13 + 14 + 15 = 54');
  });
});

describe('lesson g7-a4-3', () => {
  const lesson = content.lessonDetails['g7-a4-3'];
  const collect = value => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(collect) : []);
  const strings = collect(lesson);
  const formulas = value => collect(value).flatMap(text => [...text.matchAll(/\$([^$]+)\$/g)].map(m => m[1]));
  const code = source => source.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))').replace(/(\d)\.(?=\d{3})/g, '$1').replace(/\{,\}/g, '.').replace(/([\dx])(?=[x(])/g, '$1*').replace(/\\cdot/g, '*').replace(/:/g, '/');
  const evaluate = (source, x) => Function('x', `"use strict"; return (${code(source)});`)(x);
  const close = (p, q) => Math.abs(p - q) < 1e-9;
  const holds = (equation, x) => { const [left, right] = equation.split('='); return close(evaluate(left, x), evaluate(right, x)); };
  const N = text => Number(text.replace(/\./g, '').replace(',', '.'));

  test('formulae typeset; structure, ids and timing are valid', () => {
    for (const value of strings) {
      expect(value.split('$').length % 2).toBe(1);
      for (const [, formula] of value.matchAll(/\$([^$]+)\$/g)) { expect(() => katex.renderToString(formula, { throwOnError: true })).not.toThrow(); expect(formula).not.toMatch(/[Α-Ωα-ω]|\d,\d/); }
    }
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|αρνητικ|ποσοστ|%|περιοδικ|αναλογί/i);
    expect(lesson.experienceVersion).toBe(2); expect(lesson.practiceQuestions).toHaveLength(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.id)).size).toBe(12); expect(new Set(lesson.practiceQuestions.map(q => q.skill)).size).toBe(12);
    const choices = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options);
    for (const q of choices) { expect(new Set(q.options).size).toBe(4); expect(q.options[q.correct]).toBeDefined(); }
    for (const q of lesson.practiceQuestions.filter(q => q.options)) q.optionFeedback.forEach((feedback, i) => expect(Boolean(feedback)).toBe(i !== q.correct));
    const positions = lesson.assessment.questions.map(q => q.correct);
    expect(positions).toHaveLength(6); expect(Math.max(...[0, 1, 2, 3].map(i => positions.filter(p => p === i).length))).toBeLessThanOrEqual(2);
    expect(lesson.theory).toHaveLength(9); expect(lesson.attention).toHaveLength(6); expect(lesson.solutions).toHaveLength(4);
    for (const level of ['A', 'B', 'C']) expect(lesson.worksheet[level]).toHaveLength(3);
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-a5-1']); expect(lesson.figures[0].caption).not.toContain('$');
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
    right('x+9=31', 22); right('7 cm και πλάτος 4', 22); right('4x+8=60', 13); right('8x-16=40', 7); right('περίμετρο 40', (40 - 12) / 4); right('άρτιοι αριθμοί έχουν', 42); right('πάρκινγκ', 6); right('Μίνα', 13); right('7x+9=65', 8); right('4x-10=26', 9); right('άθροισμα 93', 32); right('φούστα', 12); right('τρίγωνο', 8); right('κουπόνι', 11);
    const typed = type => lesson.practiceQuestions.find(q => q.type === type); expect(N(typed('input').acceptedAnswers[0])).toBe((20 - 8) * 3); expect(N(typed('fill').acceptedAnswers[0])).toBe(5 + 9);
    for (const { left, right: answer } of typed('matching').pairs) expect(holds(left.slice(1, -1), N(answer))).toBe(true);
    for (const [e, x] of Object.entries({ '2x+3=17': 7, '5x-4=26': 6, 'x:4+6=11': 20, '3x+8=29': 7, '6x-5=31': 6, '2x+1{,}4=9': 3.8, 'x:5-2=7': 45, '0{,}2x+3=9{,}4': 32, '5x+10=130': 24, '3x+4{,}5=37{,}5': 11, 'x+(x+4)+(x+3)=82': 25, '3x+5=41': 12, '2x+1=50': 24.5, '0{,}1x+6=10': 40, '0{,}25x=10': 40, '0{,}1x+6=13': 70, '7x-3=32': 5, '2x+11=45': 17, '4x+9=37 ': 7, '5x+20=60': 8, '4x+16=72': 14, '0{,}9x+3{,}2=11{,}3': 9, '3x+6=24': 6, '6x+7=55': 8, '3x-6=27': 11, 'x+(x+8{,}5)=47{,}5': 19.5, '3x+5=26': 7 })) { expect({ e, ok: holds(e.trim(), x) }).toEqual({ e, ok: true }); expect(JSON.stringify(lesson)).toContain(e.trim()); }
    expect(1.5 * 6 + 4).toBe(13); expect(13 / 0.25).toBe(52); expect(7 * 4 + 13 * 2).toBe(54); expect(11 + 11 + 15.5).toBe(37.5); expect(7 + 13).toBe(20);
    for (const x of [1, 2.5, 7]) { expect(x + x + 1 + x + 7 + x + 8).toBe(4 * x + 16); expect((2 * x + 10) / 2 - x).toBe(5); expect(x + (x + 2) + (x + 4)).toBe(3 * x + 6); }
  });
});
