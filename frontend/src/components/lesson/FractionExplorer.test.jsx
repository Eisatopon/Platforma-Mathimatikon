import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { FractionExplorer } from './FractionExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('fraction explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<FractionExplorer />)); });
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

  test('part of a whole: equal and unequal pieces', () => {
    expect(result().textContent).toBe('');
    showResult();
    expect(text()).toContain('Είναι χρωματισμένα τα 3/8 της λωρίδας.');
    expect(text()).toContain('Συχνό λάθος: 3/5.');
    click('Άνισα μέρη');
    expect(result().textContent).toBe('');
    showResult();
    expect(text()).toContain('Τώρα υπάρχουν 9 ίσα μέρη');
    expect(text()).toContain('Είναι χρωματισμένα τα 4/9 της λωρίδας.');
    expect(text()).toContain('Συχνό λάθος: 3/8.');
    set('Μέρη', 2);
    expect(element.querySelector('input[aria-label="Χρωματισμένα"]').value).toBe('2');
    showResult();
    expect(text()).toContain('3/3 = 1');
    expect(text()).not.toContain('Συχνό λάθος');
    click('Ίσα μέρη'); set('Χρωματισμένα', 1); showResult();
    expect(text()).toContain('Είναι χρωματισμένο το 1/2 της λωρίδας.');
    expect(text()).toContain('Λευκό έμεινε το 1/2.');
    click('Άνισα μέρη');
    set('Χρωματισμένα', 0); showResult();
    expect(text()).toContain('0/3 = 0');
    clean();
  });

  test('sharing: quotient, mixed number, zero', () => {
    click('Δίκαιη μοιρασιά');
    expect(result().textContent).toBe('');
    showResult();
    expect(text()).toContain('Κάθε παιδί παίρνει 3/4 σοκολάτας.');
    expect(text()).toContain('4 παιδιά με 3 τέταρτα το καθένα παίρνουν μαζί 12 τέταρτα, δηλαδή και τις 3 σοκολάτες.');
    expect(text()).toContain('Συχνό λάθος: 4/3.');
    expect(result().querySelectorAll('[data-painted]')).toHaveLength(3);
    set('Σοκολάτες', 7);
    expect(result().textContent).toBe('');
    showResult();
    expect(text()).toContain('7 = 4·1 + 3, άρα το μερίδιο είναι 1 και 3/4, δηλαδή 1 σοκολάτα και 3 τέταρτα.');
    set('Παιδιά', 0); showResult();
    expect(text()).toContain('Το 7/0 δεν ορίζεται');
    set('Παιδιά', 1); showResult();
    expect(text()).toContain('7 : 1 = 7/1 = 7');
    clean();
  });

  test('number line: position, comparison with 1, mixed number', () => {
    click('Θέση στην αριθμογραμμή');
    expect(result().querySelector('svg')).toBeNull();
    showResult();
    expect(text()).toContain('Το 11/4 βρίσκεται ανάμεσα στο 2 και στο 3.');
    expect(text()).toContain('11/4 = 2 και 3/4');
    expect(text()).toContain('Συχνό λάθος: 3 και 2/4.');
    expect(element.querySelectorAll('[data-tick]')).toHaveLength(13);
    set('Αριθμητής', 3); showResult();
    expect(text()).toContain('3/4 < 1');
    expect(text()).toContain('χωρίζουμε όλη τη γραμμή από το 0 έως το 2 σε 4 ίσα μέρη');
    set('Αριθμητής', 8); showResult();
    expect(text()).toContain('Το 8/4 βρίσκεται ακριβώς στο 2.');
    expect(text()).not.toContain('Συχνό λάθος');
    clean();
  });

  test('extreme values render cleanly in every mode', () => {
    for (const kind of ['Ίσα μέρη', 'Άνισα μέρη']) { click(kind); for (const n of [2, 3, 12]) for (const k of [0, 1, n]) { set('Μέρη', n); set('Χρωματισμένα', k); showResult(); clean(); } }
    click('Δίκαιη μοιρασιά');
    for (const a of [0, 1, 2, 8]) for (const b of [0, 1, 2, 8]) { set('Σοκολάτες', a); set('Παιδιά', b); showResult(); clean(); }
    click('Θέση στην αριθμογραμμή');
    for (const a of [0, 1, 8, 24]) for (const b of [1, 2, 7, 8]) { set('Αριθμητής', a); set('Παρονομαστής', b); showResult(); clean(); }
  });
});

describe('lesson g7-a2-1', () => {
  const lesson = content.lessonDetails['g7-a2-1'];
  const strings = [];
  const collect = value => {
    if (typeof value === 'string') strings.push(value);
    else if (Array.isArray(value)) value.forEach(collect);
    else if (value && typeof value === 'object') Object.values(value).forEach(collect);
  };
  collect(lesson);
  const sized = value => value.replace(/\{\\large (\d+)\}/g, '$1'); // only the size of the integer changes
  // A number written before a fraction makes a mixed number.
  const FRACTION = /(\d+)?\\frac\{(\d+)\}\{(\d+)\}/g;
  const evaluate = source => {
    const program = sized(source).replace(FRACTION, (_, whole, n, d) => `(${whole || 0}+${n}/${d})`).replace(/\\cdot/g, '*').replace(/\^\{?(\d+)\}?/g, '**$1').replace(/:/g, '/');
    return Function(`"use strict"; return (${program});`)();
  };
  const close = (x, y) => Math.abs(x - y) < 1e-9;
  const plain = value => value.replace(/\$/g, '');

  test('formulae typeset; structure, ids and timing are valid', () => {
    for (const value of strings) {
      expect(value.split('$').length % 2).toBe(1);
      for (const match of value.matchAll(/\$([^$]+)\$/g)) {
        expect(() => katex.renderToString(match[1], { throwOnError: true })).not.toThrow();
        expect(match[1]).not.toMatch(/[Α-Ωα-ω]/);
      }
    }
    // Equivalent fractions, common denominators and simplification belong to the next lessons.
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|ισοδύναμ|ομώνυμ|ετερώνυμ|απλοποί|ανάγωγ|καταχρηστικ/i);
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
    expect(lesson.plan.duration).toBe(`${lesson.minutes} λεπτά`);
    expect(lesson.recap.nextLessonIds).toEqual(['g7-a2-2']);
    expect(lesson.figures).toHaveLength(1);
    expect(lesson.figures[0].caption).not.toContain('$');
  });

  test('every numeric equality and inequality of the lesson is true', () => {
    let checked = 0;
    for (const value of strings) for (const match of value.matchAll(/\$([^$]+)\$/g)) {
      const parts = sized(match[1]).split(/([=<>])/), sides = parts.filter((_, i) => i % 2 === 0), signs = parts.filter((_, i) => i % 2 === 1);
      if (signs.length === 0 || !sides.every(side => side.trim() && /^(?:\d|\\cdot|[ +\-:()^{}])+$/.test(side.replace(FRACTION, '1')) && !/(?:\\cdot|[+\-:])\s*$/.test(side))) continue;
      const results = sides.map(evaluate);
      const ok = signs.every((sign, i) => { const [x, y] = [results[i], results[i + 1]]; return sign === '=' ? close(x, y) : sign === '<' ? x < y : x > y; });
      expect({ formula: match[1], ok }).toEqual({ formula: match[1], ok: true });
      checked += 1;
    }
    expect(checked).toBeGreaterThan(65);
  });

  test('answers of the activities are recomputed', () => {
    const all = [...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const only = (part, ok) => { const q = all.find(x => x.prompt.includes(part)); expect(q).toBeDefined(); expect(q.options.map(o => Boolean(ok(evaluate(plain(o)))))).toEqual(q.options.map((_, i) => i === q.correct)); };
    only('12 κορίτσια', v => close(v, 12 / 25));
    only('5 λίτρα χυμού', v => close(v, 5 / 8));
    only('μεγαλύτερο από το 1;', v => v > 1);
    only('με τον μεικτό αριθμό', v => close(v, 3 + 2 / 5));
    only('120 σελίδες', v => v === 120 / 4 * 3);
    only('ΜΚΔ των 18 και 30', v => v === 6);
    only('δεν ορίζεται', v => !Number.isFinite(v));
    only('ίσο με τον αριθμό 4', v => v === 4);
    only('9 ίσα μέρη', v => close(v, 4 / 9));
    only('4 ίδιες σοκολάτες', v => close(v, 4 / 7));
    only('ανάμεσα στο 1 και στο 2', v => v > 1 && v < 2);
    only('ίσος με το', v => close(v, 23 / 6));
    only('27 επιβάτες', v => v === 27 / 3 * 2);
    only('τέταρτο σημάδι', v => close(v, 1 + 4 / 5));
    for (const { left, right } of lesson.practiceQuestions.find(q => q.type === 'matching').pairs) expect(close(evaluate(plain(left)), evaluate(right.replace(' και ', '+')))).toBe(true);
    expect(Number(lesson.practiceQuestions.find(q => q.type === 'fill').acceptedAnswers[0]) / 6).toBe(4);
  });
});
