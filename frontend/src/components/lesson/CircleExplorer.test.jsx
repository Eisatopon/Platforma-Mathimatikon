import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { CircleExplorer } from './CircleExplorer';
import { COLLECT, NAME, TWO, common, describe as describe_, kindOf, place, show as cm } from './circleModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('circle explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<CircleExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const text = () => element.querySelector('[role="status"]').textContent.replace(/\u00a0/g, ' ');
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));
  const slide = (i, v) => { const node = element.querySelectorAll('input[type="range"]')[i]; act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(node, String(v)); node.dispatchEvent(new Event('input', { bubbles: true })); }); };

  test('collect the points', () => {
    const count = () => element.querySelectorAll('[data-kept]').length, keep = (h, t) => { slide(0, h); slide(1, t); click('Κράτησε το σημείο'); };
    const good = [[9, 9, 9, 9, 9, 9], [0, 1, 6, 5, 4, 2], [4, 10, 7, 8, 9, 5]], bad = [7, 7, 3];
    COLLECT.forEach((item, n) => {
      expect(button('Έλεγξε').disabled).toBe(true); good[n].slice(0, 5).forEach((h, t) => keep(h, 4 * t)); expect(count()).toBe(5); click('Σβήσε αυτό το σημείο'); expect(count()).toBe(4); click('Κράτησε το σημείο'); expect(count()).toBe(5);
      click('Έλεγξε'); status('Όχι ακόμη', 'τουλάχιστον 6'); show();
      keep(bad[n], 20); expect(text()).toBe(''); click('Έλεγξε'); status('Όχι ακόμη', `${cm(bad[n] / 2)} cm`, '300°'); expect(element.querySelectorAll('[data-wrong]')).toHaveLength(1); expect(element.querySelector('[data-circle]')).toBeNull();
      click('Σβήσε το τελευταίο'); keep(good[n][5], 21); click('Έλεγξε'); status('Σωστά'); show();
      expect(element.querySelectorAll('[data-circle]')).toHaveLength([1, 1, 2][n]); expect(element.querySelectorAll('[data-region]')).toHaveLength(n ? 1 : 0); [0, 1, 2, 3, 4, 5].forEach(() => click('Σβήσε το τελευταίο')); expect(count()).toBe(0); if (n === 0) { slide(0, 11); slide(1, 3); }
      if (n > 0) { // Six points that fit, but do not show the shape.
        const far = [0, 6, 10][n];
        [0, 1, 2, 3, 4, 5].forEach(t => keep(far, t)); click('Έλεγξε'); status('Όχι ακόμη', 'όλα το ίδιο'); [0, 1, 2, 3, 4, 5].forEach(() => click('Σβήσε το τελευταίο'));
        [0, 1, 2, 3, 4, 5].forEach(k => keep(far - k, 7)); click('Έλεγξε'); status('Όχι ακόμη', 'λίγες κατευθύνσεις'); [0, 1, 2, 3, 4, 5].forEach(() => click('Σβήσε το τελευταίο')); slide(0, 11); slide(1, 3);
        if (n === 1) { keep(0, 3); expect(count()).toBe(1); click('Σβήσε αυτό το σημείο'); slide(0, 11); }
      }
      expect(count()).toBe(0); expect(element.querySelector('[data-reading]').textContent).toContain('5,5'); click('Άλλο ερώτημα');
    });
  });

  test('name the segment', () => {
    click('Βρες τι είναι'); const names = ['Ακτίνα', 'Διάμετρος', 'Χορδή που δεν είναι διάμετρος', 'Κανένα από τα τρία'];
    NAME.forEach(item => {
      // The answer is found again from the coordinates.
      const [p, q] = item.ends.map(e => place([0, 0], 1, e)), far = v => Math.hypot(...v), on = v => Math.abs(far(v) - 1) < 1e-9, area = Math.abs(p[0] * q[1] - p[1] * q[0]) < 1e-9;
      const answer = on(p) && on(q) ? (area ? 1 : 2) : (far(p) === 0 && on(q)) || (far(q) === 0 && on(p)) ? 0 : 3; expect(kindOf(item)).toBe(answer);
      names.forEach((name, i) => { click(name); expect(text()).toBe(''); click('Έλεγξε'); status(i === answer ? 'Σωστά' : 'Όχι ακόμη'); show(); }); click('Άλλο τμήμα');
    });
    expect(new Set(NAME.map(kindOf)).size).toBe(4); expect(describe_(NAME[3])).toBe('Κύκλος με κέντρο το O και το τμήμα PT: το P είναι πάνω στον κύκλο και το T είναι μέσα στον κύκλο. Το τμήμα περνά από το O.');
  });

  test('two distances', () => {
    click('Δύο αποστάσεις'); const names = ['Κανένα', 'Ένα', 'Δύο']; expect(TWO.map(t => common(t.AB, t.want).length)).toEqual([2, 1, 0, 0]);
    TWO.forEach(({ AB, want: [a, b] }) => {
      const n = AB > a + b || AB + b < a ? 0 : AB === a + b ? 1 : 2; for (const [x, y] of common(AB, [a, b])) { expect(Math.hypot(x, y)).toBeCloseTo(a); expect(Math.hypot(x - AB, y)).toBeCloseTo(b); }
      click(names[n]); click('Έλεγξε'); status('Όχι ακόμη', 'κέντρο το A'); slide(0, a); click('Έλεγξε'); status(b === 1 ? 'Σωστά' : 'κέντρο το B'); slide(1, b);
      names.forEach((name, i) => { click(name); click('Έλεγξε'); status(i === n ? 'Σωστά' : 'Όχι ακόμη'); show(); expect(element.querySelectorAll('[data-common]')).toHaveLength(i === n ? n : 0); }); click('Άλλο ερώτημα');
    });
  });
});

describe('lesson g7-b1-11', () => {
  const lesson = content.lessonDetails['g7-b1-11'];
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
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-b1-12']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  // The same questions, computed again.
  const solution = i => lesson.solutions[i].text, practice = id => lesson.practiceQuestions.find(q => q.id === `g7-b1-11-${id}`);
  const chosen = q => q.options[q.correct], value = o => Number(o.replace('{,}', '.').match(/\d+(\.\d+)?/)[0]), number = q => value(chosen(q));
  const tex = v => String(Math.round(v * 100) / 100).replace('.', '{,}');

  test('answers of the questions', () => {
    const [d, q, a] = [lesson.diagnostic.questions, lesson.questions, lesson.assessment.questions];
    expect(number(d[0])).toBe(4); expect(chosen(d[1])).toContain('>'); expect(d[2].options.map(o => value(o) * (o.includes('mm') ? 0.1 : o.includes('dm') ? 10 : 1) > 3.5)).toEqual([0, 1, 2, 3].map(i => i === d[2].correct));
    expect(chosen(q[0])).toContain('δίσκος με ακτίνα'); expect(chosen(q[1])).toContain('Περνά'); expect(chosen(q[2])).toContain('<6');
    expect(number(practice('q1'))).toBe(2 * 5.5); expect(5 > 9 / 2).toBe(true); expect(chosen(practice('q2'))).toContain('Έξω'); for (const o of practice('q3').options) expect(value(o) > 2 * 7).toBe(o === chosen(practice('q3')));
    expect(number(practice('q4'))).toBe(((3 * 2) / 2) * 2); expect(common(10, [4, 6])).toHaveLength(1); expect(chosen(practice('q5'))).toBe('Ένα'); expect(chosen(practice('recall-g7-b1-10'))).toContain('μικρότερο από 5');
    expect(practice('input').acceptedAnswers).toEqual([String((23 - 7) / 2)]); expect(practice('fill').acceptedAnswers).toContain(cm(4.1 - 2.6));
    expect(8 - (12 - 6)).toBe(2); expect(practice('investigation').modelAnswer).toContain('2 km'.replace(' ', '\u00a0')); expect(practice('investigation').modelAnswer).toContain(`12-8=${12 - 8}`);
    expect(common(7, [6, 3])).toHaveLength(2);
    expect(number(a[0])).toBe(15 / 2); expect(chosen(a[1])).toContain('διάμετρος'); expect(chosen(a[2])).toMatch(/^Έξω από τον μικρό/); expect(number(a[3])).toBe(3 * 9); expect(chosen(a[4])).toContain('$M$'); expect(number(a[5])).toBe(2 + 2 * 3);
  });

  test('answers of the worksheet', () => {
    for (const v of [2 * 3.8, 9 / 2, 7.6 / 2, 4 * 4, 6 / 2]) expect(solution(0)).toContain(`=${tex(v)}`); expect(common(6, [4, 4])).toHaveLength(2);
    for (const v of [3 * 6.6, 2 * 6.6, 4 * 6.6, 5 * 6.6, Math.floor(28 / 6.6) * Math.floor(20 / 6.6), 2 - 5, 2 + 5, 4 + 6, -6 + 5, 9 + 2, 2 * 11]) expect(solution(1)).toContain(`=${tex(v)}`);
    expect([...Array(41)].map((_, i) => i - 20).filter(v => Math.abs(v - 2) <= 5 && Math.abs(v + 1) <= 5)).toHaveLength(8); expect(solution(1)).toContain('δηλαδή 8');
    expect([7, 5.5, 4].map(r => common(11, [r, r]).length)).toEqual([2, 1, 0]);
    // Six steps of the compass bring me back.
    const step = 2 * Math.asin(3 / 2 / 3); expect((2 * Math.PI) / step).toBeCloseTo(6); expect(solution(2)).toContain('=18');
    expect(common(6.5, [3.5, 5])).toHaveLength(2); expect(common(9, [3.5, 5])).toHaveLength(0); expect(common(5, [4, 3])).toEqual([[3.2, expect.closeTo(2.4)], [3.2, expect.closeTo(-2.4)]]); expect(common(5, [1, 2])).toHaveLength(0);
  });
});
