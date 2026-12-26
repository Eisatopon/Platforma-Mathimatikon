import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { LinesExplorer } from './LinesExplorer';
import { BELONG, DRAW, HALVES, KINDS, belonging, contains, crossing, side, together } from './linesModel';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('lines explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<LinesExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).click()); };
  const text = () => element.querySelector('[role="status"]').textContent;
  const show = () => { if (button('Δείξε το αποτέλεσμα')) click('Δείξε το αποτέλεσμα'); expect(element.innerHTML).not.toMatch(/undefined|NaN|null|Infinity|\[object/); };

  const status = (...values) => values.forEach(value => expect(text()).toContain(value));
  const pick = (...names) => names.forEach(click);

  test('drawing', () => {
    expect(button('Έλεγξε').disabled).toBe(true); pick('Ημιευθεία', 'B'); expect(element.textContent).toContain('Αρχή: B'); pick('K'); expect(element.querySelectorAll('[data-shape=ray]')).toHaveLength(1); click('Έλεγξε'); status('ξεκινά από λάθος σημείο');
    click('Ευθεία'); expect(text()).toBe(''); click('Έλεγξε'); status('έχει αρχή, αλλά δεν έχει τέλος'); pick('Ημιευθεία', 'A', 'M', 'Έλεγξε'); status('Έλεγξε από ποια σημεία'); pick('A', 'M'); expect(button('Έλεγξε').disabled).toBe(true); click('Άλλο σχήμα');
    for (const { kind, from, to } of [...DRAW.tasks.slice(1), DRAW.tasks[0]]) { pick(KINDS[kind], from, to, 'Έλεγξε'); status('Σωστά'); show(); click('Άλλο σχήμα'); expect(text()).toBe(''); }
  });

  test('tapping a point on the board', () => {
    const tap = i => act(() => element.querySelectorAll('svg g')[i].dispatchEvent(new MouseEvent('click', { bubbles: true }))); tap(2); expect(button('K').getAttribute('aria-pressed')).toBe('true'); tap(2); expect(button('K').getAttribute('aria-pressed')).toBe('false');
  });

  test('points of a shape', () => {
    click('Ποια σημεία ανήκουν;'); pick('A', 'Έλεγξε'); status('πίσω από την αρχή B'); pick('A', 'N', 'Έλεγξε'); status('δεν βρίσκεται καν'); pick('N', 'K', 'M', 'Έλεγξε'); status('αν η αρχή ανήκει'); pick('M', 'B', 'Έλεγξε'); status('πέρα από το δεύτερο'); pick('B', 'K');
    for (const task of BELONG.tasks) { pick(...belonging(task), 'Έλεγξε'); status('Σωστά'); show(); expect(element.querySelectorAll('[data-shape]')).toHaveLength(2); click('Άλλο ερώτημα'); expect(text()).toBe(''); }
  });

  test('half-planes', () => {
    click('Ίδιο ημιεπίπεδο;'); expect(button('A')).toBeUndefined(); pick('K', 'Έλεγξε'); status('στο άλλο ημιεπίπεδο'); pick('K', 'B', 'Έλεγξε'); status('Λείπει'); pick('B');
    HALVES.forEach((item, i) => { if (i === 2) { pick('N', 'Έλεγξε'); status('πάνω στην ε'); pick('N'); } pick(...together(item), 'Έλεγξε'); status('Σωστά'); show(); expect(element.querySelectorAll('[data-joined]')).toHaveLength(4); click('Άλλο ερώτημα'); });
  });
});

describe('lesson g7-b1-1', () => {
  const lesson = content.lessonDetails['g7-b1-1'];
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
    const hour = part => lesson.plan.phases.filter(p => p.title.startsWith(part)).reduce((n, p) => n + p.minutes, 0); expect([hour('1η ώρα'), hour('2η ώρα'), lesson.minutes]).toEqual([45, 45, 90]); expect(lesson.recap.nextLessonIds).toEqual(['g7-b1-2']); for (const figure of lesson.figures) expect(figure.caption).not.toContain('$');
  });

  // The same questions, answered with coordinates.
  const on = names => Object.fromEntries([...names].map((name, i) => [name, [i, 2 * i]]));
  const question = part => { const found = [...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.prompt.includes(part)); expect(found).toHaveLength(1); return found[0]; };
  const only = (part, ok) => { const q = question(part); expect([part, ...q.options.map(ok)]).toEqual([part, ...q.options.map((_, i) => i === q.correct)]); };
  const names = option => option.match(/\$([A-Z]{2})\$/)[1];
  const points = [...Array(41)].map((_, i) => [(i - 20) / 2, i - 20]), cover = (kind, p, q) => points.map(point => Number(contains(kind, p, q, point))).join('');

  test('answers about points on a line', () => {
    const P = on('AEBZ'), KIND = { τμήμα: 'segment', ημιευθεία: 'ray' };
    only('$A,$ $E,$ $B$ και $Z$', o => { const [, name, not, kind, pair] = o.match(/Το \$(.)\$ (δεν )?ανήκει στ\S+ (\S+) \$(..)\.?\$/); return contains(KIND[kind], P[pair[0]], P[pair[1]], P[name]) === !not; });
    const H = on('BHKP'); only('ίδια με την $HP', o => { const [a, b] = names(o); return cover('ray', H[a], H[b]) === cover('ray', H.H, H.P); });
    const M = on('AEMPT'), all = '1'.repeat(41); only('αντικείμενη της $MP', o => { const [a, b] = names(o), first = cover('ray', M.M, M.P), second = cover('ray', M[a], M[b]); return [...first].map((x, i) => Number(x) | Number(second[i])).join('') === all && [...first].filter((x, i) => x === '1' && second[i] === '1').length === 1; });
  });

  test('common parts in the matching question', () => {
    const P = on('EZHT'), kind = word => ({ 'Ημ': 'ray', 'ημ': 'ray', 'Ευ': 'line', 'τμ': 'segment' })[word.slice(0, 2)];
    for (const { left, right } of question('το κοινό τους μέρος').pairs) {
      const shapes = [...left.matchAll(/(?:(\S+) )?\$(..)\$/g)].map((m, i, a) => cover(kind(m[1] === 'και' ? a[0][1] : m[1]), P[m[2][0]], P[m[2][1]])), common = [...shapes[0]].map((x, i) => Number(x) & Number(shapes[1][i])).join('');
      const [, word, name] = right.split(' '); expect([left, common]).toEqual([left, word === 'σημείο' ? points.map(point => Number(point.join() === P[name].join())).join('') : cover(kind(word), P[name[0]], P[name[1]])]);
    }
  });

  test('counting', () => {
    const lines = set => { const found = []; set.forEach((p, i) => set.slice(i + 1).forEach(q => { if (!found.some(([a, b]) => side(a, b, p) === 0 && side(a, b, q) === 0)) found.push([p, q]); })); return found; };
    const solution = i => lesson.solutions[i].text, curve = n => [...Array(n)].map((_, i) => [i, i * i]);
    expect([2, 3, 4, 5, 6, 8].map(n => lines(curve(n)).length)).toEqual([1, 3, 6, 10, 15, 28]);
    expect(lines([[0, 0], [1, 0], [3, 0], [1, 2]])).toHaveLength(4); expect(lesson.guidedPractice.solution).toContain('Τέσσερις');
    expect(lines([[0, 0], [1, 0], [3, 0], [1, 2], [2, 5]])).toHaveLength(8); expect(solution(1)).toContain('**2)** Οκτώ');
    const grid = [...Array(9)].map((_, i) => [i % 3, Math.floor(i / 3)]), triples = set => lines(set).filter(([a, b]) => set.filter(p => side(a, b, p) === 0).length === 3).length;
    expect(triples(grid)).toBe(8); expect(triples([2, 3, 4, 6, 7, 8].map(n => grid[n - 1]))).toBe(0); expect(solution(2)).toContain('2, 3, 4, 6, 7 και 8');
    const two = [[0, 1], [3, 2]], three = [[1, -1], [2, -3], [5, -2]], met = [...two, ...three].flatMap((p, i, all) => all.slice(i + 1).map(q => crossing(p, q, [0, 0], [1, 0]))).filter(Boolean);
    const typed = type => lesson.practiceQuestions.find(q => q.type === type).acceptedAnswers; expect(typed('fill')).toEqual([String(met.length)]); expect(typed('input')).toEqual(['12']);
  });
});
