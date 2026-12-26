import { useState } from 'react';
import { Eq, Frac, Slider, buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { BASES, BOTTOM, SIZES, TOP, exponentWork, judgeExponent, judgeStep, powerRatio, sizeOf, sizeRule, target } from './integerExponentsModel';
import { parseInteger } from './multiplicationModel';
import { rightClass } from './PointsExplorer';
import { paren } from './rationalDivisionModel';
import { write } from './rationalModel';

const MODES = ['Σκάλα δυνάμεων', 'Πόσο μεγάλη είναι;', 'Βρες τον εκθέτη'];
const inputClass = 'h-12 w-24 rounded-lg border-2 border-dashed border-teal-600/60 bg-background text-center text-xl font-black tabular-nums outline-none focus:border-teal-600';
const BASE = 4;
const Sup = ({ children }) => <sup className="text-[0.65em]"><span className="sr-only"> στην </span>{children}</sup>;
const Value = ({ of: { n, d } }) => (d === 1 ? <Eq>{write(n)}</Eq> : <Eq>{n < 0 && '−'}<Frac n={Math.abs(n)} d={d} /></Eq>);
const Base = ({ of: { n, d } }) => (d === 1 ? paren(n) : <>(<Value of={{ n, d }} />)</>);
const Power = ({ base, exponent }) => <Eq><Base of={base} /><Sup>{write(exponent)}</Sup></Eq>;
const whole = n => ({ n, d: 1 });
const isInteger = text => /^\s*[+\-−–]?\s*(\d{1,3})?\s*$/.test(text);

/** The definition: 1 over the positive power, or the inverted fraction. */
const Definition = ({ base, exponent }) => {
  if (exponent === 0) return null;
  if (base.d === 1) return <>= <Eq><span className="mx-0.5 inline-flex flex-col items-center align-middle text-[0.85em] leading-tight"><span className="border-b-2 border-current px-1">1</span><span className="sr-only"> διά </span><span><Power base={base} exponent={-exponent} /></span></span></Eq> </>;
  return <>= <Power base={{ n: base.d, d: base.n }} exponent={-exponent} /> </>;
};

function StairsMode() {
  const [index, setIndex] = useState(0), [exponent, setExponent] = useState(0), [text, setText] = useState(['', '1']), [checked, setChecked] = useState(false), base = BASES[index];
  const [a, b] = text.map(parseInteger), ready = a !== null && b !== null, hint = ready && judgeStep(base, exponent, a, b), right = checked && hint === null;
  const go = (nextIndex, nextExponent) => { setIndex(nextIndex); setExponent(nextExponent); setText(['', '1']); setChecked(false); };
  const field = (i, label) => <label className="grid justify-items-center gap-1 text-sm font-bold">{label}<input type="text" autoComplete="off" value={text[i]} onChange={event => { setText(text.map((t, k) => (k === i ? event.target.value : t))); setChecked(false); }} className={inputClass} /></label>;
  const rows = Array.from({ length: TOP - exponent + (right ? 1 : 0) }, (_, i) => TOP - i);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Βάση"><span className="text-sm font-bold">Βάση:</span>{BASES.map((item, i) => <button type="button" key={i} aria-pressed={index === i} className={buttonClass(index === i)} onClick={() => go(i, 0)}><span className="text-base"><Value of={item} /></span></button>)}</div>
      <p className="text-lg leading-relaxed">Σε κάθε σκαλί ο εκθέτης μικραίνει κατά 1 και διαιρώ με τη βάση <Value of={base} />.</p>
      <ol className={`${cardClass} space-y-2 text-lg`} data-stairs>{rows.map(k => <li key={k} className="py-0.5"><Power base={base} exponent={k} /> = <Value of={powerRatio(base, k)} /></li>)}</ol>
      {!right && <p className="text-lg leading-relaxed">Πόσο κάνει <span className="text-2xl"><Power base={base} exponent={exponent} /></span>; Αν είναι ακέραιος, άφησε παρονομαστή το 1.</p>}
      {!right && <div className="grid w-fit justify-items-center gap-2">{field(0, 'Αριθμητής')}<span className="h-0.5 w-28 bg-current" aria-hidden="true" />{field(1, 'Παρονομαστής')}</div>}
      {!text.every(isInteger) && <p className="text-base leading-relaxed" role="alert">Γράψε ακέραιους με το πολύ τρία ψηφία, π.χ. −25 ή 30.</p>}
      <div className="flex flex-wrap gap-2">
        {!right && <button type="button" disabled={!ready} className={`${buttonClass(true)} disabled:opacity-50`} onClick={() => setChecked(true)}>Έλεγξε</button>}
        {right && exponent > BOTTOM && <button type="button" className={buttonClass(true)} onClick={() => go(index, exponent - 1)}>Επόμενο σκαλί</button>}
        {exponent < 0 && <button type="button" className={buttonClass(false)} onClick={() => go(index, 0)}>Από την αρχή</button>}
      </div>
      <div role="status" aria-live="polite">
        {right && <p className={rightClass}><strong>Σωστά.</strong> {exponent === 0 && 'Διαίρεσα έναν αριθμό με τον εαυτό του. '}<Power base={base} exponent={exponent} /> <Definition base={base} exponent={exponent} />= <Value of={powerRatio(base, exponent)} /></p>}
        {checked && ready && hint !== null && <p className={mistakeClass}><strong>Όχι ακόμη.</strong> {hint}</p>}
      </div>
    </div>
  );
}

function SizeMode() {
  const [base, setBase] = useState(-2), [exponent, setExponent] = useState(-4), [guess, setGuess] = useState(null), change = setter => next => { setter(next); setGuess(null); };
  const value = powerRatio(whole(base), exponent), right = guess === sizeOf(base, exponent);
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2"><Slider label="Βάση" value={base} onChange={change(setBase)} min={-5} max={5} /><Slider label="Εκθέτης" value={exponent} onChange={change(setExponent)} min={-4} max={4} /></div>
      <p className="text-lg leading-relaxed">Τι αριθμός είναι η δύναμη <span className="text-2xl" data-expression><Power base={whole(base)} exponent={exponent} /></span>;</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Πρόβλεψη">{SIZES.map((label, i) => <button type="button" key={label} aria-pressed={guess === i} className={buttonClass(guess === i)} onClick={() => setGuess(i)}>{label}</button>)}</div>
      <div role="status" aria-live="polite">
        {guess !== null && (
          <div className={right ? rightClass : mistakeClass}>
            <p><strong>{right ? 'Σωστή πρόβλεψη.' : 'Η πρόβλεψη δεν ήταν σωστή.'}</strong> {sizeRule(base, exponent)}</p>
            <p><Power base={whole(base)} exponent={exponent} /> {value ? <>{exponent < 0 && <Definition base={whole(base)} exponent={exponent} />}= <Value of={value} /></> : <strong>δεν ορίζεται</strong>}</p>
          </div>)}
      </div>
    </div>
  );
}

function ExponentMode() {
  const [m, setM] = useState(3), [n, setN] = useState(-5), [times, setTimes] = useState(true), [text, setText] = useState(''), [checked, setChecked] = useState(false);
  const change = setter => next => { setter(next); setText(''); setChecked(false); }, x = parseInteger(text), hint = x !== null && judgeExponent(m, n, times, x), result = target(m, n, times);
  const expression = <span className="whitespace-nowrap"><Power base={whole(BASE)} exponent={m} /> {times ? '·' : ':'} <Power base={whole(BASE)} exponent={n} /></span>;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Πράξη">{['Γινόμενο', 'Πηλίκο'].map((label, i) => <button type="button" key={label} aria-pressed={times === (i === 0)} className={buttonClass(times === (i === 0))} onClick={() => change(setTimes)(i === 0)}>{label}</button>)}</div>
      <div className="grid gap-3 sm:grid-cols-2"><Slider label="Πρώτος εκθέτης" value={m} onChange={change(setM)} min={-5} max={5} /><Slider label="Δεύτερος εκθέτης" value={n} onChange={change(setN)} min={-5} max={5} /></div>
      <p className="text-lg leading-relaxed">Γράψε ως μία δύναμη του {BASE}: <span className="text-2xl">{expression}</span></p>
      <div className="flex flex-wrap items-end gap-2">
        <label className="grid gap-1 text-sm font-bold">Εκθέτης του αποτελέσματος<input type="text" autoComplete="off" value={text} onChange={event => { setText(event.target.value); setChecked(false); }} className={inputClass} /></label>
        <button type="button" disabled={x === null} className={`${buttonClass(true)} disabled:opacity-50`} onClick={() => setChecked(true)}>Έλεγξε</button>
      </div>
      {!isInteger(text) && <p className="text-base leading-relaxed" role="alert">Γράψε έναν ακέραιο, π.χ. −3 ή 8.</p>}
      <div role="status" aria-live="polite">
        {checked && x !== null && (hint === null
          ? <p className={rightClass}><strong>Σωστά.</strong> Είναι <Eq>{exponentWork(m, n, times)} = {write(result)}</Eq>, άρα {expression} = <Power base={whole(BASE)} exponent={result} />{result === 0 && <Eq> = 1</Eq>}.</p>
          : <p className={mistakeClass}><strong>Όχι ακόμη.</strong> {hint}</p>)}
      </div>
    </div>
  );
}

export function IntegerExponentsExplorer() {
  const [mode, setMode] = useState(0), Part = [StairsMode, SizeMode, ExponentMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο ακέραιων εκθετών</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Κατέβα τη σκάλα των δυνάμεων, πρόβλεψε πόσο μεγάλη είναι μια δύναμη και βρες τον εκθέτη ενός γινομένου ή ενός πηλίκου.</p>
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
