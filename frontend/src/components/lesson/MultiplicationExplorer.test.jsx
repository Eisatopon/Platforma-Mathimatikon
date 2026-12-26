import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { MultiplicationExplorer } from './MultiplicationExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('multiplication explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<MultiplicationExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const write = (...values) => values.forEach((value, i) => act(() => { const input = element.querySelectorAll('input')[i]; Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); }));
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));

  const times = (label, n) => { for (let i = 0; i < n; i++) click(label); };

  test('motion and time', () => {
    const more = (i, n = 1) => { for (let k = 0; k < n; k++) act(() => element.querySelectorAll('button[aria-label$="ένα περισσότερο"]')[i].click()); }, less = (i, n = 1) => { for (let k = 0; k < n; k++) act(() => element.querySelectorAll('button[aria-label$="ένα λιγότερο"]')[i].click()); };
    expect(element.textContent).toContain('κινείται προς τα αριστερά, 3 μονάδες κάθε δευτερόλεπτο'); expect(text()).toBe(''); click('Δεξιά από το 0'); status('δεν ήταν σωστή', 'θα βρίσκεται στο −6', '2 · (−3) = −6', 'ετερόσημοι'); less(1, 4); expect(text()).toBe(''); expect(element.textContent).toContain('Πού βρισκόταν πριν από 2 δευτερόλεπτα;');
    click('Δεξιά από το 0'); status('Σωστή πρόβλεψη', 'βρισκόταν στο 6', '(−2) · (−3) = 6', 'ομόσημοι'); more(1, 2); click('Στο 0'); status('Σωστή πρόβλεψη', 'βρίσκεται ακόμη στο 0', '0 · (−3) = 0'); more(0, 3); more(1); click('Στο 0'); status('Σωστή πρόβλεψη', 'πάντα στο 0'); show();
  });

  test('sign of a product with many factors', () => {
    click('Πρόσημο γινομένου'); click('Θετικό'); status('Σωστή πρόβλεψη', 'Οι αρνητικοί παράγοντες είναι 2', 'άρτιος', 'είναι 24'); act(() => element.querySelector('button[aria-label^="Παράγοντας 4"]').click()); expect(text()).toBe(''); click('Αρνητικό'); status('Σωστή πρόβλεψη', '3 είναι περιττός', '−24');
    times('Άλλο γινόμενο', 2); click('Θετικό'); status('δεν ήταν σωστή', 'Ένας παράγοντας είναι 0'); click('Μηδέν'); status('Σωστή πρόβλεψη'); show();
  });

  test('two numbers from their product and sum', () => {
    click('Γινόμενο και άθροισμα'); expect(button('Έλεγξε').disabled).toBe(true); write('4', '3'); click('Έλεγξε'); status('Όχι ακόμη', 'γινόμενο 12 και άθροισμα 7'); write('-4', '3'); expect(text()).toBe(''); click('Έλεγξε'); status('αλλάξεις τα πρόσημα'); write('4', '−3'); click('Έλεγξε'); status('Σωστά', '4 · (−3) = −12', '4 + (−3) = 1'); write('2,5'); expect(element.textContent).toContain('Γράψε ακέραιους'); click('Άλλος γρίφος'); expect(element.textContent).toContain('−7'); show();
  });
});

describe('lesson g7-a7-5', () => {
  const lesson = content.lessonDetails['g7-a7-5'];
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
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|\\+-|--|cdot *-/i);
    expect(lesson.experienceVersion).toBe(2); expect(lesson.practiceQuestions).toHaveLength(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.id)).size).toBe(12); expect(new Set(lesson.practiceQuestions.map(q => q.skill)).size).toBe(12);
    const choices = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options);
    for (const q of choices) { expect(new Set(q.options).size).toBe(4); expect(q.options[q.correct]).toBeDefined(); }
    for (const q of lesson.practiceQuestions.filter(q => q.options)) q.optionFeedback.forEach((feedback, i) => expect(Boolean(feedback)).toBe(i !== q.correct));
    const positions = lesson.assessment.questions.map(q => q.correct);
    expect(positions).toHaveLength(6); expect(Math.max(...[0, 1, 2, 3].map(i => positions.filter(p => p === i).length))).toBeLessThanOrEqual(2);
    expect(lesson.theory).toHaveLength(9); expect(lesson.attention).toHaveLength(6); expect(lesson.solutions).toHaveLength(4);
    for (const level of ['A', 'B', 'C']) expect(lesson.worksheet[level]).toHaveLength(3);
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-a7-6']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  test('every relation between numbers is true', () => {
    let checked = 0; const wrong = [];
    for (const formula of formulas({ ...lesson, assessment: lesson.assessment.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]), diagnostic: lesson.diagnostic.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]) })) {
      const sides = formula.replace(/[.,]$/, '').split('=') /* the full stop may stand inside the formula */.filter(side => side && !/^[a-z]$/.test(side));
      if (sides.length < 2 || /[abxyz]|square|[<>]/.test(sides.join('').replace(/\\(frac|cdot|begin|end|array)/g, ''))) continue;
      checked += 1; const v = sides.map(side => evaluate(side));
      if (!v.every(value => close(value, v[0]))) wrong.push(formula);
    }
    expect(wrong).toEqual(['(-4)\\cdot(-3)=-12', '-2+(-9)=11']); /* the mistakes to be found */ expect(checked).toBeGreaterThan(80);
  });

  test('answers of the problems are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const inner = s => s.match(/\$(.+?)\$/)[1], calc = s => evaluate(s);
    for (const q of all.filter(q => q.options && /^Πόσο κάνει/.test(q.prompt))) { const v = calc(inner(q.prompt)); expect({ p: q.prompt, ok: q.options.map(o => close(calc(inner(o)), v)) }).toEqual({ p: q.prompt, ok: q.options.map((_, i) => i === q.correct) }); }
    expect(all.filter(q => /^Πόσο κάνει/.test(q.prompt))).toHaveLength(10);
    const only = (part, ok) => { const [q, ...rest] = all.filter(q => q.prompt.includes(part)); expect(rest).toEqual([]); expect(q.options.map(ok)).toEqual(q.options.map((_, i) => i === q.correct)); };
    only('Ποιο άθροισμα', o => calc(inner(o)) === -28); only('αρνητικός αριθμός;', o => calc(inner(o)) < 0); only('μανάβης', o => o === `Κέρδος ${Math.round(40 * -0.15 + 25 * 0.4)} €`); only('Βοστόνη', o => close(calc(inner(o)), 1.8 * -15 + 32)); only('ποια διαφορά', o => calc(inner(o)) === -6);
    const letters = (s, a, b) => Function('a', 'b', 'x', `return ${s.replace(/\\cdot/g, '*').replace(/(\d)x/g, '$1*x')};`)(a, b, a); only('σίγουρα θετική', o => [-0.5, -2, -5, -40].every(a => letters(inner(o), a, 0) > 0)); only('(4-x)', o => [-3, 0, 7].every(x => letters(inner(o), x, 0) === -6 * (4 - x)));
    const typed = type => lesson.practiceQuestions.find(q => q.type === type); expect(Number(typed('input').acceptedAnswers[0])).toBe(-5 * -2 * -3 + 34); expect(6 * -Number(typed('fill').acceptedAnswers[0].replace(',', '.'))).toBeCloseTo(-4.2);
    for (const { left, right } of typed('matching').pairs) expect(letters(inner(left), -3, 2)).toBe(Number(right.replace('−', '-')));
    const values = typed('ordering').steps.map(s => calc(inner(s)) + 0); expect(values).toEqual([-40, -30, -0.5, 0, 6]);
    const run = x => { const out = []; for (let i = 0; i < 5; i++) out.push(x = -2 * x + 3); return out; }; expect([run(2), run(0), run(1)]).toEqual([[-1, 5, -7, 17, -31], [3, -3, 9, -15, 33], [1, 1, 1, 1, 1]]);
  });
});
