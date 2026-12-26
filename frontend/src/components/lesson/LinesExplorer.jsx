import { useState } from 'react';
import { buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { rightClass } from './PointsExplorer';
import { BELONG, DRAW, HALVES, KINDS, belonging, crossing, ends, judgeBelonging, judgeDrawing, judgeHalves, together } from './linesModel';

const MODES = ['Σχεδίασε', 'Ποια σημεία ανήκουν;', 'Ίδιο ημιεπίπεδο;'];
const UNIT = 40, WIDTH = 15 * UNIT, HEIGHT = 10 * UNIT;
export const X = x => x * UNIT, Y = y => HEIGHT - y * UNIT;
export const Stroke = ({ from, to, ...rest }) => <line x1={X(from[0])} y1={Y(from[1])} x2={X(to[0])} y2={Y(to[1])} strokeLinecap="round" {...rest} />;
const Shape = ({ kind, from, to }) => { const [a, b] = ends(kind, from, to); return <Stroke from={a} to={b} strokeWidth="6" className="stroke-orange-600" data-shape={kind} />; };
export const list = names => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} και ${names[names.length - 1]}`);
const article = { segment: 'στο ευθύγραμμο τμήμα', ray: 'στην ημιευθεία', line: 'στην ευθεία' };

/** The drawing board. A point is chosen by tapping it here or with the buttons below. */
export function Board({ points, labels = {}, fixed, chosen, onPick, label, children }) {
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={label} className="mx-auto block w-full max-w-xl overflow-hidden rounded-lg bg-background text-foreground">
      {children}
      {Object.entries(points).map(([name, at]) => (
        <g key={name} onClick={name === fixed || !onPick ? undefined : () => onPick(name)} className={name === fixed || !onPick ? undefined : 'cursor-pointer'}>
          <circle cx={X(at[0])} cy={Y(at[1])} r="30" fill="transparent" />
          {chosen.includes(name) && <circle cx={X(at[0])} cy={Y(at[1])} r="17" fill="none" strokeWidth="4" className="stroke-violet-600 dark:stroke-violet-400" />}
          <circle cx={X(at[0])} cy={Y(at[1])} r="8" className="fill-teal-700 stroke-white" strokeWidth="2" />
          <text x={X(at[0]) + (labels[name] || [16, 34])[0]} y={Y(at[1]) + (labels[name] || [16, 34])[1]} fontSize="28" fontWeight="800" fill="currentColor" className="stroke-background" strokeWidth="7" strokeLinejoin="round" paintOrder="stroke">{name}</text>
        </g>
      ))}
    </svg>
  );
}

export const Points = ({ names, chosen, onPick }) => <div className="mt-3 flex flex-wrap justify-center gap-2" role="group" aria-label="Επιλογή σημείων">{names.map(name => <button type="button" key={name} aria-pressed={chosen.includes(name)} className={`${buttonClass(chosen.includes(name))} min-w-11`} onClick={() => onPick(name)}>{name}</button>)}</div>;
export const Actions = ({ ready, onCheck, onNext, next }) => <div className="flex flex-wrap gap-2"><button type="button" disabled={!ready} className={`${buttonClass(true)} disabled:opacity-50`} onClick={onCheck}>Έλεγξε</button><button type="button" className={buttonClass(false)} onClick={onNext}>{next}</button></div>;
export const Verdict = ({ checked, hint, children }) => <div role="status" aria-live="polite">{checked && (hint === null ? <p className={rightClass}><strong>Σωστά.</strong> {children}</p> : <p className={mistakeClass}><strong>Όχι ακόμη.</strong> {hint}</p>)}</div>;

function DrawMode() {
  const [index, setIndex] = useState(0), [kind, setKind] = useState(null), [chosen, setChosen] = useState([]), [checked, setChecked] = useState(false), task = DRAW.tasks[index], { points } = DRAW, ready = kind !== null && chosen.length === 2;
  const pick = name => { setChecked(false); setChosen(chosen.includes(name) ? chosen.filter(other => other !== name) : chosen.length === 2 ? [name] : [...chosen, name]); };
  const step = !kind ? 'Διάλεξε πρώτα τι θα σχεδιάσεις.' : chosen.length === 0 ? (kind === 'ray' ? 'Διάλεξε την αρχή της ημιευθείας.' : 'Διάλεξε το πρώτο σημείο.') : chosen.length === 1 ? (kind === 'ray' ? `Αρχή: ${chosen[0]}. Διάλεξε ένα σημείο από το οποίο περνά.` : `Πρώτο σημείο: ${chosen[0]}. Διάλεξε το δεύτερο.`) : `Διάλεξες τα σημεία ${chosen[0]} και ${chosen[1]}.`;
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Σχεδίασε <strong>{task.text}</strong>.</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Είδος σχήματος">{Object.entries(KINDS).map(([id, label]) => <button type="button" key={id} aria-pressed={kind === id} className={buttonClass(kind === id)} onClick={() => { setKind(id); setChecked(false); }}>{label}</button>)}</div>
      <div className={cardClass}>
        <p className="mb-3 text-base" data-step>{step}</p>
        <Board points={points} labels={DRAW.labels} chosen={chosen} onPick={pick} label={`Πίνακας σχεδίασης με τα σημεία ${list(Object.keys(points))}`}>{ready && <Shape kind={kind} from={points[chosen[0]]} to={points[chosen[1]]} />}</Board>
        <Points names={Object.keys(points)} chosen={chosen} onPick={pick} />
      </div>
      <Actions ready={ready} onCheck={() => setChecked(true)} next="Άλλο σχήμα" onNext={() => { setIndex((index + 1) % DRAW.tasks.length); setKind(null); setChosen([]); setChecked(false); }} />
      <Verdict checked={checked && ready} hint={ready ? judgeDrawing(task, kind, ...chosen) : null}>{{ segment: 'Το τμήμα σταματά στα δύο άκρα του.', ray: `Η ημιευθεία ξεκινά από το ${task.from}, περνά από το ${task.to} και συνεχίζεται έξω από το σχέδιο.`, line: 'Η ευθεία συνεχίζεται έξω από το σχέδιο και προς τις δύο μεριές.' }[task.kind]}</Verdict>
    </div>
  );
}

/** Choosing several points: used by the last two activities. */
export function useChoice() {
  const [index, setIndex] = useState(0), [chosen, setChosen] = useState([]), [checked, setChecked] = useState(false);
  return { index, chosen, checked, pick: name => { setChecked(false); setChosen(chosen.includes(name) ? chosen.filter(other => other !== name) : [...chosen, name]); }, check: () => setChecked(true), next: count => { setIndex((index + 1) % count); setChosen([]); setChecked(false); } };
}

function BelongMode() {
  const { index, chosen, checked, pick, check, next } = useChoice(), { points, line } = BELONG, task = BELONG.tasks[index], hint = judgeBelonging(task, chosen), right = checked && hint === null;
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Διάλεξε όλα τα σημεία που ανήκουν <strong>{article[task.kind]} {task.from}{task.to}</strong>.</p>
      <div className={cardClass}>
        <Board points={points} chosen={chosen} onPick={pick} label="Μια ευθεία με τα σημεία T, A, B, K και M, με αυτή τη σειρά, και το σημείο N έξω από την ευθεία">
          <Shape kind="line" from={points[line[0]]} to={points[line[1]]} />
          {right && <g className="[&>line]:stroke-violet-600 dark:[&>line]:stroke-violet-400"><Shape kind={task.kind} from={points[task.from]} to={points[task.to]} /></g>}
        </Board>
        <Points names={Object.keys(points)} chosen={chosen} onPick={pick} />
      </div>
      <Actions ready={chosen.length > 0} onCheck={check} next="Άλλο ερώτημα" onNext={() => next(BELONG.tasks.length)} />
      <Verdict checked={checked} hint={hint}>Ανήκουν τα σημεία {list(belonging(task))}. Το σχήμα φαίνεται με μοβ χρώμα.</Verdict>
    </div>
  );
}

function HalvesMode() {
  const { index, chosen, checked, pick, check, next } = useChoice(), item = HALVES[index], { line, points } = item, hint = judgeHalves(item, chosen), right = checked && hint === null, others = Object.keys(points).filter(name => name !== 'A'), same = together(item);
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Διάλεξε όλα τα σημεία που βρίσκονται <strong>στο ίδιο ημιεπίπεδο της ευθείας ε με το A</strong>.</p>
      <div className={cardClass}>
        <Board points={points} fixed="A" chosen={chosen} onPick={pick} label="Μια ευθεία ε και τα σημεία A, B, K, M και N">
          {right && others.map(name => <Stroke key={name} from={points.A} to={points[name]} strokeWidth="4" strokeDasharray={same.includes(name) ? undefined : '10 9'} className={same.includes(name) ? 'stroke-teal-600' : 'stroke-rose-500'} data-joined={name} />)}
          <Shape kind="line" from={line[0]} to={line[1]} />
          <text x={X(item.label[0])} y={Y(item.label[1])} fontSize="30" fontWeight="800" className="fill-orange-700 dark:fill-orange-400">ε</text>
          {right && others.map(name => { const at = crossing(points.A, points[name], ...line); return at && <circle key={name} cx={X(at[0])} cy={Y(at[1])} r="6" className="fill-rose-600" data-crossing={name} />; })}
        </Board>
        <Points names={others} chosen={chosen} onPick={pick} />
      </div>
      <Actions ready={chosen.length > 0} onCheck={check} next="Άλλο ερώτημα" onNext={() => next(HALVES.length)} />
      <Verdict checked={checked} hint={hint}>{same.length === 1 ? `Στο ίδιο ημιεπίπεδο με το A είναι μόνο το ${same[0]}. Το τμήμα A${same[0]} δεν συναντά` : `Στο ίδιο ημιεπίπεδο με το A είναι τα ${list(same)}. Τα τμήματα ${list(same.map(name => `A${name}`))} δεν συναντούν`} την ε. Οι διακεκομμένες γραμμές τη συναντούν.</Verdict>
    </div>
  );
}

export function LinesExplorer() {
  const [mode, setMode] = useState(0), Part = [DrawMode, BelongMode, HalvesMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο σημείων και ευθειών</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Σχεδίασε τμήματα, ημιευθείες και ευθείες, βρες ποια σημεία τους ανήκουν και χώρισε το επίπεδο σε ημιεπίπεδα.</p>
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
