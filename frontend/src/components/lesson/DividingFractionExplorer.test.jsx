import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { DividingFractionExplorer } from './DividingFractionExplorer';
import { gcd } from './equivalentFractionModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('dividing fraction explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<DividingFractionExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const set = (label, value) => {
    const control = element.querySelector(`input[aria-label="${label}"]`);
    expect(control).not.toBeNull();
    act(() => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(control, String(value)); control.dispatchEvent(new Event('input', { bubbles: true })); });
  };
  // What a screen reader gets: the drawn fractions are hidden and their plain text is read.
  const text = () => { const copy = element.cloneNode(true); copy.querySelectorAll('[aria-hidden="true"]').forEach(e => e.remove()); return copy.textContent; };
  const clean = () => expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity/);
  const result = () => element.querySelector('[role="status"]');
  const showResult = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); };
  const N = 'Αριθμητής του διαιρετέου', D = 'Παρονομαστής του διαιρετέου', n = 'Αριθμητής του διαιρέτη', d = 'Παρονομαστής του διαιρέτη';

  test('how many times it fits', () => {
    expect(result().textContent).toBe(''); showResult();
    expect(text()).toContain('5/2 : 3/4 = 3 και 1/3'); expect(text()).toContain('5/2 = 10/4'); expect(text()).toContain('Με ίδια μέρη: 5/2 = 10/4. Τώρα'); expect(text()).toContain('Περισσεύει το 1/4 της μονάδας. Το κομμάτι αυτό είναι το 1/3 του διαιρέτη'); expect(text()).toContain('Συχνό λάθος: λέμε ότι περισσεύει το 1/3');
    expect(result().querySelectorAll('[data-kind="whole"]')).toHaveLength(3); expect(result().querySelectorAll('[data-kind="rest"]')).toHaveLength(1);
    set(n, 2); expect(result().textContent).toBe(''); showResult(); expect(text()).toContain('χωρά ακριβώς 5 φορές'); expect(text()).not.toContain('Συχνό λάθος');
    set(n, 0); showResult(); expect(text()).toContain('Διαίρεση με το 0 δεν γίνεται');
    set(n, 5); set(N, 1); showResult(); expect(text()).toContain('δεν χωρά ούτε μία ολόκληρη φορά');
    expect(text()).toContain('Πορτοκαλί: όλος ο διαιρετέος'); expect(text()).not.toContain('πράσινο');
    set(N, 0); showResult(); expect(text()).toContain('Το πηλίκο είναι 0'); expect(text()).not.toMatch(/πράσινο|Πορτοκαλί/);
    set(N, 5); set(d, 2); set(n, 3); showResult(); expect(text()).toContain('Περισσεύει 1 μονάδα. Το κομμάτι αυτό είναι τα 2/3 του διαιρέτη'); expect(text()).toContain('περισσεύουν τα 2/3 της μονάδας');
    clean();
  });

  test('reciprocal and rule', () => {
    click('Αντίστροφος και κανόνας'); showResult();
    expect(text()).toContain('3/10 : 9/20 = 2/3'); expect(text()).toContain('9/20 · 20/9 = 1'); expect(text()).toContain('2/3 · 9/20 = 3/10'); expect(text()).toContain('Συχνό λάθος: 27/200');
    set(n, 20); showResult(); expect(text()).toContain('είναι ίσο με το 1'); expect(text()).not.toContain('Συχνό λάθος');
    set(n, 0); showResult(); expect(text()).toContain('Το 0 δεν έχει αντίστροφο');
    clean();
  });

  test('bigger or smaller', () => {
    click('Μεγαλώνει ή μικραίνει;'); showResult();
    expect(text()).toContain('6 : 3/5 = 10'); expect(text()).toContain('μεγαλύτερο από το 6'); expect(text()).toContain('Συχνό λάθος: 3 και 3/5');
    set('Μονάδες του διαιρέτη', 1); showResult(); expect(text()).toContain('μικρότερο από το 6'); expect(text()).toContain('1 και 3/5 = 8/5');
    set(n, 0); showResult(); expect(text()).toContain('ίσο με το 6'); expect(text()).not.toContain('Συχνό λάθος');
    set('Μονάδες του διαιρέτη', 2); showResult(); expect(text()).toContain('6 : 2 = 6/2 = 3');
    set('Μονάδες του διαιρέτη', 0); showResult(); expect(text()).toContain('Διαίρεση με το 0 δεν γίνεται');
    clean();
  });

  test('extreme values render cleanly in every mode', () => {
    for (const [a, b, c, e] of [[0, 1, 1, 8], [3, 1, 1, 8], [24, 8, 16, 8], [1, 8, 2, 1], [21, 7, 1, 8], [0, 8, 0, 1]]) { set(D, b); set(N, a); set(d, e); set(n, c); showResult(); clean(); }
    click('Αντίστροφος και κανόνας');
    for (const [a, b, c, e] of [[1, 1, 1, 1], [20, 1, 1, 20], [20, 20, 20, 20], [1, 20, 20, 1], [7, 3, 5, 11]]) { set(D, b); set(N, a); set(d, e); set(n, c); showResult(); clean(); }
    click('Μεγαλώνει ή μικραίνει;');
    for (const [q, w, c, e] of [[12, 0, 1, 6], [0, 0, 1, 2], [0, 3, 1, 2], [12, 3, 5, 6], [1, 3, 0, 2], [0, 0, 0, 2]]) { set('Διαιρετέος', q); set('Μονάδες του διαιρέτη', w); set(d, e); set(n, c); showResult(); clean(); }
  });
});

describe('lesson g7-a2-6', () => {
  const lesson = content.lessonDetails['g7-a2-6'];
  const collect = value => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(collect) : []);
  const strings = collect(lesson);
  const FRACTION = /\\d?frac\{([^{}]+)\}\{([^{}]+)\}/g;
  const MIXED = /(?:\{\\large (\d+)\}|(\d+))\\frac\{([^{}]+)\}\{([^{}]+)\}/g; // 3\frac{1}{5} means 3 + 1/5
  const bare = source => source.replace(/\\left|\\right|\\;/g, '');
  const evaluate = source => {
    let program = bare(source).replace(MIXED, '(($1$2)+($3)/($4))');
    while (/\\d?frac/.test(program)) { const next = program.replace(FRACTION, '(($1)/($2))'); if (next === program) return NaN; program = next; }
    return Function(`"use strict"; return (${program.replace(/\\cdot/g, '*').replace(/:/g, '/')});`)();
  };
  const close = (x, y) => Math.abs(x - y) < 1e-9;
  const formulas = value => collect(value).flatMap(text => [...text.matchAll(/\$([^$]+)\$/g)].map(m => m[1]));

  test('formulae typeset; structure, ids and timing are valid', () => {
    for (const value of strings) {
      expect(value.split('$').length % 2).toBe(1);
      for (const [, formula] of value.matchAll(/\$([^$]+)\$/g)) {
        expect(() => katex.renderToString(formula, { throwOnError: true })).not.toThrow();
        expect(formula).not.toMatch(/[Α-Ωα-ω]/);
      }
    }
    // Positive and negative numbers, equations and decimals belong to later chapters.
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|καταχρηστικ|αρνητικ|(?<!με)θετικ|εξίσωσ|δεκαδικ|\d,\d|\{,\}/i);
    expect(lesson.experienceVersion).toBe(2); expect(lesson.practiceQuestions).toHaveLength(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.id)).size).toBe(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.skill)).size).toBe(12);
    expect(lesson.practiceQuestions.filter(q => q.recall)).toHaveLength(1);
    const choices = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options);
    for (const q of choices) { expect(q.options).toHaveLength(4); expect(q.correct).toBeGreaterThanOrEqual(0); expect(q.correct).toBeLessThan(4); expect(new Set(q.options).size).toBe(4); }
    for (const q of lesson.practiceQuestions.filter(q => q.options)) {
      expect(q.optionFeedback).toHaveLength(4);
      q.optionFeedback.forEach((feedback, i) => expect(Boolean(feedback)).toBe(i !== q.correct));
    }
    const positions = lesson.assessment.questions.map(q => q.correct);
    expect(positions).toHaveLength(6);
    expect(Math.max(...[0, 1, 2, 3].map(i => positions.filter(p => p === i).length))).toBeLessThanOrEqual(2);
    expect(lesson.theory).toHaveLength(9); expect(lesson.attention).toHaveLength(6);
    for (const level of ['A', 'B', 'C']) expect(lesson.worksheet[level]).toHaveLength(3);
    expect(lesson.solutions).toHaveLength(4);
    expect(lesson.practiceQuestions.find(q => q.type === 'matching').pairs).toHaveLength(4);
    for (const hour of ['1η ώρα', '2η ώρα']) expect(lesson.plan.phases.filter(p => p.title.startsWith(hour)).reduce((n, p) => n + p.minutes, 0)).toBe(45);
    expect(lesson.minutes).toBe(90); expect(lesson.plan.duration).toBe('90 λεπτά');
    expect(lesson.recap.nextLessonIds).toEqual(['g7-a3-1']);
    expect(lesson.figures).toHaveLength(1); expect(lesson.figures[0].caption).not.toContain('$');
  });

  test('no division or product comes back, here or from the previous lesson', () => {
    // Every product or quotient of numbers as a value list; the order of the factors of a product does not matter.
    const tasks = value => [...new Set(formulas(value).filter(f => !/square|alpha|gamma/.test(f)).flatMap(f => bare(f).split(/[=<>+\-()]/)).filter(part => /:|\\cdot/.test(part) && part.includes('\\frac') && (part.match(/\{/g) || []).length === (part.match(/\}/g) || []).length)
      .map(part => {
        const sides = part.split(':').map(side => side.split('\\cdot').filter(x => x.trim()).map(x => evaluate(x).toFixed(6)).sort().join('*'));
        return sides.some(side => side === '') || (sides.length === 1 && !sides[0].includes('*')) ? null : sides.join(':');
      }).filter(Boolean))];
    const prompts = ({ diagnostic, worksheet: { A, B, C }, plan, practiceQuestions, questions, assessment }) => [
      ...diagnostic.questions.map(q => q.prompt), ...A, ...B, ...C, ...plan.exitTicket, ...plan.formativeAssessment, ...plan.differentiation.challenge,
      ...[...questions, ...assessment.questions, ...practiceQuestions].map(q => (q.pairs ? q.pairs.map(p => p.left) : q.prompt))];
    const own = [...lesson.theory, lesson.example, lesson.guidedPractice.prompt, ...lesson.attention, ...prompts(lesson)].flatMap(tasks);
    expect(own.length).toBeGreaterThan(55);
    expect(own.filter((task, i) => own.indexOf(task) !== i)).toEqual([]);
    const before = new Set(prompts(content.lessonDetails['g7-a2-5']).flatMap(tasks));
    expect(prompts(lesson).flatMap(tasks).filter(task => before.has(task))).toEqual([]);
  });

  test('every numeric relation of the lesson is true', () => {
    let checked = 0;
    const wrong = [], wrongOptions = new Set([...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options).flatMap(q => q.options.filter((_, i) => i !== q.correct)));
    for (const formula of formulas(strings.filter(value => !wrongOptions.has(value)))) {
      const parts = formula.split(/([=<>])/), sides = parts.filter((_, i) => i % 2 === 0), signs = parts.filter((_, i) => i % 2 === 1);
      if (!signs.length || /square|alpha|beta/.test(formula)) continue;
      const results = sides.map(evaluate);
      if (!signs.every((sign, i) => (sign === '=' ? close(results[i], results[i + 1]) : !close(results[i], results[i + 1]) && (sign === '<') === (results[i] < results[i + 1])))) wrong.push(formula);
      checked += 1;
    }
    expect(wrong).toEqual([]); expect(checked).toBeGreaterThan(100);
  });

  test('answers of the activities are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const only = (part, ok) => { const q = all.find(x => x.prompt.includes(part)); expect(q).toBeDefined(); expect({ part, right: q.options.map(o => Boolean(ok(o))) }).toEqual({ part, right: q.options.map((_, i) => i === q.correct) }); };
    const inner = text => (text.match(/\$([^$]+)\$/) || [null, text])[1];
    const is = target => o => close(evaluate(inner(o)), target);
    only('ίσο με τον μεικτό', is(3 + 2 / 7)); only('45 κάρτες', is(5));
    only('είναι αντίστροφοι;', o => { const [x, y] = formulas(o); return close(evaluate(x) * evaluate(y), 1); });
    only('σχοινί 6 μέτρων', is(15)); only('μικρότερο από το $\\frac{8}{9}$', o => evaluate(inner(o)) < 8 / 9 - 1e-9);
    only('6 σακουλάκια', is(4 / 5 / 6)); only('Ποιος πολλαπλασιασμός', is(5 / 9 / 7)); only('σύνθετο κλάσμα', is(3 / 8 / (9 / 4)));
    only('15 λίτρα λάδι', is(20)); only('24 σελίδες', is(64));
    const direct = all.filter(q => q.options && /[Ππ]όσο κάνει/.test(q.prompt));
    expect(direct).toHaveLength(6);
    for (const q of direct) only(q.prompt, is(evaluate(inner(q.prompt))));
    const typed = type => lesson.practiceQuestions.find(q => q.type === type);
    expect(typed('input').acceptedAnswers[0]).toBe('5/4'); expect(close(4.5 / 3.6, 5 / 4) && gcd(5, 4) === 1).toBe(true);
    expect(typed('fill').acceptedAnswers).toEqual(['3']); expect(close(5 / 9 / (3 / 4), 20 / 27)).toBe(true);
    const read = right => { const [n, d = 1] = right.split('/').map(Number); return n / d; };
    const { pairs } = typed('matching');
    for (const { left, right } of pairs) expect(pairs.filter(p => close(read(p.right), evaluate(inner(left)))).map(p => p.right)).toEqual([right]);
    // Every step of the ordering keeps the same value.
    for (const step of typed('ordering').steps) expect(close(evaluate(inner(step)), 7.5)).toBe(true);
  });
});
