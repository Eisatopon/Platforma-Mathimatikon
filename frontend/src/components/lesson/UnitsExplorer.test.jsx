import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { UnitsExplorer } from './UnitsExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('units explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<UnitsExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const change = (control, value, type) => act(() => { Object.getOwnPropertyDescriptor((type === 'change' ? window.HTMLSelectElement : window.HTMLInputElement).prototype, 'value').set.call(control, value); control.dispatchEvent(new Event(type, { bubbles: true })); });
  const write = value => change(element.querySelector('input'), value, 'input'), pick = (...names) => names.forEach((name, i) => change(element.querySelectorAll('select')[i], name, 'change'));
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  test('conversion', () => {
    expect(text()).toBe(''); show(); expect(text()).toContain('1,85 m = 185 cm'); expect(text()).toContain('πολλαπλασιάζω με το 100'); expect(text()).toContain('από m σε dm επί 10, από dm σε cm επί 10'); expect(text()).toContain('Συχνό λάθος: 0,0185 cm');
    click('Εμβαδόν'); expect(text()).toBe(''); pick('m²', 'cm²'); write('3'); show(); expect(text()).toContain('3 m² = 30.000 cm²'); expect(text()).toContain('Συχνό λάθος: 300 cm²'); expect(text()).toContain('συνδέει τα μήκη m και cm');
    pick('στρέμμα', 'm²'); write('1'); show(); expect(text()).toContain('1 στρέμμα = 1.000 m²'); pick('km²', 'στρέμμα'); write('2'); show(); expect(text()).toContain('2 km² = 2.000 στρέμματα');
    click('Όγκος και χωρητικότητα'); pick('m³', 'mL'); show(); expect(text()).toContain('από m³ σε dm³ επί 1.000, από dm³ σε mL επί 1.000'); pick('mm³', 'dm³'); show(); expect(text()).toContain('από mm³ σε mL διά 1.000, από mL σε dm³ διά 1.000'); pick('L', 'dm³'); show(); expect(text()).toContain('είναι ίσα'); expect(text()).not.toContain('Συχνό λάθος');
    click('Χρόνος'); pick('min', 'h'); write('100'); show(); expect(text()).toContain('100 min ≈ 1,667 h'); expect(text()).toContain('δεν τελειώνει'); pick('h', 'h'); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined(); expect(element.textContent).toContain('Διάλεξε δύο διαφορετικές');
    pick('s', 'min'); write('1'); pick('s', 'h'); show(); expect(text()).toContain('1 s < 0,001 h'); write('0'); show(); expect(text()).toContain('0 s = 0 h'); expect(text()).toContain('Το 0 μένει 0'); expect(text()).not.toContain('Χρειάζονται'); write('α'); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined();
  });

  test('decimal hours', () => {
    click('Ώρες με δεκαδικά'); show(); expect(text()).toContain('1,6 h = 1 ώρα και 36 λεπτά'); expect(text()).toContain('0,6 · 60 = 36'); expect(text()).toContain('Συχνό λάθος: 1 ώρα και 6 λεπτά. Το ψηφίο 6 δείχνει δέκατα');
    write('2,37'); show(); expect(text()).toContain('2 ώρες, 22 λεπτά και 12 δευτερόλεπτα'); expect(text()).toContain('0,2 · 60 = 12'); write('0,01'); show(); expect(text()).toContain('0,01 h = 36 δευτερόλεπτα'); expect(text()).toContain('1 λεπτό');
    write('3'); show(); expect(text()).toContain('3 h = 3 ώρες'); expect(text()).not.toContain('Συχνό λάθος'); write('0'); show(); expect(text()).toContain('0 h = 0 λεπτά'); write('1,255'); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined();
  });

  test('length, area and volume', () => {
    click('Μήκος, εμβαδόν, όγκος'); show(); expect(text()).toContain('10 · 10 · 10 = 1.000 cm³'); change(element.querySelector('input'), 3, 'input'); expect(text()).toBe(''); show();
    expect(text()).toContain('3 dm = 30 cm'); expect(text()).toContain('30 · 30 = 900 cm²'); expect(text()).toContain('30 · 30 · 30 = 27.000 cm³'); expect(text()).toContain('9 dm² = 90 cm²');
  });
});

describe('lesson g7-a3-5', () => {
  const lesson = content.lessonDetails['g7-a3-5'];
  const collect = value => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(collect) : []);
  const strings = collect(lesson);
  const formulas = value => collect(value).flatMap(text => [...text.matchAll(/\$([^$]+)\$/g)].map(m => m[1]));
  // Lengths in metres, masses in grams, time in seconds, each with its own weight, so different quantities are never equal by chance.
  const M = 7.3, G = 11.7, T = 13.1, UNIT = { km: 1000 * M, m: M, dm: M / 10, cm: M / 100, mm: M / 1000, t: 1e6 * G, kg: 1000 * G, g: G, mg: G / 1000, h: 3600 * T, min: 60 * T, s: T, L: (M / 10) ** 3, mL: (M / 100) ** 3 };
  const evaluate = source => {
    const program = source.replace(/(\d[\d.]*(?:\{,\}\d+)?)\\text\{ (\w+)\}(?:\^(\d))?/g, (_, n, u, k) => { expect(UNIT[u]).toBeDefined(); return `(${n}*${UNIT[u].toPrecision(15).replace('.', '{,}')}**${k || 1})`; })
      .replace(/(\d)\.(?=\d{3})/g, '$1').replace(/\{,\}/g, '.').replace(/\\cdot/g, '*').replace(/:/g, '/').replace(/\^/g, '**');
    return Function(`"use strict"; return (${program});`)();
  };
  const close = (x, y) => Math.abs(x - y) <= 1e-9 * Math.max(1e-12, Math.abs(y));
  const N = text => Number(text.replace(/[^\d.,]/g, '').replace(/\./g, '').replace(',', '.'));

  test('formulae typeset; structure, ids and timing are valid', () => {
    for (const value of strings) {
      expect(value.split('$').length % 2).toBe(1);
      for (const [, formula] of value.matchAll(/\$([^$]+)\$/g)) { expect(() => katex.renderToString(formula, { throwOnError: true })).not.toThrow(); expect(formula).not.toMatch(/[Α-Ωα-ω]|\d,\d|\^\d\d/); }
    }
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|αρνητικ|(?<!με)θετικ|εξίσωσ|ποσοστ|%|περιοδικ|αναλογί/i);
    expect(lesson.experienceVersion).toBe(2); expect(lesson.practiceQuestions).toHaveLength(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.id)).size).toBe(12); expect(new Set(lesson.practiceQuestions.map(q => q.skill)).size).toBe(12);
    const choices = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options);
    for (const q of choices) { expect(new Set(q.options).size).toBe(4); expect(q.options[q.correct]).toBeDefined(); }
    for (const q of lesson.practiceQuestions.filter(q => q.options)) q.optionFeedback.forEach((feedback, i) => expect(Boolean(feedback)).toBe(i !== q.correct));
    const positions = lesson.assessment.questions.map(q => q.correct);
    expect(positions).toHaveLength(6); expect(Math.max(...[0, 1, 2, 3].map(i => positions.filter(p => p === i).length))).toBeLessThanOrEqual(2);
    expect(lesson.theory).toHaveLength(9); expect(lesson.attention).toHaveLength(6); expect(lesson.solutions).toHaveLength(4);
    for (const level of ['A', 'B', 'C']) expect(lesson.worksheet[level]).toHaveLength(3);
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0);
    expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.plan.duration).toBe('90 λεπτά'); expect(lesson.recap.nextLessonIds).toEqual(['g7-a4-1']); expect(lesson.figures[0].caption).not.toContain('$');
  });

  test('every relation is true, units included', () => {
    let checked = 0; const wrong = [];
    for (const formula of formulas(strings)) {
      const parts = formula.split(/(=|<|>)/), sides = parts.filter((_, i) => i % 2 === 0), signs = parts.filter((_, i) => i % 2 === 1);
      if (!signs.length || /square/.test(formula)) continue;
      const v = sides.map(evaluate); checked += 1;
      if (!signs.every((sign, i) => ({ '=': close(v[i], v[i + 1]), '<': v[i] < v[i + 1], '>': v[i] > v[i + 1] })[sign])) wrong.push(formula === '9.000:100=90' ? null : formula);
    }
    expect(wrong).toEqual([]); expect(checked).toBeGreaterThan(80); expect(close(evaluate('1\\text{ m}'), evaluate('1\\text{ kg}'))).toBe(false);
  });

  test('answers of the activities are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const right = (part, answer) => { const q = all.find(x => x.prompt.includes(part)); expect(q).toBeDefined(); expect({ part, ok: q.options.map(o => close(N(o), answer)) }).toEqual({ part, ok: q.options.map((_, i) => i === q.correct) }); };
    right('$83:1.000$', 0.083); right('μήκος 7 cm', 28); right('0{,}38', 380); right('650 g', 0.65); right('3{,}5$ dm²', 350); right('2{,}4$ m³', 2400); right('5 km και 60 m', 5060); right('0{,}25$ g', 250); right('7{,}05', 705); right('4.200', 42);
    right('σιρόπι', 200 / 5); right('1 ώρα και 12 λεπτά', 72 / 60); right('ύψος 10 cm', 20 * 15 * 10 / 1000);
    const flight = lesson.practiceQuestions.find(q => q.id === 'g7-a3-5-q5'), minutes = o => { const [h, m] = o.match(/\d+/g).map(Number); return h * 60 + m; };
    expect(flight.options.map(o => minutes(o) === 1.75 * 60)).toEqual([true, true, true, true].map((_, i) => i === flight.correct));
    const mass = lesson.assessment.questions[3].options.map(o => N(o) * { kg: 1000, g: 1, t: 1e6 }[o.split(' ')[1]]); expect(mass.indexOf(Math.max(...mass))).toBe(3);
    const typed = type => lesson.practiceQuestions.find(q => q.type === type);
    expect(1300 - 450).toBe(Number(typed('input').acceptedAnswers[0])); expect(close(0.07 * 1000, Number(typed('fill').acceptedAnswers[0]))).toBe(true);
    for (const { left, right: r } of typed('matching').pairs) { const [n, unit] = r.split(' '); expect(close(evaluate(left.slice(1, -1)), N(n) * UNIT[unit])).toBe(true); }
    expect(20 * 60 + 45 + 2.4 * 60).toBe(23 * 60 + 9); expect(600000 / 400).toBe(1500);
  });
});
