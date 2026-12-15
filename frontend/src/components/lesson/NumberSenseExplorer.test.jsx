import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { buildNumberModel, NumberSenseExplorer } from './NumberSenseExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('buildNumberModel', () => {
  test('αναλύει σωστά την αξία θέσης', () => {
    const model = buildNumberModel(30407, 1000);
    expect(model.digits).toEqual([3, 0, 4, 0, 7]);
    expect(model.expanded).toBe('30.000 + 400 + 7');
  });

  test('στρογγυλοποιεί στην πλησιέστερη χιλιάδα', () => {
    const model = buildNumberModel(30407, 1000);
    expect(model.lower).toBe(30000);
    expect(model.upper).toBe(31000);
    expect(model.rounded).toBe(30000);
  });

  test('στο μέσο στρογγυλοποιεί προς τα επάνω', () => {
    expect(buildNumberModel(30500, 1000).rounded).toBe(31000);
    expect(buildNumberModel(8450, 100).rounded).toBe(8500);
  });

  test('περιορίζει την είσοδο στο επιτρεπτό διάστημα', () => {
    expect(buildNumberModel(-12, 10).safeNumber).toBe(0);
    expect(buildNumberModel(120000, 1000).safeNumber).toBe(99999);
    expect(buildNumberModel(Number.NaN, 100).safeNumber).toBe(0);
  });
});

describe('natural numbers explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<NumberSenseExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).dispatchEvent(new MouseEvent('click', { bubbles: true }))); };
  const labelled = label => element.querySelector(`[aria-label="${label}"]`);
  const press = label => { expect(labelled(label)).not.toBeNull(); act(() => labelled(label).dispatchEvent(new MouseEvent('click', { bubbles: true }))); };
  const type = (label, value) => {
    expect(labelled(label)).not.toBeNull();
    act(() => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(labelled(label), String(value)); labelled(label).dispatchEvent(new Event('input', { bubbles: true })); labelled(label).dispatchEvent(new Event('change', { bubbles: true })); });
  };
  const clean = () => expect(element.textContent).not.toMatch(/undefined|NaN|null/);

  test('place value: words, expanded form and the effect of changing one place', () => {
    expect(element.textContent).toContain('Με λόγια: τριάντα χιλιάδες τετρακόσια επτά');
    expect(element.textContent).toContain('30.407 = 3·10.000 + 4·100 + 7 = 30.000 + 400 + 7');
    expect(element.textContent).toContain('Το 0 κρατά τη θέση του');
    expect(element.textContent).toContain('Ο αριθμός είναι περιττός, επειδή το ψηφίο των μονάδων του είναι 7. Προηγούμενος: 30.406. Επόμενος: 30.408.');
    press('Πρόσθεσε 1 στις εκατοντάδες');
    expect(element.textContent).toContain('30.507 = 3·10.000 + 5·100 + 7');
    expect(element.textContent).toContain('αξία 500');
    press('Αφαίρεσε 1 στις δεκάδες');
    expect(element.textContent).toContain('Με λόγια: τριάντα χιλιάδες τετρακόσια ενενήντα επτά');
    type('Αριθμός από 0 έως 99.999', 5062);
    expect(element.textContent).toContain('Με λόγια: πέντε χιλιάδες εξήντα δύο');
    expect(element.textContent).toContain('Ο αριθμός είναι άρτιος');
    type('Αριθμός από 0 έως 99.999', '');
    expect(element.textContent).toContain('Με λόγια: μηδέν');
    type('Αριθμός από 0 έως 99.999', 123456);
    expect(element.textContent).toContain('99.999');
    expect(Array.from(element.querySelectorAll('button[aria-label^="Πρόσθεσε"]')).every(b => b.disabled)).toBe(true);
    click('Το μηδέν');
    expect(element.textContent).toContain('Το 0 δεν έχει προηγούμενο φυσικό αριθμό');
    expect(Array.from(element.querySelectorAll('button[aria-label^="Αφαίρεσε"]')).every(b => b.disabled)).toBe(true);
    click('Χίλια');
    expect(element.textContent).toContain('Με λόγια: χίλια');
    clean();
  });

  test('comparison shows the deciding place only after the prediction', () => {
    click('Σύγκριση και διάταξη');
    expect(element.querySelector('table')).toBeNull();
    click('Δείξε το αποτέλεσμα');
    expect(element.textContent).toContain('η πρώτη διαφορά βρίσκεται στις δεκάδες: 1 < 3.');
    expect(element.textContent).toContain('6.213 < 6.231');
    expect(element.querySelectorAll('td.bg-amber-100')).toHaveLength(2);
    type('Πρώτος αριθμός', 999); type('Δεύτερος αριθμός', 1001);
    expect(element.querySelector('table')).toBeNull();
    click('Δείξε το αποτέλεσμα');
    expect(element.textContent).toContain('Το 1.001 έχει 4 ψηφία και το 999 έχει 3.');
    expect(element.textContent).toContain('999 < 1.001');
    expect(element.textContent).toContain('Συχνό λάθος');
    type('Πρώτος αριθμός', 2000);
    click('Δείξε το αποτέλεσμα');
    expect(element.textContent).toContain('2.000 > 1.001');
    expect(element.textContent).not.toContain('Συχνό λάθος');
    type('Δεύτερος αριθμός', 2000);
    click('Δείξε το αποτέλεσμα');
    expect(element.textContent).toContain('Είναι ίσοι.');
    expect(element.textContent).toContain('2.000 = 2.000');
    expect(element.textContent).not.toContain('Αύξουσα σειρά');
    click('Δείξε τη διάταξη');
    expect(element.textContent).toContain('Αύξουσα σειρά: 8.099 < 8.900 < 8.909 < 8.990');
    expect(element.textContent).toContain('Φθίνουσα σειρά: 8.990 > 8.909 > 8.900 > 8.099');
    click('Διαφορετικό πλήθος ψηφίων');
    expect(element.textContent).not.toContain('Αύξουσα σειρά');
    click('Δείξε τη διάταξη');
    expect(element.textContent).toContain('Αύξουσα σειρά: 990 < 999 < 1.001 < 10.000');
    clean();
  });

  test('rounding explains the deciding digit, the nearest value and the usual mistakes', () => {
    click('Στρογγυλοποίηση');
    expect(element.querySelector('svg[role=img]')).toBeNull();
    click('Δείξε το αποτέλεσμα');
    expect(element.querySelector('svg[role=img]').getAttribute('aria-label')).toBe('Αριθμογραμμή από 3.400 έως 3.500 με τη μέση στο 3.450. Ο αριθμός 3.482 είναι σημειωμένος.');
    expect(element.textContent).toContain('Στρογγυλοποιώ στην εκατοντάδα. Το ψηφίο των εκατοντάδων είναι 4.');
    expect(element.textContent).toContain('Κοιτάζω μόνο το αμέσως δεξιότερο ψηφίο, των δεκάδων: είναι 8.');
    expect(element.textContent).toContain('8 ≥ 5, άρα το ψηφίο των εκατοντάδων αυξάνεται κατά 1.');
    expect(element.textContent).toContain('3.482 ≈ 3.500');
    expect(element.textContent).toContain('Το 3.482 απέχει 82 από το 3.400 και 18 από το 3.500.');
    expect(element.textContent).toContain('από 3.450 έως 3.549 στρογγυλοποιούνται σε 3.500 στην εκατοντάδα.');
    expect(element.textContent).not.toContain('Συχνό λάθος');
    click('Στη χιλιάδα');
    expect(element.querySelector('svg[role=img]')).toBeNull();
    click('Δείξε το αποτέλεσμα');
    expect(element.textContent).toContain('4 < 5, άρα το ψηφίο των χιλιάδων μένει όπως είναι.');
    expect(element.textContent).toContain('3.482 ≈ 3.000');
    click('Διαδοχικό λάθος');
    click('Δείξε το αποτέλεσμα');
    expect(element.textContent).toContain('3.449 ≈ 3.400');
    expect(element.textContent).toContain('Συχνό λάθος: 3.449 → 3.450 → 3.500.');
    click('Με κρατούμενο');
    click('Δείξε το αποτέλεσμα');
    expect(element.textContent).toContain('3.962 ≈ 4.000');
    expect(element.textContent).toContain('Το 9 γίνεται 10: γράφω 0 και μεταφέρω 1 στην επόμενη θέση αριστερά.');
    click('Ακριβώς στη μέση');
    click('Δείξε το αποτέλεσμα');
    expect(element.textContent).toContain('3.450 ≈ 3.500');
    expect(element.textContent).toContain('απέχει το ίδιο από το 3.400 και από το 3.500');
    type('Αριθμός για στρογγυλοποίηση', 3400);
    click('Δείξε το αποτέλεσμα');
    expect(element.textContent).toContain('Το 3.400 είναι ήδη στρογγυλός αριθμός σε αυτή την τάξη.');
    clean();
  });

  test('every rounding unit renders cleanly at the edges of the range', () => {
    click('Στρογγυλοποίηση');
    for (const unit of ['Στη δεκάδα', 'Στην εκατοντάδα', 'Στη χιλιάδα', 'Στη δεκάδα χιλιάδων']) {
      for (const value of [0, 5, 49, 50, 999, 5000, 95000, 99999]) {
        type('Αριθμός για στρογγυλοποίηση', value); click(unit); click('Δείξε το αποτέλεσμα');
        expect(element.querySelector('svg[role=img]')).not.toBeNull();
        clean();
      }
    }
    click('Σύγκριση και διάταξη');
    for (const [a, b] of [[0, 0], [0, 99999], [10, 9], [50505, 50055]]) { type('Πρώτος αριθμός', a); type('Δεύτερος αριθμός', b); click('Δείξε το αποτέλεσμα'); clean(); }
  });

  test('lesson formulae typeset; activity ids, answers and timing are valid', () => {
    const visit = value => {
      if (typeof value === 'string') for (const match of value.matchAll(/\$\$([\s\S]*?)\$\$|\$([^$]+)\$/g)) expect(() => katex.renderToString(match[1] || match[2], { throwOnError: true })).not.toThrow();
      else if (Array.isArray(value)) value.forEach(visit);
      else if (value && typeof value === 'object') Object.values(value).forEach(visit);
    };
    const lesson = content.lessonDetails['g7-a1-1']; visit(lesson);
    expect(lesson.experienceVersion).toBe(2); expect(lesson.practiceQuestions).toHaveLength(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.id)).size).toBe(12);
    expect(new Set(lesson.practiceQuestions.map(q => q.skill)).size).toBe(12);
    const choices = [...lesson.diagnostic.questions, ...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].filter(q => q.options);
    for (const q of choices) { expect(q.options).toHaveLength(4); expect(q.correct).toBeGreaterThanOrEqual(0); expect(q.correct).toBeLessThan(4); expect(new Set(q.options).size).toBe(4); }
    for (const q of lesson.practiceQuestions.filter(q => q.optionFeedback)) {
      expect(q.optionFeedback).toHaveLength(4);
      q.optionFeedback.forEach((feedback, i) => expect(Boolean(feedback)).toBe(i !== q.correct));
    }
    const positions = lesson.assessment.questions.map(q => q.correct);
    expect(Math.max(...[0, 1, 2, 3].map(i => positions.filter(p => p === i).length))).toBeLessThanOrEqual(2);
    for (const q of lesson.practiceQuestions.filter(q => q.type === 'matching')) expect(new Set(q.pairs.map(pair => pair.right)).size).toBe(q.pairs.length);
    expect(lesson.plan.phases.reduce((n, p) => n + p.minutes, 0)).toBe(lesson.minutes);
    expect(lesson.recap.nextLessonIds).toEqual(['g7-a1-2']);
    expect(lesson.figures).toHaveLength(1);
  });
});
