import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { AngleMeasureExplorer } from './AngleMeasureExplorer';
import { BISECT, MEASURES, PAIRS, TURN, explain, goal, judgeBisector, judgeMeasure, range, readNumber, readings, relation, size } from './angleMeasureModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('angle measure explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<AngleMeasureExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const text = () => element.querySelector('[role="status"]').textContent.replace(/\u00a0/g, ' ');
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));
  const pick = (...names) => names.forEach(click);

  const type = (node, value) => act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(node, value); node.dispatchEvent(new Event('input', { bubbles: true })); });

  const slide = v => type(element.querySelector('input[type="range"]'), String(v)), write = v => type(element.querySelector('input[type="text"]'), v);

  test('measuring with the protractor', () => {
    expect(button('Έλεγξε').disabled).toBe(true); write('150'); click('Έλεγξε'); status('Όχι ακόμη', 'την άλλη κλίμακα'); write('κάτι'); click('Έλεγξε'); status('ακέραιο αριθμό');
    [30, 110, 75, 95].forEach((answer, i) => { expect(size(MEASURES[i])).toBe(answer); write(` ${answer}° `); click('Έλεγξε'); status('Σωστά', `${answer}°`); show(); expect(element.querySelectorAll('[data-arc]')).toHaveLength(1); if (i === 2) { slide(-5); expect(text()).toBe(''); expect(element.querySelector('[data-protractor="25"]')).not.toBeNull(); click('Έλεγξε'); status('Σωστά', 'στο 0', '75'); } if (i === 3) expect(element.querySelector('input[type="range"]')).toBeNull(); click('Άλλη γωνία'); });
    expect(readings(40, 0)).toEqual([40, 140]); expect(readings(0, 5)).toBeNull(); expect(readings(180, -5)).toBeNull(); expect([readNumber('75°'), readNumber('7,5'), readNumber('-5')]).toEqual([75, NaN, NaN]);
    // Every reading of the board gets the hint that describes it, and every explanation is true.
    for (const item of MEASURES) for (let turn = item.fixed ? 0 : TURN.min; turn <= (item.fixed ? 0 : TURN.max); turn += TURN.step) {
      const A = readings(item.a, turn), B = readings(item.b, turn), says = explain(item, turn); expect(says).toContain(`${size(item)}°`); const sum = says.match(/(\d+) − (\d+) = (\d+)/); if (sum) expect(Number(sum[1]) - Number(sum[2])).toBe(Number(sum[3]));
      for (let n = 0; n <= 180; n++) expect(judgeMeasure(item, turn, String(n)) === null).toBe(n === size(item)); if (!A || !B) expect(judgeMeasure(item, turn, '7')).toContain('έξω από την κλίμακα'); if (A && B && A[0] === 0) expect(judgeMeasure(item, turn, String(B[1]))).toContain('άλλη κλίμακα');
    }
  });

  test('comparing two angles', () => {
    click('Ποια είναι μεγαλύτερη;'); expect(PAIRS.map(relation)).toEqual(['second', 'equal', 'first']); const names = { first: 'Η γωνία 1', second: 'Η γωνία 2', equal: 'Είναι ίσες' };
    PAIRS.forEach((pair, i) => { click(names[relation(pair)]); expect(button('Έλεγξε').disabled).toBe(true); click('Βάλε την 1 πάνω στη 2'); const wrong = Object.keys(names).filter(k => k !== relation(pair)); wrong.forEach(k => { click(names[k]); click('Έλεγξε'); status('Όχι ακόμη'); }); click(names[relation(pair)]); click('Έλεγξε'); status('Σωστά', ['της γωνίας 1 πέφτει στο εσωτερικό της γωνίας 2', 'ίδια ημιευθεία', 'της γωνίας 2 πέφτει στο εσωτερικό της γωνίας 1'][i]); show(); click('Άλλο ζευγάρι'); expect(element.querySelector('[data-over="false"]')).not.toBeNull(); });
  });

  test('placing the bisector', () => {
    click('Βρες τη διχοτόμο'); expect(BISECT.map(goal)).toEqual([66, 67, 125]); BISECT.forEach(item => { const [min, max] = range(item), all = []; for (let v = min; v <= max; v++) if (judgeBisector(item, v) === null) all.push(v); expect(all).toEqual([goal(item)]); expect(item.start).toBeGreaterThan(min); expect(item.start).toBeLessThan(max); });
    click('Έλεγξε'); status('Όχι ακόμη', 'AOK είναι 20°', 'KOB είναι 72°'); expect(element.querySelectorAll('[data-fold]')).toHaveLength(1);
    BISECT.forEach((item, i) => { slide(-goal(item)); click('Έλεγξε'); status('Σωστά', ['46° η καθεμία', '67° η καθεμία', '55° η καθεμία'][i]); show(); expect(element.querySelectorAll('[data-mark]')).toHaveLength(2); expect(element.querySelectorAll('[data-fold]')).toHaveLength(0); click('Άλλο ερώτημα'); });
  });
});

describe('lesson g7-b1-5', () => {
  const lesson = content.lessonDetails['g7-b1-5'];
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
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-b1-6']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  // The same questions, computed again from readings.
  const solution = i => lesson.solutions[i].text, typed = type => lesson.practiceQuestions.find(q => q.type === type).acceptedAnswers;
  const question = part => { const found = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.prompt.includes(part)); expect(found).toHaveLength(1); return found[0]; };
  const number = text => Number(text.replace(/\\text\{.*?\}/g, '').replace(/[^\d{},]/g, '').replace('{,}', '.')), right = q => number(q.options[q.correct]), tex = value => String(Number(value.toFixed(2))).replace('.', '{,}');
  const minutes = text => { const [, deg, min] = text.replace('{,}', '.').replace(/\$/g, '').match(/([\d.]+)(?:\^\\circ|°)(?:(\d+)(?:\^\\prime|′))?/); return Math.round(Number(deg) * 60) + Number(min || 0); };

  test('numeric answers', () => {
    const deg = part => { const q = question(part); return minutes(q.options[q.correct]) / 60; };
    expect(right(question('το μισό του 47'))).toBe(23.5); expect(right(question('ώρες;'))).toBe(150); expect(deg('από το 40 της μέσα')).toBe(40); expect(deg('47^\\circ$ και η $OZ$')).toBe(130 - 47); expect(right(question('AB=8'))).toBeCloseTo(8 - 3.4); expect(deg('KOB}=34')).toBe(68);
    expect(right(question('περνά από το 65'))).toBe(180 - 65); expect(deg('=117^')).toBe(58.5); expect(deg('72^\\circ')).toBe(72 + 56 / 2); expect(deg('28^\\circ50')).toBeCloseTo(2 * (28 + 50 / 60)); expect(deg('πίτσα')).toBe(360 / 9 / 2); expect(4 * right(question('4x+6')) + 6).toBe(70); expect(typed('input')).toEqual([String((145 - 25) / 2 / 4)]); expect(typed('fill')).toEqual([String(Math.round(0.4 * 60))]);
    for (const { left, right: half } of question('Αντιστοίχισε κάθε γωνία').pairs) expect(minutes(half) * 2).toBe(minutes(left));
  });

  test('readings, clock hands, folds', () => {
    const says = (i, ...values) => values.forEach(v => expect(solution(i)).toContain(`${tex(v)}^\\circ`)); says(0, 180 - 64, 180 - 128, 48 - 15, 150 - 81, 150 - 15, 75 / 2); says(1, 71 - 28, 2 * 43, 28 + 86, 71 + 21.5, 25 * 6); says(2, 2 * 37, 74 / 4, (74 / 4) * 3, 110 - 40, 110 + 40, 124 / 2, 50 + 37); says(3, 96 - 35, 162 - 96, 53 / 2, 53); expect(3 * 14 + 7).toBe(98 / 2); expect(minutes('75^\\circ45^\\prime')).toBe((101 * 60 * 3) / 4); expect(lesson.example.text).toContain('75^\\circ45^\\prime');
    const hands = (h, m) => Math.abs(30 * h + m / 2 - 6 * m); expect([hands(4, 0), hands(4, 20)]).toEqual([120, 10]); expect((19 * 19) % 360).toBe(1); const guided = lesson.guidedPractice.solution; [79, 39.5, 77.5].forEach(v => expect(guided).toContain(`${tex(v)}^\\circ`)); expect(38 + 79 / 2).toBe(77.5);
    for (let k = 1; k < 124; k++) expect((k + 124) / 2 - k / 2).toBe(62);
  });

  test('the triangle of the investigation', () => {
    const rad = Math.PI / 180, answer = lesson.practiceQuestions.find(q => q.activityKind === 'transfer').modelAnswer, triangle = (A, AB, AK) => { const BK = Math.sqrt(AB * AB + AK * AK - 2 * AB * AK * Math.cos(A * rad)), B = Math.acos((AB * AB + BK * BK - AK * AK) / (2 * AB * BK)) / rad; return { B, K: 180 - A - B, BM: (BK * AB) / (AB + AK), MK: (BK * AK) / (AB + AK) }; }, one = v => tex(Math.round(v * 10) / 10);
    for (const t of [triangle(50, 6, 6), triangle(100, 6, 6), triangle(50, 6, 4)]) { [t.B, t.K].forEach(v => expect(answer).toContain(`${Math.round(v)}^\\circ`)); [t.BM, t.MK].forEach(v => expect(answer).toContain(one(v))); }
  });
});
