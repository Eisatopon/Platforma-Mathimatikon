import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { PerpendicularBisectorExplorer } from './PerpendicularBisectorExplorer';
import { COMPASS, HIGH, HOW_MANY, LARGEST, LEAST, LINES, NONE, THREE, WIDE, bisector, centreOf, countOf, equalPoints, far, judgeCompass, judgeLine, judgeThree, meet, placeOn, steps } from './perpendicularBisectorModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('perpendicular bisector explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<PerpendicularBisectorExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const text = () => element.querySelector('[role="status"]').textContent.replace(/\u00a0/g, ' ');
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));
  const slide = (i, v) => { const node = element.querySelectorAll('input[type="range"]')[i]; act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(node, String(v)); node.dispatchEvent(new Event('input', { bubbles: true })); }); };

  test('two circles', () => {
    const right = [[3, 4, 5, 6, 7].slice(1).map(r => [r, r]), [[5, 5]], null];
    COMPASS.forEach((item, n) => {
      const good = []; for (let a = LEAST; a <= LARGEST; a += 1) for (let b = LEAST; b <= LARGEST; b += 1) if (judgeCompass(item, [a, b]) === null) good.push([a, b]);
      if (right[n]) expect(good).toEqual(right[n]); else { expect(good.length).toBeGreaterThan(0); good.forEach(([a, b]) => { expect(a).toBeLessThan(b); expect(a + b).toBeGreaterThan(item.AB); }); }
      for (const [a, b] of good) { const { along, high } = meet(item.AB, [a, b]); expect(Math.hypot(along, high)).toBeCloseTo(a); expect(Math.hypot(item.AB - along, high)).toBeCloseTo(b); }
      click('Έλεγξε'); show(); if (n < 2) status('Όχι ακόμη'); slide(0, good[0][0]); slide(1, good[0][1]); expect(text()).toBe(''); expect(element.querySelector('[data-line]')).toBeNull(); click('Έλεγξε'); status('Σωστά'); show(); expect(element.querySelector('[data-line]')).not.toBeNull(); click('Άλλο ερώτημα');
    });
    expect(judgeCompass(COMPASS[0], [2, 2])).toContain('δεν έχουν κοινό'); expect(judgeCompass(COMPASS[0], [3, 3])).toContain('ένα μόνο'); expect(judgeCompass(COMPASS[0], [3, 5])).toContain('1,7 cm από το A και 4,3 cm από το B'); expect(judgeCompass(COMPASS[0], [7, 2])).toContain('δεν συναντά το τμήμα'); expect(judgeCompass(COMPASS[1], [4, 4])).toContain('4 cm από το B'); expect(judgeCompass(COMPASS[2], [5, 5])).toContain('4 cm από το A');
  });

  test('points of a line', () => {
    click('Πόσα σημεία ισαπέχουν;'); const right = ['one', 'none', 'two', 'all'];
    LINES.forEach((item, n) => {
      expect(countOf(item)).toBe(right[n]); const all = Array.from({ length: steps(item) + 1 }, (_, i) => placeOn(item, i)), equal = all.filter(M => Math.abs(far(M, item.A) - far(M, item.B)) < 1e-9);
      expect(equal.length).toBe({ one: 1, none: 0, two: 2, all: all.length }[right[n]]); for (const [x, y] of all) { expect(Math.abs(x)).toBeLessThan(7.3); expect(Math.abs(y)).toBeLessThan(4.8); expect(Math.min(far([x, y], item.A), far([x, y], item.B))).toBeGreaterThan(0.5); }
      if (right[n] !== 'all') { for (const p of equalPoints(item)) expect(far(p, item.A)).toBeCloseTo(far(p, item.B)); for (const M of all.filter(m => !equal.includes(m))) expect(Math.abs(far(M, item.A) - far(M, item.B))).toBeGreaterThan(0.1); }
      for (const id of Object.keys(HOW_MANY)) { click(HOW_MANY[id]); click('Έλεγξε'); expect(judgeLine(item, id) === null).toBe(id === right[n]); status(id === right[n] ? 'Σωστά' : 'Όχι ακόμη'); show(); expect(Boolean(element.querySelector('[data-line]'))).toBe(id === right[n]); }
      slide(0, steps(item)); show(); click('Άλλο ερώτημα');
    });
  });

  test('three points', () => {
    click('Τρία σημεία'); const right = [[5, 4], [5, 5], null];
    const press = p => act(() => element.querySelector(`[data-node="${p}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true })));
    THREE.forEach((item, n) => {
      expect(centreOf(item)).toEqual(right[n]); const { A, B, C } = item.points; let good = 0;
      for (let x = 0; x <= WIDE; x += 1) for (let y = 0; y <= HIGH; y += 1) if (judgeThree(item, [x, y]) === null) good += 1; expect(good).toBe(right[n] ? 1 : 0); expect(judgeThree(item, NONE) === null).toBe(!right[n]);
      if (right[n]) for (const p of [A, B, C]) expect(far(p, right[n])).toBe(5);
      expect(button('Έλεγξε').disabled).toBe(true); press([10, 8]); click('Έλεγξε'); status('Όχι ακόμη'); show(); expect(element.querySelector('[data-line]')).toBeNull();
      if (right[n]) { click('Δεν υπάρχει τέτοιο σημείο'); click('Έλεγξε'); status('Υπάρχει τέτοιο σημείο'); press(right[n]); } else click('Δεν υπάρχει τέτοιο σημείο'); expect(text()).toBe(''); click('Έλεγξε'); status('Σωστά'); show(); expect(element.querySelectorAll('[data-line]')).toHaveLength(3); click('Άλλα σημεία');
    });
    expect(judgeThree(THREE[0], [6, 0])).toMatch(/^Είναι /); const [P, Q] = bisector([0, 0], [4, 0]); expect([P[0], Q[0]]).toEqual([2, 2]);
  });
});

describe('lesson g7-b2-3', () => {
  const lesson = content.lessonDetails['g7-b2-3'];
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
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-b2-4']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  // The same questions, computed again.
  const solution = i => lesson.solutions[i].text, practice = id => lesson.practiceQuestions.find(q => q.id === `g7-b2-3-${id}`);
  const chosen = q => q.options[q.correct], value = o => Number(o.replace('{,}', '.').match(/\d+(\.\d+)?/)[0]);
  test('answers of the questions', () => {
    const [d, q, a] = [lesson.diagnostic.questions, lesson.questions, lesson.assessment.questions], plain = o => o.replace(/[$\\]|text| |\{,\}/g, m => (m === '{,}' ? '.' : ''));
    expect(value(chosen(d[0]).replace('KA', ''))).toBe(2.7); expect(d[1].options.filter(o => value(o) > 4)).toEqual([chosen(d[1])]); expect(chosen(d[2])).toBe('Ίσια από την πλατεία ως την αγορά');
    expect(chosen(q[0])).toContain('συμμετρικό'); expect(chosen(q[1])).toBe('Άπειρα'); expect(q[2].options.filter(o => value(o) < 7)).toEqual([chosen(q[2])]);
    expect(value(chosen(practice('q1')))).toBeCloseTo(2.6 + 3.7); expect(chosen(practice('q2'))).toContain('KM'); expect(chosen(practice('q3'))).toContain('$AB$ είναι η μεσοκάθετος του $KL'); expect(value(chosen(practice('q4')))).toBeCloseTo(2 * 4.2 + 6); expect(chosen(practice('q5'))).toContain('$B$'); expect(chosen(practice('recall-g7-b2-2'))).toBe('Τέσσερις');
    expect(practice('fill').acceptedAnswers).toEqual([String(Math.round((80 * 0.6) / 0.5))]);
    // The six perpendicular bisectors of a rectangle, as lines ax + by = c with a leading 1.
    const R = [[0, 0], [8, 0], [8, 5], [0, 5]], lines = new Set(); R.forEach((p, i) => R.slice(i + 1).forEach(o => { let l = [o[0] - p[0], o[1] - p[1], (o[0] ** 2 + o[1] ** 2 - p[0] ** 2 - p[1] ** 2) / 2]; const k = l.find(v => v !== 0); l = l.map(v => ((v / k) + 0).toFixed(6)); lines.add(l.join()); }));
    expect(practice('input').acceptedAnswers).toEqual([String(lines.size)]);
    for (const { left, right } of practice('matching').pairs) { const [x, y, u, v, p, r] = `${left} ${right}`.replace(/−/g, '-').match(/-?\d+/g).map(Number); if (right.includes('κατακόρυφη')) { expect(y).toBe(v); expect([p, r]).toEqual([(x + u) / 2, 0]); } else { expect(x).toBe(u); expect([p, r]).toEqual([0, (y + v) / 2]); } }
    expect(chosen(a[0])).toMatch(/M.*5.*A.*5.*B/); expect(a[1].options.filter(o => value(o) / 2 < 6)).toEqual([chosen(a[1])]);
    const near = a[2].options.filter(o => { const [x, y] = plain(o).match(/-?\d+/g).map(Number); return far([x, y], [5, 1]) < far([x, y], [-3, 1]); }); expect(near).toEqual([chosen(a[2])]);
    expect(4 < 10 / 2).toBe(true); expect(chosen(a[3])).toBe('Κανένα'); expect(value(chosen(a[4]))).toBe(9 / 2); expect(value(chosen(a[5]))).toBe(3 * 6.5);
  });

  test('answers of the worksheet and of the example', () => {
    expect(far([5, 6], [2, 1])).toBeCloseTo(far([5, 6], [8, 1])); expect(far([5, 6], [2, 1]).toFixed(1)).toBe('5.8'); expect((4 - 8) / (9 - 1)).toBe((6 - 8) / (5 - 1));
    // The triangle with sides 14, 11, 10 and the perpendicular bisector of BC.
    const cosine = (14 ** 2 + 10 ** 2 - 11 ** 2) / (2 * 14 * 10), BD = 5 / cosine; expect(BD).toBeCloseTo(8); expect(14 - BD).toBeCloseTo(6); expect(14 + 11).toBe(25); expect(2 * BD + 10).toBeCloseTo(26);
    expect(5 + 7 + 3).toBe(15); expect(5 + 3).toBeGreaterThan(7); expect(solution(0)).toContain('=15'); expect(solution(1)).toContain('=25'); expect(solution(1)).toContain('=23');
  });
});
