import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { SegmentSumExplorer } from './SegmentSumExplorer';
import { BUILDS, END, LINE, PIECES, PLACES, ROUTE, ROUTES, between, count, fits, gaps, judgeBuild, judgePlace, judgeRoute, onLine, parts, reach, total, write } from './segmentSumModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('segment sum explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<SegmentSumExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const text = () => element.querySelector('[role="status"]').textContent.replace(/\u00a0/g, ' ');
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));
  const pick = (...names) => names.forEach(click);

  const type = (node, value) => act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(node, value); node.dispatchEvent(new Event('input', { bubbles: true })); });

  test('building sums and differences', () => {
    expect(button('Έλεγξε').disabled).toBe(true); expect(button('Πίσω κατά AB').disabled).toBe(true); pick('Μπροστά κατά AB', 'Έλεγξε'); status('Τώρα έχεις φτιάξει το AB. Θέλεις το AB + KE'); expect(button('Πίσω κατά AB').disabled).toBe(true); click('Αναίρεση'); expect(text()).toBe('');
    const ways = [['Μπροστά κατά KE', 'Μπροστά κατά AB'], ['Μπροστά κατά AB', 'Πίσω κατά KE'], ['Μπροστά κατά AB', 'Μπροστά κατά KE', 'Μπροστά κατά AB'], ['Μπροστά κατά KE', 'Μπροστά κατά KE', 'Πίσω κατά AB', 'Μπροστά κατά KE']];
    BUILDS.forEach((task, i) => { pick(...ways[i], 'Έλεγξε'); status('Σωστά', task.text); show(); expect(element.querySelectorAll('[data-result]')).toHaveLength(1); expect(element.querySelectorAll('[data-move]')).toHaveLength(ways[i].length); expect(write(task.want)).toBe(task.text); expect(task.want.AB * PIECES.AB + task.want.KE * PIECES.KE).toBeLessThanOrEqual(END); click('Άλλη κατασκευή'); expect(element.querySelectorAll('[data-move]')).toHaveLength(0); });
    const AB = { piece: 'AB', way: 1 }, KE = { piece: 'KE', way: 1 }, back = { piece: 'AB', way: -1 }; expect([fits([], back), fits([KE], back), fits([KE, KE], back), fits([AB, AB, AB], AB)]).toEqual([false, false, true, false]); expect(reach([KE, KE, back])).toBe(1); expect(judgeBuild(BUILDS[3], [...Array(4).fill(AB), ...Array(5).fill({ piece: 'KE', way: -1 })])).toContain('σωστό μήκος'); expect(write(count([KE, KE, back]))).toBe('2·KE − AB');
  });

  test('a point found from two distances', () => {
    click('Πού είναι το K;'); const move = v => { type(element.querySelector('input[type="range"]'), String(v)); click('Έλεγξε'); };
    const answers = [8, 4.5, -2.5], middle = ['B', 'K', 'A']; PLACES.forEach((task, i) => { const all = [...Array(29)].map((_, n) => (n + LINE.from * 2) / 2).filter(k => judgePlace(task, k) === null); expect(all).toEqual([answers[i]]); expect(gaps(answers[i])).toEqual(task); expect(between(answers[i]).middle).toBe(middle[i]); });
    move(-16 / 2); status('Όχι ακόμη', 'AK = 4 cm'); move(8); status('Το BK είναι σωστό', 'από το B');
    PLACES.forEach((task, i) => { move(answers[i] * 2); status('Σωστά', `Το ${middle[i]} είναι ανάμεσα`); show(); expect(element.querySelectorAll('[data-whole]')).toHaveLength(1); click('Άλλο ερώτημα'); }); expect(between(-2.5).sum).toContain('2,5 + 6 = 8,5');
  });

  test('a route with a turn', () => {
    click('Τεθλασμένη ή ευθεία;'); const arrow = name => act(() => element.querySelector(`button[aria-label$="${name}"]`).click());
    const cells = []; for (let x = ROUTE.x[0]; x <= ROUTE.x[1]; x++) for (let y = ROUTE.y[0]; y <= ROUTE.y[1]; y++) cells.push([x, y]); const solved = ROUTES.map(task => cells.filter(K => judgeRoute(task, K) === null)); expect(solved[0]).toEqual([4, 5, 6, 7, 8, 9, 10].map(x => [x, 3])); expect(solved[1]).toEqual([[7, 6]]); expect(solved[2]).toEqual([[2, 3], [12, 3]]); expect(parts([7, 6])).toEqual([5, 5]); solved[0].forEach(K => expect(onLine(K)).toBe(true));
    cells.forEach(K => { const t = total(K); if (Math.abs(t - 10) > 1e-9) { expect(Math.round(t * 100)).not.toBe(1000); expect(parts(K).reduce((n, d) => n + Math.round(d * 100), 0)).not.toBe(1000); } if (!onLine(K)) expect(Math.round(t * 100)).toBeGreaterThan(800); });
    click('Έλεγξε'); status('μεγαλύτερη από 8 cm'); ['κάτω', 'κάτω', 'κάτω', 'κάτω'].forEach(arrow); click('Έλεγξε'); status('Σωστά', 'Μόνο τότε'); click('Άλλο ερώτημα'); arrow('δεξιά'); arrow('κάτω'); click('Έλεγξε'); status('Σωστά', '5 + 5 = 10'); show(); click('Άλλο ερώτημα'); click('Έλεγξε'); status('δεν είναι πάνω'); ['κάτω', 'κάτω', 'κάτω', 'κάτω', 'αριστερά', 'αριστερά', 'αριστερά'].forEach(arrow); click('Έλεγξε'); status('πάνω σε ένα άκρο'); arrow('αριστερά'); click('Έλεγξε'); status('Σωστά', '1 cm και ο άλλος 9 cm'); show();
  });
});

describe('lesson g7-b1-4', () => {
  const lesson = content.lessonDetails['g7-b1-4'];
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
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-b1-5']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  // The same questions, computed again from points on a line.
  const solution = i => lesson.solutions[i].text, typed = type => lesson.practiceQuestions.find(q => q.type === type).acceptedAnswers;
  const question = part => { const found = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.prompt.includes(part)); expect(found).toHaveLength(1); return found[0]; };
  const number = text => Number(text.replace(/\\text\{.*?\}/g, '').replace(/[^\d{},]/g, '').replace('{,}', '.')), right = q => number(q.options[q.correct]), tex = value => String(Number(value.toFixed(2))).replace('.', '{,}');
  const line = (...steps) => steps.reduce((points, d) => [...points, points[points.length - 1] + d], [0]);

  test('numeric answers', () => {
    expect(right(question('Πόσα εκατοστά είναι όλα μαζί'))).toBe(60 + 45); expect(right(question('AK=12{,}3'))).toBeCloseTo(12.3 - 5.8); expect(right(question('OM=7'))).toBe(7 - 4.5); expect(right(question('PR=1{,}4'))).toBe(140 - 85); expect(right(question('3{,}8'))).toBeCloseTo((3.8 + 12.4) / 2); expect(right(question('ενός εξαγώνου'))).toBe(15);
    expect(right(question('PR=48'))).toBeCloseTo(8.3); expect(right(question('TE=15'))).toBeCloseTo(15 - 2 * 6.4); expect(right(question('Ένα τετράπλευρο'))).toBeCloseTo(30 - 6.5 - 8 - 9.2); expect(right(question('λωρίδες'))).toBe(6); expect(right(question('2\\cdot AB}-KE'))).toBeCloseTo(2 * 4.5 - 3.2);
    const can = question('Ποιο από αυτά μπορεί'); expect(can.options.map(number).map(d => 6 + d > 10 && d < 16)).toEqual([0, 1, 2, 3].map(i => i === can.correct)); const cannot = question('δεν μπορεί να είναι'); expect(cannot.options.map(number).map(d => d > 2 && d < 12)).toEqual([0, 1, 2, 3].map(i => i !== cannot.correct)); expect(typed('input')).toEqual([String(10 + 12 - 4)]); expect(typed('fill')[0]).toBe('3,5'); expect(3.5 * 4).toBe(14);
  });

  test('points in a row', () => {
    const [A, B, K, M] = line(2.8, 4.6, 1.9); [K - A, M - B, M - A, K - A + M - B, K - A + M - B - (M - A)].forEach(d => expect(solution(0)).toContain(tex(d))); const [a, b, k, m] = line(4.9, 4.5, 3.6); expect([m - a, k - a, m - b].map(tex)).toEqual(['13', '9{,}4', '8{,}1']); expect(lesson.example.text).toContain('=4{,}5\\text{');
    const e = line(3.5, 5.5, 3); expect([e[3], e[2], e[3] - e[1]]).toEqual([12, 9, 8.5]); for (const K2 of [13, 3]) expect(Math.abs((8 + K2) / 2 - 4)).toBe(K2 / 2); expect([solution(2).includes('6{,}5'), (120 - 5 * 18) / 6]).toEqual([true, 5]);
    const values = [...new Set([1, -1].flatMap(p => [1, -1].flatMap(q => [1, -1].map(r => Math.abs(9 * p + 4 * q + 2 * r)))))].sort((p, q) => p - q); expect(values).toEqual([3, 7, 11, 15]);
  });

  test('which point is between; sticks; triangles', () => {
    for (const { left, right: says } of question('τρεις αποστάσεις').pairs) { const [AB, BK, AK] = [...left.matchAll(/=(\d)/g)].map(m => Number(m[1])); expect(says).toBe(AB + BK === AK ? 'Το B' : AK + BK === AB ? 'Το K' : AB + AK === BK ? 'Το A' : 'Κανένα'); }
    const make = sticks => sticks.reduce((sums, s) => sums.flatMap(t => [t - s, t, t + s]), [0]), three = new Set(make([1, 3, 9])); expect([...three].filter(n => n > 0).sort((p, q) => p - q)).toEqual([...Array(13)].map((_, i) => i + 1)); expect(make([1, 3, 9, 27])).toContain(20); expect(Math.max(...make([1, 3, 9, 27]))).toBe(40);
    for (const [, whole, , sum] of lesson.practiceQuestions.find(q => q.activityKind === 'transfer').modelAnswer.matchAll(/\$((\d+))=([\d+-]+)/g)) expect(sum.match(/[+-]?\d+/g).reduce((n, t) => n + Number(t), 0)).toBe(Number(whole));
    expect([1, 2, 3, 4, 5, 6].flatMap(p => [1, 2, 3, 4, 5, 6].filter(q => q >= p && 12 - p - q >= q && 12 - p - q < p + q).map(q => [p, q, 12 - p - q]))).toEqual([[2, 5, 5], [3, 4, 5], [4, 4, 4]]);
  });
});
