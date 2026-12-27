import { useState } from 'react';
import { buttonClass, cardClass } from './FractionExplorer';
import { Actions, Board, Points, Stroke, Verdict, X, Y, list, useChoice } from './LinesExplorer';
import { ends } from './linesModel';
import { ANGLES, FIGURES, PAIRS, coincide, equal, flip, inside, judgeAngle, judgeConvex, judgePair, sidesOf, splitting, turn } from './anglesModel';

const MODES = ['Μέσα στη γωνία', 'Κυρτό ή μη κυρτό;', 'Είναι ίσα;'];
const path = points => `M${points.map(p => `${X(p[0])} ${Y(p[1])}`).join('L')}Z`;
export const Choice = ({ label, options, value, onChange }) => <div className="flex flex-wrap gap-2" role="group" aria-label={label}>{Object.entries(options).map(([id, text]) => <button type="button" key={id} aria-pressed={value === id} className={buttonClass(value === id)} onClick={() => onChange(id)}>{text}</button>)}</div>;

/** The arc that shows which of the two angles is meant. */
function arc({ O, x, y, reflex }, radius = 1.2) {
  const at = p => { const n = Math.hypot(p[0] - O[0], p[1] - O[1]); return [O[0] + ((p[0] - O[0]) / n) * radius, O[1] + ((p[1] - O[1]) / n) * radius]; }, a = at(x), b = at(y);
  const left = (x[0] - O[0]) * (y[1] - O[1]) - (x[1] - O[1]) * (y[0] - O[0]) > 0, r = radius * (X(1) - X(0));
  return `M${X(a[0])} ${Y(a[1])}A${r} ${r} 0 ${reflex ? 1 : 0} ${left !== Boolean(reflex) ? 0 : 1} ${X(b[0])} ${Y(b[1])}`;
}

function AngleMode() {
  const { index, chosen, checked, pick, check, next } = useChoice(), item = ANGLES[index], { O, x, y, reflex, points } = item, hint = judgeAngle(item, chosen), right = checked && hint === null, kind = reflex ? 'μη κυρτής' : 'κυρτής';
  const far = [ends('ray', O, x)[1], ends('ray', O, y)[1]], wedge = path([O, ...far]);
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Διάλεξε όλα τα σημεία που βρίσκονται <strong>στο εσωτερικό της {kind} γωνίας xOy</strong>.</p>
      <div className={cardClass}>
        <Board points={points} labels={item.labels} chosen={chosen} onPick={pick} label={`Δύο ημιευθείες Ox και Oy, ένα τόξο που δείχνει τη γωνία και τα σημεία ${list(Object.keys(points))}`}>
          {right && <path d={reflex ? `M0 0H600V400H0Z${wedge}` : wedge} fillRule="evenodd" className="fill-violet-500/20" data-inside />}
          {[x, y].map((to, i) => <Stroke key={i} from={O} to={right ? far[i] : to} strokeWidth="6" className="stroke-orange-600" data-side={right ? 'extended' : 'drawn'} />)}
          <path d={arc(item)} fill="none" strokeWidth="4" className="stroke-violet-600 dark:stroke-violet-400" />
          <circle cx={X(O[0])} cy={Y(O[1])} r="8" className="fill-orange-700" />
          {[['O', O, item.tags?.[0]], ['x', x, item.tags?.[1]], ['y', y, item.tags?.[2]]].map(([name, at, tag]) => <text key={name} x={X(at[0]) + (tag || [12, -14])[0]} y={Y(at[1]) + (tag || [12, -14])[1]} fontSize="28" fontWeight="800" fontStyle={name === 'O' ? undefined : 'italic'} className="fill-orange-700 dark:fill-orange-400">{name}</text>)}
        </Board>
        <Points names={Object.keys(points)} chosen={chosen} onPick={pick} />
      </div>
      <Actions ready={chosen.length > 0} onCheck={check} next="Άλλο ερώτημα" onNext={() => next(ANGLES.length)} />
      <Verdict checked={checked} hint={hint}>Στο εσωτερικό είναι τα σημεία {list(inside(item))}. Το εσωτερικό φαίνεται με μοβ χρώμα και συνεχίζεται έξω από το σχέδιο.</Verdict>
    </div>
  );
}

/** One answer out of two, then a check: used by the last two activities. */
function useAnswer(count) {
  const [index, setIndex] = useState(0), [answer, setAnswer] = useState(null), [checked, setChecked] = useState(false);
  return { index, answer, checked, choose: id => { setAnswer(id); setChecked(false); }, check: () => setChecked(true), change: () => setChecked(false), next: () => { setIndex((index + 1) % count); setAnswer(null); setChecked(false); } };
}

function ConvexMode() {
  const { index, answer, checked, choose, check, next } = useAnswer(FIGURES.length), [shown, setShown] = useState(null), figure = FIGURES[index], sides = sidesOf(figure), split = splitting(figure).map(pair => pair.join('')), hint = answer && judgeConvex(figure, answer);
  const reveal = () => { check(); if (hint === null && split.length && !split.includes(shown)) setShown(split[0]); }, line = shown && ends('line', figure[shown[0]], figure[shown[1]]);
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Προέκτεινε τις πλευρές και βρες αν το σχήμα είναι <strong>κυρτό</strong> ή <strong>μη κυρτό</strong>.</p>
      <div className={cardClass}>
        <p className="mb-3 text-base" data-step>{shown ? `Βλέπεις την προέκταση της πλευράς ${shown}. Μένει όλο το σχήμα στη μία μεριά της;` : 'Διάλεξε μια πλευρά, για να την προεκτείνεις.'}</p>
        <Board points={figure} labels={LABELS[index]} chosen={[]} label={`Ευθύγραμμο σχήμα με κορυφές ${list(Object.keys(figure))}`}>
          <path d={path(Object.values(figure))} className="fill-teal-500/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="5" strokeLinejoin="round" />
          {line && <Stroke from={line[0]} to={line[1]} strokeWidth="4" strokeDasharray="14 10" className="stroke-orange-600" data-extended={shown} />}
        </Board>
        <div className="mt-3 flex flex-wrap justify-center gap-2" role="group" aria-label="Προέκταση πλευράς">{sides.map(pair => pair.join('')).map(name => <button type="button" key={name} aria-pressed={shown === name} className={buttonClass(shown === name)} onClick={() => setShown(name)}>{name}</button>)}</div>
      </div>
      <Choice label="Απάντηση" options={{ convex: 'Κυρτό', concave: 'Μη κυρτό' }} value={answer} onChange={choose} />
      <Actions ready={answer !== null} onCheck={reveal} next="Άλλο σχήμα" onNext={() => { next(); setShown(null); }} />
      <Verdict checked={checked} hint={hint}>{split.length ? `Το δείχνουν οι προεκτάσεις των πλευρών ${list(split)}: καθεμία αφήνει μέρη του σχήματος και στα δύο ημιεπίπεδα.` : 'Όποια πλευρά κι αν προεκτείνω, το υπόλοιπο σχήμα μένει στο ίδιο ημιεπίπεδο.'}</Verdict>
    </div>
  );
}

const HOME = [1, 4], GOAL = [9, 4];
const put = (figure, at) => path(figure.map(p => [p[0] + at[0], p[1] + at[1]]));

function EqualMode() {
  const { index, answer, checked, choose, check, change, next } = useAnswer(PAIRS.length), pair = PAIRS[index], [figure, setFigure] = useState(pair.first), [over, setOver] = useState(false), together = over && coincide(figure, pair.second), hint = answer && judgePair(pair, answer, together);
  const act = then => () => { change(); then(); };
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Μετακίνησε, στρίψε ή αναποδογύρισε το σχήμα 1. <strong>Είναι ίσο με το σχήμα 2;</strong></p>
      <div className={cardClass}>
        <svg viewBox="0 0 600 300" role="img" aria-label={together ? 'Τα σχήματα 1 και 2 συμπίπτουν' : over ? 'Το σχήμα 1 είναι πάνω στο σχήμα 2 και δεν συμπίπτουν' : 'Το σχήμα 1 αριστερά και το σχήμα 2 δεξιά'} className="mx-auto block w-full max-w-xl overflow-hidden rounded-lg bg-background text-foreground">
          <path d={[...Array(16)].map((_, i) => `M${i * 40} 0V300`).join('') + [...Array(8)].map((_, i) => `M0 ${i * 40}H600`).join('')} className="stroke-border" strokeWidth="1.5" />
          <path d={put(pair.second, GOAL)} className="fill-orange-500/30 stroke-orange-600" strokeWidth="5" strokeLinejoin="round" data-second />
          <path d={put(figure, over ? GOAL : HOME)} className="fill-teal-500/30 stroke-teal-700 dark:stroke-teal-400" strokeWidth="5" strokeLinejoin="round" strokeDasharray={over ? '12 9' : undefined} data-first />
          <text x={X(over ? 9 : 1)} y={Y(3.15)} fontSize="24" fontWeight="800" className="fill-teal-800 dark:fill-teal-300">{over ? '1 και 2' : 'Σχήμα 1'}</text>
          {!over && <text x={X(9)} y={Y(3.15)} fontSize="24" fontWeight="800" className="fill-orange-700 dark:fill-orange-400">Σχήμα 2</text>}
        </svg>
        <div className="mt-3 flex flex-wrap justify-center gap-2" role="group" aria-label="Κινήσεις του σχήματος 1">
          <button type="button" className={buttonClass(over)} aria-pressed={over} onClick={act(() => setOver(!over))}>{over ? 'Φέρ’ το πίσω' : 'Βάλ’ το πάνω στο 2'}</button>
          <button type="button" className={buttonClass(false)} onClick={act(() => setFigure(turn(figure)))}>Στρίψε</button>
          <button type="button" className={buttonClass(false)} onClick={act(() => setFigure(flip(figure)))}>Αναποδογύρισε</button>
        </div>
      </div>
      <Choice label="Απάντηση" options={{ equal: 'Ίσα', different: 'Όχι ίσα' }} value={answer} onChange={choose} />
      <Actions ready={answer !== null} onCheck={check} next="Άλλο ζευγάρι" onNext={() => { next(); setFigure(PAIRS[(index + 1) % PAIRS.length].first); setOver(false); }} />
      <Verdict checked={checked} hint={hint}>{equal(pair) ? 'Τα δύο σχήματα συμπίπτουν ακριβώς, άρα είναι ίσα.' : pair.why}</Verdict>
    </div>
  );
}

const UP = [12, -14], LEFT = [-36, -10], DOWN = [14, 32], LOW = [-34, 30];
const LABELS = [{ A: LOW, B: DOWN, K: UP, M: LEFT }, { A: LOW, B: UP, K: DOWN, M: [-12, 42] }, { A: LOW, B: DOWN, K: DOWN, M: UP, N: LEFT }, { A: LOW, B: DOWN, K: UP, M: [-14, 42], N: LEFT }];

export function AnglesExplorer() {
  const [mode, setMode] = useState(0), Part = [AngleMode, ConvexMode, EqualMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο γωνιών και σχημάτων</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Βρες ποια σημεία είναι μέσα σε μια γωνία, προέκτεινε τις πλευρές ενός σχήματος και κάνε δύο ίσα σχήματα να συμπέσουν.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((label, i) => <button type="button" key={label} aria-pressed={mode === i} onClick={() => setMode(i)} className={buttonClass(mode === i)}>{label}</button>)}
        </div>
        <Part key={mode} />
      </div>
    </section>
  );
}
