import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { DivisibilityExplorer } from './DivisibilityExplorer';
import { compareNumbers, describeFactors } from './divisibilityModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('divisibility explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<DivisibilityExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const press = label => { const b = element.querySelector(`button[aria-label="${label}"]`); expect(b).not.toBeNull(); act(() => b.click()); };
  const set = (label, value) => {
    const control = element.querySelector(`input[aria-label="${label}"]`);
    expect(control).not.toBeNull();
    act(() => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(control, String(value)); control.dispatchEvent(new Event('input', { bubbles: true })); });
  };
  const text = () => element.textContent;
  const clean = () => expect(text()).not.toMatch(/undefined|NaN|null|Infinity/);
  const showResult = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); };

  test('rules: the digits we look at, the check, the usual mistake', () => {
    expect(text()).toContain('το 1.314 διαιρείται με το 3;');
    expect(text()).not.toContain('Προσθέτουμε όλα τα ψηφία');
    showResult();
    expect(text()).toContain('Ναι, το 1.314 διαιρείται με το 3.');
    expect(text()).toContain('1 + 3 + 1 + 4 = 9');
    expect(text()).toContain('1.314 = 3·438 + 0');
    expect(text()).toContain('«το 1.314 τελειώνει σε 4, άρα δεν διαιρείται με το 3»');
    expect(text()).toContain('ένα από τα 1, 4, 7.');
    expect(element.querySelectorAll('[data-used]')).toHaveLength(4);
    press('Διαιρέτης 25');
    expect(text()).not.toContain('Έλεγχος με διαίρεση');
    showResult();
    expect(element.querySelectorAll('[data-used]')).toHaveLength(2);
    expect(text()).toContain('Πρέπει να αλλάξει και το ψηφίο των δεκάδων.');
    press('Διαιρέτης 2'); showResult();
    expect(text()).not.toContain('Συχνό λάθος');
    press('Χιλιάδες: ένα λιγότερο');
    expect(text()).not.toContain('Έλεγχος με διαίρεση');
    for (let i = 0; i < 3; i++) press('Εκατοντάδες: ένα λιγότερο');
    press('Διαιρέτης 4'); showResult();
    expect(text()).toContain('κοιτάμε όλο το 14');
    press('Δεκάδες: ένα λιγότερο'); for (let i = 0; i < 4; i++) press('Μονάδες: ένα λιγότερο'); showResult();
    expect(text()).toContain('Ναι, το 0 διαιρείται με το 4.');
    clean();
  });

  test('factorisation: composite, prime, 1', () => {
    click('Ανάλυση σε πρώτους');
    expect(element.querySelector('table')).toBeNull();
    showResult();
    expect(text()).toContain('84 = 2²·3·7');
    expect(element.querySelectorAll('[data-step]')).toHaveLength(4);
    expect(text()).toContain('Συχνό λάθος: 84 = 4·21.');
    set('Αριθμός', 97);
    expect(text()).not.toContain('είναι πρώτος αριθμός');
    showResult();
    expect(text()).toContain('Το 97 είναι πρώτος αριθμός.');
    expect(text()).toContain('τους πρώτους 2, 3, 5, 7');
    set('Αριθμός', 1); showResult();
    expect(text()).toContain('ούτε πρώτος ούτε σύνθετος');
    clean();
  });

  test('ΜΚΔ or ΕΚΠ: same numbers, different question', () => {
    click('ΜΚΔ ή ΕΚΠ;');
    expect(text()).not.toContain('Απάντηση');
    showResult();
    expect(text()).toContain('Απάντηση: 6 πακέτα');
    expect(Array.from(element.querySelectorAll('[data-marked]')).map(e => e.textContent)).toEqual(['6', '6']);
    click('Ξανά μαζί');
    expect(text()).not.toContain('Απάντηση');
    showResult();
    expect(text()).toContain('Απάντηση: 72 δευτερόλεπτα');
    set('Πρώτο φως', 25); showResult();
    expect(text()).toContain('πρώτοι μεταξύ τους');
    expect(text()).not.toContain('Συχνό λάθος');
    set('Πρώτο φως', 24); showResult();
    expect(text()).toContain('Οι αριθμοί είναι ίσοι');
    set('Πρώτο φως', 12); showResult();
    expect(text()).toContain('Το 12 διαιρεί το 24.');
    clean();
  });

  test('extreme values render cleanly in every mode', () => {
    click('Ανάλυση σε πρώτους');
    for (const n of [1, 2, 3, 4, 5, 128, 180, 199, 200]) { set('Αριθμός', n); showResult(); clean(); }
    click('ΜΚΔ ή ΕΚΠ;');
    for (const label of ['Ίδια πακέτα', 'Ξανά μαζί']) {
      click(label);
      const [first, second] = label === 'Ξανά μαζί' ? ['Πρώτο φως', 'Δεύτερο φως'] : ['Μολύβια', 'Γόμες'];
      for (const a of [1, 42, 59, 60]) for (const b of [1, 55, 60]) { set(first, a); set(second, b); showResult(); clean(); }
    }
  });
});

describe('lesson g7-a1-5', () => {
  const lesson = content.lessonDetails['g7-a1-5'];
  const strings = [];
  const collect = value => {
    if (typeof value === 'string') strings.push(value);
    else if (Array.isArray(value)) value.forEach(collect);
    else if (value && typeof value === 'object') Object.values(value).forEach(collect);
  };
  collect(lesson);
  const evaluate = source => Function(`"use strict"; return (${source.replace(/\\cdot/g, '*').replace(/\^\{?(\d+)\}?/g, '**$1').replace(/:/g, '/').replace(/\.(?=\d{3})/g, '')});`)();
  const isPrime = n => describeFactors(n).kind === 'prime';

  test('formulae typeset; structure, ids and timing are valid', () => {
    for (const value of strings) {
      expect(value.split('$').length % 2).toBe(1);
      for (const match of value.matchAll(/\$([^$]+)\$/g)) {
        expect(() => katex.renderToString(match[1], { throwOnError: true })).not.toThrow();
        expect(match[1]).not.toMatch(/[Α-Ωα-ω]/); // Greek words stay outside formulae
      }
    }
    // Fractions are taught in the next lesson. Products are written with a dot.
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\frac|\\\\times|κλάσμα/);
    expect(lesson.experienceVersion).toBe(2); expect(lesson.practiceQuestions).toHaveLength(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.id)).size).toBe(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.skill)).size).toBe(12);
    expect(lesson.practiceQuestions.filter(q => q.recall)).toHaveLength(1);
    const choices = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options);
    expect(new Set(choices.map(q => q.prompt)).size).toBe(choices.length);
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
    expect(lesson.plan.phases.reduce((n, p) => n + p.minutes, 0)).toBe(lesson.minutes);
    // Two teaching hours of 45 minutes.
    for (const hour of ['1η ώρα', '2η ώρα']) expect(lesson.plan.phases.filter(p => p.title.startsWith(hour)).reduce((n, p) => n + p.minutes, 0)).toBe(45);
    // One method for everyone: the exponents rule appears only in the optional theory item and in the challenge.
    const common = { ...lesson, theory: lesson.theory.filter(t => !t.startsWith('**Προαιρετικά')), plan: { ...lesson.plan, differentiation: null } };
    expect(common.theory).toHaveLength(8);
    expect(JSON.stringify(common)).not.toMatch(/(?:μικρότερ|μεγαλύτερ)\S* εκθέτ/);
    expect(lesson.plan.duration).toBe(`${lesson.minutes} λεπτά`);
    expect(lesson.recap.nextLessonIds).toEqual(['g7-a2-1']);
    expect(lesson.figures).toHaveLength(1);
    expect(lesson.figures[0].caption).not.toContain('$'); // captions do not typeset LaTeX
  });

  test('every numeric equality of the lesson is true', () => {
    let checked = 0;
    for (const value of strings) for (const match of value.matchAll(/\$([^$]+)\$/g)) {
      const sides = match[1].split('=');
      if (sides.length < 2 || !sides.every(side => side.trim() && /^(?:\d|\\cdot|[ +\-:().^{}])+$/.test(side) && !/(?:\\cdot|[+\-:])\s*$/.test(side))) continue;
      const results = sides.map(evaluate);
      expect({ formula: match[1], ok: results.every(r => r === results[0]) }).toEqual({ formula: match[1], ok: true });
      checked += 1;
    }
    expect(checked).toBeGreaterThan(60);
  });

  test('every stated ΜΚΔ and ΕΚΠ is recomputed', () => {
    let checked = 0;
    for (const value of strings) for (const [, name, list, result] of value.matchAll(/(ΜΚΔ|ΕΚΠ)\(([\d,\s]+)\)\s=\s([\d.]+\d|\d)/g)) {
      const expected = list.split(',').map(Number).reduce((x, y) => compareNumbers(x, y)[name === 'ΜΚΔ' ? 'gcd' : 'lcm']);
      expect(`${name}(${list}) = ${result.replace('.', '')}`).toBe(`${name}(${list}) = ${expected}`);
      checked += 1;
    }
    expect(checked).toBe(strings.join(' ').match(/(ΜΚΔ|ΕΚΠ)\(/g).length); // none is skipped
    expect(checked).toBeGreaterThan(10);
  });

  test('answers of the activities are recomputed', () => {
    const all = [...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const only = (part, ok) => { const q = all.find(x => x.prompt.includes(part)); expect(q).toBeDefined(); expect(q.options.map(o => ok(o))).toEqual(q.options.map((_, i) => i === q.correct)); };
    only('διαιρείται με το 3;', o => o % 3 === 0);
    only('διαιρείται με το 4;', o => o % 4 === 0);
    only('είναι πρώτος;', o => isPrime(Number(o)));
    only('και με το 2 και με το 5', o => o % 10 === 0);
    only('με το 2, με το 3 και με το 5', o => o % 30 === 0);
    for (const [part, n] of [['του 50', 50], ['του 132', 132]]) only(part, o => {
      const source = o.replace(/\$/g, '');
      return evaluate(source) === n && source.split('\\cdot').every(f => isPrime(Number(f.split('^')[0])));
    });
    for (const pair of lesson.practiceQuestions.find(q => q.type === 'matching').pairs) expect(pair.right).toBe(describeFactors(Number(pair.left.replace(/\$/g, ''))).text);
    const fits = Array.from({ length: 10 }, (_, d) => d).filter(d => (407 + 10 * d) % 9 === 0).map(String);
    expect(lesson.practiceQuestions.find(q => q.type === 'fill').acceptedAnswers).toEqual(fits);
  });
});
