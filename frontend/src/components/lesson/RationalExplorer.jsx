import { useState } from 'react';
import { TextInput } from './DecimalExplorer';
import { Eq, Frac, buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { rightClass } from './PointsExplorer';
import { EDGE, POINTS, READINGS, TARGETS, judgeAxis, judgePoint, judgeReading, pair, quadrant, valueOf, write } from './rationalModel';
import { parseAmount } from './unitsModel';

const MODES = ['Βάλε στον άξονα', 'Διάβασε τον άξονα', 'Τεταρτημόρια'];
const inside = (n, edge) => Math.min(edge, Math.max(-edge, n)) + 0;
const range = Array.from({ length: 2 * EDGE + 1 }, (_, i) => i - EDGE);
const UNIT = 44, MID = EDGE * UNIT + 34, X = n => MID + n * UNIT, WIDTH = 2 * MID;
const units = n => (n === 1 ? '1 μονάδα' : `${write(n)} μονάδες`);
const Next = ({ onClick, children }) => <button type="button" className={buttonClass(false)} onClick={onClick}>{children}</button>;
const Wrong = ({ children }) => <p className={mistakeClass}><strong>Όχι ακόμη.</strong> {children}</p>;

/** An axis with `labels` under its whole marks; `at` is the mark, in intervals. */
function Axis({ labels, at, quarters, path, onPick, label }) {
  const pick = event => { const box = event.currentTarget.getBoundingClientRect(); onPick(((event.clientX - box.left) * WIDTH / box.width - MID) / UNIT); };
  return (
    <svg viewBox={`0 0 ${WIDTH} 112`} role="img" aria-label={label} onClick={onPick ? pick : undefined} className={`mx-auto block w-full max-w-xl text-foreground ${onPick ? 'cursor-crosshair' : ''}`}>
      <g stroke="currentColor" strokeWidth="2.5"><line x1="6" y1="56" x2={WIDTH - 16} y2="56" />{range.map(n => <line key={n} x1={X(n)} x2={X(n)} y1={n ? 47 : 42} y2={n ? 65 : 70} />)}</g>
      <path d={`M${WIDTH - 4} 56l-13 -6v12z`} fill="currentColor" />
      {quarters && <g stroke="currentColor" strokeOpacity="0.45">{Array.from({ length: 8 * EDGE + 1 }, (_, i) => i / 4 - EDGE).map(n => <line key={n} x1={X(n)} x2={X(n)} y1="51" y2="61" />)}</g>}
      {path && <line className="stroke-orange-600" strokeWidth="6" x1={X(0)} x2={X(at)} y1="56" y2="56" />}
      <g fill="currentColor" fontSize="17" fontWeight="600" textAnchor="middle">{range.map((n, i) => labels[i] && <text key={n} x={X(n)} y="90">{labels[i]}</text>)}<text x={X(0)} y="110" fontWeight="800">O</text></g>
      <circle cx={X(at)} cy="56" r="9" className="fill-teal-700 stroke-white" strokeWidth="2" />
    </svg>
  );
}

function PlaceMode() {
  const [index, setIndex] = useState(0), [at, setAt] = useState(0), [checked, setChecked] = useState(false);
  const target = TARGETS[index], verdict = judgeAxis(target.q, at), far = Math.abs(target.q) / 4, side = target.q < 0 ? 'αριστερά' : 'δεξιά', low = Math.floor(target.q / 4);
  const move = to => { setAt(inside(Math.round(to), 4 * EDGE)); setChecked(false); }, named = target.frac ? <>{target.q < 0 && '−'}<Frac n={target.frac[0]} d={target.frac[1]} /></> : target.text;
  const help = {
    start: 'Το σημάδι είναι ακόμη στο 0. Μετακίνησέ το.',
    side: 'Η απόσταση από το 0 είναι σωστή, αλλά είσαι στην άλλη πλευρά. Κοίταξε το πρόσημο.',
    back: 'Βρήκες σωστά τις ολόκληρες μονάδες, αλλά μετά γύρισες προς το 0. Πρέπει να συνεχίσεις προς την ίδια κατεύθυνση.',
    direction: 'Κοίταξε πρώτα το πρόσημο. Προς ποια πλευρά του 0 πρέπει να πας;',
    distance: 'Η πλευρά είναι σωστή. Μέτρησε ξανά πόσο απέχει ο αριθμός από το 0. Κάθε μικρό διάστημα είναι ένα τέταρτο της μονάδας.',
  }[verdict];
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Βάλε το σημάδι στον αριθμό <Eq>{named}</Eq>. Πάτησε πάνω στον άξονα ή χρησιμοποίησε τα κουμπιά.</p>
      <div className={cardClass}>
        <Axis labels={range.map(write)} at={at / 4} quarters path={checked && verdict === 'right'} onPick={n => move(4 * n)} label={`Άξονας από το −5 ως το 5. Το σημάδι είναι στο ${write(at / 4)}`} />
        <div className="mx-auto mt-3 grid max-w-xl grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Μετακίνηση του σημαδιού">
          {[['1 αριστερά', -4], ['1 δεξιά', 4], ['0,25 αριστερά', -1], ['0,25 δεξιά', 1]].map(([label, step]) => <button type="button" key={label} className={buttonClass(false)} onClick={() => move(at + step)}>{label}</button>)}
        </div>
      </div>
      <div className="flex flex-wrap gap-2"><button type="button" className={buttonClass(true)} onClick={() => setChecked(true)}>Έλεγξε</button><Next onClick={() => { setIndex((index + 1) % TARGETS.length); move(0); }}>Άλλος αριθμός</Next></div>
      <div role="status" aria-live="polite">
        {checked && (verdict === 'right'
          ? <div className={rightClass}><p><strong>Σωστά.</strong> {target.frac && <>Είναι <Eq>{named} = {write(target.q / 4)}</Eq>. </>}Από το 0 πήγες {units(far)} {side}.</p>{target.q % 4 !== 0 && <p>Ο αριθμός είναι ανάμεσα στο {write(low)} και στο {write(low + 1)}.</p>}</div>
          : <Wrong>{help}</Wrong>)}
      </div>
    </div>
  );
}

function ReadMode() {
  const [index, setIndex] = useState(0), [negative, setNegative] = useState(null), [text, setText] = useState(''), [checked, setChecked] = useState(false);
  const reading = READINGS[index], amount = parseAmount(text), ready = amount !== null && negative !== null, verdict = ready && judgeReading(reading, negative, amount), marks = Math.abs(reading.at);
  const edit = setter => value => { setter(value); setChecked(false); };
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Ποια είναι η τετμημένη του σημείου; Κοίταξε πρώτα πόσο αξίζει κάθε διάστημα.</p>
      <div className={cardClass}><Axis labels={range.map(n => (n === 0 ? '0' : n === 1 ? write(reading.step) : ''))} at={reading.at} label={`Άξονας. Το πρώτο σημάδι δεξιά από το 0 είναι ${write(reading.step)}. Το σημείο είναι ${marks} σημάδια ${reading.at < 0 ? 'αριστερά' : 'δεξιά'} από το 0`} /></div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Πρόσημο"><span className="font-bold">Πρόσημο:</span>{[['+ θετικός', false], ['− αρνητικός', true]].map(([label, value]) => <button type="button" key={label} aria-pressed={negative === value} className={buttonClass(negative === value)} onClick={() => edit(setNegative)(value)}>{label}</button>)}</div>
      <TextInput label="Πόσο απέχει από το 0" value={text} onChange={edit(setText)} valid={text === '' || amount !== null} rule="Γράψε φυσικό ή δεκαδικό αριθμό με το πολύ τρία δεκαδικά ψηφία, χωρίς πρόσημο, π.χ. 3 ή 0,75." mode="decimal" />
      <div className="flex flex-wrap gap-2"><button type="button" disabled={!ready} className={`${buttonClass(true)} disabled:opacity-50`} onClick={() => setChecked(true)}>Έλεγξε</button><Next onClick={() => { setIndex((index + 1) % READINGS.length); setNegative(null); setText(''); setChecked(false); }}>Άλλος άξονας</Next></div>
      <div role="status" aria-live="polite">
        {checked && ready && (verdict === 'right'
          ? <p className={rightClass}><strong>Σωστά.</strong> Κάθε διάστημα αξίζει {write(reading.step)}. Το σημείο είναι {marks} διαστήματα {reading.at < 0 ? 'αριστερά' : 'δεξιά'}: <Eq>{marks} · {write(reading.step)} = {write(Math.abs(valueOf(reading)))}</Eq>. Η τετμημένη είναι <Eq>{write(valueOf(reading))}</Eq>.</p>
          : <Wrong>{{ sign: 'Η απόσταση είναι σωστή. Κοίταξε ξανά σε ποια πλευρά του 0 βρίσκεται το σημείο.', marks: `Μέτρησες σωστά ${marks} διαστήματα, αλλά το καθένα δεν αξίζει 1. Κοίταξε τον αριθμό στο πρώτο σημάδι δεξιά από το 0.${negative === reading.at < 0 ? '' : ' Έλεγξε και το πρόσημο.'}`, other: 'Βρες πόσο αξίζει κάθε διάστημα και μέτρησε πόσα διαστήματα είναι από το 0 ως το σημείο.' }[verdict]}</Wrong>)}
      </div>
    </div>
  );
}

const SIDE = 2 * MID, Y = n => MID - n * UNIT, NAMES = [['1ο', 1, 1], ['2ο', -1, 1], ['3ο', -1, -1], ['4ο', 1, -1]];
function FullPlane({ at, solved, onPick, label }) {
  const pick = event => { const box = event.currentTarget.getBoundingClientRect(), k = SIDE / box.width; onPick([((event.clientX - box.left) * k - MID) / UNIT, (MID - (event.clientY - box.top) * k) / UNIT]); };
  return (
    <svg viewBox={`0 0 ${SIDE} ${SIDE}`} role="img" aria-label={label} onClick={pick} className="mx-auto block w-full max-w-md cursor-crosshair text-foreground">
      {solved && quadrant(at) && <rect className="fill-orange-500/15" x={at[0] > 0 ? MID : X(-EDGE)} y={at[1] > 0 ? Y(EDGE) : MID} width={EDGE * UNIT} height={EDGE * UNIT} />}
      <g stroke="currentColor" strokeOpacity="0.18">{range.map(n => <g key={n}><line x1={X(n)} x2={X(n)} y1={Y(EDGE)} y2={Y(-EDGE)} /><line x1={X(-EDGE)} x2={X(EDGE)} y1={Y(n)} y2={Y(n)} /></g>)}</g>
      <g stroke="currentColor" strokeWidth="2.5"><line x1="10" x2={SIDE - 16} y1={MID} y2={MID} /><line x1={MID} x2={MID} y1="16" y2={SIDE - 10} /></g>
      <path d={`M${SIDE - 4} ${MID}l-13 -6v12zM${MID} 4l-6 13h12z`} fill="currentColor" />
      <g fill="currentColor" fontSize="16" fontWeight="600">{range.filter(Boolean).map(n => <g key={n}><text x={X(n)} y={MID + 21} textAnchor="middle">{write(n)}</text><text x={MID - 9} y={Y(n) + 6} textAnchor="end">{write(n)}</text></g>)}<text x={MID - 9} y={MID + 20} textAnchor="end">O</text><text x={SIDE - 10} y={MID - 12} textAnchor="middle" fontStyle="italic">x</text><text x={MID + 15} y="17" fontStyle="italic">y</text></g>
      <g fill="currentColor" fillOpacity="0.55" fontSize="20" fontWeight="800" textAnchor="middle">{NAMES.map(([name, x, y]) => <text key={name} x={X(3.5 * x)} y={Y(4.5 * y) + 7}>{name}</text>)}</g>
      {solved && <g strokeWidth="5" strokeLinecap="round"><line className="stroke-orange-600" x1={MID} x2={X(at[0])} y1={MID} y2={MID} /><line className="stroke-violet-600 dark:stroke-violet-400" x1={X(at[0])} x2={X(at[0])} y1={MID} y2={Y(at[1])} /></g>}
      <circle cx={X(at[0])} cy={Y(at[1])} r="9" className="fill-teal-700 stroke-white" strokeWidth="2" />
    </svg>
  );
}

function QuadrantMode() {
  const [index, setIndex] = useState(0), [at, setAt] = useState([0, 0]), [checked, setChecked] = useState(false), target = POINTS[index], verdict = judgePoint(target, at), part = quadrant(target), [x, y] = target;
  const move = to => { setAt(to.map(n => inside(Math.round(n), EDGE))); setChecked(false); };
  const across = `${units(Math.abs(x))} ${x > 0 ? 'δεξιά' : 'αριστερά'}`, up = `${units(Math.abs(y))} ${y > 0 ? 'πάνω' : 'κάτω'}`;
  const help = {
    start: 'Το σημάδι είναι ακόμη στο O. Μετακίνησέ το.',
    swapped: 'Αντάλλαξες τις δύο συντεταγμένες. Ο πρώτος αριθμός δείχνει πόσο δεξιά ή αριστερά πηγαίνω.',
    signX: 'Η τεταγμένη είναι σωστή. Κοίταξε ξανά το πρόσημο της τετμημένης.',
    signY: 'Η τετμημένη είναι σωστή. Κοίταξε ξανά το πρόσημο της τεταγμένης.',
    signs: 'Οι αποστάσεις από τους άξονες είναι σωστές, αλλά πήγες σε λάθος πλευρά και στους δύο άξονες.',
    first: 'Η τεταγμένη είναι σωστή. Μέτρησε ξανά πόσο δεξιά ή αριστερά πήγες.',
    second: 'Η τετμημένη είναι σωστή. Μέτρησε ξανά πόσο πάνω ή κάτω πήγες.',
    both: 'Ξεκίνα πάλι από το O. Πήγαινε πρώτα δεξιά ή αριστερά και μετά πάνω ή κάτω.',
  }[verdict];
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Βάλε το σημάδι στο σημείο <Eq>{pair(target)}</Eq>. Πάτησε πάνω στο σχέδιο ή χρησιμοποίησε τα κουμπιά. Σε ποιο τεταρτημόριο ή σε ποιον άξονα θα βρεθείς;</p>
      <div className={cardClass}>
        <FullPlane at={at} solved={checked && verdict === 'right'} onPick={move} label={`Δύο άξονες από το −5 ως το 5. Το σημάδι είναι στο ${pair(at)}`} />
        <div className="mx-auto mt-3 grid max-w-md grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Μετακίνηση κατά 1 μονάδα">
          {[['Αριστερά', -1, 0], ['Δεξιά', 1, 0], ['Κάτω', 0, -1], ['Πάνω', 0, 1]].map(([label, dx, dy]) => <button type="button" key={label} className={buttonClass(false)} onClick={() => move([at[0] + dx, at[1] + dy])}>{label}</button>)}
        </div>
      </div>
      <div className="flex flex-wrap gap-2"><button type="button" className={buttonClass(true)} onClick={() => setChecked(true)}>Έλεγξε</button><Next onClick={() => { setIndex((index + 1) % POINTS.length); move([0, 0]); }}>Άλλο σημείο</Next></div>
      <div role="status" aria-live="polite">
        {checked && (verdict === 'right'
          ? <div className={rightClass}>
            <p><strong>Σωστά.</strong> {x === 0 ? `Από το O δεν πήγες ούτε δεξιά ούτε αριστερά. Πήγες ${up}.` : y === 0 ? `Από το O πήγες ${across}. Δεν πήγες ούτε πάνω ούτε κάτω.` : `Από το O πήγες ${across} και ${up}.`}</p>
            <p>{part ? <>Τα πρόσημα είναι ({x > 0 ? '+' : '−'}, {y > 0 ? '+' : '−'}), άρα το σημείο είναι στο <strong>{part}ο τεταρτημόριο</strong>.</> : <>{x ? 'Η τεταγμένη είναι 0, άρα το σημείο είναι πάνω στον οριζόντιο άξονα.' : 'Η τετμημένη είναι 0, άρα το σημείο είναι πάνω στον κατακόρυφο άξονα.'} Δεν ανήκει σε κανένα τεταρτημόριο.</>}</p>
          </div>
          : <Wrong>{help}</Wrong>)}
      </div>
    </div>
  );
}

export function RationalExplorer() {
  const [mode, setMode] = useState(0), Part = [PlaceMode, ReadMode, QuadrantMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο ρητών αριθμών</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Βάλε θετικούς και αρνητικούς αριθμούς στον άξονα, διάβασε άξονες με διαφορετικές μονάδες και βρες σημεία σε όλο το επίπεδο.</p>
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
