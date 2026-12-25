import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { DecimalExplorer } from './DecimalExplorer';
import { formatDecimal, parseDecimal, roundDecimal } from './decimalModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('decimal explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<DecimalExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const write = (label, value) => {
    const control = element.querySelector(`input[aria-label="${label}"]`);
    act(() => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(control, value); control.dispatchEvent(new Event('input', { bubbles: true })); });
  };
  const text = () => { const copy = element.cloneNode(true); copy.querySelectorAll('[aria-hidden="true"]').forEach(e => e.remove()); return copy.textContent; };
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity/); };
  const status = () => element.querySelector('[role="status"]').textContent;

  test('from a fraction to a decimal', () => {
    expect(status()).toBe(''); show(); expect(text()).toContain('604/1.000 = 0,604'); expect(text()).toContain('0,604 = 6/10 + 4/1.000'); expect(text()).not.toContain('Συχνό λάθος');
    click('Παρονομαστής 100'); expect(status()).toBe(''); show(); expect(text()).toContain('604 εκατοστά είναι 6 μονάδες και 4 εκατοστά'); expect(text()).toContain('Βάζω ένα 0'); expect(text()).toContain('Συχνό λάθος: 6,4');
    write('Αριθμητής', '250'); show(); expect(text()).toContain('2,50 = 2,5');
    click('Παρονομαστής 10'); write('Αριθμητής', '1000'); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined(); expect(text()).toContain('από 0 έως 999');
    for (const [n, d] of [['0', '10'], ['999', '10'], ['9999', '100'], ['1000', '1.000'], ['1', '1.000'], ['100', '100']]) { click(`Παρονομαστής ${d}`); write('Αριθμητής', n); show(); }
    expect(text()).toContain('100 εκατοστά είναι 1 μονάδα.');
    write('Αριθμητής', '2503'); show(); expect(text()).toContain('25,03 = 20 + 5 + 3/100');
    click('Παρονομαστής 1.000'); write('Αριθμητής', '1'); show(); expect(text()).toContain('Λείπουν τα δύο 0'); expect(text()).not.toContain('αχνά');
  });

  test('comparison', () => {
    click('Σύγκριση'); show(); expect(text()).toContain('3,8 > 3,75'); expect(text()).toContain('στα δέκατα: 8 > 7'); expect(text()).toContain('γιατί 8 < 75');
    write('Δεύτερος αριθμός', '3,80'); show(); expect(text()).toContain('3,8 = 3,80'); expect(text()).toContain('Οι αριθμοί είναι ίσοι');
    write('Δεύτερος αριθμός', '3,'); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined(); expect(element.querySelector('[role="alert"]')).not.toBeNull();
    write('Δεύτερος αριθμός', '3.08'); show(); expect(text()).toContain('βλέπουμε 8 και στους δύο');
    write('Πρώτος αριθμός', '3,801'); write('Δεύτερος αριθμός', '3,802'); show(); expect(text()).not.toContain('αχνά');
    write('Δεύτερος αριθμός', '12'); show(); expect(text()).toContain('στις δεκάδες: 0 < 1');
  });

  test('rounding', () => {
    click('Στρογγυλοποίηση'); show(); expect(text()).toContain('2,647 ≈ 2,6'); expect(text()).toContain('2,647 → 2,65 → 2,7'); expect(text()).toContain('από το 2,55 και πάνω που είναι μικρότεροι από το 2,65');
    write('Αριθμός για στρογγυλοποίηση', '3,996'); click('Στο εκατοστό'); show(); expect(text()).toContain('3,996 ≈ 4,00'); expect(text()).toContain('μεταφέρω 1');
    write('Αριθμός για στρογγυλοποίηση', '7,5'); click('Στη μονάδα'); show(); expect(text()).toContain('7,5 ≈ 8'); expect(text()).toContain('ακριβώς στη μέση');
    write('Αριθμός για στρογγυλοποίηση', '7'); click('Στο δέκατο'); show(); expect(text()).toContain('7 = 7,0'); expect(text()).toContain('δεν έχει ψηφία δεξιότερα'); expect(text()).toContain('Συμπληρώνω μηδενικά στο τέλος: 7,0'); expect(text()).not.toContain('Σβήνω');
    write('Αριθμός για στρογγυλοποίηση', '7,00'); show(); expect(text()).toContain('η τιμή δεν άλλαξε');
    for (const value of ['0', '99,999', '0,004', '10', '9,95']) for (const unit of ['Στη μονάδα', 'Στο δέκατο', 'Στο εκατοστό']) { write('Αριθμός για στρογγυλοποίηση', value); click(unit); show(); }
  });
});

describe('lesson g7-a3-1', () => {
  const lesson = content.lessonDetails['g7-a3-1'];
  const collect = value => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(collect) : []);
  const strings = collect(lesson);
  const formulas = value => collect(value).flatMap(text => [...text.matchAll(/\$([^$]+)\$/g)].map(m => m[1]));
  const evaluate = source => {
    const program = source.replace(/(\d)\.(\d{3})/g, '$1$2').replace(/\{,\}/g, '.').replace(/\{\\large (\d+)\}\\frac/g, '$1+\\frac').replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))').replace(/\\cdot/g, '*').replace(/:/g, '/');
    return Function(`"use strict"; return (${program});`)();
  };
  const close = (x, y) => Math.abs(x - y) < 1e-9;
  const inner = text => (text.match(/\$([^$]+)\$/) || [null, text])[1];

  test('formulae typeset; structure, ids and timing are valid', () => {
    for (const value of strings) {
      expect(value.split('$').length % 2).toBe(1);
      for (const [, formula] of value.matchAll(/\$([^$]+)\$/g)) { expect(() => katex.renderToString(formula, { throwOnError: true })).not.toThrow(); expect(formula).not.toMatch(/[Α-Ωα-ω]|\d,\d/); }
    }
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|αρνητικ|(?<!με)θετικ|εξίσωσ|ποσοστ|%/i);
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
    expect(lesson.plan.phases.reduce((n, p) => n + p.minutes, 0)).toBe(45); expect(lesson.minutes).toBe(45); expect(lesson.plan.duration).toBe('45 λεπτά');
    expect(lesson.recap.nextLessonIds).toEqual(['g7-a3-2']); expect(lesson.figures[0].caption).not.toContain('$');
  });

  test('no decimal or decimal fraction of one exercise comes back in another or in the theory', () => {
    const { theory, example, guidedPractice, attention, worksheet: { A, B, C }, plan, diagnostic, questions, assessment, practiceQuestions } = lesson;
    const groups = [theory, example, guidedPractice.prompt, attention, ...A, ...B, ...C, ...plan.exitTicket, ...plan.formativeAssessment, ...plan.differentiation.challenge,
      ...diagnostic.questions, ...questions, ...assessment.questions].map(item => (item && item.prompt ? [item.prompt, item.options] : item));
    groups.push(...practiceQuestions.map(q => [q.prompt, q.options, q.pairs && q.pairs.map(p => p.left)]));
    const numbers = group => new Set(formulas(group).flatMap(f => f.match(/\\frac\{[\d.]+\}\{[\d.]+\}|\d+\{,\}\d+/g) || []));
    const seen = new Map(), repeated = [];
    // Numbers with one decimal digit are few, so they may come back; their use differs.
    groups.forEach((group, i) => numbers(group).forEach(n => { if (/^\d+\{,\}\d$/.test(n)) return; if (seen.has(n) && !(i < 4 && seen.get(n) < 4)) repeated.push(n); else seen.set(n, i); }));
    expect(repeated).toEqual([]);
  });

  test('every numeric relation is true', () => {
    let checked = 0;
    const wrongOptions = new Set([...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options).flatMap(q => q.options.filter((_, i) => i !== q.correct))), wrong = [];
    for (const formula of formulas(strings.filter(value => !wrongOptions.has(value)))) {
      const parts = formula.split(/(=|<|>|\\ge)/), sides = parts.filter((_, i) => i % 2 === 0), signs = parts.filter((_, i) => i % 2 === 1);
      if (!signs.length || /square/.test(formula)) continue;
      const v = sides.map(evaluate);
      if (!signs.every((sign, i) => ({ '=': close(v[i], v[i + 1]), '<': v[i] < v[i + 1], '>': v[i] > v[i + 1], '\\ge': v[i] >= v[i + 1] })[sign])) wrong.push(formula);
      checked += 1;
    }
    expect(wrong).toEqual([]); expect(checked).toBeGreaterThan(45);
  });

  test('answers of the activities are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const only = (part, ok) => { const q = all.find(x => x.prompt.includes(part)); expect(q).toBeDefined(); expect({ part, right: q.options.map(o => Boolean(ok(inner(o)))) }).toEqual({ part, right: q.options.map((_, i) => i === q.correct) }); };
    const is = target => o => close(evaluate(o), target);
    const rounds = (written, unit) => o => { const r = roundDecimal(parseDecimal(written).thousandths, unit).rounded; return o.replace('{,}', ',') === formatDecimal(r, { 1000: 0, 100: 1, 10: 2 }[unit]); };
    only('\\frac{4}{5}', is(0.8)); only('\\frac{8}{100}', is(0.08)); only('\\frac{7}{25}', is(0.28)); only('\\frac{605}{100}', is(6.05)); only('\\frac{9}{14}', is(1.5));
    only('7{,}346', rounds('7,346', 100)); only('24{,}519', rounds('24,519', 1000)); only('9{,}97', rounds('9,97', 100));
    only('είναι ο μεγαλύτερος', is(6.4)); only('ανάμεσα στο $4{,}7$', o => evaluate(o) > 4.7 && evaluate(o) < 4.8); only('δεν είναι ίσος', o => !close(evaluate(o), 3.4));
    only('5 δεκάδες', is(50.206)); only('διάταξη', o => { const v = o.split('<').map(evaluate); return v[0] < v[1] && v[1] < v[2]; }); only('δεν είναι δεκαδικό κλάσμα', o => !/\{10+\}$/.test(o.replace('.', '')));
    const fill = [...Array(10).keys()].filter(d => roundDecimal(3000 + 100 * d + 80, 100).rounded === 3700);
    expect(lesson.practiceQuestions.find(q => q.type === 'fill').acceptedAnswers).toEqual(fill.map(String));
    for (const { left, right } of lesson.practiceQuestions.find(q => q.type === 'matching').pairs) expect(parseDecimal(right).thousandths).toBe(Math.round(evaluate(inner(left)) * 1000));
    // Worksheet C1, C2 and the challenge by exhaustion.
    const range = (step, unit, target) => [...Array(20000 / step).keys()].map(i => i * step).filter(t => roundDecimal(t, unit).rounded === target);
    const two = range(10, 100, 7200), three = range(1, 100, 7200); expect([two[0], two[two.length - 1], three[three.length - 1]]).toEqual([7150, 7240, 7249]);
    const all4 = [0, 3, 6, 9].flatMap(a => [0, 3, 6, 9].flatMap(b => [0, 3, 6, 9].flatMap(c => [0, 3, 6, 9].map(d => [a, b, c, d])))).filter(x => new Set(x).size === 4).map(x => Number(x.join(''))).sort((x, y) => x - y);
    expect([all4[0], all4[all4.length - 1], [...all4].sort((x, y) => Math.abs(x - 6000) - Math.abs(y - 6000))[0]]).toEqual([369, 9630, 6039]);
    expect(range(1, 10, 4550).filter(t => roundDecimal(t, 100).rounded === 4500)).toEqual([4545, 4546, 4547, 4548, 4549]);
  });
});
