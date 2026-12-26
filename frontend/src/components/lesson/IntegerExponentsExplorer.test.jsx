import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { IntegerExponentsExplorer } from './IntegerExponentsExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('integer exponents explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<IntegerExponentsExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const write = (...values) => values.forEach((value, i) => act(() => { const input = element.querySelectorAll('input[type=text]')[i]; Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); }));
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));

  const times = (label, n) => { for (let i = 0; i < n; i++) click(label); };

  const step = (word, i, n) => { for (let k = 0; k < n; k++) act(() => element.querySelectorAll(`button[aria-label$="ένα ${word}"]`)[i].click()); };
  test('stairs', () => {
    const rows = () => element.querySelectorAll('[data-stairs] li').length, answer = (a, b) => { write(a, b); click('Έλεγξε'); };
    expect(rows()).toBe(3); expect(button('Έλεγξε').disabled).toBe(true); answer('0', '1'); status('Όχι ακόμη', 'δεν είναι 0'); answer('1', '0'); status('παρονομαστής δεν μπορεί'); answer('1', '1'); status('Σωστά', '3 στην 0 = 1'); expect(rows()).toBe(4); show();
    click('Επόμενο σκαλί'); expect(text()).toBe(''); answer('-1', '3'); status('Έλεγξε το πρόσημο'); answer('3', '1'); status('δύο σκαλιά πιο πάνω'); answer('1', '1'); status('προηγούμενο σκαλί'); answer('1', '3'); status('Σωστά', '1/3'); click('Επόμενο σκαλί'); answer('9', '1'); status('αντίστροφο'); answer('2', '18'); status('Σωστά', '1/9'); click('Επόμενο σκαλί'); answer('1', '27'); status('Σωστά'); expect(button('Επόμενο σκαλί')).toBeUndefined(); expect(rows()).toBe(7); show();
    click('−7'); expect(rows()).toBe(3); for (const [a, b] of [['1', '1'], ['1', '-7'], ['1', '49'], ['-1', '343']]) { answer(a, b); status('Σωστά'); show(); if (button('Επόμενο σκαλί')) click('Επόμενο σκαλί'); }
    act(() => element.querySelectorAll('[aria-label="Βάση"] button')[2].click()); for (const [a, b] of [['5', '5'], ['7', '2'], ['49', '4'], ['343', '8']]) { answer(a, b); status('Σωστά'); show(); if (button('Επόμενο σκαλί')) click('Επόμενο σκαλί'); } click('Από την αρχή'); write('2,5'); expect(element.textContent).toContain('Γράψε ακέραιους');
  });

  test('size of a power', () => {
    click('Πόσο μεγάλη είναι;'); expect(element.querySelector('[data-expression]').textContent).toBe('(−2) στην −4'); click('Αρνητικός'); status('δεν ήταν σωστή', 'άρτιος', '1/16'); click('Ανάμεσα στο 0 και στο 1'); status('Σωστή πρόβλεψη');
    step('περισσότερο', 1, 1); expect(text()).toBe(''); click('Αρνητικός'); status('Σωστή πρόβλεψη', 'εκθέτης −3 είναι περιττός', '−1/8'); step('περισσότερο', 0, 2); click('Δεν ορίζεται'); status('Σωστή πρόβλεψη', 'δεν ορίζεται'); step('περισσότερο', 1, 3); click('Ίσος με 1'); status('δεν ήταν σωστή'); step('περισσότερο', 1, 1); click('Μηδέν'); status('Σωστή πρόβλεψη', '= 0'); step('περισσότερο', 0, 3); click('Μεγαλύτερος από 1'); status('Σωστή πρόβλεψη', '= 3'); show();
  });

  test('exponent of a product or quotient', () => {
    click('Βρες τον εκθέτη'); const answer = x => { write(x); click('Έλεγξε'); }; answer('8'); status('Αφαίρεσες'); answer('-15'); status('Πολλαπλασίασες'); answer('2'); status('Έλεγξε το πρόσημο'); answer('7'); status('προσθέτω τους εκθέτες'); answer('−2'); status('Σωστά', '3 + (−5) = −2'); show();
    click('Πηλίκο'); expect(text()).toBe(''); answer('-2'); status('Πρόσθεσες'); answer('8'); status('Σωστά', '3 − (−5) = 8'); step('λιγότερο', 0, 5); step('περισσότερο', 1, 3); answer('0'); status('Σωστά', '= 1'); show(); write('2,5'); expect(element.textContent).toContain('Γράψε έναν ακέραιο');
  });
});

describe('lesson g7-a7-9', () => {
  const lesson = content.lessonDetails['g7-a7-9'];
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
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-a7-10']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  test('every relation between numbers is true', () => {
    let checked = 0; const wrong = [];
    for (const formula of formulas({ ...lesson, assessment: lesson.assessment.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]), diagnostic: lesson.diagnostic.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]) })) {
      const sides = formula.replace(/[.,]$/, '').split('=') /* the full stop may stand inside the formula */.filter(side => side && !/^[a-z]$/.test(side));
      if (sides.length < 2 || /[abxyzmn]|square|overline|ldots|[<>]/.test(sides.join('').replace(/\\(frac|cdot|begin|end|array)/g, ''))) continue;
      checked += 1; const v = sides.map(side => evaluate(side));
      if (!v.every(value => close(value, v[0]))) wrong.push(formula);
    }
    expect(wrong).toEqual(['4\\cdot3^{-2}=\\frac{1}{36}', '5^{-2}+5^2=5^0=1']); /* the mistakes to be found */ expect(checked).toBeGreaterThan(70);
    for (const formula of formulas(lesson).filter(f => /[<>]/.test(f) && !/[abmn]/.test(f.replace(/\\(frac|cdot|left|right)/g, '')))) { const [l, sign, r] = formula.split('=').find(s => /[<>]/.test(s)).split(/([<>])/), d = evaluate(l) - evaluate(r); expect({ formula, ok: sign === '<' ? d < 0 : d > 0 }).toEqual({ formula, ok: true }); }
  });

  test('answers of the problems are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const inner = s => s.match(/\$(.+?)\$/)[1], calc = evaluate, near = (p, q) => Math.abs(p / q - 1) < 1e-9;
    const only = (part, ok) => { const [q, ...rest] = all.filter(q => q.prompt.includes(part)); expect(rest).toEqual([]); expect([part, ...q.options.map(ok)]).toEqual([part, ...q.options.map((_, i) => i === q.correct)]); };
    const equal = part => { const v = calc(inner(all.find(q => q.prompt.includes(part)).prompt)); only(part, o => near(calc(inner(o)), v)); };
    ['κάνει $(-2)^5', 'ίσο το $6^9', 'κάνει $6^{-2}', 'ίσο το $(-4)^{-3}', 'ίσος ο $0{,}0001', 'κάνει $\\left(-\\frac{2}{3}', 'κάνει $-1^8', 'ίση με $\\left(\\frac{5}{8}', 'κάνει $13^{-4}', 'κάνει $(-5)^{-3}', 'ίσο το $8^{-6}', 'κάνει $7-2'].forEach(equal);
    only('αρνητικός αριθμός', o => calc(inner(o)) < 0); only('μεγαλύτερος αριθμός', o => near(calc(inner(o)), 27)); only('ισότητα είναι σωστή', o => { const [l, r] = inner(o).split('=').map(s => calc(s)); return near(l, r); }); only('κυβάκι', o => near(calc(inner(o)), 0.01 ** 3)); only('αντίστροφος του $-', o => near(calc(inner(o)), -7 / 4)); only('δεν ορίζεται', o => Number(inner(o).slice(2)) === 3);
    const typed = type => lesson.practiceQuestions.find(q => q.type === type); expect(Number(typed('input').acceptedAnswers[0])).toBe(0.25 ** -2); expect(9 ** typed('fill').acceptedAnswers[0] / 9 ** 4).toBeCloseTo(9 ** -3, 12);
    for (const { left, right } of typed('matching').pairs) { const [n, d = 1] = right.replace('−', '-').split('/').map(Number); expect(calc(inner(left))).toBeCloseTo(n / d, 10); }
    for (const step of typed('ordering').steps) expect(calc(inner(step))).toBeCloseTo(6, 9);
    expect([2 ** -7, 0.4 ** -3, 5 ** -2 * 125].map((v, i) => near(v, [1 / 128, 125 / 8, 5][i]))).toEqual([true, true, true]); expect([1e4 / 16, 2 ** 7 / 2 ** 3, 2 ** 10]).toEqual([625, 16, 1024]);
  });
});
