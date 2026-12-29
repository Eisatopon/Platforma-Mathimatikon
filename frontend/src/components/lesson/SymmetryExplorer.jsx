import { useState } from 'react';
import { Label, TONES, boardClass, violet } from './AdjacentAngleExplorer';
import { Choice } from './AnglesExplorer';
import { buttonClass, cardClass } from './FractionExplorer';
import { Line } from './LinePositionExplorer';
import { Actions, Verdict } from './LinesExplorer';
import { Slider } from './MeasureExplorer';
import { EDGE, FIND, FIRST, HIGH, LEFT, MOVE, PAIRS, REASONS, RIGHT, SAYS, SHAPE, START, U, WIDE, at, axisAt, cm, explainFind, far, judgeFind, judgeMove, judgePair, middle, nameSpot, onAxis, reason, reflect, same, show, tellAxis } from './symmetryModel';

const MODES = ['Βρες το συμμετρικό', 'Είναι συμμετρικά;', 'Μετακίνησε την ευθεία'];
const units = text => text.replace(/(\d) cm/g, '$1\u00a0cm');
const Dot = ({ p, className = 'fill-foreground' }) => { const [x, y] = at(p); return <circle cx={x} cy={y} r="8" className={`${className} stroke-background`} strokeWidth="2" />; };
const Name = ({ p, by = [0, -28], children, className }) => { const [x, y] = at(p); return <Label at={[x + by[0], y + by[1]]} className={className} size={28}>{children}</Label>; };
/** Where the name of the axis goes: near the end of it that the points leave free. */
const nameOf = ({ at: [x, y], along: [a, b] }) => (a === 0 ? [[x, 0], [22, -20]] : b === 0 ? [[WIDE, y], [-20, 24]] : b === a ? [[3, 1], [26, 18]] : [[x - y / 2, 0], [36, -22]]);

function Board({ axis, label, children }) {
  const [x, y] = axis.at, [a, b] = axis.along, [where, by] = nameOf(axis);
  return (
    <svg viewBox={`0 0 ${WIDE * U + 2 * EDGE} ${HIGH * U + 2 * EDGE}`} role="img" aria-label={label} className={boardClass}>
      {Array.from({ length: WIDE + 1 }, (_, i) => <Line key={`v${i}`} from={at([i, 0])} to={at([i, HIGH])} strokeWidth="1" className="stroke-foreground/25" />)}
      {Array.from({ length: HIGH + 1 }, (_, i) => <Line key={`h${i}`} from={at([0, i])} to={at([WIDE, i])} strokeWidth="1" className="stroke-foreground/25" />)}
      <Line from={at([x - 20 * a, y - 20 * b])} to={at([x + 20 * a, y + 20 * b])} strokeWidth="6" className={TONES[1][1]} data-axis />
      {children}
      <Name p={where} by={by} className={TONES[1][2]}>ε</Name>
    </svg>
  );
}
/** The names stay outside the segment that joins the two points. */
const away = (p, q) => { const [a, b] = [at(p), at(q)], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return d === 1 ? [0, -28] : [((a[0] - b[0]) / d) * 26, ((a[1] - b[1]) / d) * 26]; };

const where = ([x, y]) => `${cm(x)} δεξιά και ${cm(y)} πάνω από την κάτω αριστερή γωνία`;
function FindMode() {
  const [index, setIndex] = useState(0), [P, setP] = useState(START), [checked, setChecked] = useState(false), item = FIND[index], hint = checked ? judgeFind(item, P) : null, solved = checked && hint === null, { axis, A } = item, over = same(A, P);
  const ends = [at(A), at(P)], [end, off] = nameOf(axis), axisName = at(end).map((v, i) => v + off[i]);
  const byA = over ? [-26, -20] : nameSpot(A, checked ? away(A, P) : [0, -28], [ends[1]]), byP = over ? [24, 24] : nameSpot(P, checked ? away(P, A) : [0, -28], [ends[0], ends[0].map((v, i) => v + byA[i]), axisName]);
  const change = next => { setP(next); setChecked(false); };
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Κάθε τετραγωνάκι έχει πλευρά {cm(1)}. Μετακίνησε το A′, <strong>ώστε να είναι το συμμετρικό του A ως προς την ε</strong>.</p>
      <div className={cardClass}>
        <Board axis={axis} label={`Τετραγωνισμένο χαρτί με μια ${tellAxis(axis)}. Το A είναι ${where(A)}. Το A′ είναι ${where(P)}`}>
          {checked && !over && <Line from={at(A)} to={at(P)} strokeWidth="4" strokeDasharray="10 9" className="stroke-foreground" data-join />}
          <Dot p={A} /><Dot p={P} className={violet[1]} />
          {solved && !over && <Dot p={middle(A, P)} />}
          <Name p={A} by={byA}>A</Name><Name p={P} by={byP} className={violet[1]}>A′</Name>
        </Board>
        <p className="mt-4 text-base font-bold">Αριστερά – δεξιά</p>
        <Slider label="Θέση του A′ αριστερά ή δεξιά" step="ένα τετραγωνάκι" says={`${cm(P[0])} δεξιά`} value={P[0]} min={0} max={WIDE} onChange={x => change([x, P[1]])} />
        <p className="mt-4 text-base font-bold">Κάτω – πάνω</p>
        <Slider label="Θέση του A′ κάτω ή πάνω" step="ένα τετραγωνάκι" says={`${cm(P[1])} πάνω`} value={P[1]} min={0} max={HIGH} onChange={y => change([P[0], y])} />
      </div>
      <Actions ready onCheck={() => setChecked(true)} next="Άλλο σημείο" onNext={() => { setIndex((index + 1) % FIND.length); change(START); }} />
      <Verdict checked={checked} hint={hint}>{explainFind(item)}</Verdict>
    </div>
  );
}

function PairMode() {
  const [index, setIndex] = useState(0), [answer, setAnswer] = useState(null), [checked, setChecked] = useState(false), item = PAIRS[index], hint = checked ? judgePair(item, answer) : null, { axis, A, B } = item;
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed"><strong>Είναι τα A και B συμμετρικά ως προς την ε;</strong> Αν όχι, διάλεξε τι δεν ισχύει. Αν η γωνία δεν φαίνεται καθαρά, έλεγξέ τη με τον γνώμονα πάνω στην οθόνη.</p>
      <div className={cardClass}>
        <Board axis={axis} label={`Τετραγωνισμένο χαρτί με μια ${tellAxis(axis)}. Το A είναι ${where(A)}. Το B είναι ${where(B)}`}>
          <Line from={at(A)} to={at(B)} strokeWidth="4" strokeDasharray="10 9" className="stroke-foreground" />
          {checked && hint === null && <Dot p={middle(A, B)} className={violet[1]} />}
          <Dot p={A} /><Dot p={B} /><Name p={A} by={away(A, B)}>A</Name><Name p={B} by={away(B, A)}>B</Name>
        </Board>
      </div>
      <Choice label="Απάντηση" options={REASONS} value={answer} onChange={id => { setAnswer(id); setChecked(false); }} />
      <Actions ready={answer !== null} onCheck={() => setChecked(true)} next="Άλλο ζευγάρι" onNext={() => { setIndex((index + 1) % PAIRS.length); setAnswer(null); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>{SAYS[reason(item)]}</Verdict>
    </div>
  );
}

const corners = points => points.map(p => at(p).join()).join(' ');
function MoveMode() {
  const [index, setIndex] = useState(0), [halves, setHalves] = useState(FIRST), [checked, setChecked] = useState(false), item = MOVE[index], x = halves / 2, hint = checked ? judgeMove(item, x) : null, axis = axisAt(x);
  const names = Object.keys(SHAPE), image = names.map(n => reflect(axis, SHAPE[n]));
  const beside = { A: [-22, 0], B: [0, -26], C: [0, 26] }, facing = { A: [24, 0], B: [0, -26], C: [0, 26] };
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Το μοβ τρίγωνο είναι το συμμετρικό του ABC ως προς την ε. Μετακίνησε την ε, ώστε <strong>{units(item.wish)}</strong>.</p>
      <div className={cardClass}>
        <p className="mb-3 text-lg font-bold leading-relaxed tabular-nums" data-reading>Αποστάσεις από την ε: το A {cm(far(x, 'A'))}, το B {cm(far(x, 'B'))}</p>
        <Board axis={axis} label={`Τρίγωνο ABC και το συμμετρικό του ως προς την κατακόρυφη ευθεία ε. Το A απέχει ${show(far(x, 'A'))} cm από την ε, τα B και C απέχουν ${show(far(x, 'B'))} cm`}>
          <polygon points={corners(names.map(n => SHAPE[n]))} strokeWidth="5" strokeLinejoin="round" className={`${TONES[0][0]} ${TONES[0][1]}`} data-shape />
          <polygon points={corners(image)} strokeWidth="5" strokeLinejoin="round" className={`fill-violet-500/20 ${violet[0]}`} data-image />
          {names.map((n, i) => { const stays = onAxis(axis, SHAPE[n]); return <g key={n}><Dot p={SHAPE[n]} /><Dot p={image[i]} className={violet[1]} /><Name p={SHAPE[n]} by={stays ? [-20, beside[n][1]] : beside[n]}>{n}</Name><Name p={image[i]} by={stays ? [22, facing[n][1]] : facing[n]} className={violet[1]}>{n}′</Name></g>; })}
        </Board>
        <p className="mt-4 text-base font-bold">Θέση της ε</p>
        <Slider label="Θέση της ευθείας ε" step="μισό εκατοστό" says={`${show(x)} cm από την αριστερή άκρη`} value={halves} min={LEFT} max={RIGHT} onChange={next => { setHalves(next); setChecked(false); }} />
      </div>
      <Actions ready onCheck={() => setChecked(true)} next="Άλλο ερώτημα" onNext={() => { setIndex((index + 1) % MOVE.length); setHalves(FIRST); setChecked(false); }} />
      <Verdict checked={checked} hint={hint && units(hint)}>{units(item.found)}</Verdict>
    </div>
  );
}

export function SymmetryExplorer() {
  const [mode, setMode] = useState(0), Part = [FindMode, PairMode, MoveMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο συμμετρίας</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Βρες συμμετρικά σημεία, έλεγξε αν δύο σημεία είναι συμμετρικά και δες πώς κινείται το συμμετρικό ενός τριγώνου.</p>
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
