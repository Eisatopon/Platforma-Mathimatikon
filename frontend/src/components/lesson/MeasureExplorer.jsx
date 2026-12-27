import { useState } from 'react';
import { buttonClass, cardClass } from './FractionExplorer';
import { Actions, Board, Stroke, Verdict, X, Y } from './LinesExplorer';
import { COMPARE, LANDS, LENGTHS, MIDDLES, RULER, hinge, judgeCompare, judgeLength, judgeMiddle, landing, placeOf, reach, relation, show } from './measureModel';

const MODES = ['Μέτρησε', 'Ποιο είναι μεγαλύτερο;', 'Βρες το μέσο'];
const boardClass = 'mx-auto block w-full max-w-xl overflow-hidden rounded-lg bg-background text-foreground';

/** The marks of a ruler from `from` to `to` millimetres. `zero` is the place of the 0 and `mm` the width of one millimetre. */
function Ruler({ zero, mm, from = 0, to = RULER, top, height, font }) {
  const at = v => zero + v * mm, edge = mm * 3, marks = [...Array(to - from + 1)].map((_, i) => from + i), left = at(from) - edge, right = at(to) + edge, bottom = top + height;
  return (
    <g>
      <path d={from ? `M${left} ${top}H${right}V${bottom}H${left - 6}L${left + 5} ${top + height * 0.75}L${left - 8} ${top + height * 0.5}L${left + 4} ${top + height * 0.25}Z` : `M${left} ${top}H${right}V${bottom}H${left}Z`} className="fill-amber-100 stroke-amber-700 dark:fill-amber-950 dark:stroke-amber-500" strokeWidth="2.5" strokeLinejoin="round" />
      {marks.map(v => <line key={v} x1={at(v)} x2={at(v)} y1={top} y2={top + height * (v % 10 === 0 ? 0.45 : v % 5 === 0 ? 0.32 : 0.2)} stroke="currentColor" strokeWidth={v % 10 === 0 ? 3 : 1.5} />)}
      {marks.filter(v => v % 10 === 0).map(v => <text key={v} x={at(v)} y={bottom - height * 0.13} textAnchor="middle" fontSize={font} fontWeight="700" fill="currentColor">{v / 10}</text>)}
    </g>
  );
}

export const Slider = ({ label, says, step = '1 χιλιοστό', value, min, max, onChange }) => (
  <div className="mt-4 flex items-center gap-2">
    <button type="button" aria-label={`${label}: ${step} πίσω`} disabled={value <= min} className={`${buttonClass(false)} min-w-11 disabled:opacity-50`} onClick={() => onChange(value - 1)}>−</button>
    <input type="range" aria-label={label} aria-valuetext={says} min={min} max={max} step="1" value={value} onChange={event => onChange(Number(event.target.value))} className="h-11 min-w-0 flex-1 accent-teal-700" />
    <button type="button" aria-label={`${label}: ${step} μπροστά`} disabled={value >= max} className={`${buttonClass(false)} min-w-11 disabled:opacity-50`} onClick={() => onChange(value + 1)}>+</button>
  </div>
);

const CM = 50, START = 190;
/** One end of the segment, enlarged so that the millimetres can be counted. */
function Zoom({ name, reading, from, side }) {
  return (
    <figure className="min-w-0">
      <svg viewBox="0 0 280 170" role="img" aria-label={`Μεγέθυνση: το ${name} στην ένδειξη ${show(reading)}`} className={boardClass}>
        <Ruler zero={140 - reading * 18} mm={18} from={from} top={70} height={92} font="34" />
        <line x1="140" x2={140 + side * 200} y1="60" y2="60" strokeWidth="9" className="stroke-orange-600" />
        <line x1="140" x2="140" y1="42" y2="98" strokeWidth="4" className="stroke-orange-600" />
        <text x="140" y="32" textAnchor="middle" fontSize="34" fontWeight="800" className="fill-orange-700 dark:fill-orange-400">{name}</text>
      </svg>
      <figcaption className="mt-1 text-center text-sm text-muted-foreground">Μεγέθυνση στο {name}</figcaption>
    </figure>
  );
}

function MeasureMode() {
  const [index, setIndex] = useState(0), item = LENGTHS[index], [reading, setReading] = useState(item.start), [text, setText] = useState(''), [checked, setChecked] = useState(false);
  const { length, from } = item, [min, max] = reach(item), end = START + (length / 10) * CM, hint = checked ? judgeLength(item, reading, text) : null;
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">{from ? <>Ο χάρακας έσπασε και δεν έχει το 0. <strong>Πόσα εκατοστά είναι το AB;</strong></> : <>Μετακίνησε τον χάρακα όπως θέλεις. <strong>Πόσα εκατοστά είναι το AB;</strong></>}</p>
      <div className={cardClass}>
        <svg viewBox="0 0 600 170" role="img" aria-label={`Το τμήμα AB πάνω σε έναν χάρακα${from ? ' που αρχίζει από το 3' : ''}`} className={boardClass}>
          <Ruler zero={START - (reading / 10) * CM} mm={CM / 10} from={from} top={74} height={80} font="26" />
          <line x1={START} x2={end} y1="66" y2="66" strokeWidth="7" className="stroke-orange-600" data-segment />
          {[['A', START], ['B', end]].map(([name, x]) => <g key={name}><line x1={x} x2={x} y1="52" y2="80" strokeWidth="4" className="stroke-orange-600" /><text x={x} y="40" textAnchor="middle" fontSize="30" fontWeight="800" className="fill-orange-700 dark:fill-orange-400">{name}</text></g>)}
        </svg>
        <Slider label="Θέση του χάρακα" says={`Το A στην ένδειξη ${show(reading)}`} value={min + max - reading} min={min} max={max} onChange={value => { setReading(min + max - value); setChecked(false); }} />
        <div className="mt-4 grid grid-cols-2 gap-3"><Zoom name="A" reading={reading} from={from} side={1} /><Zoom name="B" reading={reading + length} from={from} side={-1} /></div>
      </div>
      <label className="flex flex-wrap items-center gap-2 text-lg font-bold">AB =<input type="text" inputMode="decimal" aria-label="Μήκος του AB σε εκατοστά" value={text} onChange={event => { setText(event.target.value); setChecked(false); }} className="h-11 w-24 rounded-lg border border-input bg-background px-3 text-center text-lg" />cm</label>
      <Actions ready={text.trim() !== ''} onCheck={() => setChecked(true)} next="Άλλο τμήμα" onNext={() => { const next = (index + 1) % LENGTHS.length; setIndex(next); setReading(LENGTHS[next].start); setText(''); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>{reading ? `Η διαφορά των ενδείξεων είναι ${show(reading + length)} − ${show(reading)} = ${show(length)}, άρα AB = ${show(length)} cm.` : `Το A είναι στο 0 και το B στο ${show(length)}, άρα AB = ${show(length)} cm.`}</Verdict>
    </div>
  );
}

/** Two small lines at each end of a segment. They change how long it looks, not how long it is. */
function Fins({ ends: [p, q], way }) {
  return [[p, 1], [q, -1]].flatMap(([at, s]) => [1, -1].map(v => <Stroke key={`${s}${v}`} from={at} to={[at[0] + s * way * 0.8, at[1] + v * 0.7]} strokeWidth="5" className="stroke-orange-600" />));
}

function Compass({ from, to }) {
  const top = hinge(from, to);
  return <g className="stroke-violet-600 dark:stroke-violet-400" data-compass><Stroke from={from} to={top} strokeWidth="5" /><Stroke from={to} to={top} strokeWidth="5" /><circle cx={X(top[0])} cy={Y(top[1])} r="9" className="fill-violet-600 dark:fill-violet-400" /></g>;
}

const SIGNS = { less: 'AB < KM', equal: 'AB = KM', more: 'AB > KM' };
function CompareMode() {
  const [index, setIndex] = useState(0), pair = COMPARE[index], [open, setOpen] = useState(false), [carried, setCarried] = useState(false), [answer, setAnswer] = useState(null), [checked, setChecked] = useState(false);
  const { AB, KM, labels, fins } = pair, end = landing(pair), kind = relation(pair), step = carried ? 'Ο διαβήτης έχει το ίδιο άνοιγμα. Η μία άκρη του είναι στο K. Πού έπεσε η άλλη;' : open ? 'Οι άκρες του διαβήτη πατούν στα A και B. Τώρα μετάφερέ τον στο KM.' : 'Ποιο σου φαίνεται μεγαλύτερο; Έλεγξέ το με τον διαβήτη.';
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Σύγκρινε τα τμήματα <strong>AB</strong> και <strong>KM</strong> χωρίς χάρακα.</p>
      <div className={cardClass}>
        <p className="mb-3 text-base" data-step>{step}</p>
        <Board points={{ A: AB[0], B: AB[1], K: KM[0], M: KM[1] }} labels={labels} chosen={[]} label={`Τα ευθύγραμμα τμήματα AB και KM${carried ? `. Η άκρη του διαβήτη έπεσε ${LANDS[kind]}` : ''}`}>
          <Stroke from={AB[0]} to={AB[1]} strokeWidth="6" className="stroke-orange-600" /><Stroke from={KM[0]} to={KM[1]} strokeWidth="6" className="stroke-orange-600" />
          {fins && <><Fins ends={AB} way={fins.AB} /><Fins ends={KM} way={fins.KM} /></>}
          {carried && kind === 'more' && <Stroke from={KM[1]} to={end} strokeWidth="4" strokeDasharray="6 9" className="stroke-orange-600" />}
          {open && !carried && <Compass from={AB[0]} to={AB[1]} />}
          {carried && <><Compass from={KM[0]} to={end} /><circle cx={X(end[0])} cy={Y(end[1])} r="15" fill="none" strokeWidth="4" className="stroke-violet-600 dark:stroke-violet-400" data-landing={kind} /></>}
        </Board>
        <div className="mt-3 flex flex-wrap justify-center gap-2" role="group" aria-label="Κινήσεις του διαβήτη">
          <button type="button" aria-pressed={open && !carried} className={buttonClass(open && !carried)} onClick={() => { setOpen(true); setCarried(false); setChecked(false); }}>Άνοιξε τον διαβήτη στο AB</button>
          <button type="button" disabled={!open} aria-pressed={carried} className={`${buttonClass(carried)} disabled:opacity-50`} onClick={() => { setCarried(true); setChecked(false); }}>Μετάφερέ τον στο KM</button>
        </div>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Απάντηση">{Object.entries(SIGNS).map(([id, label]) => <button type="button" key={id} aria-pressed={answer === id} className={buttonClass(answer === id)} onClick={() => { setAnswer(id); setChecked(false); }}>{label}</button>)}</div>
      <Actions ready={answer !== null} onCheck={() => setChecked(true)} next="Άλλο ζευγάρι" onNext={() => { setIndex((index + 1) % COMPARE.length); setOpen(false); setCarried(false); setAnswer(null); setChecked(false); }} />
      <Verdict checked={checked} hint={checked ? judgeCompare(pair, answer, carried) : null}>Η άκρη του διαβήτη έπεσε {LANDS[kind]}, άρα {SIGNS[kind]}.</Verdict>
    </div>
  );
}

const Tick = ({ x }) => <line x1={x - 5} x2={x + 5} y1="78" y2="54" strokeWidth="4" className="stroke-violet-600 dark:stroke-violet-400" data-tick />;
function MiddleMode() {
  const [index, setIndex] = useState(0), task = MIDDLES[index], { find } = task, first = (find === 'M' ? task.A : task.M) + 1, last = find === 'M' ? task.B - 1 : 110, [at, setAt] = useState(first + 9), [checked, setChecked] = useState(false);
  const spots = { A: task.A, M: task.M, B: task.B, [find]: at }, x = v => 25 + v * 5, hint = checked ? judgeMiddle(task, at) : null, right = checked && hint === null, half = placeOf(MIDDLES[index]) - (find === 'M' ? task.A : task.M);
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">{find === 'M' ? <>Μετακίνησε το M, ώστε να γίνει <strong>το μέσο του AB</strong>.</> : <>Μετακίνησε το B, ώστε <strong>το M να γίνει το μέσο του AB</strong>.</>}</p>
      <div className={cardClass}>
        <p className="mb-3 text-base" data-step>{Object.entries(spots).filter(([name]) => name !== find).map(([name, v]) => `Το ${name} είναι στο ${show(v)}.`).join(' ')} Τώρα το {find} είναι στο <strong>{show(at)}</strong>.</p>
        <svg viewBox="0 0 600 170" role="img" aria-label="Ευθύγραμμο τμήμα AB πάνω σε χάρακα, με το σημείο M" className={boardClass}>
          <Ruler zero={25} mm={5} to={110} top={82} height={76} font="26" />
          <line x1={x(spots.A)} x2={x(Math.max(spots.B, spots.M))} y1="66" y2="66" strokeWidth="6" className="stroke-orange-600" />
          {right && <><Tick x={(x(spots.A) + x(spots.M)) / 2} /><Tick x={(x(spots.M) + x(spots.B)) / 2} /></>}
          {Object.entries(spots).map(([name, v]) => <g key={name} className={name === find ? 'fill-violet-700 stroke-violet-700 dark:fill-violet-400 dark:stroke-violet-400' : 'fill-teal-700 stroke-teal-700 dark:fill-teal-400 dark:stroke-teal-400'}><line x1={x(v)} x2={x(v)} y1="66" y2="92" strokeWidth="3" /><circle cx={x(v)} cy="66" r="9" /><text x={x(v)} y="40" textAnchor="middle" fontSize="30" fontWeight="800" stroke="none">{name}</text></g>)}
        </svg>
        <Slider label={`Θέση του ${find}`} says={`Ένδειξη ${show(at)}`} value={at} min={first} max={last} onChange={value => { setAt(value); setChecked(false); }} />
      </div>
      <Actions ready onCheck={() => setChecked(true)} next="Άλλο ερώτημα" onNext={() => { const next = (index + 1) % MIDDLES.length, { A, M, find: wanted } = MIDDLES[next]; setIndex(next); setAt((wanted === 'M' ? A : M) + 10); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>Είναι AM = MB = {show(half)} cm και το M βρίσκεται πάνω στο τμήμα AB.</Verdict>
    </div>
  );
}

export function MeasureExplorer() {
  const [mode, setMode] = useState(0), Part = [MeasureMode, CompareMode, MiddleMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο μέτρησης</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Μέτρησε με χάρακα, σύγκρινε δύο τμήματα με διαβήτη και βρες το μέσο ενός τμήματος. Το σχέδιο μεγαλώνει ή μικραίνει με την οθόνη, γι’ αυτό μέτρα με τον χάρακα του εργαστηρίου.</p>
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
