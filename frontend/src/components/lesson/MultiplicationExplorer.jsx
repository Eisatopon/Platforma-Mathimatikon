import { useState } from 'react';
import { Move } from './AdditionExplorer';
import { Eq, Slider, buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { rightClass } from './PointsExplorer';
import { PAIRS, PRODUCTS, countRule, judgePair, parseInteger, placeText, productOf, productText, questionText, signRule, speedText } from './multiplicationModel';
import { write } from './rationalModel';

const MODES = ['Κίνηση και χρόνος', 'Πρόσημο γινομένου', 'Γινόμενο και άθροισμα'];
const EDGE = 12, UNIT = 24, MID = EDGE * UNIT + 22, WIDTH = 2 * MID, X = n => MID + n * UNIT, MARKS = Array.from({ length: 2 * EDGE + 1 }, (_, i) => i - EDGE);
const Guess = ({ labels, guess, onGuess }) => <div className="flex flex-wrap gap-2" role="group" aria-label="Πρόβλεψη">{labels.map((label, i) => <button type="button" key={label} aria-pressed={guess === i - 1} className={buttonClass(guess === i - 1)} onClick={() => onGuess(i - 1)}>{label}</button>)}</div>;
const verdict = right => <strong>{right ? 'Σωστή πρόβλεψη.' : 'Η πρόβλεψη δεν ήταν σωστή.'}</strong>;

function MotionMode() {
  const [v, setV] = useState(-3), [t, setT] = useState(2), [guess, setGuess] = useState(null), at = t * v + 0, right = guess === Math.sign(at) + 0;
  const change = setter => value => { setter(value); setGuess(null); };
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2"><Slider label="Κίνηση σε κάθε δευτερόλεπτο" value={v} onChange={change(setV)} min={-4} max={4} /><Slider label="Χρόνος (πριν −, μετά +)" value={t} onChange={change(setT)} min={-3} max={3} /></div>
      <p className="text-lg leading-relaxed">{speedText(v)} Τώρα {v ? 'περνά από το 0' : 'βρίσκεται στο 0'}. <strong>{questionText(t)}</strong></p>
      <Guess labels={['Αριστερά από το 0', 'Στο 0', 'Δεξιά από το 0']} guess={guess} onGuess={setGuess} />
      <div role="status" aria-live="polite">
        {guess !== null && (
          <div className="space-y-4">
            <div className={cardClass}>
              <svg viewBox={`0 0 ${WIDTH} 104`} role="img" aria-label={placeText(t, v)} className="mx-auto block w-full max-w-2xl text-foreground">
                {Array.from({ length: Math.abs(t) }, (_, i) => { const from = t > 0 ? i * v : -(i + 1) * v; return <Move key={i} from={from + 0} to={from + v} y={22} x={X} className="text-violet-600 dark:text-violet-400" />; })}
                <g stroke="currentColor" strokeWidth="2.5"><line x1="4" x2={WIDTH - 12} y1="56" y2="56" />{MARKS.map(n => <line key={n} x1={X(n)} x2={X(n)} y1={n ? 49 : 44} y2={n ? 63 : 68} />)}</g><path d={`M${WIDTH - 1} 56l-12 -6v12z`} fill="currentColor" />
                <g fill="currentColor" fontSize="21" fontWeight="600" textAnchor="middle">{MARKS.filter(n => n % 2 === 0).map(n => <text key={n} x={X(n)} y="90">{write(n)}</text>)}</g>
                <circle cx={X(0)} cy="56" r="7" className="fill-white stroke-orange-600" strokeWidth="4" /><circle cx={X(at)} cy="56" r="8" className="fill-teal-700 stroke-white" strokeWidth="2" />
              </svg>
            </div>
            <div className={right ? rightClass : mistakeClass}><p>{verdict(right)} {placeText(t, v)}</p><p>Χρόνος επί κίνηση: <Eq>{productText([t, v])} = {write(at)}</Eq></p><p>{signRule(t, v)}</p></div>
          </div>)}
      </div>
    </div>
  );
}

function SignMode() {
  const [index, setIndex] = useState(0), [factors, setFactors] = useState(PRODUCTS[0]), [guess, setGuess] = useState(null), value = productOf(factors), right = guess === Math.sign(value) + 0;
  const next = () => { const i = (index + 1) % PRODUCTS.length; setIndex(i); setFactors(PRODUCTS[i]); setGuess(null); };
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Τι θα είναι το γινόμενο; Βρες το πρόσημο, χωρίς να κάνεις τις πράξεις. Αν πατήσεις έναν παράγοντα, αλλάζει το πρόσημό του.</p>
      <div className={`${cardClass} flex flex-wrap items-center justify-center gap-2 text-2xl font-black`} role="group" aria-label={`Γινόμενο ${productText(factors)}`}>
        {factors.map((n, i) => <span key={i} className="inline-flex items-center gap-2">{i > 0 && <span aria-hidden="true">·</span>}<button type="button" disabled={n === 0} aria-label={`Παράγοντας ${write(n)}${n ? ', άλλαξε πρόσημο' : ''}`} onClick={() => { setFactors(factors.map((f, k) => (k === i ? -f : f))); setGuess(null); }} className={`min-w-12 rounded-lg border-2 px-2 py-2 tabular-nums ${n < 0 ? 'border-orange-700 bg-orange-700 text-white' : 'border-border bg-background'}`}>{productText([n])}</button></span>)}
      </div>
      <Guess labels={['Αρνητικό', 'Μηδέν', 'Θετικό']} guess={guess} onGuess={setGuess} />
      <button type="button" className={buttonClass(false)} onClick={next}>Άλλο γινόμενο</button>
      <div role="status" aria-live="polite">{guess !== null && <div className={right ? rightClass : mistakeClass}><p>{verdict(right)} {countRule(factors)}</p><p>Το γινόμενο είναι <Eq>{write(value)}</Eq>.</p></div>}</div>
    </div>
  );
}

const odd = text => text && !/^\s*[+\-−–]?\s*(\d{1,3})?\s*$/.test(text);
function PairMode() {
  const [index, setIndex] = useState(0), [texts, setTexts] = useState(['', '']), [checked, setChecked] = useState(false), pair = PAIRS[index], [a, b] = texts.map(parseInteger), ready = a !== null && b !== null, hint = ready && judgePair(pair, a, b);
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Βρες δύο ακέραιους που να έχουν γινόμενο <Eq>{write(pair.product)}</Eq> και άθροισμα <Eq>{write(pair.sum)}</Eq>.</p>
      <div className={`${cardClass} flex flex-wrap items-end justify-center gap-4`}>
        {['Πρώτος αριθμός', 'Δεύτερος αριθμός'].map((label, i) => <label key={label} className="grid gap-1 text-sm font-bold">{label}<input type="text" autoComplete="off" value={texts[i]} onChange={event => { setTexts(texts.map((s, k) => (k === i ? event.target.value : s))); setChecked(false); }} className="h-14 w-28 rounded-lg border-2 border-dashed border-teal-600/60 bg-background text-center text-xl font-black tabular-nums outline-none focus:border-teal-600" /></label>)}
      </div>
      {texts.some(odd) && <p className="text-base leading-relaxed" role="alert">Γράψε ακέραιους αριθμούς με το πολύ τρία ψηφία, π.χ. −25 ή 30.</p>}
      <div className="flex flex-wrap gap-2"><button type="button" disabled={!ready} className={`${buttonClass(true)} disabled:opacity-50`} onClick={() => setChecked(true)}>Έλεγξε</button><button type="button" className={buttonClass(false)} onClick={() => { setIndex((index + 1) % PAIRS.length); setTexts(['', '']); setChecked(false); }}>Άλλος γρίφος</button></div>
      <div role="status" aria-live="polite">{checked && ready && (hint ? <p className={mistakeClass}><strong>Όχι ακόμη.</strong> {hint}</p> : <p className={rightClass}><strong>Σωστά.</strong> <Eq>{productText([a, b])} = {write(pair.product)}</Eq> και <Eq>{write(a)} + {productText([b])} = {write(pair.sum)}</Eq></p>)}</div>
    </div>
  );
}

export function MultiplicationExplorer() {
  const [mode, setMode] = useState(0), Part = [MotionMode, SignMode, PairMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο πολλαπλασιασμού ρητών</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Δες το γινόμενο ως κίνηση, βρες το πρόσημο με πολλούς παράγοντες και λύσε γρίφους με γινόμενο και άθροισμα.</p>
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
