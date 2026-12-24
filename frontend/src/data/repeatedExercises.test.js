import content from './content.json';

// Upgraded lessons of the 7th and 9th grade. An exercise must not repeat another one, nor a solved example of the theory.
const lessons = Object.entries(content.lessonDetails).filter(([id, lesson]) => /^g[79]/.test(id) && lesson.experienceVersion === 2);
const clean = text => text.replace(/\s|\\,/g, '');
const formulas = value => [...JSON.stringify(value).replace(/\\\\/g, '\\').matchAll(/\$([^$]+)\$/g)].map(match => clean(match[1]));
// At least one operation between numbers, e.g. 7+4·5, 50:7 or 2^6. Single fractions may come back.
const isTask = formula => /^[\d.+\-:()^]*(?:\\cdot[\d.+\-:()^]*)*$/.test(formula) && /\d(?:\)|\()?(?:[+\-:^]|\\cdot)/.test(formula);
// The same with variables, e.g. 3x(x+2) or \sqrt{9+16}. Two digits at least, so that rules such as x^2 or a+b may come back.
const isAlgebra = formula => /[\dx)}]\(|[\da-z)}](?:[+\-:^]|\\cdot|\\div)|\\sqrt/.test(formula) && (formula.match(/\d/g) || []).length > 1;
const isExercise = (id, formula) => isTask(formula) || (id.startsWith('g9') && isAlgebra(formula));

test.each(lessons)('%s repeats no exercise', (id, lesson) => {
  const diagnostic = lesson.diagnostic.questions.map(q => q.prompt);
  const exercises = [
    ...['A', 'B', 'C'].flatMap(level => lesson.worksheet[level]), ...lesson.plan.exitTicket,
    ...[...lesson.questions, ...lesson.assessment.questions, ...lesson.practiceQuestions].flatMap(q => [q.prompt, ...(q.pairs || []).map(pair => pair.left)]),
  ];
  const all = [...diagnostic, ...exercises];
  const repeated = all.filter((text, i) => all.findIndex(other => clean(other) === clean(text)) !== i);
  expect(repeated).toEqual([]);
  const solved = new Set(formulas([lesson.theory, lesson.example, lesson.attention]).flatMap(formula => formula.split('=')).filter(formula => isExercise(id, formula)));
  expect(exercises.flatMap(formulas).filter(formula => solved.has(formula))).toEqual([]);
});
