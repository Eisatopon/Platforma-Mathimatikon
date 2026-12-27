import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { MeasureExplorer } from './MeasureExplorer';
import { COMPARE, LENGTHS, MIDDLES, RULER, hinge, landing, placeOf, reach, readNumber, relation, show as cm, size } from './measureModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('measure explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<MeasureExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));
  const pick = (...names) => names.forEach(click);

  const type = (node, value) => act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(node, value); node.dispatchEvent(new Event('input', { bubbles: true })); });
  const answer = value => { type(element.querySelector('input[type="text"]'), value); click('Έλεγξε'); };

  test('measuring with the ruler', () => {
    expect(button('Έλεγξε').disabled).toBe(true); answer('7,9'); status('ένδειξη στο B', '1,2'); answer('67'); status('χιλιοστά'); answer('6,6'); status('πολύ κοντά'); answer('9,1'); status('Πρόσθεσες'); answer('2'); status('Φέρε το 0'); answer('67 mm'); status('Έγραψες χιλιοστά'); answer('έξι'); status('με έναν αριθμό');
    for (const item of LENGTHS) {
      const [min, max] = reach(item); expect(item.start).toBeGreaterThanOrEqual(min); expect(item.start).toBeLessThanOrEqual(max); expect(max + item.length).toBeLessThanOrEqual(RULER);
      answer(cm(item.length)); status('Σωστά', `AB = ${cm(item.length)} cm`, `− ${cm(item.start)}`); show(); type(element.querySelector('input[type="range"]'), String(max)); expect(text()).toBe(''); click('Έλεγξε'); status('Σωστά', item.from ? '− 3 =' : 'Το A είναι στο 0'); show(); answer('1'); status(item.from ? 'Διάβασε την ένδειξη στο A' : 'Το 0 είναι ήδη στο A'); click('Άλλο τμήμα');
    }
    expect(['6,7', '6,7 εκ.', ' 6.7 cm', '6,70', '7', '-6,7', '6,7,1', ''].map(readNumber)).toEqual([6.7, 6.7, 6.7, 6.7, 7, null, null, null]);
  });

  test('comparing with the compass', () => {
    click('Ποιο είναι μεγαλύτερο;'); expect(button('Μετάφερέ τον στο KM').disabled).toBe(true); expect(COMPARE.map(relation)).toEqual(['equal', 'more', 'less', 'equal']);
    const signs = { less: 'AB < KM', equal: 'AB = KM', more: 'AB > KM' }, where = { less: 'πριν από', equal: 'πάνω στο', more: 'πέρα από' };
    for (const pair of COMPARE) {
      const kind = relation(pair); pick(signs[kind], 'Έλεγξε'); status('Όχι ακόμη', 'διαβήτη'); pick('Άνοιξε τον διαβήτη στο AB', 'Μετάφερέ τον στο KM'); expect(element.querySelector('[data-landing]').getAttribute('data-landing')).toBe(kind);
      for (const other of Object.keys(signs).filter(k => k !== kind)) { pick(signs[other], 'Έλεγξε'); status('Όχι ακόμη', where[kind]); } pick(signs[kind], 'Έλεγξε'); status('Σωστά', where[kind], signs[kind]); show();
      const end = landing(pair); if (kind !== 'equal') expect(size([end, pair.KM[1]])).toBeGreaterThan(0.6); expect(size([pair.KM[0], end])).toBeCloseTo(size(pair.AB), 9); expect(end[0] < 14.8 && end[1] < 9.8).toBe(true); for (const [p, q] of [pair.AB, [pair.KM[0], end]]) { const top = hinge(p, q); expect(top).toBeDefined(); expect(size([p, top])).toBeCloseTo(5, 9); expect(size([q, top])).toBeCloseTo(5, 9); }
      click('Άλλο ζευγάρι'); expect(text()).toBe(''); expect(element.querySelectorAll('[data-compass]')).toHaveLength(0);
    }
  });

  test('placing the midpoint', () => {
    click('Βρες το μέσο'); expect(MIDDLES.map(placeOf)).toEqual([43, 55, 82]); const move = v => { type(element.querySelector('input[type="range"]'), String(v)); click('Έλεγξε'); };
    const slips = [[[20, 'πιο κοντά στο A'], [60, 'πιο κοντά στο B']], [[41, 'όχι από το 0'], [48, 'μισό της ένδειξης'], [30, 'πιο κοντά στο A']], [[70, 'μικρότερο'], [90, 'μεγαλύτερο'], [106, 'Διπλασίασες']]];
    MIDDLES.forEach((task, i) => { expect(element.querySelectorAll('[data-tick]')).toHaveLength(0); for (const [v, says] of slips[i]) { move(v); status('Όχι ακόμη', says); } const goal = placeOf(task), A = task.A, M = task.find === 'M' ? goal : task.M, B = task.find === 'B' ? goal : task.B; expect(M - A).toBe(B - M); move(goal); status('Σωστά', `AM = MB = ${cm(M - A)} cm`); show(); expect(element.querySelectorAll('[data-tick]')).toHaveLength(2); click('Άλλο ερώτημα'); });
  });
});

describe('lesson g7-b1-3', () => {
  const lesson = content.lessonDetails['g7-b1-3'];
  const collect = value => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(collect) : []);
  const strings = collect(lesson);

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
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-b1-4']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  // The same questions, computed again from their data.
  const solution = i => lesson.solutions[i].text, typed = type => lesson.practiceQuestions.find(q => q.type === type).acceptedAnswers;
  const question = part => { const found = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.prompt.includes(part)); expect(found).toHaveLength(1); return found[0]; };
  const right = q => q.options[q.correct], tex = (value, digits = 1) => String(Number(value.toFixed(digits))).replace('.', '{,}');
  const MM = { mm: 1, cm: 10, dm: 100, m: 1000 }, length = value => { const [, name, n, unit] = value.replace(/\$/g, '').match(/^(..)=([\d{},]+)\\text\{[\s\u00a0](\w+)\}/); return [name, Math.round(Number(n.replace('{,}', '.')) * MM[unit])]; };

  test('readings of a ruler', () => {
    expect(right(question('ενδείξεις $2{,}7$ και $8{,}1$'))).toBe(`$${tex(8.1 - 2.7)}$`); expect(right(question('κατά λάθος'))).toBe(`$${tex(7.3 - 1)}$`); expect(right(question('και το μέσο του είναι'))).toBe(`Στο $${tex(2 * 6 - 9.5)}$`);
    [[0, 4.8], [1.5, 7.2], [3.7, 10]].forEach(([a, b]) => expect(solution(0)).toContain(tex(b - a))); expect(lesson.example.text).toContain(`=${tex((9.7 - 2.3) / 2)}.$`); expect((2.3 + 9.7) / 2).toBe(6); expect(solution(3)).toContain(`=${tex(1.9 + 5.6)}.$`);
    const place = { A: 1, B: 3, K: 5, M: 9 }; for (const { left, right: says } of question('Αντιστοίχισε κάθε τμήμα').pairs) expect(says).toBe(`στο ${(place[left[1]] + place[left[2]]) / 2}`);
  });

  test('lengths in different units', () => {
    const longest = question('το μεγαλύτερο;'), values = longest.options.map(o => length(o)[1]); expect(values).toEqual([87, 90, 88, 80]); expect(values.indexOf(Math.max(...values))).toBe(longest.correct);
    expect(right(question('Πόσα χιλιοστά'))).toMatch(/^62[\s\u00a0]mm$/); const same = question('Ποια δύο τμήματα είναι ίσα;'), size4 = Object.fromEntries([...same.prompt.matchAll(/\$([^$]*)\$/g)].map(m => length(m[1]))); expect(same.options.map(o => { const [a, b] = [...o.matchAll(/\$(..)\$/g)].map(m => size4[m[1]]); return a === b; })).toEqual([0, 1, 2, 3].map(i => i === same.correct));
  });

  test('rulers with few marks', () => {
    const spans = marks => [...new Set(marks.flatMap((a, i) => marks.slice(i + 1).map(b => b - a)))].sort((a, b) => a - b); expect(spans([0, 1, 4, 6])).toEqual([1, 2, 3, 4, 5, 6]);
    for (const [, n, a, b] of solution(1).split('**3)**')[1].matchAll(/(\d) cm: από το (\d) ως το (\d)/g)) { expect(b - a).toBe(Number(n)); [a, b].forEach(v => expect([0, 1, 4, 6]).toContain(Number(v))); }
    const five = spans([0, 1, 4, 9, 11]); expect([...Array(11)].map((_, i) => i + 1).filter(n => !five.includes(n))).toEqual([6]);
  });

  test('best place for a stop; folds; poles; midpoints on an axis', () => {
    const total = (houses, x) => houses.reduce((n, h) => n + Math.abs(h - x), 0), places = [...Array(101)].map((_, i) => i * 10), best = houses => { const least = Math.min(...places.map(x => total(houses, x))); return places.filter(x => total(houses, x) === least); };
    expect([0, 200, 900, 450].map(x => total([0, 200, 900], x))).toEqual([1100, 900, 1600, 1150]); expect(best([0, 200, 900])).toEqual([200]); expect(3 * 5 - 2 * 7).toBe(1);
    expect([32 / 2 ** 3, 32 / 2 ** 5, 2 ** 5 - 1]).toEqual([4, 1, 31]); expect(typed('input')).toEqual([String(250 / 10)]); expect(typed('fill')[0]).toBe(String(2.3 * 4).replace('.', ',')); expect([(-6.5 + 1.5) / 2, 2 * 2 + 4.5]).toEqual([-2.5, 8.5]); expect(Math.hypot(8, 6)).toBe(10);
  });
});
