import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { RationalDivisionExplorer } from './RationalDivisionExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('rational division explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<RationalDivisionExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const write = (...values) => values.forEach((value, i) => act(() => { const input = element.querySelectorAll('input')[i]; Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); }));
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));

  const times = (label, n) => { for (let i = 0; i < n; i++) click(label); };

  test('sign of a quotient', () => {
    const step = (word, i, n) => { for (let k = 0; k < n; k++) act(() => element.querySelectorAll(`button[aria-label$="ένα ${word}"]`)[i].click()); };
    expect(text()).toBe(''); click('Θετικό'); status('δεν ήταν σωστή', 'ετερόσημοι', '(−10) : 5 =', '−2'); step('λιγότερο', 1, 5); expect(text()).toBe(''); click('Δεν γίνεται'); status('Σωστή πρόβλεψη', 'Κανένας αριθμός επί 0 δεν κάνει −10'); step('λιγότερο', 1, 4); click('Θετικό'); status('Σωστή πρόβλεψη', 'ομόσημοι', '· (−4) = −10');
    step('περισσότερο', 0, 10); click('Μηδέν'); status('Σωστή πρόβλεψη', 'κάνει 0'); step('περισσότερο', 1, 4); click('Μηδέν'); status('δεν ήταν σωστή', 'ούτε όταν ο διαιρετέος είναι 0'); show();
  });

  test('division of fractions', () => {
    click('Διαίρεση κλασμάτων'); const pick = kind => act(() => element.querySelector(`[data-kind="${kind}"]`).click());
    for (let i = 0; i < 6; i++) { expect(text()).toBe(''); pick('first'); status('Όχι ακόμη', 'αντιστραφεί ο διαιρετέος'); pick('sign'); status('ίδιο πρόσημο'); pick('none'); status('έμεινε όπως ήταν'); pick('right'); status('Σωστά'); show(); click('Άλλη διαίρεση'); }
  });

  test('missing number', () => {
    click('Ο αριθμός που λείπει'); expect(element.textContent).toContain('□ · (−7) = 49'); expect(button('Έλεγξε').disabled).toBe(true); write('7'); click('Έλεγξε'); status('Έλεγξε το πρόσημο'); write('5'); expect(text()).toBe(''); click('Έλεγξε'); status('5 · (−7) = −35'); write('−7'); click('Έλεγξε'); status('Σωστά', '(−7) · (−7) = 49');
    click('Άλλος αριθμός'); expect(element.textContent).toContain('□ : (−3) = −15'); write('45'); click('Έλεγξε'); status('Σωστά', '45 : (−3) = −15'); click('Άλλος αριθμός'); expect(element.textContent).toContain('−44 : □ = 11'); write('0'); click('Έλεγξε'); status('δεν μπορεί να είναι 0'); write('-4'); click('Έλεγξε'); status('−44 : (−4) = 11'); write('2,5'); expect(element.textContent).toContain('Γράψε έναν ακέραιο'); show();
  });
});

describe('lesson g7-a7-6', () => {
  const lesson = content.lessonDetails['g7-a7-6'];
  const collect = value => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(collect) : []);
  const strings = collect(lesson);
  const formulas = value => collect(value).flatMap(text => [...text.matchAll(/\$([^$]+)\$/g)].map(m => m[1]));
  const code = source => source.replace(/\|\{?([^|]+?)\}?\|/g, 'Math.abs($1)').replace(/(\d)\.(?=\d{3})/g, '$1').replace(/\{,\}/g, '.').replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))').replace(/\\left|\\right|[{}]/g, '').replace(/\\%/g, '*0.01').replace(/([\dx])(?=[x(])/g, '$1*').replace(/\\cdot/g, '*').replace(/:/g, '/');
  const evaluate = (source, x) => Function('x', `"use strict"; return (${code(source)});`)(x);
  const close = (p, q) => Math.abs(p - q) < 1e-9;
  const holds = (equation, x) => { const [left, right] = equation.split('='); return close(evaluate(left, x), evaluate(right, x)); };
  const N = text => (text.endsWith('%') ? 0.01 : 1) * Number(text.replace('%', '').replace(/\./g, '').replace(',', '.'));

  test('formulae typeset; structure, ids and timing are valid', () => {
    for (const value of strings) {
      for (const [, bold] of value.matchAll(/\*\*(.+?)\*\*/g)) expect(bold).not.toContain('$');
      expect(value.split('$').length % 2).toBe(1);
      for (const [, formula] of value.matchAll(/\$([^$]+)\$/g)) { expect(() => katex.renderToString(formula, { throwOnError: true })).not.toThrow(); expect(formula).not.toMatch(/[Α-Ωα-ω]|\d,\d/); }
    }
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|\\+-|--|cdot *-/i);
    expect(lesson.experienceVersion).toBe(2); expect(lesson.practiceQuestions).toHaveLength(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.id)).size).toBe(12); expect(new Set(lesson.practiceQuestions.map(q => q.skill)).size).toBe(12);
    const choices = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options);
    for (const q of choices) { expect(new Set(q.options).size).toBe(4); expect(q.options[q.correct]).toBeDefined(); }
    for (const q of lesson.practiceQuestions.filter(q => q.options)) q.optionFeedback.forEach((feedback, i) => expect(Boolean(feedback)).toBe(i !== q.correct));
    const positions = lesson.assessment.questions.map(q => q.correct);
    expect(positions).toHaveLength(6); expect(Math.max(...[0, 1, 2, 3].map(i => positions.filter(p => p === i).length))).toBeLessThanOrEqual(2);
    expect(lesson.theory).toHaveLength(9); expect(lesson.attention).toHaveLength(6); expect(lesson.solutions).toHaveLength(4);
    for (const level of ['A', 'B', 'C']) expect(lesson.worksheet[level]).toHaveLength(3);
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-a7-7']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  test('every relation between numbers is true', () => {
    let checked = 0; const wrong = [];
    for (const formula of formulas({ ...lesson, assessment: lesson.assessment.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]), diagnostic: lesson.diagnostic.questions.map(q => [q.prompt, q.options[q.correct], q.explanation]) })) {
      const sides = formula.replace(/[.,]$/, '').split('=') /* the full stop may stand inside the formula */.filter(side => side && !/^[a-z]$/.test(side));
      if (sides.length < 2 || /[abxyz]|square|[<>]/.test(sides.join('').replace(/\\(frac|cdot|begin|end|array)/g, ''))) continue;
      checked += 1; const v = sides.map(side => evaluate(side));
      if (!v.every(value => close(value, v[0]))) wrong.push(formula);
    }
    expect(wrong).toEqual(['12-18:(-3)=-6:(-3)=2', '-\\frac{2}{3}:\\frac{4}{5}=-\\frac{3}{2}\\cdot\\frac{4}{5}=-\\frac{6}{5}']); /* the mistakes to be found */ expect(checked).toBeGreaterThan(80);
  });

  test('answers of the problems are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const inner = s => s.match(/\$(.+?)\$/)[1], calc = s => evaluate(s.replace(/^x=/, ''));
    for (const q of all.filter(q => q.options && /^Πόσο κάνει/.test(q.prompt))) { const v = calc(inner(q.prompt)); expect({ p: q.prompt, ok: q.options.map(o => close(calc(inner(o)), v)) }).toEqual({ p: q.prompt, ok: q.options.map((_, i) => i === q.correct) }); }
    expect(all.filter(q => /^Πόσο κάνει/.test(q.prompt))).toHaveLength(7);
    const only = (part, ok) => { const [q, ...rest] = all.filter(q => q.prompt.includes(part)); expect(rest).toEqual([]); expect(q.options.map(ok)).toEqual(q.options.map((_, i) => i === q.correct)); };
    only('\\square\\cdot7', o => calc(inner(o)) * 7 === -21); only('ελέγχω ότι', o => inner(o) === '(-4)\\cdot8'); only('έχει πηλίκο', o => close(calc(inner(o)), -6)); only('με τον αντίστροφό του;', o => calc(inner(o)) ** 2 === 1); only('Σκέφτομαι', o => close(calc(inner(o)) / -4 + 7, 2)); only('λύση της εξίσωσης', o => close(-0.5 * calc(inner(o)), 3));
    only('αντίστροφος του', o => close(calc(inner(o)) * -0.25, 1)); only('είναι ίσος με $-', o => !close(calc(inner(o)), -5 / 8)); only('τρυπάνι', o => close(calc(inner(o)), (-50 + 14) / 4)); only('δεν γίνεται', o => !Number.isFinite(calc(inner(o)))); only('ποιο γινόμενο', o => calc(inner(o)) === 36);
    const typed = type => lesson.practiceQuestions.find(q => q.type === type), N1 = s => { const [n, d = 1] = s.replace('−', '-').split('/').map(Number); return n / d; }; expect(Number(typed('input').acceptedAnswers[0])).toBeCloseTo(-0.42 / -0.07); expect(Number(typed('fill').acceptedAnswers[0]) / -5).toBe(12);
    for (const { left, right } of typed('matching').pairs) expect(calc(inner(left))).toBeCloseTo(N1(right));
    for (const s of typed('ordering').steps.slice(1)) expect(calc(inner(s))).toBeCloseTo(-1.5 / 0.75);
    const run = (p, q) => { const out = [p, q]; while (out.length < 100) out.push(out[out.length - 1] / out[out.length - 2]); return out; };
    const near = (list, want) => want.forEach((v, i) => expect(list[i]).toBeCloseTo(v)); near(run(-2, 6), [-2, 6, -3, -1 / 2, 1 / 6, -1 / 3, -2, 6]); near(run(4, -1), [4, -1, -1 / 4, 1 / 4, -1, -4, 4, -1]); expect(run(-2, 6)[99]).toBeCloseTo(-0.5);
    expect([1060 - 6 * 20, 850 + 6 * 15, 2024 + 6]).toEqual([940, 940, 2030]); expect((7 - 12 - 3 + 4 - 6 + 4) / 6).toBe(-1);
  });
});
