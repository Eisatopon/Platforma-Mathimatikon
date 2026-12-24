import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { EquivalentFractionExplorer } from './EquivalentFractionExplorer';
import { gcd } from './equivalentFractionModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('equivalent fraction explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<EquivalentFractionExplorer />)); });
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
  const check = (a, b, c, d) => { set('Πρώτος αριθμητής', a); set('Πρώτος παρονομαστής', b); set('Δεύτερος αριθμητής', c); set('Δεύτερος παρονομαστής', d); showResult(); };

  test('cutting the parts', () => {
    expect(result().textContent).toBe('');
    showResult();
    expect(text()).toContain('2/3 = 8/12');
    expect(text()).toContain('Τα μέρη έγιναν 4 φορές περισσότερα');
    expect(text()).toContain('Συχνό λάθος: 2/12.');
    expect(result().querySelectorAll('[data-painted]')).toHaveLength(2 + 8);
    set('Κόβω κάθε μέρος σε', 1);
    expect(result().textContent).toBe('');
    showResult();
    expect(text()).toContain('Μένει το 2/3.'); expect(text()).not.toContain('Συχνό λάθος');
    set('Κόβω κάθε μέρος σε', 3); set('Χρωματισμένα', 0); showResult();
    expect(text()).toContain('ίσα με 0'); expect(text()).not.toContain('Συχνό λάθος');
    set('Χρωματισμένα', 3); set('Ίσα μέρη', 2);
    expect(element.querySelector('input[aria-label="Χρωματισμένα"]').value).toBe('2');
    showResult(); expect(text()).toContain('ίσα με 1');
    clean();
  });

  test('simplifying', () => {
    click('Απλοποίησε');
    expect(result().textContent).toBe('');
    showResult();
    expect(text()).toContain('18/24 = 18:2/24:2 = 9/12');
    expect(text()).toContain('οι όροι 9 και 12 διαιρούνται και με το 3.');
    expect(text()).toContain('18/24 = 3/4');
    set('Διαιρώ με το', 6);
    expect(result().textContent).toBe('');
    showResult(); expect(text()).toContain('Τελείωσες με ένα βήμα.');
    set('Διαιρώ με το', 4); showResult();
    expect(text()).toContain('18 = 4·4 + 2'); expect(text()).toContain('24 = 4·6');
    expect(text()).toContain('Συχνό λάθος: 18/6. Εδώ διαιρέσαμε μόνο τον παρονομαστή.');
    set('Διαιρώ με το', 5); showResult(); expect(text()).not.toContain('Συχνό λάθος');
    set('Αριθμητής', 7); set('Παρονομαστής', 15); showResult(); expect(text()).toContain('δεν απλοποιείται');
    set('Αριθμητής', 12); set('Παρονομαστής', 4); set('Διαιρώ με το', 4); showResult(); expect(text()).toContain('12/4 = 3');
    clean();
  });

  test('checking two fractions', () => {
    click('Είναι ισοδύναμα;');
    expect(result().querySelector('svg')).toBeNull();
    showResult();
    expect(text()).toContain('Ναι, είναι ισοδύναμα: 4/6 = 6/9');
    expect(text()).toContain('4·9 = 36 και 6·6 = 36. Είναι ίσα.');
    expect(result().querySelector('svg').getAttribute('aria-label')).toContain('στην ίδια θέση');
    check(2, 3, 4, 5);
    expect(text()).toContain('Όχι, δεν είναι ισοδύναμα: 2/3 ≠ 4/5');
    expect(text()).toContain('προσθέσαμε το 2');
    check(4, 5, 2, 3); expect(text()).toContain('αφαιρέσαμε το 2');
    check(3, 3, 5, 5); expect(text()).toContain('Ναι'); expect(text()).not.toContain('Συχνό λάθος');
    check(5, 5, 5, 5); expect(text()).toContain('δύο φορές το ίδιο κλάσμα');
    clean();
  });

  test('extreme values render cleanly in every mode', () => {
    for (const b of [2, 6]) for (const a of [0, 1, b]) for (const k of [1, 6]) { set('Ίσα μέρη', b); set('Χρωματισμένα', a); set('Κόβω κάθε μέρος σε', k); showResult(); clean(); }
    click('Απλοποίησε');
    for (const a of [0, 1, 36]) for (const b of [1, 24, 36]) for (const k of [1, 12, 18]) { set('Αριθμητής', a); set('Παρονομαστής', b); set('Διαιρώ με το', k); showResult(); clean(); }
    click('Είναι ισοδύναμα;');
    for (const [a, b, c, d] of [[0, 2, 0, 12], [12, 2, 12, 12], [12, 12, 0, 5], [1, 12, 12, 2]]) { check(a, b, c, d); clean(); }
  });
});

describe('lesson g7-a2-2', () => {
  const lesson = content.lessonDetails['g7-a2-2'];
  const strings = [];
  const collect = value => {
    if (typeof value === 'string') strings.push(value);
    else if (Array.isArray(value)) value.forEach(collect);
    else if (value && typeof value === 'object') Object.values(value).forEach(collect);
  };
  collect(lesson);
  const FRACTION = /\\frac\{([^{}]+)\}\{([^{}]+)\}/g;
  const evaluate = source => {
    const program = source.replace(FRACTION, '(($1)/($2))').replace(/\\cdot/g, '*').replace(/:/g, '/');
    return Function(`"use strict"; return (${program});`)();
  };
  const close = (x, y) => Math.abs(x - y) < 1e-9;
  const fractions = value => [...value.matchAll(FRACTION)].map(m => [evaluate(m[1]), evaluate(m[2])]);

  test('formulae typeset; structure, ids and timing are valid', () => {
    for (const value of strings) {
      expect(value.split('$').length % 2).toBe(1);
      for (const match of value.matchAll(/\$([^$]+)\$/g)) {
        expect(() => katex.renderToString(match[1], { throwOnError: true })).not.toThrow();
        expect(match[1]).not.toMatch(/[Α-Ωα-ω]/);
      }
    }
    // Comparing and adding fractions belong to the next lessons.
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|καταχρηστικ|\}\s*[<>+-]\s*\\\\frac/i);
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
    expect(lesson.recap.nextLessonIds).toEqual(['g7-a2-3']);
    expect(lesson.figures).toHaveLength(1);
    expect(lesson.figures[0].caption).not.toContain('$');
  });

  test('every numeric equality of the lesson is true, and so is every ΜΚΔ and ΕΚΠ', () => {
    let checked = 0;
    for (const value of strings) for (const match of value.matchAll(/\$([^$]+)\$/g)) {
      const sides = match[1].split('=');
      if (sides.length < 2 || !sides.every(side => side.trim() && /^(?:\d|\\cdot|[ +\-:])+$/.test(side.replace(FRACTION, '1')) && !/\\square/.test(side) && !/(?:\\cdot|[+\-:])\s*$/.test(side))) continue;
      const results = sides.map(evaluate);
      const ok = results.every(result => close(result, results[0]));
      expect({ formula: match[1], ok }).toEqual({ formula: match[1], ok: true });
      checked += 1;
    }
    expect(checked).toBeGreaterThan(85);
    let factors = 0;
    for (const value of strings) for (const [, kind, a, b, r] of value.matchAll(/(ΜΚΔ|ΕΚΠ)\((\d+),\s(\d+)\)\s=\s(\d+)/g)) {
      const divisor = gcd(Number(a), Number(b));
      expect(Number(r)).toBe(kind === 'ΜΚΔ' ? divisor : a * b / divisor);
      factors += 1;
    }
    expect(factors).toBeGreaterThanOrEqual(8);
  });

  test('answers of the activities are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const only = (part, ok) => { const q = all.find(x => x.prompt.includes(part)); expect(q).toBeDefined(); expect({ part, right: q.options.map(o => Boolean(ok(fractions(o), o))) }).toEqual({ part, right: q.options.map((_, i) => i === q.correct) }); };
    const value = ([n, d]) => n / d, irreducible = ([n, d]) => gcd(n, d) === 1;
    only('ΜΚΔ των 12 και 20', (f, o) => Number(o) === gcd(12, 20));
    only('ΕΚΠ των 6 και 8;', (f, o) => Number(o) === 24);
    only('Τα 2 είναι λευκά', f => close(value(f[0]), 4 / 6));
    only('ισοδύναμο με το $\\frac{2}{7}$;', f => close(value(f[0]), 2 / 7));
    only('ανάγωγη μορφή του $\\frac{24}{36}$', f => close(value(f[0]), 24 / 36) && irreducible(f[0]));
    only('Ποιο κλάσμα είναι ανάγωγο', f => irreducible(f[0]));
    only('Ποια δύο κλάσματα είναι ισοδύναμα', ([x, y]) => x[0] * y[1] === x[1] * y[0]);
    only('ΕΚΠ των 6 και 8.', ([x, y]) => x[1] === 24 && y[1] === 24 && close(value(x), 5 / 6) && close(value(y), 3 / 8));
    only('της ώρας', (f, o) => Number(o) === 60 / 3 * 2);
    only('δεν είναι ισοδύναμο', f => !close(value(f[0]), 2 / 4));
    only('σε 5 ίσα κομμάτια', f => close(value(f[0]), 2 / 3));
    only('είναι ομώνυμα;', ([x, y]) => x[1] === y[1]);
    only('ισοδύναμο με το $\\frac{4}{9}$', f => close(value(f[0]), 4 / 9));
    only('ανάγωγη μορφή του $\\frac{30}{42}$', f => close(value(f[0]), 30 / 42) && irreducible(f[0]));
    only('Ποιος αριθμός λείπει', (f, o) => close(Number(o) / 6, 20 / 24));
    only('δεν απλοποιείται;', f => irreducible(f[0]));
    only('ΕΚΠ των 12 και 8', ([x, y]) => x[1] === 24 && y[1] === 24 && close(value(x), 5 / 12) && close(value(y), 3 / 8));
    only('12 από τις 15', (f, o) => { const [n, d] = o.match(/\d+/g).map(Number); return close(n / d, 12 / 15); });
    const typed = type => lesson.practiceQuestions.find(q => q.type === type);
    expect(typed('input').acceptedAnswers[0]).toBe(`${12 / gcd(12, 28)}/${28 / gcd(12, 28)}`);
    expect(5 / 8).toBeCloseTo(35 / Number(typed('fill').acceptedAnswers[0]), 12);
    for (const { left, right } of typed('matching').pairs) expect(right).toBe(`με το ${gcd(...fractions(left)[0])}`);
  });
});
