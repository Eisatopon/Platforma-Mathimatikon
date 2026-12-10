import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { IdentityExplorer } from './IdentityExplorer';
import content from '../../data/content.json';
jest.mock('@/components/MathText', () => jest.requireActual('../MathText'), { virtual: true });
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('identity explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<IdentityExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  const button = label => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).dispatchEvent(new MouseEvent('click', { bubbles: true }))); };
  const slider = label => element.querySelector(`[aria-label="${label}"]`);
  const slide = (label, value) => {
    expect(slider(label)).not.toBeNull();
    act(() => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(slider(label), String(value)); slider(label).dispatchEvent(new Event('input', { bubbles: true })); slider(label).dispatchEvent(new Event('change', { bubbles: true })); });
  };
  const annotation = () => Array.from(element.querySelectorAll('annotation')).map(node => node.textContent);
  const picture = () => element.querySelector('svg[role=img]');
  const noErrors = () => { expect(element.querySelector('.katex-error')).toBeNull(); expect(element.textContent).not.toMatch(/undefined|NaN|null/); };

  test('geometric pictures show where every term comes from', () => {
    expect(annotation()).toContain('(\\alpha+\\beta)^2=\\alpha^2+2\\alpha\\beta+\\beta^2');
    expect(picture().getAttribute('aria-label')).toBe('Τετράγωνο με πλευρά α+β, χωρισμένο σε α², δύο ορθογώνια αβ και β², για α=3 και β=4');
    expect(picture().querySelectorAll('rect')).toHaveLength(4);
    expect(element.textContent).toContain('Το τετράγωνο με πλευρά α+β=7 έχει εμβαδόν 49. Τα μέρη του: α²=9, δύο ορθογώνια αβ=12 και β²=16.');
    expect(element.textContent).toContain('9+2·12+16=49. Αν κρατήσεις μόνο α²+β²=25, λείπουν τα δύο ορθογώνια: 2αβ=24.');
    click('Τετράγωνο διαφοράς');
    expect(slider('Μήκος β').getAttribute('max')).toBe('2');
    expect(slider('Μήκος β').value).toBe('2');
    expect(element.textContent).toContain('Το εσωτερικό τετράγωνο έχει πλευρά α−β=1 και εμβαδόν 1.');
    expect(element.textContent).toContain('9−2·6+4=1');
    slide('Μήκος α', 7);
    expect(element.textContent).toContain('πλευρά α−β=3 και εμβαδόν 9');
    expect(element.textContent).toContain('49−2·28+16=9');
    click('Άθροισμα επί διαφορά');
    expect(picture().querySelectorAll('rect')).toHaveLength(5);
    expect(element.textContent).toContain('με συνολικό εμβαδόν 49−16=33');
    expect(element.textContent).toContain('πλευρές α+β=11 και α−β=3, άρα εμβαδόν 11·3=33');
    slide('Μήκος α', 2);
    expect(element.textContent).toContain('πλευρές α+β=3 και α−β=1, άρα εμβαδόν 3·1=3');
    noErrors();
  });

  test('step-by-step expansion appears only after the prediction and names the usual mistake', () => {
    click('Ανάπτυξη βήμα προς βήμα');
    expect(annotation()).toContain('(2x+3)^2');
    expect(element.querySelector('ol')).toBeNull();
    click('Δείξε το αποτέλεσμα');
    expect(annotation()).toEqual(expect.arrayContaining(['\\alpha=2x,\\quad \\beta=3', '\\alpha^2=(2x)^2=4x^{2}', '2\\alpha\\beta=2\\cdot 2x\\cdot 3=12x', '\\beta^2=3^2=9', '(2x+3)^2=4x^{2}+12x+9', '4x^{2}+6x+6x+9', '4x^{2}+9']));
    expect(element.textContent).toContain('οι παράγοντες δίνουν 7 και 7, άρα το γινόμενό τους είναι 49. Το ανάπτυγμα δίνει 49');
    expect(element.textContent).toContain('Λείπει το διπλάσιο γινόμενο των δύο όρων. Εδώ δίνει 25 αντί για 49.');
    click('Τετράγωνο διαφοράς');
    expect(element.querySelector('ol')).toBeNull();
    click('Δείξε το αποτέλεσμα');
    expect(annotation()).toContain('(2x-3)^2=4x^{2}-12x+9');
    expect(element.textContent).toContain('Εδώ δίνει 7 αντί για 1.');
    click('Άθροισμα επί διαφορά');
    click('Δείξε το αποτέλεσμα');
    expect(element.querySelectorAll('ol li')).toHaveLength(3);
    expect(annotation()).toContain('(2x+3)(2x-3)=4x^{2}-9');
    expect(element.textContent).toContain('Τα δύο μεσαία γινόμενα είναι αντίθετα και απαλείφονται.');
    expect(element.textContent).toContain('Εδώ δίνει 1 αντί για 7.');
    slide('Συντελεστής του x', 1); slide('Δεύτερος όρος', 9);
    expect(annotation()).toContain('(x+9)(x-9)');
    click('Δείξε το αποτέλεσμα');
    expect(annotation()).toEqual(expect.arrayContaining(['\\alpha^2=x^{2}', '(x+9)(x-9)=x^{2}-81']));
    click('x=−1');
    expect(element.textContent).toContain('οι παράγοντες δίνουν 8 και −10, άρα το γινόμενό τους είναι −80. Το ανάπτυγμα δίνει −80');
    noErrors();
  });

  test('mental calculations rewrite the numbers around a round number', () => {
    click('Γρήγοροι υπολογισμοί');
    expect(annotation()).toContain('102^2');
    click('Δείξε το αποτέλεσμα');
    expect(annotation()).toContain('102^2=(100+2)^2=100^2+2\\cdot 100\\cdot 2+2^2=10000+400+4=10404');
    click('Άθροισμα επί διαφορά');
    expect(annotation()).toContain('102\\cdot 98');
    click('Δείξε το αποτέλεσμα');
    expect(annotation()).toContain('102\\cdot 98=(100+2)(100-2)=100^2-2^2=10000-4=9996');
    click('Τετράγωνο διαφοράς');
    slide('Στρογγυλός αριθμός', 50); slide('Απόσταση από τον στρογγυλό αριθμό', 1);
    click('Δείξε το αποτέλεσμα');
    expect(annotation()).toContain('49^2=(50-1)^2=50^2-2\\cdot 50\\cdot 1+1^2=2500-100+1=2401');
    noErrors();
  });

  test('every combination of identity and extreme values renders cleanly', () => {
    for (const identity of ['Τετράγωνο αθροίσματος', 'Τετράγωνο διαφοράς', 'Άθροισμα επί διαφορά']) {
      click('Γεωμετρικό μοντέλο'); click(identity);
      for (const [a, b] of [[2, 1], [7, 5], [7, 1], [3, 2]]) { slide('Μήκος α', a); if (Number(slider('Μήκος β').getAttribute('max')) >= b) slide('Μήκος β', b); noErrors(); }
      click('Ανάπτυξη βήμα προς βήμα');
      for (const [p, q] of [[1, 1], [5, 9], [1, 9], [5, 1]]) { slide('Συντελεστής του x', p); slide('Δεύτερος όρος', q); click('Δείξε το αποτέλεσμα'); for (const value of ['x=2', 'x=−1', 'x=3']) { click(value); noErrors(); } }
      click('Γρήγοροι υπολογισμοί');
      for (const [n, k] of [[10, 5], [100, 5], [10, 1]]) { slide('Στρογγυλός αριθμός', n); slide('Απόσταση από τον στρογγυλό αριθμό', k); click('Δείξε το αποτέλεσμα'); noErrors(); }
    }
  });

  test('lesson formulae typeset; activity ids, answers and timing are valid', () => {
    const visit = value => {
      if (typeof value === 'string') for (const match of value.matchAll(/\$\$([\s\S]*?)\$\$|\$([^$]+)\$/g)) expect(() => katex.renderToString(match[1] || match[2], { throwOnError: true })).not.toThrow();
      else if (Array.isArray(value)) value.forEach(visit);
      else if (value && typeof value === 'object') Object.values(value).forEach(visit);
    };
    const lesson = content.lessonDetails['g9-a1-5']; visit(lesson);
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
    expect(lesson.recap.nextLessonIds).toEqual(['g9-a1-6']);
  });
});
