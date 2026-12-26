import { useState } from 'react';
import { Eq, Frac, Slider, buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { parseInteger } from './multiplicationModel';
import { rightClass } from './PointsExplorer';
import { paren } from './rationalDivisionModel';
import { write } from './rationalModel';
import { NONE, RULES, SIGNS, STEPS, judgeTriangles, powerRule, powerValue, productOf, signOf, triangles } from './rationalPowersModel';

const MODES = ['Πρόσημο δύναμης', 'Ποιος κανόνας;', 'Τρίγωνα σε τρίγωνα'];
const group = n => write(n).replace(/\B(?=(\d{3})+$)/g, '.');
const Sup = ({ children }) => <sup className="text-[0.65em]"><span className="sr-only"> στην </span>{children}</sup>;
const Power = ({ of: [base, exponent] }) => <span className="whitespace-nowrap">{Array.isArray(base) ? <>(<Power of={base} />)</> : paren(base)}<Sup>{exponent}</Sup></span>;
const Expression = ({ parts }) => <span className="whitespace-nowrap font-bold tabular-nums">{parts.map((part, i) => (typeof part === 'string' ? part : <Power key={i} of={part} />))}</span>;

function SignMode() {
  const [base, setBase] = useState(-5), [exponent, setExponent] = useState(4), [brackets, setBrackets] = useState(true), [guess, setGuess] = useState(null);
  const value = powerValue(base, exponent, brackets), right = guess === signOf(value), product = productOf(base, exponent, brackets), change = setter => next => { setter(next); setGuess(null); };
  const expression = base < 0 && !brackets ? <Eq>−{-base}<Sup>{exponent}</Sup></Eq> : <Eq><Power of={[base, exponent]} /></Eq>;
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2"><Slider label="Αριθμός" value={base} onChange={change(setBase)} min={-6} max={6} /><Slider label="Εκθέτης" value={exponent} onChange={change(setExponent)} min={1} max={6} /></div>
      {base < 0 && <div className="flex flex-wrap gap-2" role="group" aria-label="Παρένθεση">{['Με παρένθεση', 'Χωρίς παρένθεση'].map((label, i) => <button type="button" key={label} aria-pressed={brackets === (i === 0)} className={buttonClass(brackets === (i === 0))} onClick={() => change(setBrackets)(i === 0)}>{label}</button>)}</div>}
      <p className="text-lg leading-relaxed">Τι θα είναι το αποτέλεσμα; <span className="ml-1 text-2xl" data-expression>{expression}</span></p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Πρόβλεψη">{SIGNS.map((label, i) => <button type="button" key={label} aria-pressed={guess === i} className={buttonClass(guess === i)} onClick={() => setGuess(i)}>{label}</button>)}</div>
      <div role="status" aria-live="polite">
        {guess !== null && (
          <div className={right ? rightClass : mistakeClass}>
            <p><strong>{right ? 'Σωστή πρόβλεψη.' : 'Η πρόβλεψη δεν ήταν σωστή.'}</strong> {powerRule(base, exponent, brackets)}</p>
            <p className="font-bold tabular-nums">{expression} = {product && `${product} = `}<Eq>{group(value)}</Eq></p>
          </div>)}
      </div>
    </div>
  );
}

function RuleMode() {
  const [index, setIndex] = useState(0), [picked, setPicked] = useState(null), { expression, options } = RULES[index], choice = options[picked];
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Με ποια δύναμη είναι ίση η παράσταση <span className="text-2xl"><Expression parts={expression} /></span>;</p>
      <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="Απαντήσεις">{options.map((option, i) => <button type="button" key={i} aria-pressed={picked === i} className={`${buttonClass(picked === i)} py-3`} onClick={() => setPicked(i)}>{option.none ? <span className="text-base">{NONE}</span> : <span className="text-xl"><Expression parts={[option.power]} /></span>}</button>)}</div>
      <button type="button" className={buttonClass(false)} onClick={() => { setIndex((index + 1) % RULES.length); setPicked(null); }}>Άλλη παράσταση</button>
      <div role="status" aria-live="polite">{choice && <p className={choice.right ? rightClass : mistakeClass}><strong>{choice.right ? 'Σωστά.' : 'Όχι ακόμη.'}</strong> {choice.why}</p>}</div>
    </div>
  );
}

function TriangleMode() {
  const [step, setStep] = useState(1), [text, setText] = useState(''), [checked, setChecked] = useState(false), count = parseInteger(text), hint = count !== null && judgeTriangles(step, count), right = checked && hint === null, shown = right ? step : step - 1;
  const go = next => { setStep(next); setText(''); setChecked(false); };
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Σε κάθε βήμα χωρίζω κάθε χρωματιστό τρίγωνο σε 4 ίσα τρίγωνα και βγάζω το μεσαίο. Πόσα χρωματιστά τρίγωνα θα υπάρχουν μετά από {step === 1 ? '1 βήμα' : `${step} βήματα`};</p>
      <figure className={`${cardClass} space-y-2`}>
        <svg viewBox="-2 -2 104 104" className="mx-auto block h-56 w-full" role="img" aria-label={shown === 0 ? 'Ένα χρωματιστό τρίγωνο' : `Τα χρωματιστά τρίγωνα μετά από ${shown === 1 ? '1 βήμα' : `${shown} βήματα`}`}>
          <path d="M0 100H100L50 0Z" className="fill-none stroke-orange-700 dark:stroke-orange-300" strokeWidth="0.8" />
          <path d={triangles(shown).map(([x, y, side]) => `M${100 * x} ${100 * y}h${100 * side}l${-50 * side} ${-100 * side}Z`).join('')} className="fill-orange-500 dark:fill-orange-400" data-count={triangles(shown).length} />
        </svg>
        <figcaption className="text-center text-sm font-bold">{shown === 0 ? 'Η αρχή' : `Βήμα ${shown}`}</figcaption>
      </figure>
      <div className="flex flex-wrap items-end gap-2">
        <label className="grid gap-1 text-sm font-bold">Τρίγωνα<input type="text" inputMode="numeric" autoComplete="off" value={text} onChange={event => { setText(event.target.value); setChecked(false); }} className="h-12 w-28 rounded-lg border-2 border-dashed border-teal-600/60 bg-background text-center text-xl font-black tabular-nums outline-none focus:border-teal-600" /></label>
        <button type="button" disabled={count === null} className={`${buttonClass(true)} disabled:opacity-50`} onClick={() => setChecked(true)}>Έλεγξε</button>
        {right && step < STEPS && <button type="button" className={buttonClass(false)} onClick={() => go(step + 1)}>Επόμενο βήμα</button>}
        {step > 1 && <button type="button" className={buttonClass(false)} onClick={() => go(1)}>Από την αρχή</button>}
      </div>
      {text && !/^\s*\d{1,3}\s*$/.test(text) && <p className="text-base leading-relaxed" role="alert">Γράψε έναν φυσικό αριθμό με το πολύ τρία ψηφία.</p>}
      <div role="status" aria-live="polite">
        {checked && count !== null && (right
          ? <div className={rightClass}>
            <p><strong>Σωστά.</strong> Σε κάθε βήμα τα τρίγωνα τριπλασιάζονται, άρα είναι <Eq>3<Sup>{step}</Sup>{step > 1 && ` = ${count}`}</Eq>.</p>
            <p>Το εμβαδόν κάθε τριγώνου είναι το <Eq>(<Frac n={1} d={4} />)<Sup>{step}</Sup></Eq> του αρχικού εμβαδού. Όλα μαζί έχουν τα <Eq>(<Frac n={3} d={4} />)<Sup>{step}</Sup>{step > 1 && <> = <Frac n={3 ** step} d={4 ** step} /></>}</Eq> του αρχικού εμβαδού.</p>
          </div>
          : <p className={mistakeClass}><strong>Όχι ακόμη.</strong> {hint}</p>)}
      </div>
    </div>
  );
}

export function RationalPowersExplorer() {
  const [mode, setMode] = useState(0), Part = [SignMode, RuleMode, TriangleMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο δυνάμεων με ρητούς</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Πρόβλεψε το πρόσημο μιας δύναμης, διάλεξε τον σωστό κανόνα και μέτρησε τρίγωνα που πολλαπλασιάζονται.</p>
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
