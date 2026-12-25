import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { AbsoluteExplorer } from './AbsoluteExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('absolute explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<AbsoluteExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const write = (...values) => values.forEach((value, i) => act(() => { const input = element.querySelectorAll('input')[i]; Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); }));
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));

  const times = (label, n) => { for (let i = 0; i < n; i++) click(label); };

  test('finding the place', () => {
    click('Έλεγξε'); status('ακόμη στο 0'); times('1 δεξιά', 2); click('0,5 δεξιά'); expect(text()).toBe(''); click('Έλεγξε'); status('στην άλλη πλευρά'); times('1 αριστερά', 4); click('Έλεγξε'); status('Βρες πρώτα πόσες'); times('1 αριστερά', 1); click('Έλεγξε'); status('Σωστά', 'αριθμός −2,5', '|−2,5| = |2,5| = 2,5'); expect(element.querySelectorAll('circle').length).toBe(2);
    click('Άλλος αριθμός'); times('1 δεξιά', 9); expect(element.querySelector('svg').getAttribute('aria-label')).toContain('στο 6'); click('0,5 αριστερά'); click('Έλεγξε'); status('αριθμός 5,5', 'τον −5,5');
  });

  test('comparing', () => {
    const sign = name => act(() => element.querySelector(`button[aria-label="${name}"]`).click());
    click('Σύγκρινε'); expect(text()).toBe(''); sign('μεγαλύτερο'); status('ισχύει για τις απόλυτες τιμές'); sign('ίσο'); status('Μεγαλύτερος είναι ο πιο δεξιός'); sign('μικρότερο'); status('Σωστά', 'Ο −4 είναι πιο μακριά'); times('Άλλο ζευγάρι', 4); expect(text()).toBe(''); expect(element.textContent).toContain('|−3|'); sign('μικρότερο'); status('Βρες πρώτα με ποιον'); sign('ίσο'); status('ίσοι με 3');
  });

  test('all integers', () => {
    click('Βρες όλους τους ακέραιους'); expect(button('Έλεγξε').disabled).toBe(true); click('5'); click('Έλεγξε'); status('δεν τους βρήκες όλους', 'αριστερά από το 0'); click('−4'); expect(text()).toBe(''); click('Έλεγξε'); status('Βάλε το −4'); click('−4'); click('−5'); click('Έλεγξε'); status('ταιριάζουν 2 αριθμοί: −5, 5'); click('Άλλη σχέση'); click('−4'); click('Έλεγξε'); status('ταιριάζει μόνο ο −4');
  });
});

describe('lesson g7-a7-2', () => {
  const lesson = content.lessonDetails['g7-a7-2'];
  const collect = value => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(collect) : []);
  const strings = collect(lesson);
  const formulas = value => collect(value).flatMap(text => [...text.matchAll(/\$([^$]+)\$/g)].map(m => m[1]));
  const code = source => source.replace(/\|\{?([^|]+?)\}?\|/g, 'Math.abs($1)').replace(/(\d)\.(?=\d{3})/g, '$1').replace(/\{,\}/g, '.').replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))').replace(/\\%/g, '*0.01').replace(/([\dx])(?=[x(])/g, '$1*').replace(/\\cdot/g, '*').replace(/:/g, '/');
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
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|-\\s*\\(-\\d+\\)\\s*[-+]/i);
    expect(lesson.experienceVersion).toBe(2); expect(lesson.practiceQuestions).toHaveLength(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.id)).size).toBe(12); expect(new Set(lesson.practiceQuestions.map(q => q.skill)).size).toBe(12);
    const choices = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options);
    for (const q of choices) { expect(new Set(q.options).size).toBe(4); expect(q.options[q.correct]).toBeDefined(); }
    for (const q of lesson.practiceQuestions.filter(q => q.options)) q.optionFeedback.forEach((feedback, i) => expect(Boolean(feedback)).toBe(i !== q.correct));
    const positions = lesson.assessment.questions.map(q => q.correct);
    expect(positions).toHaveLength(6); expect(Math.max(...[0, 1, 2, 3].map(i => positions.filter(p => p === i).length))).toBeLessThanOrEqual(2);
    expect(lesson.theory).toHaveLength(9); expect(lesson.attention).toHaveLength(6); expect(lesson.solutions).toHaveLength(4);
    for (const level of ['A', 'B', 'C']) expect(lesson.worksheet[level]).toHaveLength(3);
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-a7-3']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  test('every relation between numbers is true', () => {
    let checked = 0; const wrong = [];
    for (const formula of formulas({ ...lesson, assessment: lesson.assessment.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]), diagnostic: lesson.diagnostic.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]) })) {
      const sides = formula.split('=').filter(side => side && !/^[a-z]$/.test(side));
      if (sides.length < 2 || /[abxyz]|square|[<>]/.test(sides.join('').replace(/\\(frac|cdot|begin|end|array)/g, ''))) continue;
      checked += 1; const v = sides.map(side => evaluate(side));
      if (!v.every(value => close(value, v[0]))) wrong.push(formula);
    }
    expect(wrong).toEqual([]); expect(checked).toBeGreaterThan(14);
  });

  test('every comparison between numbers is true', () => {
    let checked = 0; const wrong = [];
    for (const formula of formulas({ ...lesson, practiceQuestions: lesson.practiceQuestions.map(q => [q.prompt, q.explanation, q.modelAnswer || '', q.options ? q.options[q.correct] : '']) })) {
      if (!/[<>]/.test(formula) || /[abxyz]|square/.test(formula.replace(/\\frac/g, ''))) continue;
      const parts = formula.split(/([<>=])/); if (parts.some(part => !part.trim())) continue; checked += 1;
      for (let i = 1; i < parts.length; i += 2) { const p = evaluate(parts[i - 1]), q = evaluate(parts[i + 1]); if (!(parts[i] === '<' ? p < q : parts[i] === '>' ? p > q : close(p, q))) wrong.push(formula); }
    }
    expect(wrong).toEqual([]); expect(checked).toBeGreaterThan(20);
  });

  test('answers of the problems are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const pick = part => { const found = all.filter(q => q.prompt.includes(part)); expect({ part, n: found.length }).toEqual({ part, n: 1 }); return found[0]; };
    const only = (part, test) => { const q = pick(part); expect({ part, ok: q.options.map(test) }).toEqual({ part, ok: q.options.map((_, i) => i === q.correct) }); };
    const value = s => { const t = s.replace(/\|\{(.+)\}\|/, '|$1|').replace(/\{,\}|,/g, '.').replace(/[$+]/g, ''), f = t.match(/^(-?)\\frac\{(\d+)\}\{(\d+)\}$/); return t.startsWith('|') ? Math.abs(value(t.slice(1, -1))) : f ? (f[1] ? -1 : 1) * f[2] / f[3] : Number(t); };
    const two = o => o.match(/\$[^$]+\$/g).map(value), sorted = list => list.every((v, i) => i === 0 || list[i - 1] < v);
    only('$-7{,}5$', o => value(o) === 7.5); only('είναι ο μεγαλύτερος;', o => value(o) === 0.4); only('δεξιά από το $-2$', o => value(o) > -2); only('μεγαλύτερη από 10', o => Math.abs(value(o)) > 10); only('$-\\frac{2}{9}$;', o => value(o) === 2 / 9); only('$-x=-13$', o => value(o) === 13); only('έχουν απόλυτη τιμή μεγαλύτερη από 2', o => Number(o) === [-4, -3, 3, 4].length); only('στην Κοζάνη, σε', o => value(o) > -9 && value(o) < -4); only('Πόσοι ακέραιοι αριθμοί', o => Number(o) === [-3, -2, -1, 0, 1].length);
    only('Ποια σχέση είναι σωστή', o => { const [, a, r, b] = o.match(/^\$(.+)([<>])(.+)\$$/); return r === '<' ? value(a) < value(b) : value(a) > value(b); }); only('Ποια ισότητα', o => { const [a, b] = o.slice(1, -1).split('='); return value(a) === value(b); });
    only('είναι αντίθετοι;', o => { const [a, b] = two(o); return a === -b; }); only('μικρότερος από $-3$', o => value(o) < -3 && Math.abs(value(o)) < 4); only('είναι ο μικρότερος;', o => value(o) === -0.7); only('απόλυτη τιμή 16', o => value(o) === 16);
    const typed = type => lesson.practiceQuestions.find(q => q.type === type); expect(value(typed('input').acceptedAnswers[0])).toBe(2 * 6.4); expect(-typed('fill').acceptedAnswers[0]).toBe(Math.floor(-7.2)); expect(sorted(typed('ordering').steps.map(value))).toBe(true); expect(typed('matching').pairs.map(p => p.right)).toEqual(['−9', '1,9', '−1', '0']);
  });
});
