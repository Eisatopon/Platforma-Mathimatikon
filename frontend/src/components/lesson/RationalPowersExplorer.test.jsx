import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { RationalPowersExplorer } from './RationalPowersExplorer';
import { RULES } from './rationalPowersModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('rational powers explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<RationalPowersExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const write = (...values) => values.forEach((value, i) => act(() => { const input = element.querySelectorAll('input')[i]; Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); }));
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));

  const times = (label, n) => { for (let i = 0; i < n; i++) click(label); };

  test('sign of a power', () => {
    const step = (word, i, n) => { for (let k = 0; k < n; k++) act(() => element.querySelectorAll(`button[aria-label$="ένα ${word}"]`)[i].click()); }, shown = () => element.querySelector('[data-expression]').textContent;
    expect(shown()).toBe('(−5) στην 4'); click('Αρνητικό'); status('δεν ήταν σωστή', 'εκθέτης 4 είναι άρτιος', '(−5) · (−5) · (−5) · (−5) = 625'); click('Χωρίς παρένθεση'); expect(text()).toBe(''); expect(shown()).toBe('−5 στην 4'); click('Αρνητικό'); status('Σωστή πρόβλεψη', 'ανήκει μόνο στο 5', '−(5 · 5 · 5 · 5) = −625');
    step('περισσότερο', 1, 2); step('λιγότερο', 0, 1); click('Αρνητικό'); status('= −46.656'); click('Με παρένθεση'); click('Θετικό'); status('Σωστή πρόβλεψη', '= 46.656'); step('λιγότερο', 1, 5); click('Αρνητικό'); status('εκθέτης 1 είναι περιττός', '(−6) στην 1 = −6');
    step('περισσότερο', 0, 6); expect(button('Χωρίς παρένθεση')).toBeUndefined(); click('Μηδέν'); status('Σωστή πρόβλεψη', 'το αποτέλεσμα είναι 0'); step('περισσότερο', 0, 1); click('Θετικό'); status('βάση είναι θετική'); show();
  });

  test('which rule', () => {
    click('Ποιος κανόνας;'); expect(element.textContent).toContain('4 στην 2 · 4 στην 6');
    for (const { options } of RULES) { expect(text()).toBe(''); options.forEach((option, i) => { act(() => element.querySelectorAll('[aria-label="Απαντήσεις"] button')[i].click()); status(option.right ? 'Σωστά.' : 'Όχι ακόμη.', option.why); }); show(); click('Άλλη παράσταση'); }
  });

  test('triangles', () => {
    click('Τρίγωνα σε τρίγωνα'); const drawn = () => Number(element.querySelector('[data-count]').getAttribute('data-count')); expect(drawn()).toBe(1); expect(button('Έλεγξε').disabled).toBe(true); write('4'); click('Έλεγξε'); status('Όχι ακόμη', 'μεσαίο φεύγει'); write('3'); click('Έλεγξε'); status('Σωστά', '3 στην 1'); expect(drawn()).toBe(3); show();
    for (const step of [2, 3, 4, 5]) { click('Επόμενο βήμα'); expect(text()).toBe(''); expect(drawn()).toBe(3 ** (step - 1)); write(String(3 * step)); click('Έλεγξε'); status(step === 3 ? 'βλέπεις τώρα' : `3 · ${step}`); write(String(3 ** (step - 1))); click('Έλεγξε'); status('βλέπεις τώρα'); write(String(3 ** step)); click('Έλεγξε'); status('Σωστά', `= ${3 ** step}`, `${3 ** step}/${4 ** step}`); expect(drawn()).toBe(3 ** step); show(); }
    expect(button('Επόμενο βήμα')).toBeUndefined(); write('2,5'); expect(element.textContent).toContain('Γράψε έναν φυσικό'); click('Από την αρχή'); expect(drawn()).toBe(1);
  });
});

describe('lesson g7-a7-8', () => {
  const lesson = content.lessonDetails['g7-a7-8'];
  const collect = value => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(collect) : []);
  const strings = collect(lesson);
  const formulas = value => collect(value).flatMap(text => [...text.matchAll(/\$([^$]+)\$/g)].map(m => m[1]));
  // a^{n} becomes pow(a,n), so that the sign in front of a power stays outside.
  const pow = source => { let s = source; for (let at = s.indexOf('^'); at >= 0; at = s.indexOf('^')) { const [, exponent] = s.slice(at).match(/^\^\{?(\d+)\}?/); let from = at; if (s[at - 1] === ')') { let depth = 0; do { from -= 1; depth += s[from] === ')' ? 1 : s[from] === '(' ? -1 : 0; } while (depth); } else while (from > 0 && /[\d.]/.test(s[from - 1])) from -= 1; s = `${s.slice(0, from)}Math.pow(${s.slice(from, at)},${exponent})${s.slice(at + s.slice(at).match(/^\^\{?\d+\}?/)[0].length)}`; } return s; };
  const frac = source => { let s = source, before; do { before = s; s = s.replace(/\\frac\{((?:[^{}]|\{\d+\})+)\}\{((?:[^{}]|\{\d+\})+)\}/g, '(($1)/($2))'); } while (s !== before); return s; };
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
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-a7-9']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  test('every relation between numbers is true', () => {
    let checked = 0; const wrong = [];
    for (const formula of formulas({ ...lesson, assessment: lesson.assessment.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]), diagnostic: lesson.diagnostic.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]) })) {
      const sides = formula.replace(/[.,]$/, '').split('=') /* the full stop may stand inside the formula */.filter(side => side && !/^[a-z]$/.test(side));
      if (sides.length < 2 || /[abxyzmn]|square|overline|ldots|[<>]/.test(sides.join('').replace(/\\(frac|cdot|begin|end|array)/g, ''))) continue;
      checked += 1; const v = sides.map(side => evaluate(side));
      if (!v.every(value => close(value, v[0]))) wrong.push(formula);
    }
    expect(wrong).toEqual(['2^3\\cdot5^2=10^5', '-4^2+10=26']); /* the mistakes to be found */ expect(checked).toBeGreaterThan(70);
    for (const formula of formulas(lesson).filter(f => /[<>]/.test(f) && !/[abmn]/.test(f.replace(/\\(frac|cdot|left|right)/g, '')))) { const [l, sign, r] = formula.split('=').find(s => /[<>]/.test(s)).split(/([<>])/), d = evaluate(l) - evaluate(r); expect({ formula, ok: sign === '<' ? d < 0 : d > 0 }).toEqual({ formula, ok: true }); }
  });

  test('answers of the problems are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const inner = s => s.match(/\$(.+?)\$/)[1], calc = evaluate, near = (p, q) => Math.abs(p / q - 1) < 1e-9;
    const only = (part, ok) => { const [q, ...rest] = all.filter(q => q.prompt.includes(part)); expect(rest).toEqual([]); expect([part, ...q.options.map(ok)]).toEqual([part, ...q.options.map((_, i) => i === q.correct)]); };
    const equal = part => { const v = calc(inner(all.find(q => q.prompt.includes(part)).prompt)); only(part, o => near(calc(inner(o)), v)); };
    ['κάνει $-3\\cdot(-7)', 'κάνει $4^3$', 'κάνει $5+3', 'κάνει $-8^2$', 'ίσο το $(-2)^3', 'ίσος με $\\left(\\frac{3}{10}', 'ίση με $5^{18}$', 'κάνει $\\left(-\\frac{1}{4}', 'ίσο το $\\frac{(-5)', 'κάνει $3-(-2)^2'].forEach(equal);
    only('αρνητικός αριθμός', o => calc(inner(o)) < 0); only('μικρότερος αριθμός', o => calc(inner(o)) === -1000); only('ισότητα είναι σωστή', o => { const [l, r] = inner(o).split('=').map(calc); return near(l, r); }); only('παράγοντες ίσους με 4', o => near(4 ** Number(inner(o)), (4 ** 3) ** 5));
    const typed = type => lesson.practiceQuestions.find(q => q.type === type); expect(Number(typed('input').acceptedAnswers[2])).toBeCloseTo((-1.1) ** 3, 10); expect((-4) ** typed('fill').acceptedAnswers[0] * 16).toBe((-4) ** 7);
    for (const { left, right } of typed('matching').pairs) { const [n, d = 1] = right.replace('−', '-').split('/').map(Number); expect(calc(inner(left))).toBeCloseTo(n / d, 10); }
    for (const step of typed('ordering').steps) expect(calc(inner(step))).toBe(-28);
    expect([400 / 2 ** 4, 400 / 2 ** 6 > 5, 400 / 2 ** 7]).toEqual([25, true, 3.125]); expect(3 ** 20).toBeGreaterThan(2 ** 30); expect(0.1 * 2 ** 30).toBeGreaterThan(1e8); expect(2 ** 12).toBe(4 ** 3 * 8 ** 2);
    const sums = [1, 2, 3].map(n => Array.from({ length: n }, (_, i) => (-0.5) ** (i + 1)).reduce((p, q) => p + q)); sums.forEach((s, i) => expect(Math.abs(s + 1 / 3)).toBeCloseTo([1 / 6, 1 / 12, 1 / 24][i], 12));
  });
});
