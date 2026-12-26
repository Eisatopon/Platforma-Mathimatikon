import { useState } from 'react';
import { Eq, buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { parseInteger } from './multiplicationModel';
import { rightClass } from './PointsExplorer';
import { write } from './rationalModel';
import { LIMIT, NUMBERS, PAIRS, SIZES, TASKS, answerOf, fullText, judgeRatio, judgeResult, judgeShift, orderOf, parseFactor, rawExponent, shift } from './smallNumbersModel';

const MODES = ['Μετακίνησε την υποδιαστολή', 'Σύγκρινε μεγέθη', 'Γινόμενο και πηλίκο'];
const inputClass = 'h-12 w-24 rounded-lg border-2 border-dashed border-teal-600/60 bg-background text-center text-xl font-black tabular-nums outline-none focus:border-teal-600';
const Sup = ({ children }) => <sup className="text-[0.65em]"><span className="sr-only"> στην </span>{children}</sup>;
const Ten = ({ to }) => <Eq>10<Sup>{write(to)}</Sup></Eq>;
const Form = ({ factor, exponent }) => <Eq>{fullText(factor)} · 10<Sup>{write(exponent)}</Sup></Eq>;
const places = n => (n === 1 ? '1 θέση' : `${n} θέσεις`);
const isInteger = text => /^\s*[+\-−–]?\s*(\d{1,3})?\s*$/.test(text);
const Field = ({ label, value, onChange }) => <label className="grid w-min gap-1 text-sm font-bold">{label}<input type="text" autoComplete="off" value={value} onChange={event => onChange(event.target.value)} className={inputClass} /></label>;

function ShiftMode() {
  const [index, setIndex] = useState(0), [k, setK] = useState(0), [checked, setChecked] = useState(false), number = NUMBERS[index], hint = judgeShift(number, k), right = checked && hint === null, order = orderOf(number);
  const move = step => { setK(k + step); setChecked(false); };
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Μετακίνησε την υποδιαστολή, ώσπου ο αριθμός <Eq>{fullText(number)}</Eq> να γραφτεί σε τυποποιημένη μορφή. Η τιμή του δεν αλλάζει.</p>
      <div className={`${cardClass} overflow-x-auto py-6 text-center text-xl sm:text-2xl`} data-form><Eq><Form factor={shift(number, k)} exponent={-k} /></Eq></div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Μετακίνηση της υποδιαστολής">
        <button type="button" disabled={k <= -LIMIT} className={`${buttonClass(false)} disabled:opacity-50`} onClick={() => move(-1)}>← Μία θέση αριστερά</button>
        <button type="button" disabled={k >= LIMIT} className={`${buttonClass(false)} disabled:opacity-50`} onClick={() => move(1)}>Μία θέση δεξιά →</button>
      </div>
      <div className="flex flex-wrap gap-2"><button type="button" className={buttonClass(true)} onClick={() => setChecked(true)}>Έλεγξε</button><button type="button" className={buttonClass(false)} onClick={() => { setIndex((index + 1) % NUMBERS.length); setK(0); setChecked(false); }}>Άλλος αριθμός</button></div>
      <div role="status" aria-live="polite">
        {right && <p className={rightClass}><strong>Σωστά.</strong> Η υποδιαστολή πήγε {places(Math.abs(k))} {k > 0 ? 'δεξιά' : 'αριστερά'}, άρα ο εκθέτης είναι {write(order)}. Ο αριθμός {order < 0 ? 'είναι μικρότερος από 1, γι’ αυτό ο εκθέτης είναι αρνητικός' : 'είναι μεγαλύτερος από 10, γι’ αυτό ο εκθέτης είναι θετικός'}.</p>}
        {checked && !right && <p className={mistakeClass}><strong>Όχι ακόμη.</strong> {hint}</p>}
      </div>
    </div>
  );
}

function SizeMode() {
  const [index, setIndex] = useState(0), [text, setText] = useState(''), [checked, setChecked] = useState(false), pair = PAIRS[index], [small, big] = pair.map(i => SIZES[i]), x = parseInteger(text), hint = x !== null && judgeRatio(pair, x);
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">{[small, big].map(({ name, e }) => <div key={name} className={`${cardClass} text-center`}><p className="text-base font-bold">{name}</p><p className="mt-1 text-2xl"><Ten to={e} /> m</p></div>)}</div>
      <p className="text-lg leading-relaxed">Τα μήκη είναι κατά προσέγγιση. Πόσες φορές μεγαλύτερο είναι το δεύτερο μήκος από το πρώτο; Η απάντηση είναι μια δύναμη του 10. Γράψε μόνο τον εκθέτη της.</p>
      <div className="flex flex-wrap items-end gap-2"><Field label="Εκθέτης" value={text} onChange={value => { setText(value); setChecked(false); }} /><button type="button" disabled={x === null} className={`${buttonClass(true)} disabled:opacity-50`} onClick={() => setChecked(true)}>Έλεγξε</button><button type="button" className={buttonClass(false)} onClick={() => { setIndex((index + 1) % PAIRS.length); setText(''); setChecked(false); }}>Άλλο ζευγάρι</button></div>
      {!isInteger(text) && <p className="text-base leading-relaxed" role="alert">Γράψε μόνο τον εκθέτη του 10, π.χ. −2 ή 5.</p>}
      <div role="status" aria-live="polite">
        {checked && x !== null && (hint === null
          ? <p className={rightClass}><strong>Σωστά.</strong> <span className="whitespace-nowrap"><Ten to={big.e} /> : <Ten to={small.e} /> = <Ten to={x} /></span>, δηλαδή {fullText({ m: 1, e: x })} φορές μεγαλύτερο.</p>
          : <p className={mistakeClass}><strong>Όχι ακόμη.</strong> {hint}</p>)}
      </div>
    </div>
  );
}

function ResultMode() {
  const [index, setIndex] = useState(0), [text, setText] = useState(['', '']), [checked, setChecked] = useState(false), task = TASKS[index], answer = answerOf(task), raw = rawExponent(task);
  const factor = parseFactor(text[0]), x = parseInteger(text[1]), ready = factor !== null && x !== null, hint = ready && judgeResult(task, factor, x), change = i => value => { setText(text.map((t, k) => (k === i ? value : t))); setChecked(false); };
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Υπολόγισε και γράψε το αποτέλεσμα σε τυποποιημένη μορφή: <span className="text-xl"><Eq>(<Form {...task.p} />)</Eq> {task.times ? '·' : ':'} <Eq>(<Form {...task.q} />)</Eq></span></p>
      <div className="flex items-end gap-3"><Field label="Πρώτος παράγοντας" value={text[0]} onChange={change(0)} /><span className="whitespace-nowrap pb-3 text-xl font-black">· 10</span><Field label="Εκθέτης" value={text[1]} onChange={change(1)} /></div>
      <div className="flex flex-wrap gap-2"><button type="button" disabled={!ready} className={`${buttonClass(true)} disabled:opacity-50`} onClick={() => setChecked(true)}>Έλεγξε</button><button type="button" className={buttonClass(false)} onClick={() => { setIndex((index + 1) % TASKS.length); setText(['', '']); setChecked(false); }}>Άλλη πράξη</button></div>
      {((text[0].trim() && !/^\s*\d{1,4}([.,]\d{0,4})?\s*$/.test(text[0])) || !isInteger(text[1])) && <p className="text-base leading-relaxed" role="alert">Ο πρώτος παράγοντας είναι θετικός αριθμός, π.χ. 4 ή 1,8. Ο εκθέτης είναι ακέραιος, π.χ. −3.</p>}
      <div role="status" aria-live="polite">
        {checked && ready && (hint === null
          ? <div className={rightClass}>
            <p><strong>Σωστά.</strong> Οι πρώτοι παράγοντες δίνουν <Eq>{fullText(task.p.factor)} {task.times ? '·' : ':'} {fullText(task.q.factor)} = {fullText(task.raw)}</Eq> και οι δυνάμεις δίνουν <Ten to={raw} />.</p>
            {raw !== answer.exponent && <p>Διορθώνω τη μορφή: <Form factor={task.raw} exponent={raw} /> = <Eq><Form {...answer} />.</Eq></p>}
          </div>
          : <p className={mistakeClass}><strong>Όχι ακόμη.</strong> {hint}</p>)}
      </div>
    </div>
  );
}

export function SmallNumbersExplorer() {
  const [mode, setMode] = useState(0), Part = [ShiftMode, SizeMode, ResultMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο μικρών και μεγάλων αριθμών</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Μετακίνησε την υποδιαστολή, σύγκρινε μεγέθη από το άτομο ως τη Γη και κάνε πράξεις σε τυποποιημένη μορφή.</p>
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
