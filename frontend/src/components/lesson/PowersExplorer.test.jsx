import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import { PowersExplorer } from './PowersExplorer';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

describe('powers explorer', () => {
  let element, root;
  beforeEach(() => { element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element); act(() => root.render(<PowersExplorer />)); });
  afterEach(() => { act(() => root.unmount()); element.remove(); });
  // Superscripts are read aloud as «στη δύναμη»; the tests write them as ^.
  const plain = node => node.textContent.replace(/ στη δύναμη /g, '^');
  const button = label => Array.from(element.querySelectorAll('button')).find(b => plain(b) === label);
  const click = label => { expect(button(label)).toBeDefined(); act(() => button(label).dispatchEvent(new MouseEvent('click', { bubbles: true }))); };
  const slide = (label, value) => {
    const slider = element.querySelector(`[aria-label="${label}"]`);
    expect(slider).not.toBeNull();
    act(() => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(slider, String(value)); slider.dispatchEvent(new Event('input', { bubbles: true })); slider.dispatchEvent(new Event('change', { bubbles: true })); });
  };
  const text = () => plain(element);
  const clean = () => expect(text()).not.toMatch(/undefined|NaN|null|\^[^\dν]/);
  const showResult = () => click('Δείξε το αποτέλεσμα');

  test('meaning of the exponent: product, picture, usual error and exchange', () => {
    expect(text()).toContain('2^5');
    expect(text()).not.toContain('32');
    showResult();
    expect(text()).toContain('2^5 = 2·2·2·2·2 = 32');
    expect(text()).toContain('2 → 4 → 8 → 16 → 32');
    expect(text()).toContain('Συχνό λάθος: 2·5 = 10.');
    expect(text()).toContain('5^2 = 25. Το αποτέλεσμα αλλάζει');
    expect(element.querySelector('svg')).toBeNull();
    slide('Εκθέτης ν', 4);
    expect(text()).not.toContain('Συχνό λάθος');
    showResult();
    expect(text()).toContain('4^2 = 16. Εδώ βγαίνει το ίδιο');
    slide('Εκθέτης ν', 2); showResult();
    expect(element.querySelectorAll('svg rect')).toHaveLength(4);
    expect(text()).toContain('αλλά αυτό είναι σύμπτωση');
    expect(text()).not.toContain('Συχνό λάθος');
    expect(text()).not.toContain('Αν αλλάξουν θέση');
    slide('Βάση α', 7); showResult();
    expect(element.querySelectorAll('svg rect')).toHaveLength(49);
    expect(text()).toContain('τετράγωνο του 7');
    slide('Εκθέτης ν', 3); showResult();
    expect(element.querySelectorAll('svg polygon')).toHaveLength(3 * 49);
    expect(element.querySelector('svg').getAttribute('aria-label')).toBe('Κύβος με 7 κυβάκια σε κάθε ακμή');
    expect(text()).toContain('7·7 = 49 κυβάκια και οι στρώσεις είναι 7');
    slide('Εκθέτης ν', 1); showResult();
    expect(text()).toContain('7^1 = 7');
    expect(text()).toContain('έναν μόνο παράγοντα, το 7');
    slide('Βάση α', 0); slide('Εκθέτης ν', 2); showResult();
    expect(text()).toContain('0^2 = 0·0 = 0');
    expect(element.querySelector('svg')).toBeNull();
    expect(text()).not.toContain('Αν αλλάξουν θέση');
    clean();
  });

  test('powers of ten and expanded form', () => {
    click('Δυνάμεις του 10');
    expect(text()).not.toContain('δέκα χιλιάδες');
    click('Δείξε τον αριθμό');
    expect(text()).toContain('10·10·10·10');
    expect(text()).toContain('10^4 = 10.000');
    expect(text()).toContain('«δέκα χιλιάδες»');
    expect(text()).toContain('Συχνό λάθος: 10·4 = 40.');
    slide('Εκθέτης του 10', 1);
    expect(text()).not.toContain('Γράφουμε 1');
    click('Δείξε τον αριθμό');
    expect(text()).toContain('μετά 1 μηδενικό. Διαβάζεται «δέκα»');
    expect(text()).not.toContain('Συχνό λάθος');
    expect(text()).toContain('36.052');
    expect(text()).not.toContain('3·10^4');
    showResult();
    expect(text()).toContain('36.052 = 3·10^4 + 6·10^3 + 5·10 + 2');
    expect(text()).toContain('για να κρατά τη θέση (εκατοντάδες)');
    expect(text()).toContain('να ξεκινήσεις από 3·10^5, επειδή ο αριθμός έχει 5 ψηφία. Αυτό κάνει 300.000.');
    expect(element.querySelectorAll('tbody tr')).toHaveLength(5);
    slide('Δεκάδες χιλιάδων', 0);
    expect(element.querySelector('table')).toBeNull();
    for (const place of ['Χιλιάδες', 'Εκατοντάδες', 'Δεκάδες']) slide(place, 0);
    showResult();
    expect(text()).toContain('2 = 2');
    expect(text()).not.toContain('Συχνό λάθος');
    slide('Μονάδες', 0); showResult();
    expect(text()).toContain('Όλα τα ψηφία είναι 0.');
    clean();
  });

  test('order of operations: steps, value and usual errors', () => {
    click('Σειρά πράξεων');
    const items = () => Array.from(element.querySelectorAll('ol li')).map(plain);
    expect(text()).toContain('2·3^2');
    expect(element.querySelector('ol')).toBeNull();
    showResult();
    expect(items()).toEqual(['Δύναμη: 3^2 = 3·3 = 9 → 2·9', 'Πολλαπλασιασμός: 2·9 = 18']);
    expect(text()).toContain('Συχνό λάθος: (2·3)^2 = 36.');
    slide('Αριθμός α', 1); showResult();
    expect(text()).not.toContain('Συχνό λάθος');
    slide('Αριθμός α', 2); click('(α + β)^ν');
    expect(element.querySelector('ol')).toBeNull();
    showResult();
    expect(items()).toEqual(['Πρόσθεση μέσα στην παρένθεση: 2 + 3 = 5 → 5^2', 'Δύναμη: 5^2 = 5·5 = 25']);
    expect(text()).toContain('Συχνό λάθος: 2^2 + 3^2 = 13.');
    click('α^ν − β^ν'); showResult();
    expect(text()).toContain('4 − 9 = δεν γίνεται στους φυσικούς αριθμούς');
    expect(text()).toContain('Άλλαξε τους αριθμούς.');
    click('α·(β + γ)^ν'); showResult();
    expect(text()).toContain('2·(3 + 4)^2 = 98');
    expect(text()).toContain('(2·(3 + 4))^2 = 196');
    expect(text()).toContain('2·(3^2 + 4^2) = 50');
    clean();
  });

  test('extreme values render cleanly in every mode', () => {
    for (const a of [0, 1, 2, 10, 12]) for (let n = 1; n <= 6; n++) { slide('Βάση α', a); slide('Εκθέτης ν', n); if (button('Δείξε το αποτέλεσμα')) showResult(); clean(); }
    click('Δυνάμεις του 10');
    for (let n = 1; n <= 9; n++) { slide('Εκθέτης του 10', n); if (button('Δείξε τον αριθμό')) click('Δείξε τον αριθμό'); clean(); }
    click('Σειρά πράξεων');
    for (const label of ['α·β^ν', '(α + β)^ν', 'α + β·γ^ν', 'α^ν − β^ν', 'α·(β + γ)^ν']) {
      click(label);
      for (const [value, n] of [[1, 1], [10, 3], [10, 1], [1, 3]]) {
        element.querySelectorAll('input[type=range]').forEach(input => slide(input.getAttribute('aria-label'), input.max === '3' ? n : value));
        showResult();
        clean();
      }
    }
  });

  test('lesson formulae typeset; activity ids, answers and timing are valid', () => {
    const lesson = content.lessonDetails['g7-a1-3'];
    const visit = value => {
      if (typeof value === 'string') for (const match of value.matchAll(/\$\$([\s\S]*?)\$\$|\$([^$]+)\$/g)) expect(() => katex.renderToString(match[1] || match[2], { throwOnError: true })).not.toThrow();
      else if (Array.isArray(value)) value.forEach(visit);
      else if (value && typeof value === 'object') Object.values(value).forEach(visit);
    };
    visit(lesson);
    // Not taught yet: the exponent 0 and the exponent rules. Products are written with a dot.
    expect(JSON.stringify(lesson)).not.toMatch(/\^0|\^\{0\}|\\\\times/);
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
    expect(lesson.recap.nextLessonIds).toEqual(['g7-a1-4']);
    expect(lesson.figures).toHaveLength(1);
  });
});
