import { useState } from 'react';
import { Eq, Frac, Slider, buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { parseInteger } from './multiplicationModel';
import { rightClass } from './PointsExplorer';
import { DIVISIONS, MISSING, OUTCOMES, REASONS, choices, equationText, judgeMissing, outcome, paren, quotient, quotientRule, ratio } from './rationalDivisionModel';
import { write } from './rationalModel';

const MODES = ['Πρόσημο πηλίκου', 'Διαίρεση κλασμάτων', 'Ο αριθμός που λείπει'];
// A signed fraction; inside brackets when it follows an operation and is negative.
const Value = ({ n, d, bracket = false }) => {
  const body = d === 1 ? write(Math.abs(n)) : <Frac n={Math.abs(n)} d={d} />, minus = n < 0 && '−';
  return <span className="inline-flex items-center gap-0.5 whitespace-nowrap font-bold tabular-nums">{bracket && minus && '('}{minus}{body}{bracket && minus && ')'}</span>;
};
const Pair = ({ items: [[a, b], [c, d]], op }) => <span className="inline-flex items-center gap-2 whitespace-nowrap font-bold"><Value n={a} d={b} /><span>{op}</span><Value n={c} d={d} bracket /></span>;

function SignMode() {
  const [a, setA] = useState(-10), [b, setB] = useState(5), [guess, setGuess] = useState(null), right = guess === outcome(a, b), value = b !== 0 && ratio(a, b);
  const change = setter => next => { setter(next); setGuess(null); };
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2"><Slider label="Διαιρετέος" value={a} onChange={change(setA)} min={-12} max={12} /><Slider label="Διαιρέτης" value={b} onChange={change(setB)} min={-6} max={6} /></div>
      <p className="text-lg leading-relaxed">Τι θα είναι το πηλίκο <Eq>{paren(a)} : {paren(b)}</Eq>;</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Πρόβλεψη">{OUTCOMES.map((label, i) => <button type="button" key={label} aria-pressed={guess === i} className={buttonClass(guess === i)} onClick={() => setGuess(i)}>{label}</button>)}</div>
      <div role="status" aria-live="polite">
        {guess !== null && (
          <div className={right ? rightClass : mistakeClass}>
            <p><strong>{right ? 'Σωστή πρόβλεψη.' : 'Η πρόβλεψη δεν ήταν σωστή.'}</strong> {quotientRule(a, b)}</p>
            {value && a !== 0 && <p className="flex flex-wrap items-center gap-x-2"><Eq>{paren(a)} : {paren(b)} =</Eq> <Value {...value} /></p>}
            {value && a !== 0 && <p className="flex flex-wrap items-center gap-x-2"><span>Έλεγχος:</span> <span className="inline-flex items-center gap-1 whitespace-nowrap"><Value {...value} bracket /> <Eq>· {paren(b)} = {write(a)}</Eq></span></p>}
          </div>)}
      </div>
    </div>
  );
}

function FractionMode() {
  const [index, setIndex] = useState(0), [picked, setPicked] = useState(null), item = DIVISIONS[index], list = choices(item), options = list.map((_, i) => list[(i + index + 2) % list.length]), choice = list.find(o => o.kind === picked), right = picked === 'right';
  return (
    <div className="space-y-5">
      <p className="flex flex-wrap items-center gap-2 text-lg leading-relaxed"><span>Με ποιο γινόμενο είναι ίση η διαίρεση</span> <Pair items={item} op=":" /><span>;</span></p>
      <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="Γινόμενα">{options.map(({ kind, factors }) => <button type="button" key={kind} data-kind={kind} aria-pressed={picked === kind} className={`${buttonClass(picked === kind)} flex justify-center py-3 text-lg`} onClick={() => setPicked(kind)}><Pair items={factors} op="·" /></button>)}</div>
      <button type="button" className={buttonClass(false)} onClick={() => { setIndex((index + 1) % DIVISIONS.length); setPicked(null); }}>Άλλη διαίρεση</button>
      <div role="status" aria-live="polite">
        {choice && (right
          ? <div className={rightClass}><p><strong>Σωστά.</strong> Ο διαιρετέος μένει ίδιος και πολλαπλασιάζεται με τον αντίστροφο του διαιρέτη.</p><p className="flex flex-wrap items-center gap-2"><Pair items={item} op=":" /><span>=</span><Pair items={choice.factors} op="·" /><span>=</span><Value {...quotient(item)} /></p></div>
          : <p className={mistakeClass}><strong>Όχι ακόμη.</strong> {REASONS[picked]}</p>)}
      </div>
    </div>
  );
}

function MissingMode() {
  const [index, setIndex] = useState(0), [text, setText] = useState(''), [checked, setChecked] = useState(false), item = MISSING[index], x = parseInteger(text), hint = x !== null && judgeMissing(item, x);
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Ποιος ακέραιος λείπει;</p>
      <div className={`${cardClass} flex flex-wrap items-center justify-center gap-5`}>
        <span className="text-2xl font-black tabular-nums" aria-label="Ισότητα με έναν αριθμό που λείπει">{equationText(item, '□')}</span>
        <label className="grid gap-1 text-sm font-bold">Ο αριθμός<input type="text" autoComplete="off" value={text} onChange={event => { setText(event.target.value); setChecked(false); }} className="h-14 w-28 rounded-lg border-2 border-dashed border-teal-600/60 bg-background text-center text-xl font-black tabular-nums outline-none focus:border-teal-600" /></label>
      </div>
      {text && !/^\s*[+\-−–]?\s*(\d{1,3})?\s*$/.test(text) && <p className="text-base leading-relaxed" role="alert">Γράψε έναν ακέραιο με το πολύ τρία ψηφία, π.χ. −25 ή 30.</p>}
      <div className="flex flex-wrap gap-2"><button type="button" disabled={x === null} className={`${buttonClass(true)} disabled:opacity-50`} onClick={() => setChecked(true)}>Έλεγξε</button><button type="button" className={buttonClass(false)} onClick={() => { setIndex((index + 1) % MISSING.length); setText(''); setChecked(false); }}>Άλλος αριθμός</button></div>
      <div role="status" aria-live="polite">{checked && x !== null && (hint ? <p className={mistakeClass}><strong>Όχι ακόμη.</strong> {hint}</p> : <p className={rightClass}><strong>Σωστά.</strong> <Eq>{equationText(item, x)}</Eq></p>)}</div>
    </div>
  );
}

export function RationalDivisionExplorer() {
  const [mode, setMode] = useState(0), Part = [SignMode, FractionMode, MissingMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο διαίρεσης ρητών</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Βρες το πρόσημο του πηλίκου, κάνε διαιρέσεις κλασμάτων και ψάξε τον αριθμό που λείπει.</p>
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
