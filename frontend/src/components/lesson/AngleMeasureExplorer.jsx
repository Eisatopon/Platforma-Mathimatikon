import { useState } from 'react';
import { Choice } from './AnglesExplorer';
import { buttonClass, cardClass } from './FractionExplorer';
import { Actions, Verdict } from './LinesExplorer';
import { Slider } from './MeasureExplorer';
import { BISECT, MEASURES, PAIRS, RELATIONS, TURN, explain, goal, judgeBisector, judgeMeasure, judgePair, range, rays, readings, relation, size } from './angleMeasureModel';

const MODES = ['Μέτρησε', 'Ποια είναι μεγαλύτερη;', 'Βρες τη διχοτόμο'];
const boardClass = 'mx-auto block w-full max-w-xl overflow-hidden rounded-lg bg-background text-foreground';
/** The point at distance r from (cx, cy) in the direction of `angle` degrees. */
const polar = (cx, cy, r, angle) => [cx + r * Math.cos((angle * Math.PI) / 180), cy - r * Math.sin((angle * Math.PI) / 180)];
const arc = (cx, cy, r, from, to) => { const p = polar(cx, cy, r, from), q = polar(cx, cy, r, to); return `M${p[0]} ${p[1]}A${r} ${r} 0 0 0 ${q[0]} ${q[1]}`; };
const Ray = ({ cx, cy, r, angle, ...rest }) => { const q = polar(cx, cy, r, angle); return <line x1={cx} y1={cy} x2={q[0]} y2={q[1]} strokeLinecap="round" {...rest} />; };
const Name = ({ cx, cy, r, angle, children, className = 'fill-orange-700 dark:fill-orange-400', size: font = 30 }) => { const q = polar(cx, cy, r, angle); return <text x={q[0]} y={q[1] + font * 0.36} textAnchor="middle" fontSize={font} fontWeight="800" className={`${className} stroke-background`} strokeWidth="7" strokeLinejoin="round" paintOrder="stroke">{children}</text>; };

const O = [300, 300], R = 250;
function Protractor({ turn }) {
  return (
    <g transform={`rotate(${-turn} ${O[0]} ${O[1]})`} data-protractor={turn}>
      <path d={`M${O[0] + R} ${O[1] + 16}V${O[1]}A${R} ${R} 0 0 0 ${O[0] - R} ${O[1]}V${O[1] + 16}Z`} className="fill-amber-100/80 stroke-amber-700 dark:fill-amber-950/80 dark:stroke-amber-500" strokeWidth="2.5" />
      <line x1={O[0] - R} x2={O[0] + R} y1={O[1]} y2={O[1]} stroke="currentColor" strokeWidth="1.5" />
      {[...Array(37)].map((_, i) => { const v = i * 5, p = polar(...O, R, v), q = polar(...O, R - (v % 10 ? 10 : 20), v); return <line key={v} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="currentColor" strokeWidth={v % 10 ? 1.5 : 3} />; })}
    </g>
  );
}

/** The numbers are drawn after the sides of the angle, so that a side never hides them. */
function Numbers({ turn }) {
  return (
    <g transform={`rotate(${-turn} ${O[0]} ${O[1]})`}>
      {[...Array(10)].map((_, i) => i * 20).flatMap(v => [[v, 146, 'fill-teal-800 dark:fill-teal-300'], [180 - v, 200, 'fill-foreground']].map(([n, r, className]) => { const end = v % 180 === 0, p = polar(...O, r, v); return <text key={`${v}-${r}`} x={p[0]} y={p[1] - (end ? 9 : 0)} transform={end ? undefined : `rotate(${90 - v} ${p[0]} ${p[1]})`} dy={end ? 0 : 8} textAnchor="middle" fontSize="25" fontWeight="700" strokeWidth="6" strokeLinejoin="round" paintOrder="stroke" className={`${className} stroke-amber-100 dark:stroke-amber-950`}>{n}</text>; }))}
    </g>
  );
}

function MeasureMode() {
  const [index, setIndex] = useState(0), [turn, setTurn] = useState(0), [text, setText] = useState(''), [checked, setChecked] = useState(false), item = MEASURES[index], hint = checked ? judgeMeasure(item, turn, text) : null;
  const says = [['A', item.a], ['B', item.b]].map(([name, d]) => { const r = readings(d, turn); return r ? `η O${name} περνά από το ${r[0]} της μέσα και το ${r[1]} της έξω κλίμακας` : `η O${name} είναι έξω από την κλίμακα`; }).join(', ');
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">{item.fixed ? 'Τώρα το μοιρογνωμόνιο δεν στρίβει.' : 'Στρίψε το μοιρογνωμόνιο, αν θέλεις.'} <strong>Πόσες μοίρες είναι η γωνία AOB;</strong></p>
      <div className={cardClass}>
        <p className="mb-3 text-base">Από τη μία γραμμή ως την επόμενη είναι 5 μοίρες.</p>
        <svg viewBox="0 0 600 440" role="img" aria-label={`Μοιρογνωμόνιο με κέντρο το O: ${says}`} className={boardClass}>
          <Protractor turn={turn} />
          {[item.a, item.b].map(d => <Ray key={d} cx={O[0]} cy={O[1]} r={264} angle={d} strokeWidth="5" className="stroke-orange-600" data-side />)}
          <Numbers turn={turn} />
          {checked && hint === null && <path d={arc(...O, 60, item.a, item.b)} fill="none" strokeWidth="6" className="stroke-violet-600 dark:stroke-violet-400" data-arc />}
          <circle cx={O[0]} cy={O[1]} r="8" className="fill-orange-700" />
          <Name cx={O[0]} cy={O[1]} r={42} angle={270}>O</Name><Name cx={O[0]} cy={O[1]} r={282} angle={item.a}>A</Name><Name cx={O[0]} cy={O[1]} r={282} angle={item.b}>B</Name>
        </svg>
        {!item.fixed && <Slider label="Στρίψιμο του μοιρογνωμονίου" step="5 μοίρες" says={turn === 0 ? 'Στην αρχική θέση' : `${Math.abs(turn)} μοίρες προς τα ${turn > 0 ? 'αριστερά' : 'δεξιά'}`} value={-turn / TURN.step} min={-TURN.max / TURN.step} max={-TURN.min / TURN.step} onChange={value => { setTurn(value === 0 ? 0 : -value * TURN.step); setChecked(false); }} />}
      </div>
      <label className="flex flex-wrap items-center gap-2 text-lg font-bold">Γωνία AOB =<input type="text" inputMode="numeric" aria-label="Μέτρο της γωνίας AOB σε μοίρες" value={text} onChange={event => { setText(event.target.value); setChecked(false); }} className="h-11 w-24 rounded-lg border border-input bg-background px-3 text-center text-lg" />°</label>
      <Actions ready={text.trim() !== ''} onCheck={() => setChecked(true)} next="Άλλη γωνία" onNext={() => { setIndex((index + 1) % MEASURES.length); setTurn(0); setText(''); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>{explain(item, turn)}</Verdict>
    </div>
  );
}

const HOMES = { first: [40, 250], second: [350, 250], over: [240, 260] }, TONES = { first: ['stroke-teal-600 dark:stroke-teal-400', 'fill-teal-800 dark:fill-teal-300'], second: ['stroke-orange-600', 'fill-orange-700 dark:fill-orange-400'] };
function CompareMode() {
  const [index, setIndex] = useState(0), [over, setOver] = useState(false), [answer, setAnswer] = useState(null), [checked, setChecked] = useState(false), pair = PAIRS[index];
  const draw = name => { const angle = pair[name], wide = angle.size > 90, [cx, cy] = over ? HOMES.over : [HOMES[name][0] + (wide ? (name === 'first' ? 90 : 50) : 0), HOMES[name][1]], at = over ? pair.second.at : angle.at, U = over ? 44 : 34, r = angle.side * U, bold = name === 'second' ? 9 : 5; return <g key={name} data-angle={name}>{[at, at + angle.size].map(d => <Ray key={d} cx={cx} cy={cy} r={r} angle={d} strokeWidth={over ? bold : 6} strokeDasharray={over && name === 'first' ? '13 10' : undefined} className={TONES[name][0]} />)}<path d={arc(cx, cy, over ? (name === 'first' ? 52 : 78) : 46, at, at + angle.size)} fill="none" strokeWidth="4" className={TONES[name][0]} />{!over && <text x={cx} y={cy + 34} textAnchor="middle" fontSize="28" fontWeight="800" className={TONES[name][1]}>{name === 'first' ? '1' : '2'}</text>}</g>; };
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Βάλε τη γωνία 1 πάνω στη γωνία 2. <strong>Ποια γωνία είναι μεγαλύτερη;</strong></p>
      <div className={cardClass}>
        <svg viewBox="0 0 600 300" role="img" aria-label={over ? { first: 'Η δεύτερη πλευρά της γωνίας 2 πέφτει στο εσωτερικό της γωνίας 1', second: 'Η δεύτερη πλευρά της γωνίας 1 πέφτει στο εσωτερικό της γωνίας 2', equal: 'Οι πλευρές των δύο γωνιών πέφτουν στις ίδιες ημιευθείες' }[relation(pair)] : 'Η γωνία 1 αριστερά και η γωνία 2 δεξιά, με πλευρές διαφορετικού μήκους'} className={boardClass} data-over={over}>{['second', 'first'].map(draw)}</svg>
        <div className="mt-3 flex justify-center"><button type="button" aria-pressed={over} className={buttonClass(over)} onClick={() => { setOver(!over); setChecked(false); }}>{over ? 'Φέρε την 1 πίσω' : 'Βάλε την 1 πάνω στη 2'}</button></div>
        {over && <p className="mt-3 text-sm text-muted-foreground">Η γωνία 1 φαίνεται με διακεκομμένες γραμμές. Συμπίπτουν οι κορυφές και μία πλευρά.</p>}
      </div>
      <Choice label="Απάντηση" options={RELATIONS} value={answer} onChange={id => { setAnswer(id); setChecked(false); }} />
      <Actions ready={answer !== null && over} onCheck={() => setChecked(true)} next="Άλλο ζευγάρι" onNext={() => { setIndex((index + 1) % PAIRS.length); setOver(false); setAnswer(null); setChecked(false); }} />
      <Verdict checked={checked && over} hint={answer && judgePair(pair, answer)}>{relation(pair) === 'equal' ? 'Οι δεύτερες πλευρές πέφτουν στην ίδια ημιευθεία. Οι γωνίες είναι ίσες, παρόλο που οι πλευρές τους σχεδιάστηκαν με διαφορετικό μήκος.' : `Η δεύτερη πλευρά της γωνίας ${relation(pair) === 'first' ? 2 : 1} πέφτει στο εσωτερικό της γωνίας ${relation(pair) === 'first' ? 1 : 2}.`}</Verdict>
    </div>
  );
}

const C = [300, 280], SIDE = 220;
function BisectorMode() {
  const [index, setIndex] = useState(0), [value, setValue] = useState(BISECT[0].start), [checked, setChecked] = useState(false), item = BISECT[index], { a, k, b } = rays(item, value), [min, max] = range(item), hint = checked ? judgeBisector(item, value) : null, right = checked && hint === null, moving = item.k === undefined ? 'OK' : 'OB', known = goal(item) - (item.k ?? a);
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">{item.k === undefined ? <>Στρίψε την ημιευθεία OK, ώστε <strong>να γίνει διχοτόμος της γωνίας AOB</strong>, που είναι {size(item)}°.</> : <>Η γωνία AOK είναι {item.k - a}°. Στρίψε την ημιευθεία OB, ώστε <strong>η OK να γίνει διχοτόμος της γωνίας AOB</strong>.</>}</p>
      <div className={cardClass}>
        <svg viewBox="0 0 600 330" role="img" aria-label="Μια γωνία AOB και μια ημιευθεία OK στο εσωτερικό της" className={boardClass}>
          {checked && !right && 2 * k - a !== b && <Ray cx={C[0]} cy={C[1]} r={SIDE} angle={2 * k - a} strokeWidth="4" strokeDasharray="4 11" className="stroke-orange-600" data-fold />}
          {[['A', a], ['B', b]].map(([name, d]) => <g key={name}><Ray cx={C[0]} cy={C[1]} r={SIDE} angle={d} strokeWidth="6" className="stroke-orange-600" /><Name cx={C[0]} cy={C[1]} r={SIDE + 26} angle={d}>{name}</Name></g>)}
          <Ray cx={C[0]} cy={C[1]} r={SIDE} angle={k} strokeWidth="5" className="stroke-violet-600 dark:stroke-violet-400" data-ray={k} /><Name cx={C[0]} cy={C[1]} r={SIDE + 26} angle={k} className="fill-violet-700 dark:fill-violet-400">K</Name>
          <path d={arc(...C, 62, a, k)} fill="none" strokeWidth="4" className="stroke-foreground" /><path d={arc(...C, right ? 62 : 78, k, b)} fill="none" strokeWidth="4" className="stroke-foreground" />
          {right && [[a, k], [k, b]].map(([p, q]) => { const m = polar(...C, 53, (p + q) / 2), n = polar(...C, 71, (p + q) / 2); return <line key={p} x1={m[0]} y1={m[1]} x2={n[0]} y2={n[1]} strokeWidth="4" className="stroke-foreground" data-mark />; })}
          <circle cx={C[0]} cy={C[1]} r="8" className="fill-orange-700" /><Name cx={C[0]} cy={C[1]} r={30} angle={270}>O</Name>
        </svg>
        <Slider label={`Θέση της ${moving}`} step="1 μοίρα" says={moving === 'OK' ? `Η OK απέχει ${k - a} μοίρες από την OA` : `Η OB απέχει ${b - k} μοίρες από την OK`} value={-value} min={-max} max={-min} onChange={next => { setValue(-next); setChecked(false); }} />
      </div>
      <Actions ready onCheck={() => setChecked(true)} next="Άλλο ερώτημα" onNext={() => { const next = (index + 1) % BISECT.length; setIndex(next); setValue(BISECT[next].start); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>{`Οι γωνίες AOK και KOB είναι ${known}° η καθεμία. Μαζί κάνουν τη γωνία AOB, που είναι ${2 * known}°. Αν διπλώσω το χαρτί κατά μήκος της OK, η OA πέφτει πάνω στην OB.`}</Verdict>
    </div>
  );
}

export function AngleMeasureExplorer() {
  const [mode, setMode] = useState(0), Part = [MeasureMode, CompareMode, BisectorMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο μέτρησης γωνιών</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Μέτρησε γωνίες με το μοιρογνωμόνιο, σύγκρινε δύο γωνίες βάζοντας τη μία πάνω στην άλλη και βρες τη διχοτόμο.</p>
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
