import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { CalculatorExplorer } from './CalculatorExplorer';
import { scientific, screen, simple } from './calculatorModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('calculator explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<CalculatorExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const NAMES = { C: 'Καθαρισμός', '⌫': 'Σβήσε το τελευταίο', '(': 'Άνοιγμα παρένθεσης', ')': 'Κλείσιμο παρένθεσης', '÷': 'Διά', '×': 'Επί', '−': 'Μείον', '+': 'Συν', '.': 'Υποδιαστολή', '²': 'Στο τετράγωνο' };
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const keys = entry => ['C', ...entry].forEach(key => act(() => element.querySelector(`button[aria-label="${NAMES[key] || key}"]`).click()));
  const write = (...values) => values.forEach((value, i) => {
    const control = element.querySelectorAll('input')[i];
    act(() => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(control, value); control.dispatchEvent(new Event('input', { bubbles: true })); });
  });
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  test('keys and the two calculators', () => {
    expect(text()).toBe(''); show(); expect(text()).toContain('4 · 9 = 36'); expect(text()).toContain('10 · 9 = 90'); expect(text()).toContain('Διαφορετικά αποτελέσματα');
    keys('9×4+7'); expect(text()).toBe(''); expect(element.querySelector('output').textContent).toBe('9 × 4 + 7'); show(); expect(text()).toContain('βρίσκουν και οι δύο το ίδιο');
    keys('(6+4)×9'); show(); expect(text()).toContain('Δεν έχει πλήκτρα για παρένθεση'); expect(text()).not.toContain('Διαφορετικά');
    keys('2×'); show(); expect(text()).toContain('δεν είναι πλήρης'); keys('5÷0'); show(); expect(text()).toContain('διαίρεση με το 0'); keys('2−5'); show(); expect(text()).toContain('δεν την έχουμε μάθει');
    keys('2−1×3+5'); show(); expect(text()).toContain('Δεν είναι η τιμή της παράστασης'); keys('5÷7'); show(); expect(text()).toContain('0.714285714'); expect(text()).toContain('στρογγυλοποιημένο');
    keys('999999×999999'); show(); expect(text()).toContain('δεν χωρά στην οθόνη'); expect(text()).not.toContain('βρίσκουν και οι δύο'); keys('0.0001²'); show(); expect(text()).toContain('0.00000001'); keys('0.0001²×0.001'); show(); expect(text()).toContain('δεν είναι 0'); keys('7'); show(); expect(text()).not.toContain('Έκανε με τη σειρά');
    keys(''); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined();
  });

  test('estimate', () => {
    click('Εκτίμηση'); show(); expect(text()).toContain('245.7'); expect(text()).toContain('30 · 8 = 240'); expect(text()).toContain('πατήσεις 315 αντί για 31.5, η οθόνη δείχνει 2457'); expect(text()).not.toContain('Η δική σου');
    write('31,5', '7,8', '250'); show(); expect(text()).toContain('Είναι κοντά'); write('31,5', '7,8', '25'); show(); expect(text()).toContain('Απέχει πολύ');
    write('31,5', '7,8', '2.500'); show(); expect(text()).toContain('2.500. Απέχει'); write('31,5', '7,8', 'πολύ'); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined();
    click('Διαίρεση'); write('9', '0,45', ''); show(); expect(text()).toContain('20'); expect(text()).toContain('100 φορές μικρότερο'); write('9', '0', ''); show(); expect(text()).toContain('διαίρεση με το 0');
    write('50', '3', ''); show(); expect(text()).toContain('50 : 3 ≈ 17'); write('0,02', '6', ''); show(); expect(text()).toContain('0,02 : 6 ≈ 0,003');
    click('Πολλαπλασιασμός'); write('1,49', '1,49', '1'); show(); expect(text()).toContain('Είναι λογική εκτίμηση'); write('0,02', '0,03', '0,0006'); show(); expect(text()).toContain('Είναι κοντά');
    for (const pair of [['0', '5'], ['0,001', '99,999'], ['99,999', '0,001'], ['1,5', '1'], ['0,02', '0,3']]) for (const sign of ['Πολλαπλασιασμός', 'Διαίρεση']) { click(sign); write(...pair, '1'); show(); }
  });

  test('quotient and remainder', () => {
    click('Πηλίκο και υπόλοιπο'); show(); expect(text()).toContain('23.4375'); expect(text()).toContain('750 = 32 · 23 + 14');
    write('96', '8'); show(); expect(text()).toContain('τέλεια'); expect(text()).not.toContain('Συχνό λάθος'); write('123', '10'); show(); expect(text()).toContain('μοιάζουν με το υπόλοιπο'); expect(text()).not.toContain('Συχνό λάθος'); write('5', '8'); show(); expect(text()).toContain('5 = 8 · 0 + 5');
    write('99999', '7'); show(); expect(text()).toContain('99.999 = 7 · 14.285 + 4'); write('0', '8'); expect(button('Δείξε το αποτέλεσμα')).toBeUndefined();
  });
});

describe('lesson g7-a3-3', () => {
  const lesson = content.lessonDetails['g7-a3-3'];
  const collect = value => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(collect) : []);
  const strings = collect(lesson).map(text => text.replace(/\u00a0/g, ' '));
  const formulas = value => collect(value).flatMap(text => [...text.matchAll(/\$([^$]+)\$/g)].map(m => m[1]));
  const evaluate = source => {
    const program = source.replace(/(\d)\.(?=\d{3})/g, '$1').replace(/\{,\}/g, '.').replace(/\\dots/g, '').replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))').replace(/\\cdot/g, '*').replace(/:/g, '/').replace(/\^/g, '**');
    return Function(`"use strict"; return (${program});`)();
  };
  const close = (x, y) => Math.abs(x - y) < 1e-9;
  const inner = text => (text.match(/\$([^$]+)\$/) || [null, text])[1];
  const machine = (entry, kind = scientific) => { const item = kind(entry.replace('=', '')); expect({ entry, error: item.error }).toEqual({ entry, error: undefined }); return screen(item.value).text; };
  // Every "keys =" written in the text, with the sentence around it.
  const entries = strings.flatMap(text => [...text.replace(/\$[^$]+\$/g, '§').matchAll(/(?:\( ?)*\d[\d.]*(?: \))*(?: [+−×÷] (?:\( )*\d[\d.]*(?: \))*)+ =/g)].map(m => m[0]));

  test('formulae typeset; structure, ids and timing are valid', () => {
    for (const value of strings) {
      expect(value.split('$').length % 2).toBe(1);
      for (const [, formula] of value.matchAll(/\$([^$]+)\$/g)) { expect(() => katex.renderToString(formula, { throwOnError: true })).not.toThrow(); expect(formula).not.toMatch(/[Α-Ωα-ω]|\d,\d/); }
    }
    expect(JSON.stringify(lesson)).not.toMatch(/\\\\times|αρνητικ|(?<!με)θετικ|εξίσωσ|ποσοστ|%|περιοδικ|τυποποιημέν|\dE\d/i);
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
    expect(lesson.plan.phases.reduce((n, p) => n + p.minutes, 0)).toBe(45); expect(lesson.minutes).toBe(45); expect(lesson.plan.duration).toBe('45 λεπτά'); expect(lesson.recap.nextLessonIds).toEqual(['g7-a3-4']); expect(lesson.figures[0].caption).not.toContain('$');
  });

  test('every numeric relation is true', () => {
    let checked = 0; const wrong = [];
    for (const formula of formulas(strings)) {
      const parts = formula.split(/(=|<|>|\\ge|\\approx)/), sides = parts.filter((_, i) => i % 2 === 0), signs = parts.filter((_, i) => i % 2 === 1);
      if (!signs.length || /square/.test(formula)) continue;
      const v = sides.map(evaluate);
      if (!signs.every((sign, i) => ({ '=': close(v[i], v[i + 1]), '<': v[i] < v[i + 1], '>': v[i] > v[i + 1], '\\approx': Math.abs(v[i] - v[i + 1]) <= 0.05 })[sign])) wrong.push(formula);
      checked += 1;
    }
    expect(wrong).toEqual([]); expect(checked).toBeGreaterThan(65);
  });

  test('what the screens show', () => {
    expect(entries.length).toBeGreaterThan(40); for (const entry of entries) machine(entry);
    const all = strings.join('\n');
    // [keys, screen, how the text states it]
    for (const [entry, shown, said] of [
      ['0.75×12', '9', 'οθόνη δείχνει 9'], ['1+2×3', '7', 'δείξει 7'], ['(17+28)÷9', '5', 'βρίσκω 5'], ['11.5−4.5', '7', 'σημειώνω 7'], ['84÷7', '12', 'βρίσκω 12'], ['294×6.5', '1911', '1911'], ['5÷7', '0.714285714', '0.714285714'], ['500÷36', '13.88888889', '13.88888889'],
      ['(26×4.80+67.60)÷26', '7.4', 'δείχνει 7.4'], ['26×4.80+67.60÷26', '127.4', 'δείχνει 127.4'], ['7.2×(3.8+1.7)', '39.6', '39.6'], ['1000÷48', '20.83333333', '20.83333333'], ['60÷4×5', '75', 'βρίσκω 75'], ['60÷(4×5)', '3', 'βρίσκω 3'],
      ['3.06×45', '137.7', '$137{,}7$'], ['(31−12.5)×8', '148', '148'], ['1260÷(14+21)', '36', '36'], ['68.9+31.45', '100.35', '$100{,}35$'], ['9.8×20.5', '200.9', '$200{,}9$'], ['597÷19.9', '30', 'ακριβώς 30'], ['40−6×5', '10', 'δείχνει 10'], ['9×4+7', '43', '43'],
      ['96.6÷(2.8×1.5)', '23', '23'], ['(7.5×7.5−6.25)÷(0.8+0.45)', '40', '40'], ['9000÷127', '70.86614173', '70.86614173'], ['100÷7×3.5', '50', 'α) 50'], ['37×25+25', '950', '950'], ['19×2×25', '950', '950'], ['(470+10)÷16', '30', '30'],
      ['(4+4)÷(4+4)', '1', 'α) 1'], ['4÷4+4÷4', '2', 'β) 2'], ['(4+4+4)÷4', '3', 'γ) 3'], ['(6.3+8.1)÷0.9', '16', 'βρίσκω 16'], ['5.2×40', '208', '208'], ['365÷24', '15.20833333', '15.20833333'], ['5000÷64', '78.125', '78.125'],
      ['36+24÷5', '40.8', '40.8'], ['(36+24)÷5', '12', 'έβλεπε 12'], ['8÷9', '0.888888889', '0.888888889'], ['(64.5+21.5)÷7', '12.28571429', '12.28571429'], ['4÷3×12', '16', '16'], ['850÷37', '22.97297297', '22.97297297'], ['612×0.85', '520.2', '520.2'], ['200÷12', '16.66666667', '16.66666667'], ['274274÷7÷11÷13', '274', '274'],
    ]) { expect([entry, machine(entry)]).toEqual([entry, shown]); expect(all).toContain(said); }
    expect(machine('3+5×4', simple)).toBe('32'); expect(machine('1+2×3', simple)).toBe('9'); expect(machine('40−6×5', simple)).toBe('170'); expect(machine('9×4+7', simple)).toBe('43');
  });

  test('answers of the activities are recomputed', () => {
    const all = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions];
    const only = (part, ok) => { const q = all.find(x => x.prompt.includes(part)); expect(q).toBeDefined(); expect({ part, right: q.options.map(o => Boolean(ok(inner(o)))) }).toEqual({ part, right: q.options.map((_, i) => i === q.correct) }); };
    const is = target => o => close(evaluate(o), target), gives = (target, kind) => o => close(Number(machine(o, kind)), target);
    only('18-12:3', is(14)); only('7{,}846', is(7.85)); only('46:6', is(4)); only('\\frac{45}', gives(3)); only('Ο Ορέστης', o => o === machine('3.600÷9')); only('καλύτερη εκτίμηση', o => Math.abs(evaluate(o) - 0.49 * 812) < 100);
    only('8 + 12 ÷ 4', is(11)); only('5+9\\cdot7', gives(68, simple)); only('\\frac{12', is(5)); only('850:37', is(850 % 37)); only('200 ευρώ', is(Math.floor(200 / 12)));
    only('1.080:2', gives(400)); only('2 + 6 × 5', is(Number(machine('2+6×5', simple)))); only('παραλείπεις', o => close(evaluate(o), evaluate(o.replace(/[()]/g, '')))); only('39{,}5', is(4.2 * 39.5)); only('σαπούνια', is(16)); only('0{,}6\\cdot0{,}05', is(0.03));
    expect(['612×0.85', '61.2×85', '61.2+0.85', '61.2÷0.85'].map(entry => machine(entry) === '520.2')).toEqual([true, false, false, false]);
    const typed = type => lesson.practiceQuestions.find(q => q.type === type);
    expect(typed('input').acceptedAnswers).toEqual([String(5000 % 64)]); expect(close(84 / 0.7, 120)).toBe(true);
    const { pairs } = typed('matching');
    for (const { left, right } of pairs) expect(pairs.filter(p => close(Number(machine(p.right)), evaluate(inner(left)))).map(p => p.right)).toEqual([right]);
  });
});
