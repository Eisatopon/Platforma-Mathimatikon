import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { ProblemsExplorer } from './ProblemsExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('problems explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<ProblemsExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const write = (...values) => values.forEach((value, i) => act(() => { const input = element.querySelectorAll('input')[i]; Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); }));
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  test('stories', () => {
    expect(text()).toBe(''); expect(element.textContent).toContain('Ξόδεψα 12 € και μου έμειναν 31 €'); show(); expect(text()).toContain('x − 12 = 31'); expect(text()).toContain('x = 31 + 12 = 43'); expect(text()).toContain('43 − 12 = 31'); expect(text()).toContain('Συχνό λάθος: 19 €');
    click('Πήρα δώρο'); expect(text()).toBe(''); show(); expect(text()).toContain('x = 52 − 15 = 37'); write('60', '52'); show(); expect(text()).toContain('Τα δεδομένα δεν ταιριάζουν'); write('52', '52'); show(); expect(text()).toContain('δεν είχα καθόλου χρήματα'); click('Ξόδεψα χρήματα'); write('3', '1'); show(); expect(element.textContent).toContain('μου έμεινε 1 €'); click('Άδειασε ένα μέρος'); show(); expect(text()).toContain('60 − x = 22,5'); expect(text()).toContain('= 37,5');
    click('Μοιράσαμε τα έξοδα'); show(); expect(text()).toContain('x : 4 = 13,5'); expect(text()).toContain('x = 13,5 · 4 = 54'); expect(text()).toContain('3,375 €'); write('4,5'); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined(); click('Ίδια κομμάτια'); show(); expect(text()).toContain('8x = 14'); expect(text()).toContain('= 1,75'); write('7', '10'); show(); expect(text()).toContain('περίπου 1,429 m'); expect(text()).toContain('δεν τελειώνει'); write('7', '0'); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined();
  });

  test('equal parts', () => {
    click('Ίσα μέρη'); expect(element.textContent).toContain('τριπλάσιες χάντρες από τη Χαρά'); show(); expect(text()).toContain('x + 3x = 56'); expect(text()).toContain('4x = 56'); expect(text()).toContain('η Χαρά έχει 14 χάντρες και η Νίκη 42 χάντρες'); expect(text()).toContain('Συχνό λάθος: 3x = 56');
    const field = () => element.querySelector('input[type="text"]'), total = value => act(() => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(field(), value); field().dispatchEvent(new Event('input', { bubbles: true })); });
    total('57'); show(); expect(text()).toContain('Οι χάντρες είναι ολόκληρες'); expect(text()).toContain('56 ή 60'); total('9999'); show(); expect(text()).toContain('Δοκίμασε σύνολο 9.996.'); total('4'); show(); expect(text()).toContain('έχει 1 χάντρα και η Νίκη 3 χάντρες');
  });

  test('does it make sense', () => {
    click('Έχει νόημα;'); show(); expect(text()).toContain('48x = 130'); expect(text()).toContain('≈ 2,708'); expect(text()).toContain('μένουν 34 χωρίς θέση'); expect(text()).toContain('χρειάζονται 3 λεωφορεία'); click('Κουτιά'); show(); expect(text()).toContain('περισσεύουν 34'); expect(text()).toContain('θα γεμίσουν 2 κουτιά'); click('Κορδέλα'); show(); expect(text()).toContain('περίπου 2,708 cm');
    click('Λεωφορεία'); write('50', '20'); show(); expect(text()).toContain('χρειάζεται 1 λεωφορείο'); write('50', '150'); show(); expect(text()).toContain('φυσικός αριθμός'); click('Κουτιά'); write('50', '20'); show(); expect(text()).toContain('δεν θα γεμίσει κανένα κουτί'); write('50', '51'); show(); expect(text()).toContain('Στο 1 γεμάτο κουτί'); expect(text()).toContain('περισσεύει 1');
  });
});

describe('lesson g7-a4-2', () => {
  const lesson = content.lessonDetails['g7-a4-2'];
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
    expect([lesson.plan.phases.reduce((n, p) => n + p.minutes, 0), lesson.minutes]).toEqual([45, 45]); expect(lesson.recap.nextLessonIds).toEqual(['g7-a4-3']); expect(lesson.figures[0].caption).not.toContain('$');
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
    right('x-6=17', 17 + 6); right('γραμματόσημα', 34 + 9); right('κατασκήνωση', 60 / 5); right('σανίδα', 300 - 85); right('0{,}6x=9', 9 / 0.6); right('άθροισμα 99', 99 / 11); right('240 σελίδες', 240 - 95); right('θερμοκρασία', 21 - 8); right('δεξαμενές', 450 / 9 * 8); right('μισός δρόμος', 0.75 * 2); right('άλμα', 3.4 + 0.25); right('βιβλίο κοστίζει 8', Math.floor(50 / 8));
    const typed = type => lesson.practiceQuestions.find(q => q.type === type); expect(N(typed('input').acceptedAnswers[0])).toBe(300 / 24); expect(N(typed('fill').acceptedAnswers[0])).toBe(9);
    expect(typed('matching').pairs.map(p => p.right)).toEqual(['x − 5 = 40', 'x + 5 = 40', '5x = 40', 'x : 5 = 40']);
    for (const [e, x] of Object.entries({ 'x-7=15': 22, 'x+3=20': 17, '4x=50': 12.5, 'x+2x=10{,}5': 3.5, 'x-4{,}5=8': 12.5, 'x+0{,}9=6{,}2': 5.3, 'x:14=25': 350, '4x=58': 14.5, 'x+5x=78': 13, '45-x=17{,}5': 27.5, '5{,}5x=27{,}5': 5, 'x+2x+3x=96': 16, '8x=60': 7.5, 'x:3=45': 135, '3x=42': 14, '16x=10': 0.625, '0{,}625x=1.000': 1600, '3x=7{,}2': 2.4, 'x+6x=21': 3 })) { expect({ e, ok: holds(e, x) }).toEqual({ e, ok: true }); expect(JSON.stringify(lesson).replace(/\\\\/g, '\\')).toContain(e); }
    expect(13 + 26 + 52).toBe(91); expect([12 + 12, 36 + 12]).toEqual([24, 48]); expect([12 + 36, 200 % 12, Math.floor(200 / 12)]).toEqual([48, 8, 16]); expect(60 % 8).toBe(4);
  });
});
