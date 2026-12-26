import { useState } from 'react';
import { Eq, Slider, buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { rightClass } from './PointsExplorer';
import { COUNTERS, PYRAMIDS, bricks, judgePyramid, pairsOf, parseTenths, rule, steps, sumText } from './additionModel';
import { write } from './rationalModel';

const MODES = ['Κίνηση στον άξονα', 'Μάρκες', 'Πυραμίδα'];
const EDGE = 12, UNIT = 24, MID = EDGE * UNIT + 22, WIDTH = 2 * MID, place = n => MID + n * UNIT, X = place, MARKS = Array.from({ length: 2 * EDGE + 1 }, (_, i) => i - EDGE);
const Wrong = ({ children }) => <p className={mistakeClass}><strong>Όχι ακόμη.</strong> {children}</p>;

export function Move({ from, to, y, className, x: X = place }) {
  if (from === to) return null;
  const side = Math.sign(to - from), tip = X(to);
  return <g className={className}><line x1={X(from)} x2={tip - side * 9} y1={y} y2={y} strokeWidth="5" stroke="currentColor" /><path d={`M${tip} ${y}l${-side * 13} -7v14z`} fill="currentColor" /><line x1={X(from)} x2={X(from)} y1={y - 8} y2={y + 8} strokeWidth="3" stroke="currentColor" /></g>;
}

function AxisMode() {
  const [a, setA] = useState(-6), [b, setB] = useState(4), [guess, setGuess] = useState(null), sum = a + b, right = guess === Math.sign(sum);
  const change = setter => value => { setter(value); setGuess(null); };
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2"><Slider label="Πρώτος αριθμός" value={a} onChange={change(setA)} min={-6} max={6} /><Slider label="Δεύτερος αριθμός" value={b} onChange={change(setB)} min={-6} max={6} /></div>
      <p className="text-center text-3xl font-black">{sumText(a, b)}</p>
      <p className="text-lg leading-relaxed">Τι θα είναι το άθροισμα; Κάνε πρώτα μια πρόβλεψη.</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Πρόβλεψη">{[['Αρνητικό', -1], ['Μηδέν', 0], ['Θετικό', 1]].map(([label, value]) => <button type="button" key={label} aria-pressed={guess === value} className={buttonClass(guess === value)} onClick={() => setGuess(value)}>{label}</button>)}</div>
      <div role="status" aria-live="polite">
        {guess !== null && (
          <div className="space-y-4">
            <div className={cardClass}>
              <svg viewBox={`0 0 ${WIDTH} 128`} role="img" aria-label={`${steps(a, b)} Φτάνω στο ${write(sum)}.`} className="mx-auto block w-full max-w-2xl text-foreground">
                <Move from={0} to={a} y={50} className="text-orange-600" /><Move from={a} to={sum} y={22} className="text-violet-600 dark:text-violet-400" />
                <g stroke="currentColor" strokeWidth="2.5"><line x1="4" x2={WIDTH - 12} y1="80" y2="80" />{MARKS.map(n => <line key={n} x1={X(n)} x2={X(n)} y1={n ? 73 : 68} y2={n ? 87 : 92} />)}</g><path d={`M${WIDTH - 1} 80l-12 -6v12z`} fill="currentColor" />
                <g fill="currentColor" fontSize="21" fontWeight="600" textAnchor="middle">{MARKS.filter(n => n % 2 === 0).map(n => <text key={n} x={X(n)} y="114">{write(n)}</text>)}</g>
                <circle cx={X(sum)} cy="80" r="8" className="fill-teal-700 stroke-white" strokeWidth="2" />
              </svg>
            </div>
            <div className={right ? rightClass : mistakeClass}><p><strong>{right ? 'Σωστή πρόβλεψη.' : 'Η πρόβλεψη δεν ήταν σωστή.'}</strong> {steps(a, b)} Φτάνω στο {write(sum)}.</p><p>{rule(a, b)}</p><p><Eq>{sumText(a, b)} = {write(sum)}</Eq></p></div>
          </div>)}
      </div>
    </div>
  );
}

const Counter = ({ positive, gone }) => <span aria-hidden="true" className={`grid h-9 w-9 place-items-center rounded-full text-xl font-black text-white transition ${positive ? 'bg-violet-600' : 'bg-orange-700'} ${gone ? 'opacity-20' : ''}`}>{positive ? '+' : '−'}</span>;
function CountersMode() {
  const [index, setIndex] = useState(0), [gone, setGone] = useState(0), [shown, setShown] = useState(false), [a, b] = COUNTERS[index], left = pairsOf(a, b) - gone;
  const row = n => <div className="flex flex-wrap gap-2" role="img" aria-label={`${Math.abs(n)} μάρκες ${n > 0 ? '+1' : '−1'}${gone ? `, σβησμένες ${gone}` : ''}`}>{Array.from({ length: Math.abs(n) }, (_, i) => <Counter key={i} positive={n > 0} gone={i < gone} />)}</div>;
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Κάθε μάρκα <strong>+</strong> αξίζει 1 και κάθε μάρκα <strong>−</strong> αξίζει −1. Μία + και μία − μαζί κάνουν 0, άρα μπορώ να τις σβήσω.</p>
      <p className="text-center text-3xl font-black">{sumText(a, b)}</p>
      <div className={`${cardClass} space-y-4`}>{row(a)}{row(b)}</div>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={left === 0} className={`${buttonClass(false)} disabled:opacity-50`} onClick={() => setGone(gone + 1)}>Σβήσε ένα ζευγάρι + και −</button>
        <button type="button" disabled={left > 0} className={`${buttonClass(true)} disabled:opacity-50`} onClick={() => setShown(true)}>Μέτρησε όσες έμειναν</button>
        <button type="button" className={buttonClass(false)} onClick={() => { setIndex((index + 1) % COUNTERS.length); setGone(0); setShown(false); }}>Άλλο άθροισμα</button>
      </div>
      <div role="status" aria-live="polite">
        {shown ? <div className={rightClass}><p>{gone ? `Έσβησες ${gone} ζευγάρια. ` : 'Δεν υπάρχουν ζευγάρια για σβήσιμο. '}{a + b === 0 ? 'Δεν έμεινε καμία μάρκα.' : `${gone ? 'Έμειναν' : 'Υπάρχουν'} ${Math.abs(a + b)} μάρκες ${a + b > 0 ? '+' : '−'}.`} <Eq>{sumText(a, b)} = {write(a + b)}</Eq></p><p>{rule(a, b)}</p></div>
          : left === 0 && <p className="text-base leading-relaxed">{gone ? 'Δεν υπάρχουν άλλα ζευγάρια. Έμειναν μάρκες; Αν ναι, πόσες και με ποιο πρόσημο;' : 'Όλες οι μάρκες έχουν το ίδιο πρόσημο. Δεν υπάρχουν ζευγάρια για σβήσιμο. Πόσες μάρκες έχεις και τι πρόσημο έχουν;'}</p>}
      </div>
    </div>
  );
}

const ROWS = [[5], [3, 4], [0, 1, 2]], NAMES = ['κάτω αριστερά', 'κάτω στη μέση', 'κάτω δεξιά', 'μεσαία σειρά αριστερά', 'μεσαία σειρά δεξιά', 'κορυφή'];
function PyramidMode() {
  const [index, setIndex] = useState(0), [texts, setTexts] = useState({}), [checked, setChecked] = useState(false), pyramid = PYRAMIDS[index], all = bricks(pyramid.base), given = i => pyramid.given.includes(i);
  const values = all.map((n, i) => (given(i) ? n : parseTenths(texts[i] || ''))), ready = values.every(v => v !== null), odd = all.some((_, i) => !given(i) && texts[i] && !/^\s*[+\-−–]?\s*(\d{1,3}[.,]?)?\s*$/.test(texts[i]) && values[i] === null), verdict = ready && judgePyramid(pyramid, values), wrongAt = checked && verdict ? verdict.at : -1;
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Κάθε τούβλο είναι το άθροισμα των δύο τούβλων που βρίσκονται από κάτω του. Συμπλήρωσε τους αριθμούς που λείπουν.</p>
      <div className={`${cardClass} space-y-2`}>
        {ROWS.map(row => <div key={row[0]} className="flex justify-center gap-2">{row.map(i => (given(i)
          ? <div key={i} className="grid h-14 w-24 place-items-center rounded-lg bg-teal-700 text-xl font-black text-white">{write(all[i] / 10)}</div>
          : <input key={i} type="text" autoComplete="off" value={texts[i] || ''} aria-label={`Τούβλο: ${NAMES[i]}`} aria-invalid={wrongAt === i} onChange={event => { setTexts({ ...texts, [i]: event.target.value }); setChecked(false); }}
            className={`h-14 w-24 rounded-lg border-2 bg-background text-center text-xl font-black tabular-nums outline-none focus:border-teal-600 ${wrongAt === i ? 'border-red-600' : 'border-dashed border-teal-600/60'}`} />))}</div>)}
      </div>
      {odd && <p className="text-base leading-relaxed" role="alert">Γράψε αριθμούς με το πολύ τρία ψηφία πριν από την υποδιαστολή και ένα μετά, π.χ. −4 ή 2,5.</p>}
      <div className="flex flex-wrap gap-2"><button type="button" disabled={!ready} className={`${buttonClass(true)} disabled:opacity-50`} onClick={() => setChecked(true)}>Έλεγξε</button><button type="button" className={buttonClass(false)} onClick={() => { setIndex((index + 1) % PYRAMIDS.length); setTexts({}); setChecked(false); }}>Άλλη πυραμίδα</button></div>
      <div role="status" aria-live="polite">{checked && ready && (verdict ? <Wrong>{verdict.hint}</Wrong> : <p className={rightClass}><strong>Σωστά.</strong> Όλα τα τούβλα ταιριάζουν. Στην κορυφή είναι το {write(all[5] / 10)}.</p>)}</div>
    </div>
  );
}

export function AdditionExplorer() {
  const [mode, setMode] = useState(0), Part = [AxisMode, CountersMode, PyramidMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο πρόσθεσης ρητών</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Δες την πρόσθεση ως κίνηση, σβήσε ζευγάρια αντίθετων και συμπλήρωσε πυραμίδες με θετικούς και αρνητικούς αριθμούς.</p>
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
