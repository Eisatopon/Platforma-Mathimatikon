import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { PolynomialProductExplorer } from './PolynomialProductExplorer';
import content from '../../data/content.json';
jest.mock('@/components/MathText', () => jest.requireActual('../MathText'), { virtual: true });
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('polynomial product explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<PolynomialProductExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).dispatchEvent(new MouseEvent('click', { bubbles: true }))); };
  const slide = (label, value) => {
    const slider = element.querySelector(`[aria-label="${label}"]`);
    expect(slider).not.toBeNull();
    act(() => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(slider, String(value)); slider.dispatchEvent(new Event('input', { bubbles: true })); slider.dispatchEvent(new Event('change', { bubbles: true })); });
  };
  const annotation = () => Array.from(element.querySelectorAll('annotation')).map(node => node.textContent);
  const noErrors = () => { expect(element.querySelector('.katex-error')).toBeNull(); expect(element.textContent).not.toMatch(/undefined|NaN|null/); };

  test('a monomial is multiplied with every term, signs included', () => {
    expect(element.querySelector('ol')).toBeNull();
    expect(button('Δείξε το αποτέλεσμα').getAttribute('aria-expanded')).toBe('false');
    click('Δείξε το αποτέλεσμα');
    expect(element.textContent).toContain('Το πολυώνυμο έχει 3 όρους, άρα το μονώνυμο πολλαπλασιάζεται 3 φορές');
    expect(annotation()).toEqual(expect.arrayContaining(['3x\\cdot x^{2}=3x^{3}', '3x\\cdot \\left(-2x\\right)=-6x^{2}', '3x\\cdot 5=15x', '3x\\left(x^{2}-2x+5\\right)=3x^{3}-6x^{2}+15x']));
    expect(element.textContent).toContain('οι παράγοντες δίνουν 6 και 5, άρα το γινόμενό τους είναι 30. Το ανάπτυγμα δίνει 30');
    expect(annotation()).toContain('3x^{3}-2x+5');
    expect(element.textContent).toContain('Εδώ δίνει 25 αντί για 30.');
    slide('Συντελεστής του μονωνύμου', -2);
    expect(element.querySelector('ol')).toBeNull();
    slide('Εκθέτης του μονωνύμου', 0);
    click('Δείξε το αποτέλεσμα');
    expect(annotation()).toEqual(expect.arrayContaining(['\\left(-2\\right)\\cdot x^{2}=-2x^{2}', '\\left(-2\\right)\\left(x^{2}-2x+5\\right)=-2x^{2}+4x-10']));
    slide('Συντελεστής του x² στο Πολυώνυμο', 0); slide('Συντελεστής του x στο Πολυώνυμο', 0);
    click('Δείξε το αποτέλεσμα');
    expect(element.textContent).toContain('Το πολυώνυμο έχει 1 όρο, άρα το μονώνυμο πολλαπλασιάζεται 1 φορά');
    expect(annotation()).toContain('\\left(-2\\right)\\cdot 5=-10');
    expect(element.textContent).not.toContain('Συχνό λάθος');
    slide('Συντελεστής του μονωνύμου', 0);
    click('Δείξε το αποτέλεσμα');
    expect(element.textContent).toContain('Ένας παράγοντας είναι 0, άρα το γινόμενο είναι 0.');
    noErrors();
  });

  test('the product table lists every pair of terms and reduces like terms', () => {
    click('Πίνακας γινομένων');
    expect(element.querySelector('table')).toBeNull();
    click('Δείξε το αποτέλεσμα');
    expect(element.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(element.querySelectorAll('tbody td')).toHaveLength(4);
    expect(element.textContent).toContain('2·2=4 γινόμενα');
    expect(annotation()).toEqual(expect.arrayContaining(['x^{2}-2x+3x-6', 'x^{2}+\\left(-2+3\\right)x-6', '\\left(x+3\\right)\\left(x-2\\right)=x^{2}+x-6']));
    expect(element.textContent).toContain('το άθροισμα των βαθμών: 2. Ο σταθερός όρος είναι το γινόμενο των σταθερών όρων: −6.');
    expect(annotation()).toContain('x^{2}-6');
    expect(element.textContent).toContain('Εδώ δίνει −2 αντί για 0.');
    click('Διώνυμο επί τριώνυμο');
    expect(element.querySelector('table')).toBeNull();
    click('Δείξε το αποτέλεσμα');
    expect(element.querySelectorAll('tbody td')).toHaveLength(6);
    expect(element.textContent).toContain('2·3=6 γινόμενα');
    expect(annotation()).toContain('\\left(x+2\\right)\\left(x^{2}-3x+1\\right)=x^{3}-x^{2}-5x+2');
    click('Οι μεσαίοι όροι απαλείφονται');
    click('Δείξε το αποτέλεσμα');
    expect(annotation()).toContain('\\left(x+3\\right)\\left(x-3\\right)=x^{2}-9');
    expect(element.textContent).not.toContain('Συχνό λάθος');
    slide('Συντελεστής του x στο Α', 0); slide('Σταθερός όρος στο Α', 0);
    click('Δείξε το αποτέλεσμα');
    expect(element.textContent).toContain('Ένας παράγοντας είναι 0, άρα το γινόμενο είναι 0.');
    click('Αρχικά δεδομένα');
    click('Δείξε το αποτέλεσμα');
    click('x=−1');
    expect(element.textContent).toContain('οι παράγοντες δίνουν 2 και −3, άρα το γινόμενό τους είναι −6. Το ανάπτυγμα δίνει −6');
    noErrors();
  });

  test('the area model splits the rectangle into four parts that add up', () => {
    click('Μοντέλο εμβαδού');
    const picture = () => element.querySelector('svg[role=img]');
    expect(picture().getAttribute('aria-label')).toBe('Ορθογώνιο με πλευρές x+2 και x+4, χωρισμένο σε τέσσερα μέρη: x², 4x, 2x και 8');
    expect(picture().querySelectorAll('rect')).toHaveLength(5);
    expect(annotation()).toContain('(x+2)(x+4)=x^{2}+4x+2x+8=x^{2}+6x+8');
    expect(element.textContent).toContain('Για x=3: 5·7=35 και 9+12+6+8=35.');
    slide('Μήκος x', 6); slide('Αριθμός α', 5); slide('Αριθμός β', 1);
    expect(picture().getAttribute('aria-label')).toBe('Ορθογώνιο με πλευρές x+5 και x+1, χωρισμένο σε τέσσερα μέρη: x², x, 5x και 5');
    expect(picture().getAttribute('viewBox')).toBe('0 0 386 374');
    expect(element.textContent).toContain('λείπουν τα δύο ορθογώνια x και 5x.');
    expect(annotation()).toContain('(x+5)(x+1)=x^{2}+x+5x+5=x^{2}+6x+5');
    expect(element.textContent).toContain('Για x=6: 11·7=77 και 36+6+30+5=77.');
    noErrors();
  });

  test('extreme slider positions render without typesetting errors', () => {
    click('Πίνακας γινομένων');
    for (const [a1, a0, b2, b1, b0] of [[-5, -5, -5, -5, -5], [5, 5, 5, 5, 5], [0, 3, 0, 0, -2], [1, 0, 0, 1, 0], [-1, 1, 1, -1, 1], [0, 0, 1, 1, 1]]) {
      slide('Συντελεστής του x στο Α', a1); slide('Σταθερός όρος στο Α', a0);
      slide('Συντελεστής του x² στο Β', b2); slide('Συντελεστής του x στο Β', b1); slide('Σταθερός όρος στο Β', b0);
      click('Δείξε το αποτέλεσμα');
      for (const value of ['x=2', 'x=−1', 'x=3']) { click(value); noErrors(); }
    }
    click('Μονώνυμο επί πολυώνυμο');
    for (const [c, e, p2, p1, p0] of [[-5, 2, -5, -5, -5], [5, 0, 0, 0, 0], [1, 1, 0, -1, 0], [-1, 2, 1, 0, -1]]) {
      slide('Συντελεστής του μονωνύμου', c); slide('Εκθέτης του μονωνύμου', e);
      slide('Συντελεστής του x² στο Πολυώνυμο', p2); slide('Συντελεστής του x στο Πολυώνυμο', p1); slide('Σταθερός όρος στο Πολυώνυμο', p0);
      click('Δείξε το αποτέλεσμα');
      noErrors();
    }
  });

  test('lesson formulae typeset; activity ids, answers and timing are valid', () => {
    const visit = value => {
      if (typeof value === 'string') for (const match of value.matchAll(/\$\$([\s\S]*?)\$\$|\$([^$]+)\$/g)) expect(() => katex.renderToString(match[1] || match[2], { throwOnError: true })).not.toThrow();
      else if (Array.isArray(value)) value.forEach(visit);
      else if (value && typeof value === 'object') Object.values(value).forEach(visit);
    };
    const lesson = content.lessonDetails['g9-a1-4']; visit(lesson);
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
    expect(lesson.recap.nextLessonIds).toEqual(['g9-a1-5']);
  });
});
