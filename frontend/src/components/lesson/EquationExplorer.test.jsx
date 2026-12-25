import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { EquationExplorer } from './EquationExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('equation explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<EquationExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const write = (...values) => values.forEach((value, i) => act(() => { const input = element.querySelectorAll('input')[i]; Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); }));
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  test('trying a value', () => {
    expect(text()).toBe(''); show(); expect(text()).toContain('10 + 8,5 = 18,5'); expect(text()).toContain('Το 10 δεν είναι λύση'); expect(text()).toContain('δοκίμασε μεγαλύτερο'); write('8,5', '21', '12,5'); expect(text()).toBe(''); show(); expect(text()).toContain('Το 12,5 είναι λύση');
    click('α − x = β'); write('20', '8', '15'); show(); expect(text()).toContain('20 − 15 = 5'); expect(text()).toContain('δοκίμασε μικρότερο'); write('20', '8', '30'); show(); expect(text()).toContain('δεν αφαιρούμε μεγαλύτερο αριθμό από μικρότερο. Άρα το 30 δεν είναι λύση. Δοκίμασε αριθμό το πολύ ίσο με 20');
    click('α : x = β'); write('20', '8', '0'); show(); expect(text()).toContain('διαίρεση με το 0 δεν γίνεται'); write('20', '8', '3'); show(); expect(text()).toContain('20 : 3 ≈ 6,667'); expect(text()).toContain('στρογγυλοποιημένο'); write('10', '3,333', '3'); show(); expect(text()).toContain('μοιάζουν ίδιοι'); click('α · x = β'); write('0', '5', '3'); show(); expect(text()).toContain('0 · 3 = 0'); expect(text()).not.toContain('πλησιάσεις'); write('α'); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined();
  });

  test('solving', () => {
    click('Βρες τη λύση'); show(); expect(text()).toContain('x = 21 − 8,5 = 12,5'); expect(text()).toContain('12,5 + 8,5 = 21'); expect(text()).toContain('Συχνό λάθος: x = 29,5. Αυτό βγαίνει, αν προσθέσεις αντί να αφαιρέσεις'); write('30', '4'); show(); expect(text()).toContain('το 4 είναι μικρότερο από το 30');
    click('α − x = β'); write('30', '12'); show(); expect(text()).toContain('x = 30 − 12 = 18'); expect(text()).toContain('x = 42'); expect(text()).toContain('δεν γίνεται'); click('α · x = β'); show(); expect(text()).toContain('x = 18 : 4 = 4,5'); write('30', '12'); show(); expect(text()).toContain('30x = 12'); expect(text()).toContain('x = 12 : 30 = 0,4'); write('3', '10'); show(); expect(text()).toContain('≈ 3,333'); expect(text()).toContain('Ακριβής λύση είναι το κλάσμα'); write('0', '10'); show(); expect(text()).toContain('αδύνατη'); write('0', '0'); show(); expect(text()).toContain('άπειρες λύσεις');
    click('x : α = β'); write('0', '5'); show(); expect(text()).toContain('δεν έχει νόημα'); write('4', '5'); show(); expect(text()).toContain('x = 5 · 4 = 20'); click('α : x = β'); write('60', '5'); show(); expect(text()).toContain('x = 60 : 5 = 12'); write('6', '0'); show(); expect(text()).toContain('αδύνατη'); click('x − α = β'); write('9', '14'); show(); expect(text()).toContain('x = 14 + 9 = 23'); expect(text()).toContain('x = 5');
  });

  test('from words to an equation', () => {
    click('Από λόγια σε εξίσωση'); show(); expect(text()).toContain('x + 8,5 = 21'); expect(text()).not.toContain('Συχνό λάθος'); click('α − x = β'); write('50', '17'); show(); expect(element.textContent).toContain('Τον αφαιρώ από το 50 και βρίσκω 17'); expect(text()).toContain('50 − x = 17'); expect(text()).toContain('Συχνό λάθος: x − 50 = 17'); write('0', '5'); show(); expect(text()).toContain('Κανένας από τους αριθμούς'); click('x : α = β'); write('0', '5'); show(); expect(text()).toContain('δεν έχει νόημα'); expect(text()).not.toContain('Συχνό λάθος'); write('4', '5'); show(); expect(text()).toContain('Στη διαίρεση η σειρά'); click('α · x = β'); write('50', '1250000'); show(); expect(text()).toContain('50x = 1.250.000'); expect(text()).toContain('Το 50x σημαίνει 50 επί x');
  });
});

describe('lesson g7-a4-1', () => {
  const lesson = content.lessonDetails['g7-a4-1'];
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
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0);
    expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-a4-2']); expect(lesson.figures[0].caption).not.toContain('$');
  });

  test('every relation between numbers is true', () => {
    let checked = 0; const wrong = [];
    for (const formula of formulas({ ...lesson, diagnostic: lesson.diagnostic.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]) })) {
      const sides = formula.split('=').filter(side => side !== 'x');
      if (sides.length < 2 || /x|square|>/.test(sides.join(''))) continue;
      checked += 1; const v = sides.map(side => evaluate(side));
      if (!v.every(value => close(value, v[0]))) wrong.push(formula);
    }
    expect(wrong).toEqual([]); expect(checked).toBeGreaterThan(60);
  });

  test('every equation has the stated solution and no equation comes twice', () => {
    const prompts = [...['A', 'B', 'C'].flatMap(level => lesson.worksheet[level]), ...lesson.plan.exitTicket, ...[...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].flatMap(q => [q.prompt, ...(q.pairs || []).map(p => p.left)])];
    const known = { 'x+17=22': 5, '9x=54': 6, '23-x=19': 4, 'x+28=75': 47, 'x-16=35': 51, '8x=104': 13, 'x:7=11': 77, '41-x=26': 15, '96:x=6': 16, 'x+2{,}7=9': 6.3, '5x=12': 2.4, '10-x=2{,}3': 7.7, '52:x=8': 6.5, '4x+3=39': 9, '2x+1=15': 7, '63-x=25': 38, '15x=6': 0.4, 'x:9=4{,}5': 40.5, 'x-2{,}8=4{,}6': 7.4, '84:x=12': 7, 'x+3=24': 21, 'x-3=24': 27, '3x=24': 8, 'x:3=24': 72, 'x-37=18': 55, 'x+46=83': 37, '3-x=0{,}4': 2.6, '12x=30': 2.5, 'x:0{,}2=6': 1.2 };
    for (const [equation, x] of Object.entries(known)) expect({ equation, ok: holds(equation, x) }).toEqual({ equation, ok: true });
    const seen = formulas(prompts).filter(f => /x/.test(f) && /=/.test(f) && !/^x=|square/.test(f)), free = ['x-x=0', 'x+1=x', 'x:x=1', 'x:6=18'];
    expect(seen.filter(f => !(f in known) && !free.includes(f))).toEqual([]); expect(seen.length).toBe(new Set(seen).size);
    const solved = formulas([lesson.theory, lesson.example, lesson.attention, lesson.guidedPractice]); expect(seen.filter(f => solved.includes(f))).toEqual([]);
    for (const q of [...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options && /λύση της \$/.test(q.prompt))) { const equation = q.prompt.match(/λύση της \$([^$]+)\$/)[1]; expect(q.options.map(o => holds(equation, N(o)))).toEqual(q.options.map((_, i) => i === q.correct)); }
    for (const { left, right } of lesson.practiceQuestions.find(q => q.type === 'matching').pairs) expect(holds(left.slice(1, -1), N(right))).toBe(true);
    const eight = lesson.assessment.questions[5]; expect(eight.options.map(o => holds(o.slice(1, -1), 8))).toEqual(eight.options.map((_, i) => i === eight.correct));
    const typed = type => lesson.practiceQuestions.find(q => q.type === type).acceptedAnswers[0]; expect(N(typed('input'))).toBe(7.4); expect(12 + N(typed('fill'))).toBe(31);
    expect([0, 1, 2, 3, 4, 5, 6].filter(x => x * (6 - x) === 8)).toEqual([2, 4]); expect(6 / 0.4).toBe(15); expect(holds('x+\\frac{3}{4}=2', 1.25)).toBe(true); expect(holds('x:8=\\frac{3}{2}', 12)).toBe(true); expect(holds('0{,}8x=1{,}2', 1.5)).toBe(true); for (const e of ['x+1=3{,}5', '6-x=3{,}5', '4x=10', 'x:5=0{,}5']) expect(holds(e, 2.5)).toBe(true);
  });
});
