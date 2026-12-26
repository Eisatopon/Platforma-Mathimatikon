import { useState } from 'react';
import { DIVISIONS, FRACTIONS, KINDS, PERIODICS, divisionAt, expand, judgeFraction, kindOf, reasonFor } from './decimalFormModel';
import { Eq, Frac, buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { parseInteger } from './multiplicationModel';
import { rightClass } from './PointsExplorer';
import { ratio } from './rationalDivisionModel';

const MODES = ['Βήμα βήμα', 'Δεκαδικός ή περιοδικός;', 'Από περιοδικό σε κλάσμα'];
const Signed = ({ n, d }) => <span className="inline-flex items-center gap-0.5 whitespace-nowrap font-bold tabular-nums">{n < 0 && '−'}{d === 1 ? Math.abs(n) : <Frac n={Math.abs(n)} d={d} />}</span>;
// The decimal form of n/d; a long period is cut after eight digits.
const cut = ({ n, d }) => { const { digits, start } = expand(n, d); return start !== null && digits.length > 8; };
function Decimal({ n, d }) {
  const { negative, whole, digits, start } = expand(n, d), long = cut({ n, d }), head = digits.slice(0, long ? 8 : start ?? digits.length).join(''), period = start !== null && !long && digits.slice(start).join('');
  return <span className="whitespace-nowrap font-bold tabular-nums">{negative && '−'}{whole}{digits.length > 0 && ','}{head}{period && <><span className="inline-block border-t-2 border-current pt-px leading-none" data-period>{period}</span><span className="sr-only"> με περίοδο {period}</span></>}{long && '…'}</span>;
}

function StepMode() {
  const [index, setIndex] = useState(0), [count, setCount] = useState(0), [claimed, setClaimed] = useState(false), item = DIVISIONS[index], [n, d] = item, { whole, steps, remainder, ended, repeated, last } = divisionAt(item, count);
  const cell = 'grid min-w-12 place-items-center rounded-lg border px-2 py-1 text-lg font-bold tabular-nums';
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Διαιρώ <Eq>{n} : {d}</Eq>. Το ακέραιο πηλίκο είναι {whole}. Βρες τα δεκαδικά ψηφία ένα ένα. Αν καταλάβεις ότι θα επαναληφθούν, πάτησε το κουμπί «Τα ψηφία θα επαναληφθούν».</p>
      <div className={`${cardClass} space-y-3`}>
        <p className="text-2xl font-black tabular-nums" data-quotient>{whole}{!(ended && count === 0) && ','}{steps.map(step => step.digit).join('')}{!ended && '…'}</p>
        <ol className="flex flex-wrap gap-2" aria-label="Υπόλοιπα και ψηφία">
          {steps.map((step, i) => <li key={i} className="grid gap-1 text-center"><span className={`${cell} border-orange-400 ${claimed && repeated && step.remainder === remainder ? 'bg-orange-200 dark:bg-orange-500/40' : 'bg-background'}`}><span className="sr-only">υπόλοιπο </span>{step.remainder}</span><span className={`${cell} border-teal-500 bg-background`}><span className="sr-only">ψηφίο </span>{step.digit}</span></li>)}
          <li className="grid gap-1 text-center"><span className={`${cell} self-start border-2 border-orange-500 ${claimed && repeated ? 'bg-orange-200 dark:bg-orange-500/40' : 'bg-background'}`} data-remainder><span className="sr-only">υπόλοιπο τώρα </span>{remainder}</span></li>
        </ol>
        <p className="text-sm text-muted-foreground">Πάνω είναι τα υπόλοιπα και κάτω τα ψηφία του πηλίκου. Το τελευταίο υπόλοιπο έχει πιο έντονο πλαίσιο.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={ended || count >= last} className={`${buttonClass(true)} disabled:opacity-50`} onClick={() => { setCount(count + 1); setClaimed(false); }}>Επόμενο ψηφίο</button>
        <button type="button" disabled={ended} className={`${buttonClass(false)} disabled:opacity-50`} onClick={() => setClaimed(true)}>Τα ψηφία θα επαναληφθούν</button>
        <button type="button" className={buttonClass(false)} onClick={() => { setIndex((index + 1) % DIVISIONS.length); setCount(0); setClaimed(false); }}>Άλλη διαίρεση</button>
      </div>
      <div role="status" aria-live="polite">
        {ended && <p className={rightClass}><strong>Υπόλοιπο 0.</strong> Η διαίρεση τελείωσε και ο αριθμός είναι δεκαδικός: <Eq>{n} : {d} = <Decimal n={n} d={d} /></Eq></p>}
        {claimed && !ended && (repeated
          ? <p className={rightClass}><strong>Σωστά.</strong> Το υπόλοιπο {remainder} ξαναβγήκε, άρα τα ψηφία επαναλαμβάνονται: <Eq>{n} : {d} = <Decimal n={n} d={d} /></Eq></p>
          : <p className={mistakeClass}><strong>Δεν το δείχνουν ακόμη τα υπόλοιπα.</strong> Το υπόλοιπο {remainder} βγήκε μόνο μία φορά ως τώρα. Βρες και το επόμενο ψηφίο.</p>)}
        {!claimed && !ended && count >= last && <p className={mistakeClass}><strong>Σταμάτησε εδώ.</strong> Σύγκρινε το τελευταίο υπόλοιπο με τα προηγούμενα. Τι παρατηρείς;</p>}
      </div>
    </div>
  );
}

function KindMode() {
  const [index, setIndex] = useState(0), [guess, setGuess] = useState(null), item = FRACTIONS[index], [n, d] = item, simple = ratio(n, d), right = guess === kindOf(item);
  return (
    <div className="space-y-5">
      <p className="flex flex-wrap items-center gap-2 text-lg leading-relaxed"><span>Χωρίς διαίρεση: τι είναι το</span> <span className="text-2xl"><Signed n={n} d={d} /></span><span>σε δεκαδική μορφή;</span></p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Πρόβλεψη">{KINDS.map((label, i) => <button type="button" key={label} aria-pressed={guess === i} className={buttonClass(guess === i)} onClick={() => setGuess(i)}>{label}</button>)}</div>
      <button type="button" className={buttonClass(false)} onClick={() => { setIndex((index + 1) % FRACTIONS.length); setGuess(null); }}>Άλλο κλάσμα</button>
      <div role="status" aria-live="polite">
        {guess !== null && (
          <div className={right ? rightClass : mistakeClass}>
            <p><strong>{right ? 'Σωστή πρόβλεψη.' : 'Η πρόβλεψη δεν ήταν σωστή.'}</strong></p>
            {simple.d !== d && <p className="flex flex-wrap items-center gap-2"><span>Απλοποιώ πρώτα:</span> <Signed n={n} d={d} /><span>=</span><Signed {...simple} /></p>}
            <p>{reasonFor(item)}</p>
            <p className="flex flex-wrap items-center gap-2"><Signed n={n} d={d} /><span>=</span><Decimal n={n} d={d} /></p>
          </div>)}
      </div>
    </div>
  );
}

function BackMode() {
  const [index, setIndex] = useState(0), [text, setText] = useState(['', '']), [checked, setChecked] = useState(false), item = PERIODICS[index], [n, d] = item;
  const [a, b] = text.map(parseInteger), ready = a !== null && b !== null, verdict = ready && judgeFraction(item, a, b), bad = text.some(t => t && !/^\s*[+\-−–]?\s*(\d{1,3})?\s*$/.test(t));
  const field = (i, label) => <label className="grid gap-1 text-sm font-bold">{label}<input type="text" autoComplete="off" value={text[i]} onChange={event => { setText(text.map((t, k) => (k === i ? event.target.value : t))); setChecked(false); }} className="h-12 w-28 rounded-lg border-2 border-dashed border-teal-600/60 bg-background text-center text-xl font-black tabular-nums outline-none focus:border-teal-600" /></label>;
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Ποιο κλάσμα είναι ίσο με τον αριθμό <span className="text-2xl"><Decimal n={n} d={d} /></span>;</p>
      <div className={`${cardClass} grid justify-items-center gap-2`}>{field(0, 'Αριθμητής')}<span className="h-0.5 w-32 bg-current" aria-hidden="true" />{field(1, 'Παρονομαστής')}</div>
      {bad && <p className="text-base leading-relaxed" role="alert">Γράψε ακέραιους με το πολύ τρία ψηφία, π.χ. −25 ή 30.</p>}
      <div className="flex flex-wrap gap-2"><button type="button" disabled={!ready} className={`${buttonClass(true)} disabled:opacity-50`} onClick={() => setChecked(true)}>Έλεγξε</button><button type="button" className={buttonClass(false)} onClick={() => { setIndex((index + 1) % PERIODICS.length); setText(['', '']); setChecked(false); }}>Άλλος αριθμός</button></div>
      <div role="status" aria-live="polite">
        {checked && verdict === 'zero' && <p className={mistakeClass}><strong>Όχι ακόμη.</strong> Ο παρονομαστής δεν μπορεί να είναι 0.</p>}
        {checked && (verdict === 'right' || verdict === 'reducible') && <p className={rightClass}><strong>Σωστά.</strong> {verdict === 'right' ? 'Το κλάσμα είναι ανάγωγο.' : 'Το κλάσμα είναι ίσο με τον αριθμό. Μπορείς να το απλοποιήσεις;'}</p>}
        {checked && (verdict === 'sign' || verdict === 'wrong') && <p className={mistakeClass}><strong>Όχι ακόμη.</strong> Το κλάσμα που έγραψες είναι ίσο με <Decimal {...ratio(a, b)} />{cut(ratio(a, b)) ? ' ' : '. '}{verdict === 'sign' ? 'Έλεγξε το πρόσημο.' : 'Πόσα ψηφία έχει η περίοδος; Με ποιον αριθμό πολλαπλασιάζεις;'}</p>}
      </div>
    </div>
  );
}

export function DecimalFormExplorer() {
  const [mode, setMode] = useState(0), Part = [StepMode, KindMode, BackMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο δεκαδικής μορφής</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Ακολούθησε τα υπόλοιπα μιας διαίρεσης, πρόβλεψε αν τα ψηφία τελειώνουν και βρες το κλάσμα ενός περιοδικού.</p>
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
