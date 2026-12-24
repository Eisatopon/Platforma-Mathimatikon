import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { InteractiveExercises } from './InteractiveExercises';
import content from '../../data/content.json';
global.IS_REACT_ACT_ENVIRONMENT = true;

const matching = pairs => ({ id: 'm', type: 'matching', skill: 'Αντιστοίχιση', prompt: 'Αντιστοίχισε.', pairs, explanation: 'Τέλος.', hints: ['Υπόδειξη.'] });
const four = [['ένα', '1'], ['δύο', '2'], ['τρία', '3'], ['τέσσερα', '4']].map(([left, right]) => ({ left, right }));

describe('mixed order of matching answers and steps', () => {
  let element, root;
  const open = question => {
    element = document.createElement('div'); document.body.appendChild(element); root = createRoot(element);
    act(() => root.render(<InteractiveExercises lessonId="test" questions={[question]} />));
    act(() => element.querySelector('[data-testid=start-interactive-btn]').click());
  };
  const close = () => { act(() => root.unmount()); element.remove(); };
  const choices = select => Array.from(select.options).slice(1).map(o => o.value);
  const answer = values => element.querySelectorAll('select').forEach((select, i) => act(() => {
    Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set.call(select, values[i]);
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }));
  const press = label => act(() => Array.from(element.querySelectorAll('button')).find(b => b.textContent === label).click());
  const enabledNext = () => !element.querySelector('[data-testid=ix-next-btn]').disabled;

  test('all answers are offered, never in the order of the pairs, and the order varies', () => {
    const seen = new Set();
    for (let i = 0; i < 40; i++) {
      open(matching(four));
      const lists = Array.from(element.querySelectorAll('select')).map(choices);
      expect(lists).toHaveLength(4);
      for (const list of lists) expect(list).toEqual(lists[0]);
      expect([...lists[0]].sort()).toEqual(['1', '2', '3', '4']);
      expect(lists[0]).not.toEqual(['1', '2', '3', '4']);
      seen.add(lists[0].join());
      close();
    }
    expect(seen.size).toBeGreaterThan(3);
  });

  test('the order stays put after a wrong try and the right answer is accepted', () => {
    open(matching(four));
    const before = choices(element.querySelector('select'));
    answer(['2', '1', '3', '4']); press('Έλεγχος αντιστοίχισης');
    expect(enabledNext()).toBe(false);
    expect(choices(element.querySelector('select'))).toEqual(before);
    answer(['1', '2', '3', '4']); press('Έλεγχος αντιστοίχισης');
    expect(enabledNext()).toBe(true);
    close();
  });

  test('a new session with the same question starts with empty answers', () => {
    open(matching(four));
    answer(['1', '2', '3', '4']); press('Έλεγχος αντιστοίχισης');
    act(() => element.querySelector('[data-testid=ix-next-btn]').click());
    act(() => element.querySelector('[data-testid=interactive-retry]').click());
    expect(Array.from(element.querySelectorAll('select')).map(s => s.value)).toEqual(['', '', '', '']);
    close();
  });

  test('steps never start in the right order', () => {
    for (let i = 0; i < 30; i++) {
      open({ id: 'o', type: 'ordering', skill: 'Σειρά', prompt: 'Βάλε σε σειρά.', steps: ['α1', 'β2', 'γ3'] });
      press('Έλεγχος σειράς');
      expect(enabledNext()).toBe(false);
      close();
    }
  });

  test('every matching exercise of the platform can be solved, also when two pairs share an answer', () => {
    const all = Object.values(content.lessonDetails).flatMap(l => l.practiceQuestions || []).filter(q => q.type === 'matching');
    expect(all.length).toBeGreaterThan(130);
    for (const question of all) {
      open(question);
      const list = choices(element.querySelector('select'));
      expect(new Set(list).size).toBe(list.length);
      answer(question.pairs.map(p => p.right)); press('Έλεγχος αντιστοίχισης');
      expect({ id: question.id, solved: enabledNext() }).toEqual({ id: question.id, solved: true });
      close();
    }
  });
});
