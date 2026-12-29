import { useState } from 'react';
import { Choice } from './AnglesExplorer';
import { buttonClass, cardClass } from './FractionExplorer';
import { Actions, Verdict } from './LinesExplorer';
import { Slider } from './MeasureExplorer';
import { ANSWERS, BUILD, CENTRE, DRAWS, PAIRS, SLIDES, STEP, TURNS, UNIT, apart, between, footOf, judgeBuild, judgeDraw, judgePair, kind, move, pointOf } from './rightAngleModel';

const MODES = ['Φτιάξε τη γωνία', 'Φέρε την κάθετη', 'Είναι κάθετα;'];
const boardClass = 'mx-auto block w-full max-w-xl overflow-hidden rounded-lg bg-background text-foreground';
const orange = 'stroke-orange-600', violet = 'stroke-violet-600 dark:stroke-violet-400';
const Line = ({ from, to, ...rest }) => <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} strokeLinecap="round" {...rest} />;
const Name = ({ at, children, className = 'fill-orange-700 dark:fill-orange-400' }) => <text x={at[0]} y={at[1] + 11} textAnchor="middle" fontSize="30" fontWeight="800" className={`${className} stroke-background`} strokeWidth="7" strokeLinejoin="round" paintOrder="stroke">{children}</text>;
/** The small square of a right angle between the directions a and b. */
const Square = ({ at, a, b, size = 24, ...rest }) => { const p = move(at, a, size), q = move(p, b, size), r = move(at, b, size); return <path d={`M${p}L${q}L${r}`} fill="none" strokeWidth="4" strokeLinejoin="round" {...rest} />; };
/** A set square. Its right angle is at `at` and its two sides point to the directions a and b. */
function SetSquare({ at, a, b }) {
  const p = move(at, a, 150), q = move(at, b, 205), inner = move(move(at, a, 36), b, 36), p2 = move(inner, a, 48), q2 = move(inner, b, 66);
  return (
    <g data-set-square>
      <path d={`M${at}L${p}L${q}ZM${inner}L${p2}L${q2}Z`} fillRule="evenodd" className="fill-teal-200/70 stroke-teal-700 dark:fill-teal-800/60 dark:stroke-teal-300" strokeWidth="3" strokeLinejoin="round" />
      <Square at={at} a={a} b={b} size={20} className="stroke-teal-800 dark:stroke-teal-200" />
    </g>
  );
}

const O = [300, 215], SIDE = 165;
function sweep(from, v, r) {
  if (v === 0) return '';
  const steps = Math.ceil(v / 90), points = [...Array(steps + 1)].map((_, i) => move(O, from + (v * i) / steps, r));
  return `M${points[0]}${points.slice(1).map(p => `A${r} ${r} 0 0 0 ${p}`).join('')}`;
}
function BuildMode() {
  const [index, setIndex] = useState(0), [v, setV] = useState(BUILD[0].start), [checked, setChecked] = useState(false), task = BUILD[index], hint = checked ? judgeBuild(task, v) : null, B = task.at + v, together = v % 360 === 0, close = Math.min(v, 360 - v) <= 10;
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Στρίψε την ημιευθεία OB, ώστε να διαγράψει <strong>{task.text}</strong>.</p>
      <div className={cardClass}>
        <p className="mb-3 text-base" data-measure>Η OB έχει στρίψει <strong>{v}°</strong> από την OA.</p>
        <svg viewBox="0 0 600 430" role="img" aria-label={`Η ημιευθεία OB έχει στρίψει ${v} μοίρες από την OA`} className={boardClass}>
          <path d={sweep(task.at, v, 62)} fill="none" strokeWidth="7" className={violet} data-sweep={v} />
          {[task.at, B].map((d, i) => <Line key={i} from={O} to={move(O, d, SIDE)} strokeWidth="6" className={orange} />)}
          {checked && hint === null && v === 270 && <Square at={O} a={task.at} b={B} className="stroke-foreground" />}
          <circle cx={O[0]} cy={O[1]} r="8" className="fill-orange-700" />
          {together ? <Name at={move(O, task.at, SIDE + 38)}>A, B</Name> : <><Name at={move(O, task.at, SIDE + 26)}>A</Name><Name at={move(O, B, SIDE + (close ? 60 : 26))}>B</Name></>}
          <Name at={move(O, task.at + v / 2 + (v > 180 ? 0 : 180), 32)}>O</Name>
        </svg>
        <Slider label="Στρίψιμο της OB" step="5 μοίρες" says={`${v} μοίρες`} value={v / STEP} min={0} max={360 / STEP} onChange={next => { setV(next * STEP); setChecked(false); }} />
      </div>
      <Actions ready onCheck={() => setChecked(true)} next="Άλλη γωνία" onNext={() => { const next = (index + 1) % BUILD.length; setIndex(next); setV(BUILD[next].start); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>{task.says(v)}</Verdict>
    </div>
  );
}

function DrawMode() {
  const [index, setIndex] = useState(0), [place, setPlace] = useState(DRAWS[0].start), [checked, setChecked] = useState(false), item = DRAWS[index], { direction, side } = item, hint = checked ? judgeDraw(item, place) : null, right = checked && hint === null;
  const change = next => { setPlace({ ...place, ...next }); setChecked(false); }, at = move(CENTRE, direction, place.slide * UNIT), a = direction + place.turn, M = pointOf(item), foot = footOf(item), on = item.height === 0;
  const near = place.slide === item.foot ? 'Η κορυφή της ορθής γωνίας είναι στη σωστή θέση' : `Η κορυφή της ορθής γωνίας είναι ${Math.abs(place.slide - item.foot) === 1 ? '1 βήμα' : `${Math.abs(place.slide - item.foot)} βήματα`} ${place.slide < item.foot ? 'πιο αριστερά' : 'πιο δεξιά'} από τη σωστή θέση`;
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Το σημείο M {on ? 'ανήκει στην' : 'είναι έξω από την'} ευθεία ε. Τοποθέτησε τον γνώμονα, ώστε <strong>να σχεδιάσεις την κάθετη στην ε από το M</strong>.</p>
      <div className={cardClass}>
        <svg viewBox="0 0 600 420" role="img" aria-label={`Μια πλάγια ευθεία ε, ένα σημείο M ${on ? 'πάνω της' : 'έξω από αυτήν'} και ένας γνώμονας`} className={boardClass}>
          <SetSquare at={at} a={a} b={a + 90 * side} />
          <Line from={move(CENTRE, direction, -400)} to={move(CENTRE, direction, 400)} strokeWidth="6" className={orange} />
          {right && <><Line from={move(foot, direction + 90, -500)} to={move(foot, direction + 90, 500)} strokeWidth="5" className={violet} data-perpendicular /><Square at={foot} a={direction + 180} b={direction + 90 * side} className="stroke-foreground" /><Name at={move(move(foot, direction - 90 * side, 125), direction, 28)} className="fill-violet-700 dark:fill-violet-400">ζ</Name></>}
          <Name at={move(move(CENTRE, direction, -245), direction + 90, 28)}>ε</Name>
          <circle cx={M[0]} cy={M[1]} r="9" className="fill-violet-700 stroke-background" strokeWidth="2" /><Name at={on ? move(move(M, direction - 90, 32), direction, -22) : move(M, direction, -32)} className="fill-violet-700 dark:fill-violet-400">M</Name>
        </svg>
        <p className="mt-4 text-base font-bold">Στρίψε τον γνώμονα</p>
        <Slider label="Στρίψιμο του γνώμονα" step="5 μοίρες" says={place.turn === 0 ? 'Η μία πλευρά είναι πάνω στην ε' : `Η μία πλευρά σχηματίζει γωνία ${Math.abs(place.turn)} μοιρών με την ε`} value={-place.turn / STEP + 0} min={-TURNS} max={TURNS} onChange={next => change({ turn: next === 0 ? 0 : -next * STEP })} />
        <p className="mt-4 text-base font-bold">Μετακίνησέ τον κατά μήκος της ε</p>
        <Slider label="Μετακίνηση του γνώμονα" step="1 βήμα" says={near} value={place.slide} min={-SLIDES} max={SLIDES} onChange={next => change({ slide: next })} />
      </div>
      <Actions ready onCheck={() => setChecked(true)} next="Άλλο σημείο" onNext={() => { const next = (index + 1) % DRAWS.length; setIndex(next); setPlace(DRAWS[next].start); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>Η ευθεία ζ περνά από το M και σχηματίζει με την ε ορθή γωνία. Άρα ζ ⊥ ε. Άλλη κάθετη στην ε από το M δεν υπάρχει.</Verdict>
    </div>
  );
}

function PairMode() {
  const [index, setIndex] = useState(0), [tool, setTool] = useState(false), [answer, setAnswer] = useState(null), [checked, setChecked] = useState(false), pair = PAIRS[index], { at, first, second } = pair, angle = between(pair);
  const reset = next => { next(); setChecked(false); };
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Εκτίμησε πρώτα με το μάτι και μετά βάλε τον γνώμονα, για να ελέγξεις. <strong>Είναι κάθετα τα τμήματα AB και KM;</strong></p>
      <div className={cardClass}>
        <svg viewBox="0 0 600 420" role="img" aria-label={`Δύο τμήματα AB και KM${apart(pair) ? ' που δεν συναντιούνται' : ' που τέμνονται'}${tool ? `. Η μία πλευρά του γνώμονα είναι πάνω στην ευθεία AB και η άλλη ${angle === 90 ? 'πέφτει' : 'δεν πέφτει'} πάνω στην ευθεία KM` : ''}`} className={boardClass} data-tool={tool}>
          {tool && <SetSquare at={at} a={first.direction} b={first.direction + 90} />}
          {tool && apart(pair) && [first, second].map(({ direction, from }) => <Line key={direction} from={at} to={move(at, direction, from)} strokeWidth="4" strokeDasharray="5 12" className={orange} data-extension />)}
          {[[first, 'A', 'B'], [second, 'K', 'M']].map(([{ direction, from, to }, p, q]) => <g key={p}><Line from={move(at, direction, from)} to={move(at, direction, to)} strokeWidth="6" className={orange} />{[[p, from, -1], [q, to, 1]].map(([name, r, way]) => { const end = move(at, direction, r); return <g key={name}><circle cx={end[0]} cy={end[1]} r="7" className="fill-orange-700" /><Name at={apart(pair) && way < 0 ? move(end, direction === first.direction ? 70 : 160, direction === first.direction ? 28 : 26) : move(end, direction, 26 * way)}>{name}</Name></g>; })}</g>)}
        </svg>
        <div className="mt-3 flex justify-center"><button type="button" className={buttonClass(tool)} onClick={() => reset(() => setTool(!tool))}>{tool ? 'Βγάλε τον γνώμονα' : 'Βάλε τον γνώμονα'}</button></div>
      </div>
      <Choice label="Απάντηση" options={ANSWERS} value={answer} onChange={id => reset(() => setAnswer(id))} />
      {answer !== null && !tool && <p className="text-base" data-reminder>Βάλε τον γνώμονα, για να ελέγξεις την απάντησή σου.</p>}
      <Actions ready={answer !== null && tool} onCheck={() => setChecked(true)} next="Άλλο ζευγάρι" onNext={() => reset(() => { setIndex((index + 1) % PAIRS.length); setTool(false); setAnswer(null); })} />
      <Verdict checked={checked && tool} hint={answer && judgePair(pair, answer)}>{angle !== 90 ? `Η γωνία τους είναι ${angle}°. Μοιάζει με ορθή, αλλά δεν είναι.` : apart(pair) ? 'Τα τμήματα δεν έχουν κοινό σημείο, αλλά βρίσκονται πάνω σε κάθετες ευθείες.' : 'Και τα δύο είναι πλάγια στο σχέδιο, αλλά η γωνία τους είναι ορθή.'}</Verdict>
    </div>
  );
}

export function RightAngleExplorer() {
  const [mode, setMode] = useState(0), Part = [BuildMode, DrawMode, PairMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο ορθών γωνιών</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Στρίψε μια ημιευθεία και φτιάξε διάφορα είδη γωνιών. Μετά πάρε τον γνώμονα, για να σχεδιάσεις και να ελέγξεις κάθετες.</p>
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
