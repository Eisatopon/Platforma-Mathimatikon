import { useState } from 'react';
import { Label, TONES, boardClass, violet } from './AdjacentAngleExplorer';
import { Choice } from './AnglesExplorer';
import { buttonClass, cardClass } from './FractionExplorer';
import { Line, Square } from './LinePositionExplorer';
import { Actions, Verdict } from './LinesExplorer';
import { Slider } from './MeasureExplorer';
import { COMPASS, HIGH, HOW_MANY, LARGEST, LEAST, LINES, NONE, START, THREE, WIDE, bisector, centreOf, equalPoints, far, judgeCompass, judgeLine, judgeThree, meet, placeOn, show, steps } from './perpendicularBisectorModel';

const MODES = ['Δύο κύκλοι', 'Πόσα σημεία ισαπέχουν;', 'Τρία σημεία'];
const units = text => text.replace(/(\d) cm/g, '$1\u00a0cm').replace(/ ([=<]) /g, '\u00a0$1\u00a0');
const Dot = ({ at, r = 9, className = 'fill-foreground stroke-background', ...rest }) => <circle cx={at[0]} cy={at[1]} r={r} className={className} strokeWidth="2" {...rest} />;
const Cut = ({ ends, ...rest }) => <Line from={ends[0]} to={ends[1]} strokeWidth="5" className={violet[0]} data-line {...rest} />;

const CM = 25, MID = [300, 195];
function CompassMode() {
  const [index, setIndex] = useState(0), [radii, setRadii] = useState(START), [checked, setChecked] = useState(false), item = COMPASS[index], { AB } = item, hint = checked ? judgeCompass(item, radii) : null;
  const { count, along, high } = meet(AB, radii), at = ([x, y]) => [MID[0] + (x - AB / 2) * CM, MID[1] - y * CM], A = at([0, 0]), B = at([AB, 0]), line = checked && count === 2, K = at([along, high]), L = at([along, -high]);
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Είναι AB = {AB}{'\u00a0'}cm. Τα κοινά σημεία των δύο κύκλων λέγονται K και L. Διάλεξε τις ακτίνες, ώστε <strong>{units(item.wish)}</strong>.</p>
      <div className={cardClass}>
        <svg viewBox="0 0 600 390" role="img" aria-label={`Τμήμα AB με μήκος ${AB} cm. Κύκλος με κέντρο το A και ακτίνα ${radii[0]} cm και κύκλος με κέντρο το B και ακτίνα ${radii[1]} cm${line ? '. Φαίνεται και η ευθεία KL' : ''}`} className={boardClass}>
          <Line from={A} to={B} strokeWidth="5" className="stroke-foreground" />
          {[A, B].map((c, i) => <circle key={c[0]} cx={c[0]} cy={c[1]} r={radii[i] * CM} fill="none" strokeWidth="4" className={TONES[i][1]} data-ring />)}
          {line && <g><Cut ends={[[K[0], 6], [K[0], 384]]} />{along > 0 && along < AB && <Square at={[K[0], MID[1]]} a={90} b={0} size={16} />}{[K, L].map((p, i) => <g key={p[1]}><Dot at={p} className={`${violet[1]} stroke-background`} /><Label at={[p[0] + 26, p[1] + (i ? 24 : -24)]} className={violet[1]} size={26}>{'KL'[i]}</Label></g>)}</g>}
          <Dot at={A} /><Label at={[A[0] - 24, A[1] + 22]} className={TONES[0][2]} size={28}>A</Label><Dot at={B} /><Label at={[B[0] + 24, B[1] + 22]} className={TONES[1][2]} size={28}>B</Label>
        </svg>
        {['A', 'B'].map((name, i) => <div key={name}><p className="mt-4 text-base font-bold">Κύκλος με κέντρο το {name}: ακτίνα {radii[i]}{'\u00a0'}cm</p><Slider label={`Ακτίνα του κύκλου με κέντρο το ${name}`} step="1 cm" says={`${radii[i]} cm`} value={radii[i]} min={LEAST} max={LARGEST} onChange={next => { setRadii(radii.map((r, j) => (j === i ? next : r))); setChecked(false); }} /></div>)}
      </div>
      <Actions ready onCheck={() => setChecked(true)} next="Άλλο ερώτημα" onNext={() => { setIndex((index + 1) % COMPASS.length); setRadii(START); setChecked(false); }} />
      <Verdict checked={checked} hint={hint && units(hint)}>{units(item.found)}</Verdict>
    </div>
  );
}

const UNIT = 40, on = ([x, y]) => [300 + x * UNIT, 200 - y * UNIT];
function LineMode() {
  const [index, setIndex] = useState(0), item = LINES[index], [step, setStep] = useState(item.start), [answer, setAnswer] = useState(null), [checked, setChecked] = useState(false), hint = checked ? judgeLine(item, answer) : null, right = checked && hint === null;
  const M = placeOn(item, step), points = equalPoints(item), closed = item.path.length > 2, [MA, MB] = [item.A, item.B].map(p => far(M, p)), same = Math.abs(MA - MB) < 1e-6, sign = same ? '=' : MA < MB ? '<' : '>', [p, q] = item.path, end = on(q), lean = Math.sign(q[1] - p[1]);
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed"><strong>Πόσα σημεία {item.name} ισαπέχουν από τα A και B;</strong> Μετακίνησε το M και σύγκρινε τις αποστάσεις.</p>
      <div className={cardClass}>
        <p className="mb-3 text-lg font-bold tabular-nums" data-reading>MA = {show(MA)}{'\u00a0'}cm, MB = {show(MB)}{'\u00a0'}cm, άρα MA {sign} MB</p>
        <svg viewBox="0 0 600 400" role="img" aria-label={`Τα σημεία A και B και το σημείο M ${closed ? 'πάνω στις πλευρές ενός τριγώνου' : 'πάνω στην ευθεία δ'}. MA ${show(MA)} cm, MB ${show(MB)} cm${right ? '. Φαίνεται και η μεσοκάθετος του AB' : ''}`} className={boardClass}>
          {item.path.slice(1).map((to, i) => <Line key={to.join()} from={on(item.path[i])} to={on(to)} strokeWidth="6" className={TONES[1][1]} data-path />)}
          {right && <Cut ends={bisector(item.A, item.B).map(on)} strokeDasharray={points === 'all' ? '14 12' : undefined} />}
          {[item.A, item.B].map((from, i) => <Line key={i} from={on(from)} to={on(M)} strokeWidth="3" strokeDasharray="8 9" className="stroke-foreground" />)}
          {right && points !== 'all' && points.map(c => <Dot key={c.join()} at={on(c)} r={12} className={`${violet[1]} stroke-background`} data-equal />)}
          <Dot at={on(item.A)} /><Label at={[on(item.A)[0] - 26, on(item.A)[1]]}>A</Label><Dot at={on(item.B)} /><Label at={[on(item.B)[0] + 26, on(item.B)[1]]}>B</Label>
          {!closed && <Label at={[end[0] - 26, end[1] + (lean < 0 ? -30 : 30)]} className={TONES[1][2]}>δ</Label>}
          <circle cx={on(M)[0]} cy={on(M)[1]} r="11" fill="none" strokeWidth="5" className="stroke-foreground" /><Label at={[on(M)[0] + 22, on(M)[1] - 26]}>M</Label>
        </svg>
        <p className="mt-4 text-base font-bold">Θέση του M</p>
        <Slider label="Θέση του M" step="ένα βήμα" says={`MA ${show(MA)} cm, MB ${show(MB)} cm`} value={step} min={0} max={steps(item)} onChange={setStep} />
        <p className="mb-2 mt-4 text-base font-bold">Πόσα σημεία ισαπέχουν;</p>
        <Choice label="Πλήθος σημείων" options={HOW_MANY} value={answer} onChange={id => { setAnswer(id); setChecked(false); }} />
      </div>
      <Actions ready={answer !== null} onCheck={() => setChecked(true)} next="Άλλο ερώτημα" onNext={() => { const next = (index + 1) % LINES.length; setIndex(next); setStep(LINES[next].start); setAnswer(null); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>{item.found}</Verdict>
    </div>
  );
}

const EDGE = 52, CELL = 44, node = ([x, y]) => [EDGE + x * CELL, EDGE + (HIGH - y) * CELL], PAIRS = [['A', 'B'], ['B', 'C'], ['A', 'C']];
function ThreeMode() {
  const [index, setIndex] = useState(0), [answer, setAnswer] = useState(null), [checked, setChecked] = useState(false), item = THREE[index], { points } = item, hint = checked ? judgeThree(item, answer) : null, right = checked && hint === null, centre = centreOf(item), placed = answer !== null && answer !== NONE;
  const pick = value => { setAnswer(value); setChecked(false); }, taken = Object.values(points).map(String), W = 2 * EDGE + WIDE * CELL, H = 2 * EDGE + HIGH * CELL;
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Πάτησε σε μια τελεία, για να βάλεις εκεί το σημείο P. Θέλουμε το P να <strong>ισαπέχει από τα A, B και C</strong>. Αν δεν υπάρχει τέτοιο σημείο, πάτησε το κουμπί.</p>
      <div className={cardClass}>
        <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`Πλέγμα με τελείες. ${Object.entries(points).map(([name, [x, y]]) => `Το ${name} είναι στη στήλη ${x + 1}, γραμμή ${y + 1} από κάτω`).join('. ')}`} className={boardClass}>
          <g className="pointer-events-none">
            {Array.from({ length: WIDE + 1 }, (_, x) => <Line key={`x${x}`} from={node([x, 0])} to={node([x, HIGH])} strokeWidth="1" className="stroke-foreground/20" />)}
            {Array.from({ length: HIGH + 1 }, (_, y) => <Line key={`y${y}`} from={node([0, y])} to={node([WIDE, y])} strokeWidth="1" className="stroke-foreground/20" />)}
            {PAIRS.map(([p, q]) => <Line key={p + q} from={node(points[p])} to={node(points[q])} strokeWidth="3" className={TONES[0][1]} />)}
            {right && PAIRS.map(([p, q]) => <Cut key={p + q} ends={bisector(points[p], points[q]).map(node)} strokeWidth="4" />)}
            {right && centre && <circle cx={node(centre)[0]} cy={node(centre)[1]} r={far(centre, points.A) * CELL} fill="none" strokeWidth="4" className={TONES[1][1]} data-ring />}
          </g>
          {Array.from({ length: (WIDE + 1) * (HIGH + 1) }, (_, i) => {
            const p = [i % (WIDE + 1), Math.floor(i / (WIDE + 1))], k = p.join();
            if (taken.includes(k)) return null;
            return <g key={k} role="button" tabIndex={0} aria-pressed={placed && String(answer) === k} aria-label={`Στήλη ${p[0] + 1}, γραμμή ${p[1] + 1}`} data-node={k} className="cursor-pointer focus-visible:outline focus-visible:outline-4 focus-visible:outline-orange-500" onClick={() => pick(p)} onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); pick(p); } }}><rect x={node(p)[0] - CELL / 2} y={node(p)[1] - CELL / 2} width={CELL} height={CELL} className="fill-transparent" /><circle cx={node(p)[0]} cy={node(p)[1]} r="4.5" className="fill-foreground/60" /></g>;
          })}
          <g className="pointer-events-none">
            {Object.entries(points).map(([name, p]) => <g key={name}><Dot at={node(p)} r={11} className="fill-teal-700 stroke-background dark:fill-teal-400" /><Label at={[node(p)[0] - 22, node(p)[1] - 22]} className={TONES[0][2]}>{name}</Label></g>)}
            {placed && <g data-placed><Dot at={node(answer)} r={11} className={`${violet[1]} stroke-background`} /><Label at={[node(answer)[0] + 24, node(answer)[1] - 20]} className={violet[1]}>P</Label></g>}
          </g>
        </svg>
        <button type="button" aria-pressed={answer === NONE} className={`${buttonClass(answer === NONE)} mt-4`} onClick={() => pick(NONE)}>Δεν υπάρχει τέτοιο σημείο</button>
      </div>
      <Actions ready={answer !== null} onCheck={() => setChecked(true)} next="Άλλα σημεία" onNext={() => { setIndex((index + 1) % THREE.length); pick(null); }} />
      <Verdict checked={checked} hint={hint && units(hint)}>{units(item.found)}</Verdict>
    </div>
  );
}

export function PerpendicularBisectorExplorer() {
  const [mode, setMode] = useState(0), Part = [CompassMode, LineMode, ThreeMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο μεσοκαθέτου</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Σχεδίασε μια ευθεία με δύο κύκλους, βρες σημεία που ισαπέχουν από δύο σημεία και ψάξε ένα σημείο που ισαπέχει από τρία.</p>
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
