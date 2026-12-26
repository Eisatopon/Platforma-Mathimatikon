import { useState } from 'react';
import { Move } from './AdditionExplorer';
import { Eq, Slider, buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { rightClass } from './PointsExplorer';
import { sumText } from './additionModel';
import { write } from './rationalModel';
import { EXPRESSIONS, REMOVALS, chain, diffText, expressionText, flat, insideText, judgeSigns, moveText, pairsNeeded, reason, valueOf } from './subtractionModel';

const MODES = ['Αφαίρεση στον άξονα', 'Μάρκες', 'Βγάλε τις παρενθέσεις'];
const EDGE = 12, UNIT = 24, MID = EDGE * UNIT + 22, WIDTH = 2 * MID, X = n => MID + n * UNIT, MARKS = Array.from({ length: 2 * EDGE + 1 }, (_, i) => i - EDGE);

function AxisMode() {
  const [a, setA] = useState(1), [b, setB] = useState(-4), [guess, setGuess] = useState(null), result = a - b, right = guess === Math.sign(-b), path = `${moveText(a, b)}${b ? ` Φτάνω στο ${write(result)}.` : ''}`;
  const change = setter => value => { setter(value); setGuess(null); };
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2"><Slider label="Πρώτος αριθμός" value={a} onChange={change(setA)} min={-6} max={6} /><Slider label="Αριθμός που αφαιρώ" value={b} onChange={change(setB)} min={-6} max={6} /></div>
      <p className="text-center text-3xl font-black">{diffText(a, b)}</p>
      <p className="text-lg leading-relaxed">Ξεκινώ από το {write(a)}. Προς τα πού θα κινηθώ; Κάνε πρώτα μια πρόβλεψη.</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Πρόβλεψη">{[['Αριστερά', -1], ['Θα μείνω εκεί', 0], ['Δεξιά', 1]].map(([label, value]) => <button type="button" key={label} aria-pressed={guess === value} className={buttonClass(guess === value)} onClick={() => setGuess(value)}>{label}</button>)}</div>
      <div role="status" aria-live="polite">
        {guess !== null && (
          <div className="space-y-4">
            <div className={cardClass}>
              <svg viewBox={`0 0 ${WIDTH} 104`} role="img" aria-label={path} className="mx-auto block w-full max-w-2xl text-foreground">
                <Move from={a} to={result} y={22} x={X} className="text-violet-600 dark:text-violet-400" />
                <g stroke="currentColor" strokeWidth="2.5"><line x1="4" x2={WIDTH - 12} y1="56" y2="56" />{MARKS.map(n => <line key={n} x1={X(n)} x2={X(n)} y1={n ? 49 : 44} y2={n ? 63 : 68} />)}</g><path d={`M${WIDTH - 1} 56l-12 -6v12z`} fill="currentColor" />
                <g fill="currentColor" fontSize="21" fontWeight="600" textAnchor="middle">{MARKS.filter(n => n % 2 === 0).map(n => <text key={n} x={X(n)} y="90">{write(n)}</text>)}</g>
                <circle cx={X(a)} cy="56" r="7" className="fill-white stroke-orange-600" strokeWidth="4" /><circle cx={X(result)} cy="56" r="8" className="fill-teal-700 stroke-white" strokeWidth="2" />
              </svg>
            </div>
            <div className={right ? rightClass : mistakeClass}><p><strong>{right ? 'Σωστή πρόβλεψη.' : 'Η πρόβλεψη δεν ήταν σωστή.'}</strong> {path}</p><p>{reason(a, b)}</p><p><Eq>{diffText(a, b)} = {write(result)}</Eq></p></div>
          </div>)}
      </div>
    </div>
  );
}

const Counter = ({ positive, gone }) => <span aria-hidden="true" className={`grid h-9 w-9 place-items-center rounded-full text-xl font-black text-white transition ${positive ? 'bg-violet-600' : 'bg-orange-700'} ${gone ? 'opacity-20' : ''}`}>{positive ? '+' : '−'}</span>;
const counters = (n, sign) => (n === 0 ? `καμία μάρκα ${sign}` : n === 1 ? `1 μάρκα ${sign}` : `${n} μάρκες ${sign}`);

function CountersMode() {
  const [index, setIndex] = useState(0), [pairs, setPairs] = useState(0), [stage, setStage] = useState('start'), [a, b] = REMOVALS[index], sign = b > 0 ? '+' : '−', size = Math.abs(b);
  const plus = Math.max(a, 0) + pairs, minus = Math.max(-a, 0) + pairs, enough = pairs >= pairsNeeded(a, b), done = stage === 'done', result = a - b;
  const row = (n, positive) => { const gone = done && positive === b > 0 ? size : 0; return <div className="flex min-h-9 flex-wrap gap-2" role="img" aria-label={`${counters(n, positive ? '+' : '−')}${gone ? `, αφαιρέθηκαν ${gone}` : ''}`}>{Array.from({ length: n }, (_, i) => <Counter key={i} positive={positive} gone={i >= n - gone} />)}</div>; };
  const next = () => { setIndex((index + 1) % REMOVALS.length); setPairs(0); setStage('start'); };
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Οι μάρκες δείχνουν τον αριθμό {write(a)}. Κάθε μάρκα <strong>+</strong> αξίζει 1 και κάθε μάρκα <strong>−</strong> αξίζει −1. Για να αφαιρέσω το {write(b)}, βγάζω {size} μάρκες {sign}. Αν δεν φτάνουν, βάζω πρώτα ζευγάρια + και −, που αξίζουν 0.</p>
      <p className="text-center text-3xl font-black">{diffText(a, b)}</p>
      <div className={`${cardClass} space-y-4`}>{plus > 0 && row(plus, true)}{minus > 0 && row(minus, false)}</div>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={enough} className={`${buttonClass(false)} disabled:opacity-50`} onClick={() => { setPairs(pairs + 1); setStage('added'); }}>Βάλε ένα ζευγάρι + και −</button>
        <button type="button" disabled={done} className={`${buttonClass(true)} disabled:opacity-50`} onClick={() => setStage(enough ? 'done' : 'short')}>Βγάλε {size} μάρκες {sign}</button>
        <button type="button" className={buttonClass(false)} onClick={next}>Άλλη αφαίρεση</button>
      </div>
      <div role="status" aria-live="polite">
        {stage === 'short' && <p className={mistakeClass}><strong>Δεν φτάνουν.</strong> {(b > 0 ? plus : minus) === 0 ? `Δεν έχεις καμία μάρκα ${sign} και θέλεις ${size}.` : `Έχεις ${counters(b > 0 ? plus : minus, sign)} και θέλεις ${size}.`} Βάλε ζευγάρια + και −.</p>}
        {stage === 'added' && <p className="text-base leading-relaxed">Έβαλες {pairs === 1 ? '1 ζευγάρι' : `${pairs} ζευγάρια`}. Οι μάρκες δείχνουν ακόμα τον αριθμό {write(a)}.{enough && ` Τώρα φτάνουν οι μάρκες ${sign}.`}</p>}
        {done && <div className={rightClass}><p>{result === 0 ? 'Δεν έμεινε καμία μάρκα.' : `Έμειναν ${counters(Math.abs(result), result > 0 ? '+' : '−')}.`} <Eq>{diffText(a, b)} = {write(result)}</Eq></p><p>Το ίδιο βρίσκω, αν προσθέσω τον αντίθετο: <Eq>{sumText(a, -b)} = {write(result)}</Eq></p></div>}
      </div>
    </div>
  );
}

function BracketsMode() {
  const [index, setIndex] = useState(0), [picked, setPicked] = useState({}), [checked, setChecked] = useState(false), groups = EXPRESSIONS[index];
  const cells = groups.flatMap(({ sign, terms }, g) => terms.map((n, i) => ({ n, fixed: sign === 0, key: `${g}-${i}` }))), signs = cells.map(({ n, fixed }, i) => (fixed ? Math.sign(n) : picked[i] || 0)), ready = signs.every(Boolean), hint = ready && judgeSigns(groups, signs);
  const turn = i => { setPicked({ ...picked, [i]: picked[i] === 1 ? -1 : 1 }); setChecked(false); };
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Γράψε την παράσταση χωρίς παρενθέσεις. Πάτησε κάθε <strong>?</strong> για να βάλεις + και πάτησέ το ξανά για −.</p>
      <p className="text-center text-2xl font-black sm:text-3xl">{expressionText(groups)}</p>
      <div className={`${cardClass} flex flex-wrap items-center justify-center gap-x-4 gap-y-3 text-2xl font-black tabular-nums`} role="group" aria-label="Παράσταση χωρίς παρενθέσεις">
        {cells.map(({ n, fixed, key }, i) => (fixed ? <span key={key}>{write(n)}</span> : (
          <span key={key} className="inline-flex items-center gap-2">
            <button type="button" aria-label={`Πρόσημο του ${Math.abs(n)}: ${{ 1: 'συν', [-1]: 'πλην' }[picked[i]] || 'κενό'}`} onClick={() => turn(i)} className={`grid h-11 w-11 place-items-center rounded-lg border-2 ${picked[i] ? 'border-teal-700 bg-teal-700 text-white' : 'border-dashed border-teal-600/60 bg-background'}`}>{{ 1: '+', [-1]: '−' }[picked[i]] || '?'}</button>{Math.abs(n)}
          </span>)))}
      </div>
      <div className="flex flex-wrap gap-2"><button type="button" disabled={!ready} className={`${buttonClass(true)} disabled:opacity-50`} onClick={() => setChecked(true)}>Έλεγξε</button><button type="button" className={buttonClass(false)} onClick={() => { setIndex((index + 1) % EXPRESSIONS.length); setPicked({}); setChecked(false); }}>Άλλη παράσταση</button></div>
      <div role="status" aria-live="polite">{checked && ready && (hint ? <p className={mistakeClass}><strong>Όχι ακόμη.</strong> {hint}</p>
        : <div className={rightClass}><p><strong>Σωστά.</strong> <Eq>{chain(flat(groups))} = {write(valueOf(groups))}</Eq></p><p>Έλεγχος με τις πράξεις πρώτα μέσα στις παρενθέσεις: <Eq>{insideText(groups)} = {write(valueOf(groups))}</Eq></p></div>)}</div>
    </div>
  );
}

export function SubtractionExplorer() {
  const [mode, setMode] = useState(0), Part = [AxisMode, CountersMode, BracketsMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο αφαίρεσης ρητών</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Δες την αφαίρεση ως κίνηση, κάνε την με μάρκες και βγάλε τις παρενθέσεις από παραστάσεις.</p>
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
