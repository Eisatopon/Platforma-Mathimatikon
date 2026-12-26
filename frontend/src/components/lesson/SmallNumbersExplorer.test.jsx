import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { SmallNumbersExplorer } from './SmallNumbersExplorer';
import { NUMBERS, PAIRS, SIZES, TASKS, answerOf, fullText, orderOf } from './smallNumbersModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('small numbers explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<SmallNumbersExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const write = (...values) => values.forEach((value, i) => act(() => { const input = element.querySelectorAll('input[type=text]')[i]; Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); }));
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));

  const times = (label, n) => { for (let i = 0; i < n; i++) click(label); };

  test('moving the decimal point', () => {
    const form = () => element.querySelector('[data-form]').textContent; expect(form()).toBe('0,000083 · 10 στην 0'); click('Έλεγξε'); status('μικρότερος από 1'); click('Μία θέση δεξιά →'); expect(text()).toBe(''); expect(form()).toBe('0,00083 · 10 στην −1');
    times('Μία θέση δεξιά →', 5); click('Έλεγξε'); status('δεν είναι μικρότερος από το 10'); click('← Μία θέση αριστερά'); click('Έλεγξε'); status('Σωστά', '5 θέσεις δεξιά', 'εκθέτης είναι −5'); expect(form()).toBe('8,3 · 10 στην −5');
    for (const n of NUMBERS.slice(1)) { click('Άλλος αριθμός'); times(orderOf(n) > 0 ? '← Μία θέση αριστερά' : 'Μία θέση δεξιά →', Math.abs(orderOf(n))); click('Έλεγξε'); status('Σωστά'); show(); }
  });

  test('sizes', () => {
    click('Σύγκρινε μεγέθη'); const answer = x => { write(String(x)); click('Έλεγξε'); }; answer(-10); status('Έλεγξε το πρόσημο'); answer(-4); status('Πρόσθεσες'); answer(3); status('Διαίρεσε');
    for (const [a, b] of PAIRS) { answer(SIZES[b].e - SIZES[a].e); status('Σωστά', 'φορές μεγαλύτερο'); show(); click('Άλλο ζευγάρι'); expect(text()).toBe(''); } write('2,5'); expect(element.textContent).toContain('Γράψε μόνο τον εκθέτη του 10');
  });

  test('products and quotients', () => {
    click('Γινόμενο και πηλίκο'); const answer = (a, x) => { write(a, String(x)); click('Έλεγξε'); }; answer('5', 5); status('πρώτους παράγοντες'); answer('6', -5); status('Έλεγξε τον εκθέτη'); answer('0', 1); status('δεν μπορεί να είναι 0');
    TASKS.forEach((task, i) => { const { factor, exponent } = answerOf(task); if (i === 1) { answer('42', -9); status('Η τιμή είναι σωστή'); answer('420', -9); status('θέση της υποδιαστολής'); answer('4,2', -9); status('έπρεπε να αλλάξει'); } answer(fullText(factor), exponent); status('Σωστά'); show(); click('Άλλη πράξη'); expect(text()).toBe(''); });
    write('-3', '2'); expect(element.textContent).toContain('θετικός αριθμός');
  });
});

describe('lesson g7-a7-10', () => {
  // The outer braces only keep a number on one line.
  const lesson = JSON.parse(JSON.stringify(content.lessonDetails['g7-a7-10']).replace(/\{(\d+(?:\{,\}\d+)?\\\\cdot10\^(?:\d|\{[^{}]*\}))\}/g, '$1'));
  const collect = value => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(collect) : []);
  const strings = collect(lesson);
  const formulas = value => collect(value).flatMap(text => [...text.matchAll(/\$([^$]+)\$/g)].map(m => m[1]));
  // a^{n} becomes pow(a,n), so that the sign in front of a power stays outside.
  const pow = source => { let s = source; for (let at = s.indexOf('^'); at >= 0; at = s.indexOf('^')) { const found = s.slice(at).match(/^\^(?:\{([^{}]+)\}|\d)/), exponent = found[1] || found[0].slice(1); let from = at; if (s[at - 1] === ')') { let depth = 0; do { from -= 1; depth += s[from] === ')' ? 1 : s[from] === '(' ? -1 : 0; } while (depth); } else while (from > 0 && /[\d.]/.test(s[from - 1])) from -= 1; s = `${s.slice(0, from)}Math.pow(${s.slice(from, at)},${exponent})${s.slice(at + s.slice(at).match(/^\^(?:\{[^{}]+\}|\d)/)[0].length)}`; } return s; };
  const frac = source => { let s = source, before; do { before = s; s = s.replace(/\\frac\{((?:[^{}]|\{[^{}]*\})+)\}\{((?:[^{}]|\{[^{}]*\})+)\}/g, '(($1)/($2))'); } while (s !== before); return s; };
  const code = source => pow(frac(source.replace(/(\d)\.(?=\d{3})/g, '$1').replace(/\{,\}/g, '.')).replace(/\\left|\\right/g, '')).replace(/[{}]/g, '').replace(/(\d)(?=\()/g, '$1*').replace(/\\cdot/g, '*').replace(/:/g, '/');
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
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-b1-1']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  test('every relation between numbers is true', () => {
    let checked = 0; const wrong = [];
    for (const formula of formulas({ ...lesson, assessment: lesson.assessment.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]), diagnostic: lesson.diagnostic.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]) })) {
      const sides = formula.replace(/[.,]$/, '').split('=') /* the full stop may stand inside the formula */.filter(side => side && !/^[a-z]$/.test(side));
      if (sides.length < 2 || /[abxyzmn]|square|overline|ldots|[<>]/.test(sides.join('').replace(/\\(frac|cdot|begin|end|array)/g, ''))) continue;
      checked += 1; const v = sides.map(side => evaluate(side));
      if (!v.every(value => close(value, v[0]))) wrong.push(formula);
    }
    expect(wrong).toEqual(['0{,}8\\cdot10^{-4}=8\\cdot10^{-3}', '(3\\cdot10^{-2})^2=3\\cdot10^{-4}']); /* the mistakes to be found */ expect(checked).toBeGreaterThan(70);
    const untrue = [];
    for (const formula of formulas(lesson).filter(f => /[<>]/.test(f) && !/[abmn]/.test(f.replace(/\\(frac|cdot|left|right)/g, '')))) { const [l, sign, r] = formula.split('=').find(s => /[<>]/.test(s)).split(/([<>])/), d = evaluate(l) - evaluate(r); if (!(sign === '<' ? d < 0 : d > 0)) untrue.push(formula); }
    const choices = lesson.assessment.questions.find(q => q.prompt.includes('ανισότητα')); expect(untrue).toEqual(choices.options.filter((_, k) => k !== choices.correct).map(o => o.slice(1, -1))); /* the wrong options, nothing else */
  });

  test('the braces never pull a factor into an exponent', () => { expect(JSON.stringify(content.lessonDetails['g7-a7-10'])).not.toMatch(/\^\{[^{}]*cdot/); });

  test('answers of the problems are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const inner = s => s.match(/\$(.+?)\$/)[1], calc = evaluate, near = (p, q) => Math.abs(p / q - 1) < 1e-9, isForm = s => /^-?[1-9](\{,\}\d+)?\\cdot10\^(\d|\{-?\d+\})$/.test(s);
    const only = (part, ok) => { const [q, ...rest] = all.filter(q => q.prompt.includes(part)); expect(rest).toEqual([]); expect([part, ...q.options.map(ok)]).toEqual([part, ...q.options.map((_, i) => i === q.correct)]); };
    const equal = (part, form = false) => { const v = calc(inner(all.find(q => q.prompt.includes(part)).prompt)); only(part, o => near(calc(inner(o)), v) && (!form || isForm(inner(o)))); };
    ['ίσος με $10^{-6}', 'κάνει $10^{-3}\\cdot10^8', 'ο $3{,}08', 'κάνει $2^{-1}', 'ο $1{,}9'].forEach(part => equal(part)); ['του $48.250', 'του $0{,}0052', 'κάνει $(4\\cdot10', 'του $0{,}0000804', 'κάνει $(3{,}6', 'κάνει $4\\cdot10^{-3}+7'].forEach(part => equal(part, true));
    only('6.4E-3', o => near(calc(inner(o)), 6.4e-3)); only('ο μεγαλύτερος;', o => near(calc(inner(o)), 1.1e-5)); only('ανισότητα', o => { const [l, sign, r] = inner(o).split(/([<>])/); return sign === '<' ? calc(l) < calc(r) : calc(l) > calc(r); }); only('βακτήριο', o => near(calc(inner(o)), 0.01 / 2e-6)); only('γραμμένος σε', o => isForm(inner(o))); only('είναι αρνητικός;', o => calc(inner(o)) < 0);
    const typed = type => lesson.practiceQuestions.find(q => q.type === type); expect(Number(typed('input').acceptedAnswers[1])).toBe(7.25e-3); expect(Number(`9.1e${typed('fill').acceptedAnswers[0]}`)).toBe(0.00000091);
    const unit = { χιλιοστά: 1e-3, χιλιόμετρα: 1e3, μικρόμετρα: 1e-6, εκατοστά: 1e-2 }; for (const { left, right } of typed('matching').pairs) { const [n, name] = right.split(' '); expect(near(calc(inner(left)), n * unit[name])).toBe(true); }
    for (const step of typed('ordering').steps) expect(near(calc(inner(step)), 2.1e-6)).toBe(true);
    expect([2.5e13 * 8e-6 / 4e7, 1 / 2.5e-6, 5e3 / 2.5e-6, 0.3 / 3e8, 3e8 / 4e9 * 100, 2e-6 / 1e-7, 1e-4 / 1e-7, 1.28e7 / 1e8, 6e-9 * 5e4 / 2e-3].map((v, i) => near(v, [5, 4e5, 2e9, 1e-9, 7.5, 20, 1000, 0.128, 0.15][i]))).toEqual(Array(9).fill(true));
  });
});
