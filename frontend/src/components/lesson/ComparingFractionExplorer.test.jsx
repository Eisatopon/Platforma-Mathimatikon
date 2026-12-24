import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { ComparingFractionExplorer } from './ComparingFractionExplorer';
import { gcd } from './equivalentFractionModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('comparing fraction explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<ComparingFractionExplorer />)); });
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

  test('one common term', () => {
    expect(result().textContent).toBe('');
    showResult();
    expect(text()).toContain('3/8 < 5/8'); expect(text()).not.toContain('Συχνό λάθος');
    expect(result().querySelectorAll('[data-painted]')).toHaveLength(3 + 5);
    set('Κοινός παρονομαστής', 4);
    expect(result().textContent).toBe('');
    expect(element.querySelector('input[aria-label="Δεύτερος αριθμητής"]').value).toBe('4');
    set('Πρώτος αριθμητής', 4); showResult(); expect(text()).toContain('δύο φορές το ίδιο κλάσμα');
    click('Ίδιος αριθμητής');
    expect(result().textContent).toBe('');
    showResult();
    expect(text()).toContain('3/5 > 3/8'); expect(text()).toContain('1/5 > 1/8');
    expect(text()).toContain('«8 > 5, άρα το 3/8 είναι μεγαλύτερο»');
    set('Κοινός αριθμητής', 7);
    expect(element.querySelector('input[aria-label="Πρώτος παρονομαστής"]').value).toBe('7');
    set('Κοινός αριθμητής', 0); showResult(); expect(text()).toContain('0/7 = 0/8'); expect(text()).toContain('ίσα με 0');
    clean();
  });

  test('common denominator', () => {
    click('Κάνε τα ομώνυμα');
    expect(result().querySelector('svg')).toBeNull();
    showResult();
    expect(text()).toContain('3/4 < 5/6'); expect(text()).toContain('3/4 = 3·3/4·3 = 9/12'); expect(text()).toContain('9 < 10');
    expect(text()).toContain('3·6 = 18 για το 3/4 και 5·4 = 20 για το 5/6');
    expect(text()).toContain('Λείπει 1 μέρος');
    expect(result().querySelector('svg').getAttribute('aria-label')).toContain('Δεξιότερα είναι το 5/6.');
    check(2, 3, 5, 11); expect(text()).toContain('Το 5/11 έχει μεγαλύτερους όρους'); expect(text()).toContain('είναι το μικρότερο');
    check(2, 4, 3, 6); expect(text()).toContain('2/4 = 3/6'); expect(text()).toContain('ισοδύναμα');
    check(3, 7, 5, 7); expect(text()).toContain('ήδη ομώνυμα');
    check(1, 4, 5, 8); expect(text()).toContain('Το 5/8 μένει όπως είναι.');
    check(5, 5, 5, 5); expect(text()).toContain('δύο φορές το ίδιο κλάσμα');
    clean();
  });

  test('benchmarks', () => {
    click('Οδηγοί: 1/2 και 1');
    showResult();
    expect(text()).toContain('Οι οδηγοί αρκούν: 3/7 < 5/9'); expect(text()).toContain('2·3 = 6 και 6 < 7');
    check(7, 8, 8, 9); expect(text()).toContain('Οι οδηγοί δεν αρκούν εδώ: 7/8 < 8/9'); expect(text()).toContain('με παρονομαστή 72: 63/72 < 64/72. Πρόκληση, χωρίς ομώνυμα:'); expect(text()).toContain('Λείπουν 1/8 και 1/9. Αφού 1/9 < 1/8, το 8/9 είναι πιο κοντά στο 1');
    check(5, 4, 6, 5); expect(text()).toContain('5/4 > 6/5'); expect(text()).toContain('το 5/4 περνά το 1 περισσότερο');
    check(5, 8, 7, 12); expect(text()).toContain('15/24 > 14/24');
    check(2, 4, 3, 6); expect(text()).toContain('ίσα με τον ίδιο αριθμό');
    clean();
  });

  test('extreme values render cleanly in every mode', () => {
    for (const p of [2, 12]) for (const x of [0, p]) for (const y of [0, 1, p]) { set('Κοινός παρονομαστής', p); set('Πρώτος αριθμητής', x); set('Δεύτερος αριθμητής', y); showResult(); clean(); }
    click('Ίδιος αριθμητής');
    for (const n of [0, 1, 8]) for (const x of [8, 12]) { set('Κοινός αριθμητής', n); set('Πρώτος παρονομαστής', x); showResult(); clean(); }
    for (const mode of ['Κάνε τα ομώνυμα', 'Οδηγοί: 1/2 και 1']) {
      click(mode);
      for (const v of [[0, 2, 0, 12], [12, 2, 12, 12], [12, 12, 0, 5], [1, 12, 12, 2], [1, 2, 6, 12]]) { check(...v); clean(); }
    }
  });
});

describe('lesson g7-a2-3', () => {
  const lesson = content.lessonDetails['g7-a2-3'];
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
    // Operations with fractions belong to the next lessons.
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|καταχρηστικ|\}\s*(?:[+-]|\\\\cdot)\s*\\\\frac/i);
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
    expect(lesson.recap.nextLessonIds).toEqual(['g7-a2-4']);
    expect(lesson.figures).toHaveLength(1);
    expect(lesson.figures[0].caption).not.toContain('$');
  });

  test('every numeric relation of the lesson is true, and so is every ΜΚΔ and ΕΚΠ', () => {
    let checked = 0;
    // False relations appear only in wrong options, which the next test checks.
    const wrongOptions = new Set([...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options).flatMap(q => q.options.filter((_, i) => i !== q.correct)));
    for (const value of strings) {
      if (wrongOptions.has(value) || value.includes('Η Δανάη λέει')) continue; // she states a false relation
      for (const match of value.matchAll(/\$([^$]+)\$/g)) {
        const parts = match[1].split(/([=<>])/), sides = parts.filter((_, i) => i % 2 === 0), signs = parts.filter((_, i) => i % 2 === 1);
        if (!signs.length || !sides.every(side => side.trim() && /^(?:\d|\\cdot|[ +\-:])+$/.test(side.replace(FRACTION, '1')) && !/\\square/.test(side) && !/(?:\\cdot|[+\-:])\s*$/.test(side))) continue;
        const results = sides.map(evaluate);
        const ok = signs.every((sign, i) => (sign === '=' ? close(results[i], results[i + 1]) : !close(results[i], results[i + 1]) && (sign === '<') === (results[i] < results[i + 1])));
        expect({ formula: match[1], ok }).toEqual({ formula: match[1], ok: true });
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThan(110);
    let factors = 0;
    for (const value of strings) for (const [, kind, a, b, r] of value.matchAll(/(ΜΚΔ|ΕΚΠ)\((\d+),\s(\d+)\)\s=\s(\d+)/g)) {
      const divisor = gcd(Number(a), Number(b));
      expect(Number(r)).toBe(kind === 'ΜΚΔ' ? divisor : a * b / divisor);
      factors += 1;
    }
    expect(factors).toBe(6);
  });

  test('answers of the activities are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const only = (part, ok) => { const q = all.find(x => x.prompt.includes(part)); expect(q).toBeDefined(); expect({ part, right: q.options.map(o => Boolean(ok(fractions(o), o, q))) }).toEqual({ part, right: q.options.map((_, i) => i === q.correct) }); };
    const value = ([n, d]) => n / d;
    const best = (pick, measure = value) => (f, o, q) => close(measure(f[0]), pick(...q.options.map(x => measure(fractions(x)[0]))));
    const holds = (f, o) => { const signs = o.match(/[<>]/g); return signs && signs.every((s, i) => (s === '<' ? value(f[i]) < value(f[i + 1]) : value(f[i]) > value(f[i + 1]))); };
    only('ΕΚΠ των 8 και 12', (f, o) => Number(o) === 24);
    only('με παρονομαστή 12;', f => close(value(f[0]), 2 / 3));
    only('μεγαλύτερο από το 1;', f => value(f[0]) > 1);
    only('είναι το μεγαλύτερο;', best(Math.max));
    only('μεγαλύτερο από το $\\frac{1}{2}$', f => 2 * f[0][0] > f[0][1]);
    only('Ποιο συμπέρασμα', (f, o) => { const [, x, s, y] = o.match(/(\d+)([<>])(\d+)/); return Number(x) === 4 * 9 && Number(y) === 5 * 7 && s === '>' && holds(f, o.split('άρα')[1]); });
    only('Τέσσερις φίλοι', (f, o) => o === 'η Ζωή'); expect(Math.max(3 / 5, 5 / 8, 7 / 10, 1 / 2)).toBe(7 / 10);
    only('ανάμεσα στα $\\frac{1}{3}$', f => value(f[0]) > 1 / 3 && value(f[0]) < 1 / 2);
    only('του $\\frac{20}{28}$', f => close(value(f[0]), 20 / 28) && gcd(...f[0]) === 1);
    only('Ποια σχέση είναι σωστή', holds);
    only('πιο δεξιά', best(Math.max));
    only('αρκεί να συγκρίνεις τα κλάσματα με το 1', f => (value(f[0]) - 1) * (value(f[1]) - 1) < 0);
    // «How much is missing up to 1» stays a challenge: the theory settles 7/8 and 8/9 with a common denominator.
    expect(JSON.stringify(lesson.theory)).not.toMatch(/λείπ|Λείπ/);
    expect(lesson.plan.differentiation.challenge[0]).toContain('λείπει');
    only('είναι το μικρότερο;', best(Math.min));
    only('Ποια σχέση ισχύει', holds);
    only('Ποια αύξουσα σειρά', holds);
    only('ανάμεσα στο $\\frac{1}{2}$', f => value(f[0]) > 1 / 2 && value(f[0]) < 1);
    only('Τι βρίσκουμε;', (f, o) => { const [x, y] = o.match(/\d+/g).map(Number); return x === 5 * 11 && y === 6 * 9 && close(value(f[0]), Math.max(5 / 9, 6 / 11)); });
    only('Σε ποιο τμήμα', (f, o, q) => { const part = t => { const [n, d] = t.split(':')[1].match(/\d+/g).map(Number); return n / d; }; return close(part(o), Math.max(...q.options.map(part))); });
    const typed = type => lesson.practiceQuestions.find(q => q.type === type);
    expect(typed('input').acceptedAnswers[0]).toBe('7/8'); expect(7 / 8).toBeGreaterThan(5 / 6);
    const between = (low, high, d) => Array.from({ length: 2 * d }, (_, n) => n).filter(n => n * low[1] > low[0] * d && n * high[1] < high[0] * d);
    expect(typed('fill').acceptedAnswers).toEqual(between([2, 3], [5, 6], 12).map(String));
    expect(between([3, 5], [3, 4], 20)).toEqual([13, 14]);
    expect(between([3, 7], [4, 7], 21)).toEqual([10, 11]);
    // In the matching each observation fits exactly one pair, so there is no second right answer.
    const passes = limit => ([x, y]) => (value(x) > limit) !== (value(y) > limit);
    const fits = { 'Μόνο το ένα περνά το 1/2': passes(1 / 2), 'Έχουν ίδιο αριθμητή': ([x, y]) => x[0] === y[0], 'Μόνο το ένα περνά το 1': passes(1), 'Έχουν ίδιο παρονομαστή': ([x, y]) => x[1] === y[1] };
    const { pairs } = typed('matching');
    for (const { left, right } of pairs) expect({ left, fit: Object.keys(fits).filter(key => fits[key](fractions(left))) }).toEqual({ left, fit: [right] });
  });
});
