import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { DecimalFormExplorer } from './DecimalFormExplorer';
import { expand, primeFactors } from './decimalFormModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('decimal form explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<DecimalFormExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const write = (...values) => values.forEach((value, i) => act(() => { const input = element.querySelectorAll('input')[i]; Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); }));
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));

  const times = (label, n) => { for (let i = 0; i < n; i++) click(label); };

  test('step by step', () => {
    const quotient = () => element.querySelector('[data-quotient]').textContent, left = () => element.querySelector('[data-remainder]').textContent;
    expect(quotient()).toBe('0,…'); click('Τα ψηφία θα επαναληφθούν'); status('Δεν το δείχνουν ακόμη', 'υπόλοιπο 7'); click('Επόμενο ψηφίο'); expect(text()).toBe(''); times('Επόμενο ψηφίο', 1); click('Τα ψηφία θα επαναληφθούν'); status('Δεν το δείχνουν ακόμη', '18'); click('Επόμενο ψηφίο'); expect(left()).toContain('4'); click('Τα ψηφία θα επαναληφθούν'); status('Σωστά', 'υπόλοιπο 4 ξαναβγήκε', '7 : 22 = 0,318'); expect(element.querySelector('[role="status"] [data-period]').textContent).toBe('18');
    times('Επόμενο ψηφίο', 2); expect(quotient()).toBe('0,31818…'); expect(button('Επόμενο ψηφίο').disabled).toBe(true); status('Σταμάτησε εδώ'); show();
    click('Άλλη διαίρεση'); times('Επόμενο ψηφίο', 4); expect(quotient()).toBe('0,5625'); status('Υπόλοιπο 0', '9 : 16 = 0,5625'); expect(button('Τα ψηφία θα επαναληφθούν').disabled).toBe(true); show();
    for (const [digits, period] of [[6, '571428'], [3, '3'], [6, '538461']]) { click('Άλλη διαίρεση'); for (let i = 0; i < digits; i++) { click('Τα ψηφία θα επαναληφθούν'); status('Δεν το δείχνουν ακόμη'); click('Επόμενο ψηφίο'); } click('Τα ψηφία θα επαναληφθούν'); status('Σωστά'); expect(element.querySelector('[role="status"] [data-period]').textContent).toBe(period); show(); }
  });

  test('decimal or periodic', () => {
    click('Δεκαδικός ή περιοδικός;'); const expected = [[0, '40 = 2 · 2 · 2 · 5'], [1, 'Απλοποιώ πρώτα', '6 = 2 · 3 έχει πρώτο παράγοντα το 3'], [0, '25 = 5 · 5'], [1, '24 = 2 · 2 · 2 · 3'], [0, 'Ο παρονομαστής 5 δεν έχει άλλους'], [0, '0,140625']];
    for (const [kind, ...texts] of expected) { expect(text()).toBe(''); click(['Δεκαδικός', 'Περιοδικός'][1 - kind]); status('δεν ήταν σωστή'); click(['Δεκαδικός', 'Περιοδικός'][kind]); status('Σωστή πρόβλεψη', ...texts); show(); click('Άλλο κλάσμα'); }
  });

  test('from periodic to fraction', () => {
    click('Από περιοδικό σε κλάσμα'); expect(button('Έλεγξε').disabled).toBe(true); write('2', '10'); click('Έλεγξε'); status('Όχι ακόμη', 'ίσο με 0,2'); write('2', '0'); expect(text()).toBe(''); click('Έλεγξε'); status('δεν μπορεί να είναι 0'); write('-2', '9'); click('Έλεγξε'); status('Έλεγξε το πρόσημο'); write('2', '9'); click('Έλεγξε'); status('ανάγωγο'); write('1', '997'); click('Έλεγξε'); status('0,00100300… Πόσα'); show();
    click('Άλλος αριθμός'); write('54', '99'); click('Έλεγξε'); status('Σωστά', 'να το απλοποιήσεις'); write('-6', '-11'); click('Έλεγξε'); status('Σωστά'); write('2,5'); expect(element.textContent).toContain('Γράψε ακέραιους'); show();
  });
});

describe('lesson g7-a7-7', () => {
  const lesson = content.lessonDetails['g7-a7-7'];
  const collect = value => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(collect) : []);
  const strings = collect(lesson);
  const formulas = value => collect(value).flatMap(text => [...text.matchAll(/\$([^$]+)\$/g)].map(m => m[1]));
  // 0{,}2\\overline{4} is written out, so that both sides can be compared; 0{,}2444\\dots goes on with its last digits.
  const plain = source => source.replace(/(\d+)\{,\}(\d*)\\overline\{(\d+)\}/g, (_, a, b, c) => `${a}.${(b + c.repeat(15)).slice(0, 15)}`).replace(/(\d+)\{,\}(\d+)\\ldots/g, (_, a, b) => { for (let size = 1; size <= b.length / 2; size++) if (b.endsWith(b.slice(-size).repeat(2))) return `${a}.${b}${b.slice(-size).repeat(15)}`.slice(0, 17); throw new Error(`no period: ${b}`); });
  const code = source => plain(source.replace(/\^(\d)/g, '**$1').replace(/(\d)\.(?=\d{3})/g, '$1')).replace(/\|\{?([^|]+?)\}?\|/g, 'Math.abs($1)').replace(/\{,\}/g, '.').replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))').replace(/\\left|\\right|[{}]/g, '').replace(/\\%/g, '*0.01').replace(/([\dx])(?=[x(])/g, '$1*').replace(/\\cdot/g, '*').replace(/:/g, '/');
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
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-a7-8']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  test('every relation between numbers is true', () => {
    let checked = 0; const wrong = [];
    for (const formula of formulas({ ...lesson, assessment: lesson.assessment.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]), diagnostic: lesson.diagnostic.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]) })) {
      const sides = formula.replace(/[.,]$/, '').split('=') /* the full stop may stand inside the formula */.filter(side => side && !/^[a-z]$/.test(side));
      if (sides.length < 2 || /[abxyz]|square|[<>]/.test(sides.join('').replace(/\\(frac|cdot|begin|end|array)/g, ''))) continue;
      checked += 1; const v = sides.map(side => evaluate(side));
      if (!v.every(value => close(value, v[0]))) wrong.push(formula);
    }
    expect(wrong).toEqual(['-0{,}\\overline{8}=-0{,}8', '\\frac{7}{30}=0{,}\\overline{23}', '0{,}\\overline{4}=\\frac{4}{10}']); /* the mistakes to be found */ expect(checked).toBeGreaterThan(70);
    for (const formula of formulas(lesson).filter(f => /[<>]/.test(f) && !['0{,}\\overline{8}<0{,}8', '-0{,}\\overline{8}<-0{,}9'].includes(f))) { const parts = formula.replace(/[.,]$/, '').split(/[<>]/).map(s => evaluate(s)), up = formula.includes('<'); for (let i = 1; i < parts.length; i++) expect({ formula, ok: up ? parts[i - 1] < parts[i] : parts[i - 1] > parts[i] }).toEqual({ formula, ok: true }); }
  });

  test('answers of the problems are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const inner = s => s.match(/\$(.+?)\$/)[1], calc = s => evaluate(s), near = (p, q) => Math.abs(p - q) < 1e-9, top = s => s.match(/\\frac\{(\d+)\}\{(\d+)\}/).slice(1).map(Number);
    const only = (part, ok) => { const [q, ...rest] = all.filter(q => q.prompt.includes(part)); expect(rest).toEqual([]); expect([part, ...q.options.map(ok)]).toEqual([part, ...q.options.map((_, i) => i === q.correct)]); };
    const equal = part => { const q = all.find(q => q.prompt.includes(part)), v = calc(inner(q.prompt)); only(part, o => near(calc(inner(o)), v)); };
    const lowest = o => { const [a, b] = top(o); return primeFactors(b).every(p => a % p); };
    ['πόσο κάνει $(-45)', 'Πόσο κάνει $9:4$', 'μορφή του $-\\frac{19}', 'μορφή του $\\frac{7}{15}', 'με $1{,}\\overline{2}', 'με $0{,}\\overline{06}', 'ακριβώς', '3{,}2171717'].forEach(equal);
    only('ίσο με $0{,}35', o => near(calc(inner(o)), 0.35) && lowest(o)); only('ίσο με $-4{,}05', o => near(calc(inner(o)), -4.05) && lowest(o)); only('ανάλυση του 60', o => near(Number(inner(o).split('\\cdot').reduce((p, f) => { const [a, e = 1] = f.split('^').map(Number); return p * a ** e; }, 1)), 60) && !/dot(10|15)|^4/.test(inner(o)));
    only('γράφεται ως περιοδικός', o => expand(...top(o)).start !== null); only('γράφεται ως δεκαδικός', o => expand(...top(o)).start === null); only('ανάμεσα στο $0{,}6$', o => calc(inner(o)) > 0.6 && calc(inner(o)) < 2 / 3 - 1e-9);
    only('Ποια σχέση', o => { const [l, sign, r] = inner(o).split(/([<=])/), d = calc(l) - calc(r); return sign === '<' ? d < 0 : d === 0; });
    const typed = type => lesson.practiceQuestions.find(q => q.type === type); expect(Number(typed('input').acceptedAnswers[2])).toBe(-21 / 16); expect(Number(typed('fill').acceptedAnswers[0]) / 33).toBeCloseTo(24 / 99, 10);
    for (const { left, right } of typed('matching').pairs) { const [a, b] = top(left), shown = right.replace(',', '.').replace('…', ''); expect(right.endsWith('…')).toBe(expand(a, b).start !== null); expect(String(a / b).startsWith(shown)).toBe(true); }
    const steps = typed('ordering').steps.map(inner); expect(calc(steps[0].slice(2)) * 11).toBeCloseTo(28, 9); expect(calc(steps[1].slice(5)) * 11).toBeCloseTo(2800, 9); expect([252 / 99, 28 / 11].map(v => near(v, calc(steps[0].slice(2))))).toEqual([true, true]);
    const digits = Array.from({ length: 50 }, (_, i) => Number('285714'[i % 6])); expect([digits[49], digits.reduce((p, q) => p + q)]).toEqual([8, 226]);
    const finite = (n, d) => expand(n, d).start === null, range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
    expect(range(9, 16).filter(n => finite(2, n))).toEqual([10, 16]); expect(range(2, 30).filter(n => finite(1, n))).toEqual([2, 4, 5, 8, 10, 16, 20, 25]); expect(range(1, 30).filter(k => finite(k, 30))).toHaveLength(10);
    expect(expand(1, 27).digits.join('')).toBe('037'); expect(expand(1, 37).digits.join('')).toBe('027'); expect(expand(1, 81).digits.join('')).toBe('012345679'); expect(expand(1, 17).digits).toHaveLength(16); expect(expand(1, 19).digits).toHaveLength(18); expect(Math.max(...range(1, 18).map(n => new Set(expand(n, 19).remainders).size))).toBe(18); expect(expand(200, 27)).toMatchObject({ whole: 7, digits: [4, 0, 7], remainders: [11, 2, 20, 11] });
  });
});
