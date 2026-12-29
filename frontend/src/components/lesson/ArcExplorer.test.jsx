import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { ArcExplorer } from './ArcExplorer';
import { MAKE, PARTS, READ, answerOf, choices, sight, total } from './arcModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('arc explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<ArcExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const text = () => element.querySelector('[role="status"]').textContent.replace(/\u00a0/g, ' ');
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));
  const slide = (i, v) => { const node = element.querySelectorAll('input[type="range"]')[i]; act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(node, String(v)); node.dispatchEvent(new Event('input', { bubbles: true })); }); };

  test('make the arc', () => {
    const goals = [160, 230, 360 - 310, 360 / 6]; expect(MAKE).toHaveLength(4);
    goals.forEach((g, n) => {
      const reading = () => element.querySelector('[data-reading]').textContent;
      expect(reading()).toContain('90°'); click('Έλεγξε'); status('Όχι ακόμη', '90°', '270°'); if (n === 3) status('5 φορές'); show();
      slide(0, 36); expect(text()).toBe(''); expect(reading()).toContain('Ευθεία'); click('Έλεγξε'); status('Όχι ακόμη', 'διαμέτρου');
      slide(0, (360 - g) / 5); click('Έλεγξε'); status('Όχι ακόμη', 'μπερδεύτηκαν');
      slide(0, g / 5); expect(reading()).toContain(`Κυρτή γωνία AOB = ${Math.min(g, 360 - g)}°`); click('Έλεγξε'); status('Σωστά', `τόξο 1 είναι ${g}°`, `τόξο 2 είναι ${360 - g}°`); show(); click(n < 3 ? 'Άλλο ερώτημα' : 'Έλεγξε');
    });
    for (const v of [4, 68]) { slide(0, v); show(); }
  });

  test('read the arc', () => {
    click('Ποιο είναι το μέτρο;'); const right = ['75°', '220°', 'Η γωνία δεν είναι επίκεντρη', '110°', 'Η γωνία δεν είναι επίκεντρη'];
    READ.forEach((item, n) => {
      // The marked angle has the size that is written, and the coloured arc joins the two points.
      const opening = (((sight(item, item.points[1]) - sight(item, item.points[0])) % 360) + 360) % 360; expect(item.reflex ? 360 - opening : opening).toBeCloseTo(item.size, 0);
      expect([...item.points].map(p => (p + 360) % 360).sort()).toEqual([item.arc[0], item.arc[0] + item.arc[1]].map(p => (p + 360) % 360).sort());
      const list = choices(item); expect(new Set(list).size).toBe(4); expect(answerOf(item)).toBe(right[n]); expect(element.querySelectorAll('[data-arc]')).toHaveLength(1);
      list.forEach(name => { click(name); expect(text()).toBe(''); click('Έλεγξε'); status(name === right[n] ? 'Σωστά' : 'Όχι ακόμη'); show(); }); click('Άλλο σχήμα');
    });
  });

  test('equal parts', () => {
    click('Ίσα μέρη');
    PARTS.forEach(want => {
      const found = []; for (let n = 2; n <= 12; n += 1) for (let k = 1; k < n; k += 1) if (360 * k === want * n) found.push([n, k]);
      expect(found.length).toBeGreaterThan(0); click('Έλεγξε'); status('Όχι ακόμη', '90°'); slide(0, 7); click('Έλεγξε'); status('περίπου 51,4°'); show();
      for (const [n, k] of found) { slide(0, 12); slide(0, n); slide(1, k); expect(total(n, k)).toBe(want); expect(element.querySelectorAll('[data-cut]')).toHaveLength(n); click('Έλεγξε'); status('Σωστά', `${k}/${n}`); show(); }
      slide(0, 12); slide(1, 11); slide(0, 2); click('Έλεγξε'); status('180°'); click('Άλλο ερώτημα');
    });
  });
});

describe('lesson g7-b1-12', () => {
  const lesson = content.lessonDetails['g7-b1-12'];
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
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-b1-13']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  // The same questions, computed again.
  const solution = i => lesson.solutions[i].text, practice = id => lesson.practiceQuestions.find(q => q.id === `g7-b1-12-${id}`);
  const chosen = q => q.options[q.correct], number = q => Number(chosen(q).replace('{,}', '.').match(/\d+(\.\d+)?/)[0]);
  const tex = v => String(Math.round(v * 100) / 100).replace('.', '{,}');
  /** The small arc between two points of a circle, given by their directions. */
  const small = (p, q) => { const d = (((q - p) % 360) + 360) % 360; return Math.min(d, 360 - d); };

  test('answers of the questions', () => {
    const [d, q, a] = [lesson.diagnostic.questions, lesson.questions, lesson.assessment.questions];
    expect(chosen(d[0])).toBe('Δύο'); expect(chosen(d[1])).toBe('Ευθεία'); expect(number(d[2])).toBe(360 / 8);
    expect(chosen(q[0])).toContain('AOK'); expect(q[1].options.map(o => Number(o.match(/\d+/)[0])).map(v => v > 180 && v < 360)).toEqual([false, false, true, false]); expect(chosen(q[2])).toMatch(/ακτίνα 2\scm/);
    expect(number(practice('q1'))).toBe(360 - 128); expect(chosen(practice('q2'))).toContain(`{1}{${360 / 24}}`); expect([small(0, 95 - 70), small(0, 95 + 70)]).toEqual([25, 165]); expect(chosen(practice('q3'))).toMatch(/25.*165/);
    expect(number(practice('q4'))).toBe(360 / 3); expect(number(practice('q5'))).toBe((400 * 126) / 360);
    expect(practice('recall-g7-b1-11').options.map(o => Number(o.replace('{,}', '.').match(/[\d.]+/)[0]) * 2 < 9)).toEqual([false, false, true, false]); expect(practice('recall-g7-b1-11').correct).toBe(2);
    const x = (360 - 10 + 18) / 8; expect(practice('input').acceptedAnswers).toEqual([String(Math.min(3 * x + 10, 5 * x - 18))]); expect(practice('fill').acceptedAnswers).toEqual([String(104 / 2 + (360 - 104) / 2)]);
    const model = practice('investigation').modelAnswer; for (const v of [360 / 7.2, (360 / 7.2) * 800, 40000 / (360 / 4.5), (1000 / 40000) * 360]) expect(model).toContain(String(Math.round(v)).replace(/000$/, '.000'));
    expect(practice('matching').pairs.map(p => p.right)).toEqual([360 / 9, 360 - 124, 180 - 35, 48 + 62].map(v => `${v}°`));
    expect((120 * 30) / 360).toBeGreaterThan((36 * 90) / 360);
    expect(chosen(a[0])).toContain('ίσα'); expect(number(a[1])).toBe((360 - 50) / 2); expect(number(a[2])).toBe((360 * 5) / 18); expect(number(a[3])).toBe(small(0, 110 + 120)); expect(number(a[4])).toBe((360 / 40) * 6); expect(chosen(a[5])).toContain('ίσες χορδές');
  });

  test('answers of the worksheet', () => {
    for (const v of [360 - 70, 70 + 55, 360 - 38, 360 - 197, 360 - 270, 360 / 10, 3 * 36]) expect(solution(0)).toMatch(new RegExp(`=${v}\\^`)); expect(360 - 104.5).toBe(255.5); expect(solution(0)).toContain('255^\\circ30'); expect(180 / 36).toBe(5);
    for (const v of [360 / 16, 360 / 8, 3 * 45, (5 * 22.5) / 45, (360 - 45) / 7, 240 / 6, 300 / 6, (90 / 240) * 360, (90 / 300) * 360, (135 / 360) * 300, (135 / 360) * 300 - 90]) expect(solution(1)).toContain(tex(v));
    const x = 45, arcs = [x + 5, 3 * x - 5, 2 * x + 20, x + 25]; expect(arcs.reduce((n, v) => n + v)).toBe(360); expect(arcs[0] + arcs[1]).toBe(180); expect(arcs[1] + arcs[2]).toBe(240); for (const v of arcs) expect(solution(1)).toContain(`${v}^`);
    for (const v of [180 / 18, 360 / 18, 20 * 11, 360 / 4, 90 * 11]) expect(solution(2)).toContain(`=${v}`); expect((90 * 11) % 360).toBe(270); expect((90 * 7) % 360).toBe(270);
    expect(360 - 86 - 137).toBe(137); expect((56 * 45) / 360).toBe(7); expect(solution(3)).toContain('=7'); expect(65 + 100 + 130 + 65).toBe(360);
  });
});
