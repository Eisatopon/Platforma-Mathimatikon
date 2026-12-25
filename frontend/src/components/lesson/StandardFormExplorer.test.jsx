import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { StandardFormExplorer } from './StandardFormExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('standard form explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<StandardFormExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const write = (...values) => values.forEach((value, i) => {
    const control = element.querySelectorAll('input')[i];
    act(() => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(control, value); control.dispatchEvent(new Event('input', { bubbles: true })); });
  });
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  test('number to standard form', () => {
    expect(text()).toBe(''); show(); expect(text()).toContain('78.600.000 = 7,86 · 107'); expect(text()).toContain('Συχνό λάθος: 7,86 · 105. Ο αριθμός τελειώνει σε 5 μηδενικά'); expect(text()).toContain('Αυτό κάνει 786.000');
    write('5000'); expect(text()).toBe(''); show(); expect(text()).toContain('5.000 = 5 · 103'); expect(text()).toContain('δεν χρειάζεται υποδιαστολή'); expect(text()).not.toContain('Συχνό λάθος'); write('12.756'); show(); expect(text()).toContain('1,2756 · 104'); expect(text()).not.toContain('σβήνω');
    write('123.456.789.120'); show(); expect(text()).toContain('1,2345678912 · 1011'); expect(text()).not.toContain('Αυτό κάνει');
    write('7'); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined(); expect(element.querySelector('[role="alert"]')).not.toBeNull();
  });

  test('power to number', () => {
    click('Από δύναμη σε αριθμό'); show(); expect(text()).toContain('6,45 · 105 = 645.000'); expect(text()).toContain('Ναι'); expect(text()).toContain('Συχνό λάθος: 64.500.000');
    write('45', '3'); show(); expect(text()).toContain('δεν είναι μικρότερο από το 10'); expect(text()).toContain('4,5 · 104'); write('0,3', '4'); show(); expect(text()).toContain('είναι μικρότερο από το 1'); expect(text()).toContain('3 · 103');
    write('0,2', '1'); show(); expect(text()).toContain('= 2'); expect(text()).toContain('δεν χρειάζεται δύναμη'); write('0', '5'); show(); expect(text()).toContain('Το 0 δεν γράφεται'); write('1', '12'); show(); expect(text()).toContain('1.000.000.000.000'); write('1,234', '1'); show(); expect(text()).toContain('12,34');
    write('5', '13'); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined();
  });

  test('comparison', () => {
    click('Σύγκριση'); show(); expect(text()).toContain('8,3 · 105 < 1,6 · 106'); expect(text()).toContain('Συχνό λάθος'); expect(text()).toContain('830.000 < 1.600.000');
    write('6,3', '4', '6,41', '4'); show(); expect(text()).toContain('6,3 < 6,41'); expect(text()).not.toContain('Συχνό λάθος'); write('45', '3', '4,5', '4'); show(); expect(text()).toContain('Είναι ο ίδιος αριθμός'); expect(text()).toContain('Τυποποιημένες μορφές');
    write('0,1', '1', '2', '3'); show(); expect(text()).toContain('μικρότερος από το 10'); write('0', '1', '0', '3'); show(); expect(text()).toContain('0 = 0');
  });
});

describe('lesson g7-a3-4', () => {
  const lesson = content.lessonDetails['g7-a3-4'];
  const collect = value => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(collect) : []);
  const strings = collect(lesson);
  const formulas = value => collect(value).flatMap(text => [...text.matchAll(/\$([^$]+)\$/g)].map(m => m[1]));
  const evaluate = source => {
    const program = source.replace(/(\d)\.(?=\d{3})/g, '$1').replace(/\{,\}/g, '.').replace(/\^\{(\d+)\}/g, '^$1').replace(/\\cdot/g, '*').replace(/:/g, '/').replace(/\^/g, '**');
    return Function(`"use strict"; return (${program});`)();
  };
  const close = (x, y) => Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(y));
  const inner = text => (text.match(/\$([^$]+)\$/) || [null, text])[1];
  const isStandard = formula => /^[1-9](\{,\}\d*[1-9])?\\cdot10\^(\d|\{\d+\})$/.test(formula);

  test('formulae typeset; structure, ids and timing are valid', () => {
    for (const value of strings) {
      expect(value.split('$').length % 2).toBe(1);
      for (const [, formula] of value.matchAll(/\$([^$]+)\$/g)) { expect(() => katex.renderToString(formula, { throwOnError: true })).not.toThrow(); expect(formula).not.toMatch(/[Α-Ωα-ω]|\d,\d|\^\d\d/); }
    }
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|αρνητικ|(?<!με)θετικ|εξίσωσ|ποσοστ|%|περιοδικ/i);
    expect(lesson.experienceVersion).toBe(2); expect(lesson.practiceQuestions).toHaveLength(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.id)).size).toBe(12); expect(new Set(lesson.practiceQuestions.map(q => q.skill)).size).toBe(12);
    const choices = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options);
    for (const q of choices) { expect(new Set(q.options).size).toBe(4); expect(q.options[q.correct]).toBeDefined(); }
    for (const q of lesson.practiceQuestions.filter(q => q.options)) q.optionFeedback.forEach((feedback, i) => expect(Boolean(feedback)).toBe(i !== q.correct));
    const positions = lesson.assessment.questions.map(q => q.correct);
    expect(positions).toHaveLength(6); expect(Math.max(...[0, 1, 2, 3].map(i => positions.filter(p => p === i).length))).toBeLessThanOrEqual(2);
    expect(lesson.theory).toHaveLength(9); expect(lesson.attention).toHaveLength(6); expect(lesson.solutions).toHaveLength(4);
    for (const level of ['A', 'B', 'C']) expect(lesson.worksheet[level]).toHaveLength(3);
    expect(lesson.practiceQuestions.find(q => q.type === 'matching').pairs).toHaveLength(4);
    expect(lesson.plan.phases.reduce((n, p) => n + p.minutes, 0)).toBe(45); expect(lesson.minutes).toBe(45); expect(lesson.plan.duration).toBe('45 λεπτά'); expect(lesson.recap.nextLessonIds).toEqual(['g7-a3-5']); expect(lesson.figures[0].caption).not.toContain('$');
  });

  test('every relation is true', () => {
    let checked = 0; const wrong = [];
    const wrongOptions = new Set(lesson.assessment.questions.flatMap(q => q.options.filter((_, i) => i !== q.correct)));
    for (const formula of formulas(strings.filter(value => !wrongOptions.has(value)))) {
      const parts = formula.split(/(=|<|>)/), sides = parts.filter((_, i) => i % 2 === 0), signs = parts.filter((_, i) => i % 2 === 1);
      if (!signs.length || /square/.test(formula)) continue;
      const v = sides.map(evaluate); checked += 1;
      if (!signs.every((sign, i) => ({ '=': close(v[i], v[i + 1]), '<': v[i] < v[i + 1], '>': v[i] > v[i + 1] })[sign])) wrong.push(formula);
    }
    expect(wrong).toEqual([]); expect(checked).toBeGreaterThan(55);
  });

  test('no large number comes back in another exercise', () => {
    const { theory, example, guidedPractice, attention, worksheet: { A, B, C }, plan, diagnostic, questions, assessment, practiceQuestions } = lesson;
    // The value of every number with a power of ten and of every large number, without the powers of ten themselves.
    const keys = group => new Set(formulas(group).flatMap(f => f.match(/\d[\d.]*(?:\{,\}\d+)?\\cdot10\^(?:\d|\{\d+\})|(?<![\d}])\d{1,3}(?:\.\d{3})+/g) || []).map(evaluate).map(v => Number(v.toPrecision(12))).filter(v => !Number.isInteger(Math.log10(v)) && v >= 10000));
    const groups = [[theory, example.text, guidedPractice.prompt], ...attention, ...A, ...B, ...C, ...plan.exitTicket, ...plan.formativeAssessment, ...plan.differentiation.challenge,
      ...[...diagnostic.questions, ...questions, ...assessment.questions, ...practiceQuestions].map(q => [q.prompt, q.steps, q.pairs && q.pairs.map(p => p.left), q.options && /μεγαλύτερο/.test(q.prompt) && q.options])];
    const seen = new Set(), repeated = [];
    groups.forEach(group => { const own = keys(group); own.forEach(key => seen.has(key) && repeated.push(key)); own.forEach(key => seen.add(key)); });
    expect(seen.size).toBeGreaterThan(50); expect(repeated.filter(v => v !== 150000000)).toEqual([]);
  });

  test('answers of the activities are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const only = (part, ok) => { const q = all.find(x => x.prompt.includes(part)); expect(q).toBeDefined(); expect({ part, right: q.options.map(o => Boolean(ok(inner(o)))) }).toEqual({ part, right: q.options.map((_, i) => i === q.correct) }); };
    const form = target => o => isStandard(o) && close(evaluate(o), target), is = target => o => close(evaluate(o), target);
    only('το $100.000$', is(1e5)); only('4{,}06', is(4060)); only('4{,}096', is(409600)); only('7{,}15', is(71500)); only('2{,}3\\cdot10^8', is(2.3e8)); only('8.1E10', is(8.1e10)); only('10 ψηφία', is(9)); only('906:25', o => o === 'πηλίκο 36 και υπόλοιπο 6');
    only('730.000', form(730000)); only('206.000', form(206000)); only('10{,}4', form(1.04e7)); only('Ποσειδώνας', form(4.5e9)); only('συνδετήρες', form(140000)); only('0{,}06', form(600000)); only('είναι γραμμένος σε τυποποιημένη', isStandard);
    const largest = all.filter(x => /μεγαλύτερο/.test(x.prompt)); expect(largest).toHaveLength(2);
    for (const q of largest) { const v = q.options.map(o => evaluate(inner(o))); expect(v.indexOf(Math.max(...v))).toBe(q.correct); }
    only('ανισότητα', evaluate); expect(9.035 * 1e4).toBe(90350); expect(150000 / 384).toBe(390.625);
    const typed = type => lesson.practiceQuestions.find(q => q.type === type);
    expect(Number(typed('input').acceptedAnswers[1])).toBe(2016000); expect(close(3.94 * 10 ** Number(typed('fill').acceptedAnswers[0]), 39400000)).toBe(true);
    const words = { 'εκατομμύρια': 1e6, 'δισεκατομμύρια': 1e9 };
    for (const { left, right } of typed('matching').pairs) { const [n, unit] = right.split(' '); expect(close(evaluate(inner(left)), Number(n) * words[unit])).toBe(true); expect(isStandard(inner(left))).toBe(true); }
    expect(365 * 24 * 3600).toBe(31536000); expect(1.28e11 / 3.2e6).toBe(40000);
  });
});
