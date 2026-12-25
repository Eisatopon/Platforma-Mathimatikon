import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { RatioExplorer } from './RatioExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('ratio explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<RatioExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const write = (...values) => values.forEach((value, i) => act(() => { const input = element.querySelectorAll('input')[i]; Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); }));
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));
  const press = label => act(() => element.querySelector(`button[aria-label="${label}"]`).click());

  test('ratio', () => {
    expect(text()).toBe(''); show(); status('36 cm και το B είναι 90 cm', '0,4', 'τα 2/525 του B', '36 : 0,9 = 40'); press('B σε cm'); expect(text()).toBe(''); write('40', '20'); show(); status('2 φορές το B'); expect(text()).not.toContain('Συχνό'); write('20', '20'); show(); status('είναι ίσα'); expect(text()).not.toContain('άλλη σειρά'); write('3', '7'); show(); status('περίπου 0,429'); write('1', '3'); show(); status('το A είναι το 1/3'); press('B σε m'); write('1', '30'); show(); status('Σε δεκαδική μορφή: μικρότερο από 0,001.'); write('0', '7'); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined();
  });

  test('scale', () => {
    click('Κλίμακα'); show(); status('8 · 250 = 2.000', '2.000 : 100 = 20', 'μικρότερο από το σχέδιο'); write('50.000', '5'); show(); status('2,5 km'); write('1', '5'); show(); expect(text()).not.toContain('Συχνό'); click('Από την πραγματικότητα'); write('250', '8'); show(); status('8 m = 800 cm', '800 : 250 = 3,2'); write('1000000', '0,01'); show(); status('δεν φαίνεται'); write('700000', '0,01'); show(); status('1 : 700.000, δηλαδή λιγότερο από 0,001 cm'); write('2,5'); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined();
  });

  test('proportion', () => {
    click('Αναλογία'); show(); status('8x = 12 · 14', '8x = 168', 'x = 168 : 8 = 21', 'πλάτος 18 cm', 'Με πρόσθεση'); write('12', '8', '6'); show(); status('Με αφαίρεση', 'x = 72 : 8 = 9', 'πλάτος 10 cm', 'αφαιρέσεις'); write('10', '3', '4'); show(); status('≈ 13,333', 'περίπου 13,333 cm'); write('5', '5', '9'); show(); expect(text()).not.toContain('Συχνό'); write('5', '8', '8'); show(); status('x = 40 : 8 = 5'); write('41'); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined();
  });
});

describe('lesson g7-a6-2', () => {
  const lesson = content.lessonDetails['g7-a6-2'];
  const collect = value => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(collect) : []);
  const strings = collect(lesson);
  const formulas = value => collect(value).flatMap(text => [...text.matchAll(/\$([^$]+)\$/g)].map(m => m[1]));
  const code = source => source.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))').replace(/(\d)\.(?=\d{3})/g, '$1').replace(/\{,\}/g, '.').replace(/\\%/g, '*0.01').replace(/([\dx])(?=[x(])/g, '$1*').replace(/\\cdot/g, '*').replace(/:/g, '/');
  const evaluate = (source, x) => Function('x', `"use strict"; return (${code(source)});`)(x);
  const close = (p, q) => Math.abs(p - q) < 1e-9;
  const holds = (equation, x) => { const [left, right] = equation.split('='); return close(evaluate(left, x), evaluate(right, x)); };
  const N = text => (text.endsWith('%') ? 0.01 : 1) * Number(text.replace('%', '').replace(/\./g, '').replace(',', '.'));

  test('formulae typeset; structure, ids and timing are valid', () => {
    for (const value of strings) {
      expect(value.split('$').length % 2).toBe(1);
      for (const [, formula] of value.matchAll(/\$([^$]+)\$/g)) { expect(() => katex.renderToString(formula, { throwOnError: true })).not.toThrow(); expect(formula).not.toMatch(/[Α-Ωα-ω]|\d,\d/); }
    }
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|αρνητικ|ανάλογα ποσά έχουν|συντελεστ/i);
    expect(lesson.experienceVersion).toBe(2); expect(lesson.practiceQuestions).toHaveLength(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.id)).size).toBe(12); expect(new Set(lesson.practiceQuestions.map(q => q.skill)).size).toBe(12);
    const choices = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options);
    for (const q of choices) { expect(new Set(q.options).size).toBe(4); expect(q.options[q.correct]).toBeDefined(); }
    for (const q of lesson.practiceQuestions.filter(q => q.options)) q.optionFeedback.forEach((feedback, i) => expect(Boolean(feedback)).toBe(i !== q.correct));
    const positions = lesson.assessment.questions.map(q => q.correct);
    expect(positions).toHaveLength(6); expect(Math.max(...[0, 1, 2, 3].map(i => positions.filter(p => p === i).length))).toBeLessThanOrEqual(2);
    expect(lesson.theory).toHaveLength(9); expect(lesson.attention).toHaveLength(6); expect(lesson.solutions).toHaveLength(4);
    for (const level of ['A', 'B', 'C']) expect(lesson.worksheet[level]).toHaveLength(3);
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-a6-3']); expect(lesson.figures[0].caption).not.toContain('$');
  });

  test('every relation between numbers is true', () => {
    let checked = 0; const wrong = [];
    for (const formula of formulas({ ...lesson, diagnostic: lesson.diagnostic.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]) })) {
      const sides = formula.split('=').filter(side => !/^(x|[A-Z]+)$/.test(side));
      if (sides.length < 2 || sides.includes('') || /[a-dx]|square|>/.test(sides.join('').replace(/\\(frac|cdot)/g, ''))) continue;
      checked += 1; const v = sides.map(side => evaluate(side));
      if (!v.every(value => close(value, v[0]))) wrong.push(formula);
    }
    expect(wrong).toEqual([]); expect(checked).toBeGreaterThan(40);
  });

  test('answers of the problems are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const value = option => { const m = option.match(/^\$(?:\\frac\{(\d+)\}\{(\d+)\}|(\d+))\$$/); return m ? (m[3] ? Number(m[3]) : m[1] / m[2]) : N(option); };
    const right = (part, answer) => { const found = all.filter(q => q.prompt.includes(part)); expect({ part, n: found.length }).toEqual({ part, n: 1 }); const q = found[0]; expect({ part, ok: q.options.map(o => close(value(o), answer)) }).toEqual({ part, ok: q.options.map((_, i) => i === q.correct) }); };
    right('4x=26', 6.5); right('3{,}5', 350); right('γκολ', 21 / 14); right('600 g', 0.4); right('αυτοκινήτου', 4.4); right('{x}{20}', 15); right('τετραγωνάκια', 24); right('{8}{20}', 0.4); right('σπίτι', 4); right('μολύβια', 16 / 36); right('30 min', 4); right('διάδρομος', 21); right('{12}{8}', 7.5); right('σκύλου', 14);
    const wall = all.find(q => q.prompt.includes('τοίχος')); expect(wall.options[wall.correct]).toBe('$1:150$'); expect(600 / 4).toBe(150);
    const picture = all.find(q => q.prompt.includes('Μια εικόνα')); expect(picture.options.map(o => { const [w, h] = o.match(/\d+/g); return 4 * w === 3 * h; })).toEqual(picture.options.map((_, i) => i === picture.correct));
    const typed = type => lesson.practiceQuestions.find(q => q.type === type); expect(typed('input').acceptedAnswers).toEqual(['24']); expect(4800 / 200).toBe(24); expect(typed('fill').acceptedAnswers).toEqual(['21']); expect(21 / 35).toBeCloseTo(0.6);
    const proportions = { '\\frac{x}{9}=\\frac{8}{12}': 6, '\\frac{15}{x}=\\frac{5}{8}': 24, '\\frac{3}{4}=\\frac{x}{10}': 7.5, '\\frac{12}{x}=\\frac{8}{10}': 15, '\\frac{x}{6}=\\frac{4}{3}': 8, '\\frac{10}{15}=\\frac{24}{x}': 36, '\\frac{x}{14}=\\frac{5}{7}': 10, '\\frac{x}{28}=\\frac{3}{7}': 12, '\\frac{x}{8}=\\frac{1{,}5}{2}': 6, '\\frac{x}{5}=\\frac{2}{3}': 10 / 3 };
    for (const [e, x] of Object.entries(proportions)) { expect({ e, found: strings.some(item => item.includes(e)) }).toEqual({ e, found: true }); expect({ e, ok: holds(e.replace('1{,}5', '1.5'), x) }).toEqual({ e, ok: true }); }
    for (const [a, b, c, d] of [[20, 2, 5, 8], [3.2, 5, 2, 8], [1.25, 8, 2, 5]]) expect(a * b).toBeCloseTo(c * d);
    expect([29.7 / 21, 21 / 14.85, 20 / 15].map(v => v.toFixed(2))).toEqual(['1.41', '1.41', '1.33']);
  });
});
