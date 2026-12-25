import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { DecimalOperationsExplorer } from './DecimalOperationsExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('decimal operations explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<DecimalOperationsExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const write = (x, y) => [x, y].forEach((value, i) => {
    const control = element.querySelectorAll('input')[i];
    act(() => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(control, value); control.dispatchEvent(new Event('input', { bubbles: true })); });
  });
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity/); };

  test('addition and subtraction', () => {
    expect(text()).toBe(''); show(); expect(text()).toContain('7,8 + 2,45 = 10,25'); expect(text()).toContain('Συχνό λάθος: 3,23'); expect(text()).toContain('10,25 − 2,45 = 7,8');
    click('Αφαίρεση'); expect(text()).toBe(''); show(); expect(text()).toContain('7,8 − 2,45 = 5,35'); expect(element.textContent).toContain('Μειωτέος');
    write('1', '2,5'); show(); expect(text()).toContain('δεν γίνεται ακόμη');
    click('Πρόσθεση'); write('1,5', '2,5'); show(); expect(text()).toContain('4,0 = 4'); expect(text()).not.toContain('Συχνό λάθος');
    write('1,', '2'); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined(); expect(element.querySelector('[role="alert"]')).not.toBeNull();
  });

  test('multiplication', () => {
    click('Πολλαπλασιασμός'); show(); expect(text()).toContain('26 · 35 = 910'); expect(text()).toContain('1 + 2 = 3'); expect(text()).toContain('0,910 = 0,91'); expect(text()).toContain('Συχνό λάθος: 9,10'); expect(text()).toContain('μικρότερο από το 2,6');
    write('2,5', '0,4'); show(); expect(text()).toContain('Συχνό λάθος: 10,0');
    write('1.000', '3'); expect(element.querySelector('[role="alert"]')).not.toBeNull();
    write('12', '10'); show(); expect(text()).toContain('Δεν χρειάζεται υποδιαστολή'); expect(text()).not.toContain('Συχνό λάθος');
    write('0', '3,5'); show(); expect(text()).not.toContain('Είναι λογικό');
  });

  test('division', () => {
    click('Διαίρεση'); show(); expect(text()).toContain('3,9 : 0,15 = 26'); expect(text()).toContain('390 : 15'); expect(text()).toContain('Συχνό λάθος: 0,26'); expect(text()).toContain('26 · 0,15 = 3,9');
    write('2', '3'); show(); expect(text()).toContain('2 : 3 ≈ 0,67'); expect(text()).toContain('0,666…'); expect(text()).not.toContain('Έλεγχος');
    write('4', '0,0'); show(); expect(text()).toContain('Διαίρεση με το 0 δεν γίνεται');
    write('0,01', '3'); show(); expect(text()).toContain('0,01 : 3 = 0,003…'); expect(text()).not.toContain('≈'); expect(text()).toContain('Το πηλίκο δεν είναι 0.'); expect(text()).toContain('δεν τελειώνει');
    write('1', '16'); show(); expect(text()).toContain('θα τελειώσει');
    write('6', '2,00'); show(); expect(text()).toContain('2,00 = 2'); expect(text()).toContain('διαιρώ κατευθείαν'); expect(text()).not.toContain('Συχνό λάθος');
    write('6', '0,50'); show(); expect(text()).toContain('6 : 0,5 = 60 : 5'); expect(text()).toContain('Συχνό λάθος: 1,2');
    write('5', '4'); show(); expect(text()).toContain('5 : 4 = 1,25'); expect(text()).not.toContain('Συχνό λάθος');
  });

  test('extreme values render cleanly', () => {
    for (const mode of ['Πρόσθεση και αφαίρεση', 'Πολλαπλασιασμός', 'Διαίρεση']) { click(mode); for (const pair of [['0', '0'], ['99,999', '99,999'], ['99,999', '0,001'], ['0,001', '99,999'], ['1', '1'], ['5,000', '0,10']]) { write(...pair); show(); } }
  });
});

describe('lesson g7-a3-2', () => {
  const lesson = content.lessonDetails['g7-a3-2'];
  const collect = value => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(collect) : []);
  const strings = collect(lesson);
  const formulas = value => collect(value).flatMap(text => [...text.matchAll(/\$([^$]+)\$/g)].map(m => m[1]));
  const evaluate = source => {
    const program = source.replace(/(\d)\.(\d{3})/g, '$1$2').replace(/\{,\}/g, '.').replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))').replace(/\\cdot/g, '*').replace(/:/g, '/').replace(/\^/g, '**');
    return Function(`"use strict"; return (${program});`)();
  };
  const close = (x, y) => Math.abs(x - y) < 1e-9;
  const inner = text => (text.match(/\$([^$]+)\$/) || [null, text])[1];

  test('formulae typeset; structure, ids and timing are valid', () => {
    for (const value of strings) {
      expect(value.split('$').length % 2).toBe(1);
      for (const [, formula] of value.matchAll(/\$([^$]+)\$/g)) { expect(() => katex.renderToString(formula, { throwOnError: true })).not.toThrow(); expect(formula).not.toMatch(/[Α-Ωα-ω]|\d,\d/); }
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
    for (const hour of ['1η ώρα', '2η ώρα']) expect(lesson.plan.phases.filter(p => p.title.startsWith(hour)).reduce((n, p) => n + p.minutes, 0)).toBe(45);
    expect(lesson.minutes).toBe(90); expect(lesson.plan.duration).toBe('90 λεπτά'); expect(lesson.recap.nextLessonIds).toEqual(['g7-a3-3']); expect(lesson.figures[0].caption).not.toContain('$');
  });

  test('no operation comes back, not even with the decimal point elsewhere', () => {
    const { theory, example, guidedPractice, attention, worksheet: { A, B, C }, plan, diagnostic, questions, assessment, practiceQuestions } = lesson;
    // 2,4·0,3 and 24·3 have the same key. Powers of ten are left out: they only move the decimal point.
    const digits = n => n.replace(/\{,\}|\./g, '').replace(/^0+|0+$/g, '');
    const keys = group => new Set(formulas(group).flatMap(f => [...f.replace(/\s/g, '').matchAll(/(?<![\d}^])(\d[\d.{,}]*?)(\\cdot|:|\+|-)(\d[\d.{,}]*)(?![\d{,}^])/g)])
      .map(([, x, sign, y]) => [digits(x), sign, digits(y)]).filter(([x, , y]) => x.length + y.length > 2 && x !== '1' && y !== '1')
      .map(([x, sign, y]) => (sign === '\\cdot' || sign === '+' ? [x, y].sort().join(sign) : x + sign + y)));
    const groups = [[theory, example.text, guidedPractice.prompt], ...attention, ...A, ...B, ...C, ...plan.exitTicket, ...plan.formativeAssessment, ...plan.differentiation.challenge,
      ...[...diagnostic.questions, ...questions, ...assessment.questions, ...practiceQuestions].map(q => [q.prompt, q.pairs && q.pairs.map(p => p.left)])];
    const seen = new Set(), repeated = [];
    groups.forEach(group => { const own = keys(group); own.forEach(key => seen.has(key) && repeated.push(key)); own.forEach(key => seen.add(key)); });
    expect(seen.size).toBeGreaterThan(50); expect(repeated).toEqual([]);
  });

  test('every numeric relation is true', () => {
    let checked = 0;
    const wrongOptions = new Set([...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options).flatMap(q => q.options.filter((_, i) => i !== q.correct))), wrong = [];
    for (const formula of formulas(strings.filter(value => !wrongOptions.has(value)))) {
      const parts = formula.split(/(=|<|>|\\ge|\\approx)/), sides = parts.filter((_, i) => i % 2 === 0), signs = parts.filter((_, i) => i % 2 === 1);
      if (!signs.length || /square/.test(formula) || !sides[sides.length - 1].trim()) continue;
      const v = sides.map(side => evaluate(side.replace('\\dots', '')));
      if (!signs.every((sign, i) => ({ '=': close(v[i], v[i + 1]), '<': v[i] < v[i + 1], '>': v[i] > v[i + 1], '\\ge': v[i] >= v[i + 1], '\\approx': Math.abs(v[i] - v[i + 1]) <= 0.2 + 1e-9 })[sign])) wrong.push(formula);
      checked += 1;
    }
    expect(wrong).toEqual([]); expect(checked).toBeGreaterThan(110);
  });

  test('answers of the activities are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const only = (part, ok) => { const q = all.find(x => x.prompt.includes(part)); expect(q).toBeDefined(); expect({ part, right: q.options.map(o => Boolean(ok(inner(o)))) }).toEqual({ part, right: q.options.map((_, i) => i === q.correct) }); };
    const is = target => o => close(evaluate(o), target);
    const direct = all.filter(q => q.options && q.prompt.startsWith('Πόσο κάνει')); expect(direct).toHaveLength(12);
    for (const q of direct) only(q.prompt, is(evaluate(inner(q.prompt))));
    only('\\frac{35}', is(0.035)); only('ίδιο πηλίκο', is(50)); only('μικρότερο από το 24', o => evaluate(o) < 24); only('ορθογώνιο', is(2.4)); only('500 ίδια', is(52 / 500)); only('16{,}583', is(16.6));
    const typed = type => lesson.practiceQuestions.find(q => q.type === type);
    expect(typed('input').acceptedAnswers).toEqual(['2,56', '2,560']); expect(close(12.8 / 5, 2.56)).toBe(true); expect(typed('fill').acceptedAnswers).toEqual(['100']);
    const { pairs } = typed('matching');
    for (const { left, right } of pairs) expect(pairs.filter(p => close(Number(p.right.replace(',', '.')), evaluate(inner(left)))).map(p => p.right)).toEqual([right]);
    expect(evaluate(inner(typed('ordering').prompt))).toBeCloseTo(3.6); expect(evaluate(inner(lesson.worksheet.C[0]))).toBeCloseTo(3.4);
  });
});
