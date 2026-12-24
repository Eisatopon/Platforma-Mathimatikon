import content from './content.json';

// Lessons of the 7th grade that are already upgraded. An exercise must not repeat another one, nor a solved example of the theory.
const lessons = Object.entries(content.lessonDetails).filter(([id, lesson]) => id.startsWith('g7') && lesson.experienceVersion === 2);
const clean = text => text.replace(/\s|\\,/g, '');
const formulas = value => [...JSON.stringify(value).replace(/\\\\/g, '\\').matchAll(/\$([^$]+)\$/g)].map(match => clean(match[1]));
// At least one operation between numbers, e.g. 7+4·5, 50:7 or 2^6. Single fractions may come back.
const isTask = formula => /^[\d.+\-:()^]*(?:\\cdot[\d.+\-:()^]*)*$/.test(formula) && /\d(?:\)|\()?(?:[+\-:^]|\\cdot)/.test(formula);

test.each(lessons)('%s repeats no exercise', (id, lesson) => {
  const diagnostic = lesson.diagnostic.questions.map(q => q.prompt);
  const exercises = [
    ...['A', 'B', 'C'].flatMap(level => lesson.worksheet[level]), ...lesson.plan.exitTicket,
    ...[...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].map(q => q.prompt),
  ];
  const all = [...diagnostic, ...exercises];
  const repeated = all.filter((text, i) => all.findIndex(other => clean(other) === clean(text)) !== i);
  expect(repeated).toEqual([]);
  const solved = new Set(formulas([lesson.theory, lesson.example, lesson.attention]).flatMap(formula => formula.split('=')).filter(isTask));
  expect(exercises.flatMap(formulas).filter(formula => isTask(formula) && solved.has(formula))).toEqual([]);
});
