import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { MultiplyingFractionExplorer } from './MultiplyingFractionExplorer';
import { gcd } from './equivalentFractionModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('multiplying fraction explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<MultiplyingFractionExplorer />)); });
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
  const TAKE = ['Αριθμητής του μέρους που παίρνω', 'Παρονομαστής του μέρους που παίρνω'], PAINT = ['Αριθμητής του χρωματισμένου μέρους', 'Παρονομαστής του χρωματισμένου μέρους'];

  test('part of a part', () => {
    expect(result().textContent).toBe(''); expect(element.querySelectorAll('[data-kind="painted"]')).toHaveLength(2); expect(element.querySelector('[data-kind="taken"]')).toBeNull();
    showResult();
    expect(text()).toContain('3/4 · 2/5 = 6/20'); expect(text()).toContain('6/20 = 3/10'); expect(text()).toContain('Συχνό λάθος: 6/8');
    expect(result().querySelectorAll('[data-kind="taken"]')).toHaveLength(6); expect(result().querySelectorAll('[data-kind="painted"]')).toHaveLength(2); expect(result().querySelectorAll('[data-kind="empty"]')).toHaveLength(12);
    set(PAINT[0], 5); expect(result().textContent).toBe(''); showResult(); expect(text()).toContain('3/4 · 5/5 = 15/20'); expect(text()).not.toContain('Συχνό λάθος');
    set(TAKE[0], 0); showResult(); expect(text()).toContain('0/20 = 0');
    set(TAKE[1], 2); set(TAKE[0], 2); showResult(); expect(text()).toContain('Παίρνουμε όλο το ορθογώνιο');
    clean();
  });

  test('simplifying first', () => {
    click('Πρώτα απλοποίηση'); expect(result().textContent).toBe(''); showResult();
    expect(text()).toContain('6/25 · 10/9 = 4/15'); expect(text()).toContain('6 : 3 = 2'); expect(text()).toContain('10 : 5 = 2'); expect(text()).toContain('= 60/225'); expect(text()).toContain('Συχνό λάθος: 1/15'); expect(text()).toContain('τους δύο αριθμητές, το 6 και το 10');
    set('Πρώτος παρονομαστής', 15); set('Πρώτος αριθμητής', 7); set('Δεύτερος αριθμητής', 11); set('Δεύτερος παρονομαστής', 4); showResult(); expect(text()).toContain('Δεν γίνεται απλοποίηση'); expect(text()).not.toContain('Συχνό λάθος');
    clean();
  });

  test('bigger or smaller', () => {
    click('Μεγαλώνει ή μικραίνει;'); showResult();
    expect(text()).toContain('6 · 2/3 = 4'); expect(text()).toContain('είναι μικρότερο από το 6'); expect(text()).toContain('Συχνό λάθος: 12/18');
    set('Μονάδες του δεύτερου παράγοντα', 1); showResult(); expect(text()).toContain('6 · 1 και 2/3 = 10'); expect(text()).toContain('είναι μεγαλύτερο από το 6'); expect(text()).toContain('Συχνό λάθος: 6 και 2/3');
    set('Αριθμητής του δεύτερου παράγοντα', 0); showResult(); expect(text()).toContain('είναι ίσο με το 6'); expect(text()).not.toContain('Συχνό λάθος');
    set('Αρχικός αριθμός', 0); showResult(); expect(text()).toContain('δίνει 0');
    clean();
  });

  test('extreme values render cleanly in every mode', () => {
    for (const [a, b, c, d] of [[0, 2, 0, 2], [8, 8, 8, 8], [1, 8, 1, 8], [2, 2, 0, 8]]) { set(TAKE[1], b); set(TAKE[0], a); set(PAINT[1], d); set(PAINT[0], c); showResult(); clean(); }
    click('Πρώτα απλοποίηση');
    for (const [a, b, c, d] of [[1, 2, 1, 2], [30, 30, 30, 30], [30, 2, 30, 2], [1, 30, 1, 30], [12, 18, 27, 8]]) { set('Πρώτος αριθμητής', a); set('Πρώτος παρονομαστής', b); set('Δεύτερος αριθμητής', c); set('Δεύτερος παρονομαστής', d); showResult(); clean(); }
    click('Μεγαλώνει ή μικραίνει;');
    for (const [q, w, n, d] of [[0, 0, 0, 2], [12, 3, 11, 12], [1, 0, 0, 2], [1, 0, 1, 12], [12, 0, 0, 5]]) { set('Αρχικός αριθμός', q); set('Μονάδες του δεύτερου παράγοντα', w); set('Παρονομαστής του δεύτερου παράγοντα', d); set('Αριθμητής του δεύτερου παράγοντα', n); showResult(); clean(); }
  });
});

describe('lesson g7-a2-5', () => {
  const lesson = content.lessonDetails['g7-a2-5'];
  const collect = value => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(collect) : []);
  const strings = collect(lesson);
  const FRACTION = /\\frac\{([^{}]+)\}\{([^{}]+)\}/g;
  const MIXED = /(?:\{\\large (\d+)\}|(\d+))\\frac\{([^{}]+)\}\{([^{}]+)\}/g; // 3\frac{1}{5} means 3 + 1/5
  const bare = source => source.replace(/\\left|\\right/g, '');
  const evaluate = source => {
    const program = bare(source).replace(MIXED, '(($1$2)+($3)/($4))').replace(FRACTION, '(($1)/($2))').replace(/\\cdot/g, '*').replace(/:/g, '/');
    return Function(`"use strict"; return (${program});`)();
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
    // Reciprocals and division of fractions belong to the next lesson, positive and negative numbers to a later chapter.
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|καταχρηστικ|αρνητικ|(?<!με)θετικ|\}\s*:|:\s*\\\\frac/i);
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
    expect(lesson.theory).toHaveLength(10);
    // Reciprocals are only defined here; the exercises belong to the division lesson.
    expect(JSON.stringify({ ...lesson, theory: [], plan: null })).not.toMatch(/αντίστροφ/i); expect(lesson.theory.filter(point => /ντίστροφ/.test(point))).toHaveLength(1); expect(lesson.attention).toHaveLength(6);
    for (const level of ['A', 'B', 'C']) expect(lesson.worksheet[level]).toHaveLength(3);
    expect(lesson.solutions).toHaveLength(4);
    expect(lesson.practiceQuestions.find(q => q.type === 'matching').pairs).toHaveLength(4);
    for (const hour of ['1η ώρα', '2η ώρα']) expect(lesson.plan.phases.filter(p => p.title.startsWith(hour)).reduce((n, p) => n + p.minutes, 0)).toBe(45);
    expect(lesson.minutes).toBe(90); expect(lesson.plan.duration).toBe('90 λεπτά');
    expect(lesson.recap.nextLessonIds).toEqual(['g7-a2-6']);
    expect(lesson.figures).toHaveLength(1); expect(lesson.figures[0].caption).not.toContain('$');
  });

  test('no product comes back, not even with its factors in another order', () => {
    // The factors of every product of numbers in a text, sorted, so that the order does not matter.
    const products = value => [...new Set(formulas(value).flatMap(formula => bare(formula).split(/[=<>+\-()]/)).filter(part => part.includes('\\cdot') && part.includes('\\frac') && !/square|alpha|gamma/.test(part))
      .map(part => part.split('\\cdot').filter(factor => factor.trim())).filter(factors => factors.length > 1 && factors.every(factor => factor.split('{').length === factor.split('}').length))
      .map(factors => factors.map(evaluate).sort((x, y) => x - y).map(x => x.toFixed(6)).join(' ')))];
    const { diagnostic, worksheet: { A, B, C }, plan, practiceQuestions, questions, assessment } = lesson;
    const items = [
      ...lesson.theory, lesson.example, lesson.guidedPractice.prompt, ...lesson.attention, ...diagnostic.questions.map(q => q.prompt), ...A, ...B, ...C, ...plan.exitTicket, ...plan.formativeAssessment,
      ...plan.differentiation.challenge, ...[...questions, ...assessment.questions, ...practiceQuestions].map(q => (q.pairs ? q.pairs.map(p => p.left) : q.prompt)),
    ].map(products);
    const all = items.flat();
    expect(all.length).toBeGreaterThan(50);
    expect(all.filter((product, i) => all.indexOf(product) !== i)).toEqual([]);
  });

  test('every numeric relation of the lesson is true, and so is every ΜΚΔ and ΕΚΠ', () => {
    let checked = 0;
    const wrong = [], wrongOptions = new Set([...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options).flatMap(q => q.options.filter((_, i) => i !== q.correct)));
    for (const formula of formulas(strings.filter(value => !wrongOptions.has(value)))) {
      const parts = formula.split(/([=<>])/), sides = parts.filter((_, i) => i % 2 === 0), signs = parts.filter((_, i) => i % 2 === 1);
      if (!signs.length || /square|alpha|beta/.test(formula)) continue;
      const results = sides.map(evaluate);
      if (!signs.every((sign, i) => (sign === '=' ? close(results[i], results[i + 1]) : !close(results[i], results[i + 1]) && (sign === '<') === (results[i] < results[i + 1])))) wrong.push(formula);
      checked += 1;
    }
    expect(wrong).toEqual([]); expect(checked).toBeGreaterThan(80);
    for (const value of strings) for (const [, kind, a, b, r] of value.matchAll(/(ΜΚΔ|ΕΚΠ)\((\d+),\s(\d+)\)\s=\s(\d+)/g)) expect(Number(r)).toBe(kind === 'ΜΚΔ' ? gcd(+a, +b) : a * b / gcd(+a, +b));
  });

  test('answers of the activities are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const only = (part, ok) => { const q = all.find(x => x.prompt.includes(part)); expect(q).toBeDefined(); expect({ part, right: q.options.map(o => Boolean(ok(o))) }).toEqual({ part, right: q.options.map((_, i) => i === q.correct) }); };
    const inner = text => (text.match(/\$([^$]+)\$/) || [null, text])[1];
    const is = target => o => close(evaluate(inner(o)), target);
    const irreducible = o => { const [, n, d] = inner(o).match(/\{(\d+)\}\{(\d+)\}/); return gcd(+n, +d) === 1; };
    only('ανάγωγο κλάσμα είναι ίσο', o => is(24 / 42)(o) && irreducible(o));
    only('ίσο με τον μεικτό', is(2 + 3 / 8));
    only('αυτοκόλλητα χαρίζει', is(48 * 3 / 4));
    only('ζυγίζουν 6 ίδια', is(6 * 3 / 8));
    only('μεγαλύτερο από το $\\frac{7}{9}$', o => evaluate(inner(o)) > 7 / 9 + 1e-9);
    only('κάνουν κάποιο άθλημα', is((1 - 3 / 5) * 5 / 9));
    only('Ποια πράξη δίνει', is(4 / 15));
    only('ένα μικρό κουτάκι', is(1 / 35));
    only('240 σελίδες', is((240 - 240 * 3 / 8) * 2 / 5));
    const direct = all.filter(q => q.options && /[Ππ]όσο κάνει/.test(q.prompt));
    expect(direct).toHaveLength(7);
    for (const q of direct) only(q.prompt, is(evaluate(inner(q.prompt))));
    const typed = type => lesson.practiceQuestions.find(q => q.type === type);
    expect(typed('input').acceptedAnswers[0]).toBe('6/5'); expect(close((2 + 4 / 5) * 3 / 7, 6 / 5)).toBe(true);
    expect(typed('fill').acceptedAnswers).toEqual(['7']); expect(close(3 / 8 * 7 / 5, 21 / 40)).toBe(true);
    const read = right => { const [f, w = '0'] = right.split(' και ').reverse(), [n, d = 1] = f.split('/').map(Number); return Number(w) + n / d; };
    const { pairs } = typed('matching');
    for (const { left, right } of pairs) expect(pairs.filter(p => close(read(p.right), evaluate(inner(left)))).map(p => p.right)).toEqual([right]);
    // Every step of the ordering before the last one keeps the same product.
    for (const step of typed('ordering').steps) expect(close(evaluate(inner(step)), 7 / 6 * 9 / 14)).toBe(true);
  });
});
