import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { ProblemExplorer } from './ProblemExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('problem explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<ProblemExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const write = (...values) => values.forEach((value, i) => act(() => { const input = element.querySelectorAll('input')[i]; Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); }));
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));

  const slide = (label, value) => act(() => { const input = element.querySelector(`input[aria-label="${label}"]`); Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); });

  test('three ways', () => {
    expect(text()).toBe(''); show(); status('510 : 6 = 85', '10 · 85 = 850', '6 · x = 510 · 10 = 5.100', '5.100 : 6 = 850', '10 : 6 ≈ 1,667', 'Η αναγωγή στη μονάδα, γιατί'); slide('Σαπούνια που θέλω', 18); expect(text()).toBe(''); show(); status('3 · 510 = 1.530', 'Το 18 είναι πολλαπλάσιο του 6'); slide('Σαπούνια που θέλω', 9); slide('Λάδι που χρειάστηκε (g)', '500'); show(); status('≈ 83,333', 'προτιμώ άλλον τρόπο', 'κάνω τη διαίρεση μόνο στο τέλος', '= 750'); slide('Σαπούνια που θέλω', 3); show(); status('6 : 3 = 2', '500 : 2 = 250', 'διαιρείται ακριβώς με το 3'); slide('Σαπούνια που θέλω', 1); show(); status('6 φορές το 1', '500 : 6 ≈ 83,333', 'Ζητώ ακριβώς'); expect(text()).not.toContain('δεν βολεύει'); slide('Σαπούνια που θέλω', 6); show(); status('Δεν χρειάζεται πράξη'); slide('Λάδι που χρειάστηκε (g)', '0'); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined();
  });

  test('situations', () => {
    click('Είναι ανάλογα;'); click('Δεν είναι ανάλογα'); status('Σκέψου ξανά'); click('Είναι ανάλογα'); status('Σωστά', '10,50 €'); for (let i = 0; i < 7; i++) { click('Επόμενη κατάσταση'); expect(text()).toBe(''); } expect(element.textContent).toContain('Κατάσταση 8 από 8'); click('Δεν είναι ανάλογα'); status('24 : 8 = 3'); click('Επόμενη κατάσταση'); expect(element.textContent).toContain('Κατάσταση 1 από 8');
  });

  test('offers', () => {
    click('Ποια συμφέρει;'); show(); status('2,6 · 1.000 : 400 = 6,5', '4,5 · 1.000 : 750 = 6', 'στη συσκευασία B'); write('500', '3'); expect(text()).toBe(''); show(); status('Το 1 kg κοστίζει το ίδιο'); write('9999', '0,01', '9998', '0,01'); show(); status('χάνεται στη στρογγυλοποίηση');
  });
});

describe('lesson g7-a6-5', () => {
  const lesson = content.lessonDetails['g7-a6-5'];
  const collect = value => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(collect) : []);
  const strings = collect(lesson);
  const formulas = value => collect(value).flatMap(text => [...text.matchAll(/\$([^$]+)\$/g)].map(m => m[1]));
  const code = source => source.replace(/(\d)\.(?=\d{3})/g, '$1').replace(/\{,\}/g, '.').replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))').replace(/\\%/g, '*0.01').replace(/([\dx])(?=[x(])/g, '$1*').replace(/\\cdot/g, '*').replace(/:/g, '/');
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
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|αρνητικ/i);
    expect(lesson.experienceVersion).toBe(2); expect(lesson.practiceQuestions).toHaveLength(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.id)).size).toBe(12); expect(new Set(lesson.practiceQuestions.map(q => q.skill)).size).toBe(12);
    const choices = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options);
    for (const q of choices) { expect(new Set(q.options).size).toBe(4); expect(q.options[q.correct]).toBeDefined(); }
    for (const q of lesson.practiceQuestions.filter(q => q.options)) q.optionFeedback.forEach((feedback, i) => expect(Boolean(feedback)).toBe(i !== q.correct));
    const positions = lesson.assessment.questions.map(q => q.correct);
    expect(positions).toHaveLength(6); expect(Math.max(...[0, 1, 2, 3].map(i => positions.filter(p => p === i).length))).toBeLessThanOrEqual(2);
    expect(lesson.theory).toHaveLength(9); expect(lesson.attention).toHaveLength(6); expect(lesson.solutions).toHaveLength(4);
    for (const level of ['A', 'B', 'C']) expect(lesson.worksheet[level]).toHaveLength(3);
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-a6-6']); expect(lesson.figures[0].caption).not.toContain('$');
  });

  test('every relation between numbers is true', () => {
    let checked = 0; const wrong = [];
    for (const formula of formulas({ ...lesson, diagnostic: lesson.diagnostic.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]) })) {
      const sides = formula.split('=').filter(side => side && !/^[a-z]$/.test(side));
      if (sides.length < 2 || /[axyz]|square|>/.test(sides.join('').replace(/\\(frac|cdot|begin|end|array)/g, ''))) continue;
      checked += 1; const v = sides.map(side => evaluate(side));
      if (!v.every(value => close(value, v[0]))) wrong.push(formula);
    }
    expect(wrong).toEqual([]); expect(checked).toBeGreaterThan(70);
  });

  test('answers of the problems are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const pick = part => { const found = all.filter(q => q.prompt.includes(part)); expect({ part, n: found.length }).toEqual({ part, n: 1 }); return found[0]; };
    const only = (part, test) => { const q = pick(part); expect({ part, ok: q.options.map(test) }).toEqual({ part, ok: q.options.map((_, i) => i === q.correct) }); };
    const right = (part, answer) => only(part, o => close(N(o), answer));
    right('{x}{12}', 21); right('2{,}4$ kg', 2400); right('12\\%$ του 250', 30); right('σκύλος', 2.1 / 6 * 10); right('σούπα', 8 / 1.2 * 3); right('κόσμημα', 65); right('κέρματα', 60); right('τυρόπιτες', 7.2); right('κινητήρας', 4500 / 180 * 20); right('μπαταρία', 36); right('τσάι', 40);
    only('σταφύλια', o => { const [, a, b, c, d] = o.match(/frac\{(.+?)\}\{(.+?)\}=\\frac\{(.+?)\}\{(.+?)\}/).map(v => (v === 'x' ? 12 : Number(v))); return close(a * d, b * c); });
    only('υγρό', o => { const [l, e] = o.match(/[\d,]+/g).map(N); return close(e / l, 2.4); }); only('περνά από το $(4', o => { const [x, y] = o.match(/\d+/g).map(Number); return close(y / x, 5.5); });
    const typed = type => lesson.practiceQuestions.find(q => q.type === type); expect(N(typed('input').acceptedAnswers[0])).toBeCloseTo(11 / 4 * 14); expect(typed('fill').acceptedAnswers).toEqual(['360']); expect(typed('matching').pairs.map(p => N(p.right.match(/[\d,]+/)[0]))).toEqual([15 / 6, 6 / 15, 4 * 15 / 6, 5 * 6 / 15]);
    const solved = { '\\frac{240}{8}=\\frac{x}{14}': 420, '\\frac{35}{140}=\\frac{x}{100}': 25, '\\frac{3}{24}=\\frac{x}{28}': 3.5, '\\frac{19}{15}=\\frac{x}{60}': 76, '\\frac{35}{14}=\\frac{x}{32}': 80, '\\frac{34}{40}=\\frac{x}{100}': 85, '\\frac{80}{12}=\\frac{300}{x}': 45, '\\frac{1.300}{2}=\\frac{3.250}{x}': 5, '\\frac{52}{80}=\\frac{x}{100}': 65, '\\frac{1{,}2}{8}=\\frac{3}{x}': 20, '\\frac{200}{4}=\\frac{x}{60}': 3000, '\\frac{12}{9}=\\frac{x}{30}': 40, '\\frac{4}{50}=\\frac{40}{x}': 500, '\\frac{5}{50}=\\frac{40}{x}': 400, '\\frac{0{,}45}{18}=\\frac{x}{50}': 1.25, '\\frac{18}{45}=\\frac{x}{100}': 40, '0{,}85x=170': 200, '1{,}08x=81': 75, '1.300x=6.500': 5, '45x=1.800': 40 };
    for (const [e, x] of Object.entries(solved)) { const [l, r] = e.split('='); expect({ e, d: Math.abs(evaluate(l, x) - evaluate(r, x)) < 1e-9 }).toEqual({ e, d: true }); expect({ e, found: strings.some(item => item.includes(e)) }).toEqual({ e, found: true }); }
  });
});
