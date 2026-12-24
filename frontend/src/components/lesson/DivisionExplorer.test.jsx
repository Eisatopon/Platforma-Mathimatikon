import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { DivisionExplorer } from './DivisionExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('division explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<DivisionExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).dispatchEvent(new MouseEvent('click', { bubbles: true }))); };
  const set = (label, value) => {
    const control = element.querySelector(`[aria-label="${label}"]`);
    expect(control).not.toBeNull();
    const type = control.tagName === 'SELECT' ? window.HTMLSelectElement : window.HTMLInputElement;
    act(() => { Object.getOwnPropertyDescriptor(type.prototype, 'value').set.call(control, String(value)); control.dispatchEvent(new Event('input', { bubbles: true })); control.dispatchEvent(new Event('change', { bubbles: true })); });
  };
  const text = () => element.textContent;
  const clean = () => expect(text()).not.toMatch(/undefined|NaN|null|Infinity/);
  const showResult = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); };

  test('quotient and remainder: groups, check, usual error, exchange', () => {
    expect(text()).toContain('23 : 4');
    expect(text()).not.toContain('23 = 4·5 + 3');
    showResult();
    expect(text()).toContain('23 = 4·5 + 3');
    expect(element.querySelectorAll('[data-group]')).toHaveLength(5);
    expect(element.querySelectorAll('[data-dot=group]')).toHaveLength(20);
    expect(element.querySelectorAll('[data-dot=left]')).toHaveLength(3);
    expect(text()).toContain('Συχνό λάθος: 23 = 4·4 + 7.');
    expect(text()).toContain('διαίρεση με το 5; Ναι');
    set('Διαιρετέος Δ', 24);
    expect(text()).not.toContain('Πηλίκο 6');
    showResult();
    expect(text()).toContain('η διαίρεση είναι τέλεια');
    act(() => element.querySelector('[aria-label="Διαιρετέος Δ: ένα περισσότερο"]').click());
    expect(text()).toContain('25 : 4');
    expect(text()).not.toContain('25 = 4·6 + 1');
    set('Διαιρετέος Δ', 3); set('Διαιρέτης δ', 8); showResult();
    expect(text()).toContain('3 = 8·0 + 3');
    expect(text()).toContain('ούτε μία ομάδα');
    expect(text()).not.toContain('Συχνό λάθος');
    set('Διαιρέτης δ', 0);
    expect(text()).toContain('γίνεται αυτή η διαίρεση;');
    showResult();
    expect(text()).toContain('Η διαίρεση με το 0 δεν ορίζεται.');
    set('Διαιρετέος Δ', 0); showResult();
    expect(text()).toContain('δεν υπάρχει μία μόνο απάντηση');
    clean();
  });

  test('divisibility: wording, number line, special divisors', () => {
    showResult(); click('Διαιρεί ή όχι;');
    expect(element.querySelector('svg')).toBeNull();
    showResult();
    expect(text()).toContain('Όχι, το 7 δεν διαιρεί το 86.');
    expect(text()).toContain('Αν αφαιρέσεις 2, φτάνεις στο 84. Αν προσθέσεις 5, φτάνεις στο 91.');
    expect(Array.from(element.querySelectorAll('svg text')).map(t => t.textContent)).toEqual(['77', '84', '91', '86']);
    set('Αριθμός', 84); showResult();
    expect(text()).toContain('Το 84 είναι πολλαπλάσιο του 7.');
    expect(text()).toContain('«το 84 διαιρεί το 7»');
    set('Αριθμός', 7); showResult();
    expect(text()).toContain('διαιρεί τον εαυτό του');
    expect(text()).not.toContain('Συχνό λάθος');
    set('Πιθανός διαιρέτης', 1); showResult();
    expect(text()).toContain('Το 1 διαιρεί κάθε φυσικό αριθμό.');
    clean();
  });

  test('problems: the same division, a different answer', () => {
    click('Τι σημαίνει το υπόλοιπο');
    expect(text()).not.toContain('130 = 50·2 + 30');
    showResult();
    expect(text()).toContain('130 = 50·2 + 30');
    expect(text()).toContain('Απάντηση: 2 γεμάτες θήκες');
    click('Να χωρέσουν όλοι');
    expect(text()).not.toContain('Απάντηση');
    showResult();
    expect(text()).toContain('Απάντηση: 3 λεωφορεία');
    set('Συνολικό πλήθος', 100); showResult();
    expect(text()).toContain('Απάντηση: 2 λεωφορεία');
    expect(text()).not.toContain('Συχνό λάθος');
    click('Ποια ημέρα θα είναι'); set('Συνολικό πλήθος', 247); showResult();
    expect(text()).toContain('Σήμερα είναι Τρίτη.');
    expect(text()).toContain('Απάντηση: Πέμπτη');
    set('Σημερινή ημέρα', 6);
    expect(text()).not.toContain('Απάντηση');
    showResult();
    expect(text()).toContain('Απάντηση: Τρίτη');
    clean();
  });

  test('extreme values render cleanly in every mode', () => {
    for (const a of [0, 1, 12, 59, 60]) for (const b of [0, 1, 2, 7, 12]) { set('Διαιρετέος Δ', a); set('Διαιρέτης δ', b); showResult(); clean(); }
    click('Διαιρεί ή όχι;');
    for (const a of [1, 19, 20, 199, 200]) for (const b of [1, 2, 19, 20]) { set('Αριθμός', a); set('Πιθανός διαιρέτης', b); showResult(); clean(); }
    click('Τι σημαίνει το υπόλοιπο');
    for (const label of ['Γεμάτες θήκες', 'Να χωρέσουν όλοι', 'Τι περισσεύει']) {
      click(label);
      for (const a of [10, 11, 61, 300]) for (const b of [2, 10, 60]) { set('Συνολικό πλήθος', a); set('Διαιρέτης', b); showResult(); clean(); }
    }
  });

  test('lesson formulae typeset; activity ids, answers and timing are valid', () => {
    const lesson = content.lessonDetails['g7-a1-4'];
    const visit = value => {
      if (typeof value === 'string') for (const match of value.matchAll(/\$\$([\s\S]*?)\$\$|\$([^$]+)\$/g)) expect(() => katex.renderToString(match[1] || match[2], { throwOnError: true })).not.toThrow();
      else if (Array.isArray(value)) value.forEach(visit);
      else if (value && typeof value === 'object') Object.values(value).forEach(visit);
    };
    visit(lesson);
    // Not taught yet: fractions, prime numbers, GCD/LCM and the divisibility rules. Products are written with a dot.
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\frac|\\\\times|ΜΚΔ|ΕΚΠ|πρώτος αριθμός|άθροισμα των ψηφίων/);
    expect(lesson.experienceVersion).toBe(2); expect(lesson.practiceQuestions).toHaveLength(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.id)).size).toBe(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.skill)).size).toBe(12);
    expect(lesson.practiceQuestions.filter(q => q.recall)).toHaveLength(1);
    const choices = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options);
    for (const q of choices) { expect(q.options).toHaveLength(4); expect(q.correct).toBeGreaterThanOrEqual(0); expect(q.correct).toBeLessThan(4); expect(new Set(q.options).size).toBe(4); }
    for (const q of lesson.practiceQuestions.filter(q => q.optionFeedback)) {
      expect(q.optionFeedback).toHaveLength(4);
      q.optionFeedback.forEach((feedback, i) => expect(Boolean(feedback)).toBe(i !== q.correct));
    }
    const positions = lesson.assessment.questions.map(q => q.correct);
    expect(positions).toHaveLength(6);
    expect(Math.max(...[0, 1, 2, 3].map(i => positions.filter(p => p === i).length))).toBeLessThanOrEqual(2);
    for (const q of lesson.practiceQuestions.filter(q => q.type === 'matching')) for (const pair of q.pairs) {
      // Each pair is checked by doing the division.
      const [a, b] = pair.left.match(/\d+/g).map(Number);
      expect(pair.right).toBe(`πηλίκο ${Math.floor(a / b)}, υπόλοιπο ${a % b}`);
    }
    expect(lesson.plan.phases.reduce((n, p) => n + p.minutes, 0)).toBe(lesson.minutes);
    expect(lesson.recap.nextLessonIds).toEqual(['g7-a1-5']);
    // Dividing by the quotient is a challenge, not something for everyone.
    expect(JSON.stringify(lesson.plan.exitTicket)).not.toContain('Δείχνει');
    expect(lesson.plan.differentiation.challenge[0]).toContain('67:7');
    expect(lesson.recap.keyPoints.join(' ')).toContain('πολλαπλασιασμοί και διαιρέσεις από αριστερά');
    expect(lesson.figures).toHaveLength(1);
  });

  // Every purely numeric equality of the lesson is recomputed.
  test('numeric equalities of the lesson are true', () => {
    let checked = 0;
    const evaluate = source => Function(`"use strict"; return (${source.replace(/\\cdot/g, '*').replace(/\^\{?(\d+)\}?/g, '**$1').replace(/:/g, '/').replace(/\.(?=\d{3})/g, '')});`)();
    const visit = value => {
      if (typeof value === 'string') {
        for (const match of value.matchAll(/\$([^$]+)\$/g)) {
          const sides = match[1].split('=');
          if (sides.length < 2 || !sides.every(side => side.trim() && /^(?:\d|\\cdot|[ +\-:().^{}])+$/.test(side) && !/(?:\\cdot|[+\-:])\s*$/.test(side))) continue; // skips blanks such as «347 = 12· …»
          const results = sides.map(evaluate);
          expect({ formula: match[1], ok: results.every(result => result === results[0]) }).toEqual({ formula: match[1], ok: true });
          checked += 1;
        }
      } else if (Array.isArray(value)) value.forEach(visit);
      else if (value && typeof value === 'object') Object.values(value).forEach(visit);
    };
    visit(content.lessonDetails['g7-a1-4']);
    expect(checked).toBeGreaterThan(60);
  });
});
