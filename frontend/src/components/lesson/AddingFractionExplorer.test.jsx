import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { AddingFractionExplorer } from './AddingFractionExplorer';
import { gcd } from './equivalentFractionModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('adding fraction explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<AddingFractionExplorer />)); });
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

  test('same parts', () => {
    expect(result().textContent).toBe('');
    showResult();
    expect(text()).toContain('3/8 + 1/8 = 4/8'); expect(text()).toContain('4/8 = 1/2'); expect(text()).toContain('4/16'); expect(text()).toContain('Βγήκε μικρότερο από το 3/8');
    expect(result().querySelectorAll('[data-kind="first"]')).toHaveLength(3); expect(result().querySelectorAll('[data-kind="second"]')).toHaveLength(1);
    click('Αφαίρεση'); expect(result().textContent).toBe('');
    showResult(); expect(text()).toContain('3/8 − 1/8 = 2/8'); expect(text()).toContain('παρονομαστής 0');
    expect(result().querySelectorAll('[data-kind="first"]')).toHaveLength(2); expect(result().querySelectorAll('[data-kind="removed"]')).toHaveLength(1);
    set('Δεύτερος αριθμητής', 5); showResult(); expect(text()).toContain('δεν γίνεται με τους αριθμούς που ξέρουμε'); expect(result().querySelector('svg')).toBeNull();
    set('Δεύτερος αριθμητής', 3); showResult(); expect(text()).toContain('0/8 = 0'); expect(text()).not.toContain('Συχνό λάθος');
    set('Κοινός παρονομαστής', 2); expect(element.querySelector('input[aria-label="Πρώτος αριθμητής"]').value).toBe('2');
    clean();
  });

  test('different parts', () => {
    click('Διαφορετικά μέρη'); showResult();
    expect(text()).toContain('3/4 + 5/6 = 19/12'); expect(text()).toContain('3/4 = 3·3/4·3 = 9/12'); expect(text()).toContain('19/12 = 1 και 7/12'); expect(text()).toContain('8/10');
    click('Αφαίρεση'); showResult(); expect(text()).toContain('Με παρονομαστή 12 είναι 9/12 < 10/12');
    set('Δεύτερος αριθμητής', 1); showResult(); expect(text()).toContain('3/4 − 1/6 = 7/12'); expect(text()).toContain('7/12 + 2/12 = 9/12');
    click('Πρόσθεση'); set('Πρώτος παρονομαστής', 12); set('Δεύτερος παρονομαστής', 11); showResult(); expect(text()).toContain('Τα 132 μέρη είναι πολύ λεπτά');
    clean();
  });

  test('mixed numbers', () => {
    click('Μεικτοί αριθμοί'); showResult();
    expect(text()).toContain('3 και 2/7 − 1 και 5/7 = 1 και 4/7'); expect(text()).toContain('3 και 2/7 = 2 και 9/7'); expect(text()).toContain('Συχνό λάθος: 2 και 3/7'); expect(text()).toContain('23/7 − 12/7 = 11/7');
    click('Πρόσθεση'); showResult(); expect(text()).toContain('= 5'); expect(text()).toContain('ακριβώς μία μονάδα'); expect(text()).toContain('4 + 1 = 5');
    click('Αφαίρεση'); set('Πρώτες μονάδες', 0); showResult(); expect(text()).toContain('Το 2/7 είναι μικρότερο από το 1 και 5/7');
    clean();
  });

  test('extreme values render cleanly in every mode', () => {
    for (const op of ['Πρόσθεση', 'Αφαίρεση']) {
      click('Ίδια μέρη'); click(op);
      for (const p of [2, 12]) for (const x of [0, p]) for (const y of [0, 1, p]) { set('Κοινός παρονομαστής', p); set('Πρώτος αριθμητής', x); set('Δεύτερος αριθμητής', y); showResult(); clean(); }
      click('Διαφορετικά μέρη'); click(op);
      for (const [a, b, c, d] of [[0, 2, 0, 12], [12, 12, 11, 11], [2, 2, 0, 5], [1, 12, 1, 2], [3, 6, 1, 2]]) { set('Πρώτος παρονομαστής', b); set('Πρώτος αριθμητής', a); set('Δεύτερος παρονομαστής', d); set('Δεύτερος αριθμητής', c); showResult(); clean(); }
      click('Μεικτοί αριθμοί'); click(op);
      for (const [w1, n1, w2, n2, p] of [[0, 0, 0, 0, 2], [4, 11, 4, 11, 12], [4, 0, 0, 1, 2], [4, 2, 1, 4, 6]]) { set('Κοινός παρονομαστής', p); set('Πρώτες μονάδες', w1); set('Πρώτος αριθμητής', n1); set('Δεύτερες μονάδες', w2); set('Δεύτερος αριθμητής', n2); showResult(); clean(); }
    }
  });
});

describe('lesson g7-a2-4', () => {
  const lesson = content.lessonDetails['g7-a2-4'];
  const strings = [];
  const collect = value => {
    if (typeof value === 'string') strings.push(value);
    else if (Array.isArray(value)) value.forEach(collect);
    else if (value && typeof value === 'object') Object.values(value).forEach(collect);
  };
  collect(lesson);
  const FRACTION = /\\frac\{([^{}]+)\}\{([^{}]+)\}/g;
  const MIXED = /(?:\{\\large (\d+)\}|(\d+))\\frac\{([^{}]+)\}\{([^{}]+)\}/g; // 3\frac{1}{5} means 3 + 1/5
  const evaluate = source => {
    const program = source.replace(MIXED, '(($1$2)+($3)/($4))').replace(FRACTION, '(($1)/($2))').replace(/\\cdot/g, '*').replace(/:/g, '/');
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
    // Multiplication and division of fractions belong to the next lessons.
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|καταχρηστικ|\}\s*(?::|\\\\cdot)\s*\\\\frac/i);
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
    for (const hour of ['1η ώρα', '2η ώρα']) expect(lesson.plan.phases.filter(p => p.title.startsWith(hour)).reduce((n, p) => n + p.minutes, 0)).toBe(45);
    expect(lesson.plan.duration).toBe(`${lesson.minutes} λεπτά`);
    expect(lesson.recap.nextLessonIds).toEqual(['g7-a2-5']);
    expect(lesson.figures).toHaveLength(1);
    expect(lesson.figures[0].caption).not.toContain('$');
  });

  test('every numeric relation of the lesson is true, and so is every ΜΚΔ and ΕΚΠ', () => {
    let checked = 0;
    // False relations appear only in wrong options, which the next test checks.
    const wrongOptions = new Set([...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options).flatMap(q => q.options.filter((_, i) => i !== q.correct)));
    for (const value of strings) {
      if (wrongOptions.has(value)) continue;
      for (const match of value.matchAll(/\$([^$]+)\$/g)) {
        const parts = match[1].split(/([=<>])/), sides = parts.filter((_, i) => i % 2 === 0), signs = parts.filter((_, i) => i % 2 === 1);
        if (!signs.length || !sides.every(side => side.trim() && /^(?:\d|\\cdot|[ +\-:])+$/.test(side.replace(MIXED, '1').replace(FRACTION, '1')) && !/\\square|\\alpha|\\beta/.test(side) && !/(?:\\cdot|[+\-:])\s*$/.test(side))) continue;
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
    expect(factors).toBe(7);
  });

  test('answers of the activities are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const only = (part, ok) => { const q = all.find(x => x.prompt.includes(part)); expect(q).toBeDefined(); expect({ part, right: q.options.map(o => Boolean(ok(o, q))) }).toEqual({ part, right: q.options.map((_, i) => i === q.correct) }); };
    const inner = text => text.match(/\$([^$]+)\$/)[1];
    const is = target => o => close(evaluate(inner(o)), target);
    only('ΕΚΠ των 4 και 10', o => Number(o) === 20);
    only('με παρονομαστή 20;', is(3 / 5));
    only('με το $\\frac{14}{5}$', is(14 / 5));
    only('μικρότερος κοινός παρονομαστής', o => Number(o) === 30);
    only('γάλα μένει', is(5 / 6 - 3 / 8));
    only('Η Δάφνη', is(1 - 1 / 4 - 2 / 5));
    only('είναι ίσος με το $\\frac{3}{4}+', is(3 / 4 + 5 / 6));
    only('μεγαλύτερο από το 1.', o => evaluate(inner(o)) > 1);
    only('είναι το μικρότερο;', (o, q) => evaluate(inner(o)) === Math.min(...q.options.map(x => evaluate(inner(x)))));
    only('Ποια ισότητα', o => { const [x, y] = inner(o).split('='); return close(evaluate(x), evaluate(y)); });
    // Every «Πόσο κάνει …;» is computed from its own prompt.
    const direct = all.filter(q => q.options && q.prompt.startsWith('Πόσο κάνει'));
    expect(direct).toHaveLength(8);
    for (const q of direct) only(q.prompt, is(evaluate(inner(q.prompt))));
    const typed = type => lesson.practiceQuestions.find(q => q.type === type);
    expect(typed('input').acceptedAnswers[0]).toBe('7/15'); expect(close(3 / 10 + 1 / 6, 7 / 15)).toBe(true);
    expect(typed('fill').acceptedAnswers).toEqual(['4']); expect(close(5 / 12 + 4 / 12, 3 / 4)).toBe(true);
    const read = right => { const [f, w = '0'] = right.split(' και ').reverse(), [n, d] = f.split('/').map(Number); return Number(w) + n / d; };
    const { pairs } = typed('matching');
    for (const { left, right } of pairs) expect(pairs.filter(p => close(read(p.right), evaluate(inner(left)))).map(p => p.right)).toEqual([right]);
  });
});
