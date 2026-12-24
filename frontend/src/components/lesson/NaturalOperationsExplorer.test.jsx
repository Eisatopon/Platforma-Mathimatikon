import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { NaturalOperationsExplorer } from './NaturalOperationsExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('natural operations explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<NaturalOperationsExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).dispatchEvent(new MouseEvent('click', { bubbles: true }))); };
  const slide = (label, value) => {
    const slider = element.querySelector(`[aria-label="${label}"]`);
    expect(slider).not.toBeNull();
    act(() => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(slider, String(value)); slider.dispatchEvent(new Event('input', { bubbles: true })); slider.dispatchEvent(new Event('change', { bubbles: true })); });
  };
  const text = () => element.textContent;
  const clean = () => expect(text()).not.toMatch(/undefined|NaN|null/);

  test('properties: addition and multiplication keep the result, subtraction does not', () => {
    expect(text()).toContain('θα βγει το ίδιο αποτέλεσμα στην πρόσθεση;');
    expect(element.querySelectorAll('input[type=range]')).toHaveLength(2);
    expect(text()).not.toContain('Με τη σειρά α, β');
    click('Δείξε το αποτέλεσμα');
    expect(text()).toContain('9 + 5 = 14');
    expect(text()).toContain('5 + 9 = 14');
    expect(text()).toContain('α + β = β + α. Η πρόσθεση είναι αντιμεταθετική.');
    click('Αφαίρεση');
    expect(text()).not.toContain('Με τη σειρά α, β');
    click('Δείξε το αποτέλεσμα');
    expect(text()).toContain('9 − 5 = 4');
    expect(text()).toContain('5 − 9 = δεν γίνεται');
    expect(text()).toContain('Η αφαίρεση δεν είναι αντιμεταθετική.');
    expect(text()).toContain('μόνο όταν ο πρώτος αριθμός είναι μεγαλύτερος ή ίσος με τον δεύτερο');
    click('Προσεταιριστική');
    expect(element.querySelectorAll('input[type=range]')).toHaveLength(3);
    click('Δείξε το αποτέλεσμα');
    expect(text()).toContain('(9 − 5) − 3 = 4 − 3 = 1');
    expect(text()).toContain('9 − (5 − 3) = 9 − 2 = 7');
    expect(text()).toContain('Η αφαίρεση δεν είναι προσεταιριστική.');
    click('Πολλαπλασιασμός');
    click('Δείξε το αποτέλεσμα');
    expect(text()).toContain('(9 · 5) · 3 = 45 · 3 = 135');
    expect(text()).toContain('9 · (5 · 3) = 9 · 15 = 135');
    expect(text()).toContain('(α·β)·γ = α·(β·γ). Ο πολλαπλασιασμός είναι προσεταιριστικός.');
    slide('Αριθμός α', 1);
    click('Δείξε το αποτέλεσμα');
    expect(text()).toContain('Το 1 δεν αλλάζει το γινόμενο');
    slide('Αριθμός α', 0);
    click('Δείξε το αποτέλεσμα');
    expect(text()).toContain('Όταν ένας παράγοντας είναι 0, το γινόμενο είναι 0.');
    click('Αφαίρεση'); click('Αντιμεταθετική'); slide('Αριθμός α', 5);
    click('Δείξε το αποτέλεσμα');
    expect(text()).toContain('Εδώ τα δύο αποτελέσματα συμπίπτουν');
    click('Πρόσθεση'); slide('Αριθμός β', 0);
    click('Δείξε το αποτέλεσμα');
    expect(text()).toContain('Το 0 δεν αλλάζει το άθροισμα');
    clean();
  });

  test('distributive property: the array is counted in two ways and used for mental products', () => {
    click('Επιμεριστική ιδιότητα');
    expect(element.querySelectorAll('svg[role=img] rect')).toHaveLength(21);
    expect(element.querySelector('svg[role=img]').getAttribute('aria-label')).toBe('Ορθογώνιο με 3 σειρές και 7 στήλες, χωρισμένο σε δύο μέρη με 5 και 2 στήλες');
    expect(text()).toContain('3·(5 + 2) = 3·7 = 21');
    expect(text()).toContain('3·5 + 3·2 = 15 + 6 = 21');
    slide('Σειρές α', 9); slide('Μπλε στήλες β', 12); slide('Πράσινες στήλες γ', 9);
    expect(element.querySelectorAll('svg[role=img] rect')).toHaveLength(189);
    expect(text()).toContain('9·12 + 9·9 = 108 + 81 = 189');
    expect(text()).toContain('7·102');
    expect(text()).not.toContain('Συχνό λάθος');
    click('Δείξε τον υπολογισμό');
    expect(text()).toContain('7·102 = 7·(100 + 2) = 7·100 + 7·2 = 700 + 14 = 714');
    expect(text()).toContain('Συχνό λάθος: 7·100 + 2 = 702.');
    slide('Παράγοντας', 9);
    expect(text()).not.toContain('Συχνό λάθος');
    slide('Απόσταση από τον στρογγυλό αριθμό', 2);
    click('Δείξε τον υπολογισμό');
    expect(text()).toContain('9·99 = 9·(100 − 1) = 9·100 − 9·1 = 900 − 9 = 891');
    expect(text()).toContain('Συχνό λάθος: 9·100 − 1 = 899.');
    click('50');
    click('Δείξε τον υπολογισμό');
    expect(text()).toContain('9·49 = 9·(50 − 1) = 9·50 − 9·1 = 450 − 9 = 441');
    clean();
  });

  test('order of operations: steps, final value and the usual mistakes', () => {
    click('Σειρά πράξεων');
    expect(text()).toContain('10 + 2·5');
    expect(element.querySelector('ol')).toBeNull();
    click('Δείξε το αποτέλεσμα');
    const items = () => Array.from(element.querySelectorAll('ol li')).map(li => li.textContent);
    expect(items()).toEqual(['Πολλαπλασιασμός: 2·5 = 10 → 10 + 10', 'Πρόσθεση: 10 + 10 = 20']);
    expect(text()).toContain('10 + 2·5 = 20');
    expect(text()).toContain('βγαίνει 60.');
    click('(α + β)·γ');
    expect(element.querySelector('ol')).toBeNull();
    click('Δείξε το αποτέλεσμα');
    expect(items()).toEqual(['Πρόσθεση μέσα στην παρένθεση: 10 + 2 = 12 → 12·5', 'Πολλαπλασιασμός: 12·5 = 60']);
    expect(text()).not.toContain('Συχνό λάθος');
    click('α − β + γ');
    click('Δείξε το αποτέλεσμα');
    expect(text()).toContain('10 − 2 + 5 = 13');
    expect(text()).toContain('έχουν την ίδια προτεραιότητα');
    expect(text()).toContain('Συχνό λάθος: 10 − (2 + 5) = 3.');
    slide('Αριθμός α', 1);
    click('Δείξε το αποτέλεσμα');
    expect(items()).toEqual(['Αφαίρεση: 1 − 2 = δεν γίνεται στους φυσικούς αριθμούς']);
    expect(text()).toContain('Άλλαξε τους αριθμούς.');
    click('α·(β + γ·δ)');
    expect(element.querySelectorAll('input[type=range]')).toHaveLength(4);
    expect(text()).toContain('1·(2 + 5·4)');
    click('Δείξε το αποτέλεσμα');
    expect(items()).toEqual(['Πολλαπλασιασμός μέσα στην παρένθεση: 5·4 = 20 → 1·(2 + 20)', 'Πρόσθεση μέσα στην παρένθεση: 2 + 20 = 22 → 1·22', 'Πολλαπλασιασμός: 1·22 = 22']);
    expect(text()).toContain('1·(2 + 5·4) = 22');
    click('α·β − γ·δ');
    slide('Αριθμός α', 10); slide('Αριθμός β', 10); slide('Αριθμός γ', 10); slide('Αριθμός δ', 10);
    click('Δείξε το αποτέλεσμα');
    expect(text()).toContain('10·10 − 10·10 = 0');
    clean();
  });

  test('extreme values render cleanly in every mode', () => {
    for (const operation of ['Πρόσθεση', 'Πολλαπλασιασμός', 'Αφαίρεση']) for (const property of ['Αντιμεταθετική', 'Προσεταιριστική']) {
      click(operation); click(property);
      for (const [a, b, c] of [[0, 0, 0], [12, 12, 12], [0, 12, 1], [5, 9, 12]]) {
        slide('Αριθμός α', a); slide('Αριθμός β', b);
        if (property === 'Προσεταιριστική') slide('Αριθμός γ', c);
        click('Δείξε το αποτέλεσμα'); clean();
      }
    }
    click('Σειρά πράξεων');
    for (const template of ['α + β·γ', '(α + β)·γ', 'α − β + γ', 'α·β − γ·δ', 'α·(β + γ·δ)']) {
      click(template);
      for (const value of [1, 10]) {
        element.querySelectorAll('input[type=range]').forEach(input => slide(input.getAttribute('aria-label'), value));
        click('Δείξε το αποτέλεσμα'); clean();
      }
    }
  });

  test('lesson formulae typeset; activity ids, answers and timing are valid', () => {
    const visit = value => {
      if (typeof value === 'string') for (const match of value.matchAll(/\$\$([\s\S]*?)\$\$|\$([^$]+)\$/g)) expect(() => katex.renderToString(match[1] || match[2], { throwOnError: true })).not.toThrow();
      else if (Array.isArray(value)) value.forEach(visit);
      else if (value && typeof value === 'object') Object.values(value).forEach(visit);
    };
    const lesson = content.lessonDetails['g7-a1-2']; visit(lesson);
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
    expect(lesson.recap.nextLessonIds).toEqual(['g7-a1-3']);
    expect(lesson.figures).toHaveLength(1);
  });
});
