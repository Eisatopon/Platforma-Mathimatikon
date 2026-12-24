import { useState } from 'react';
import { divide, divideNatural, fits } from './dividingFractionModel';
import { Eq, Frac, Slider, blockClass, buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { LengthBar, Mixed, Num, the } from './MultiplyingFractionExplorer';

const MODES = ['Πόσες φορές χωρά;', 'Αντίστροφος και κανόνας', 'Μεγαλώνει ή μικραίνει;'];
const FILL = ['fill-teal-700 dark:fill-teal-500', 'fill-teal-300 dark:fill-teal-300', 'fill-orange-300 dark:fill-orange-400'];

// n/d as pupils write it: a natural number stays without a denominator.
const Value = ({ n, d }) => (d === 1 ? <span className="font-bold tabular-nums">{n}</span> : <Frac n={n} d={d} />);

function Undefined({ counting = false }) {
  return (
    <div className={blockClass}>
      <p className="text-xl font-black">Διαίρεση με το 0 δεν γίνεται.</p>
      {counting
        ? <p>Όσα κομμάτια με μήκος 0 κι αν βάλουμε στη σειρά, το μήκος μένει 0. Γι’ αυτό δεν έχει νόημα να ρωτήσουμε πόσες φορές χωρά το 0.</p>
        : <p>Το 0 δεν έχει αντίστροφο. Όποιον αριθμό κι αν πολλαπλασιάσουμε με το 0, βρίσκουμε 0 και όχι 1.</p>}
      <p>Διάλεξε διαιρέτη που δεν είναι 0.</p>
    </div>
  );
}

// The dividend as a strip. Every whole divisor has one colour, light and dark in turn; the rest is orange.
function Strip({ item, max, label }) {
  const { dividend, divisor, times, rest, common } = item, unit = 480 / (max * common);
  const blocks = [...Array.from({ length: times }, (_, i) => [i * divisor, divisor, i % 2]), ...(rest ? [[times * divisor, rest, 2]] : [])];
  return (
    <svg viewBox="0 0 484 84" className="block w-full" role="img" aria-label={label}>
      {blocks.map(([from, size, kind], i) => <rect key={i} data-kind={kind === 2 ? 'rest' : 'whole'} x={2 + from * unit} y="2" width={size * unit} height="50" strokeWidth="2" className={`stroke-slate-700 dark:stroke-slate-200 ${FILL[kind]}`} />)}
      <line x1="2" x2="482" y1="58" y2="58" strokeWidth="2" className="stroke-slate-700 dark:stroke-slate-200" />
      {Array.from({ length: max + 1 }, (_, i) => <g key={i}>
        <line x1={2 + i * 480 / max} x2={2 + i * 480 / max} y1="54" y2="64" strokeWidth="2" className="stroke-slate-700 dark:stroke-slate-200" />
        <text x={i === 0 ? 2 : i === max ? 482 : 2 + i * 480 / max} y="80" fontSize="15" textAnchor={i === 0 ? 'start' : i === max ? 'end' : 'middle'} className="fill-slate-700 dark:fill-slate-200">{i}</text>
      </g>)}
      {dividend === 0 && <line x1="2" x2="2" y1="2" y2="52" strokeWidth="3" className="stroke-slate-700 dark:stroke-slate-200" />}
    </svg>
  );
}

function FitResult({ a, b, c, d }) {
  const item = fits(a, b, c, d);
  if (!item.possible) return <Undefined counting />;
  const { common, dividend, divisor, times, rest, quotient, leftover, part } = item, one = <Value n={a} d={b} />, two = <Value n={c} d={d} />;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black"><Eq>{one} : {two} = <Mixed item={quotient} /></Eq></p>
        <Strip item={item} max={Math.max(1, Math.ceil(a / b))} label={`Λωρίδα με μήκος ${a}/${b}. Ο διαιρέτης ${c}/${d} χωρά ολόκληρος ${times} ${times === 1 ? 'φορά' : 'φορές'}${rest ? ' και κάτι περισσεύει' : ''}.`} />
        {a > 0 && <p className="text-sm text-muted-foreground">{times > 0 ? <>Κάθε πράσινο κομμάτι, σκούρο ή ανοιχτό, είναι ένας ολόκληρος διαιρέτης.{rest > 0 && ' Πορτοκαλί: ό,τι περισσεύει.'}</> : 'Πορτοκαλί: όλος ο διαιρετέος. Είναι μικρότερος από τον διαιρέτη.'}</p>}
        {b === d
          ? <p>Τα μέρη έχουν ίδιο μέγεθος, άρα διαιρούμε τους αριθμητές: <Eq>{dividend} : {divisor}</Eq>.</p>
          : <p><strong>Με ίδια μέρη:</strong> {b !== common && <Eq>{one} = <Value n={dividend} d={common} /></Eq>}{b !== common && d !== common && ' και '}{d !== common && <Eq>{two} = <Value n={divisor} d={common} /></Eq>}. Τώρα διαιρούμε τους αριθμητές: <Eq>{dividend} : {divisor}</Eq>.</p>}
        {a === 0
          ? <p>Στο 0 ο διαιρέτης δεν χωρά καμία φορά. Το πηλίκο είναι 0.</p>
          : rest === 0
            ? <p>Ο διαιρέτης χωρά ακριβώς {times} {times === 1 ? 'φορά' : 'φορές'}.</p>
            : <p>{times === 0 ? 'Ο διαιρέτης δεν χωρά ούτε μία ολόκληρη φορά.' : <>Ο διαιρέτης χωρά {times} {times === 1 ? 'ολόκληρη φορά' : 'ολόκληρες φορές'}.</>} {times === 0 ? 'Έχουμε' : leftover.numerator === 1 ? 'Περισσεύει' : 'Περισσεύουν'} {leftover.denominator === 1 ? '1 μονάδα' : <>{the(leftover.numerator)} <Eq><Frac n={leftover.numerator} d={leftover.denominator} /></Eq> της μονάδας</>}. Το κομμάτι αυτό είναι {the(part.numerator)} <Eq><Frac n={part.numerator} d={part.denominator} /></Eq> του διαιρέτη.</p>}
      </div>
      {item.mistake && times > 0 && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> λέμε ότι {part.numerator === 1 ? 'περισσεύει' : 'περισσεύουν'} {the(part.numerator)} <Frac n={part.numerator} d={part.denominator} /> της μονάδας. Το κλάσμα του πηλίκου μετρά διαιρέτες, όχι μονάδες.</p>}
    </div>
  );
}

function RuleResult({ a, b, c, d }) {
  const item = divide(a, b, c, d);
  if (!item.possible) return <Undefined />;
  const { steps, terms: [p, q, r, s], result, mistake } = item;
  const one = <Frac n={a} d={b} />, two = <Frac n={c} d={d} />, answer = <Value n={result.numerator} d={result.denominator} />;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black"><Eq>{one} : {two} = {answer}</Eq></p>
        <p><strong>Ο αντίστροφος του διαιρέτη:</strong> {c === d ? <>το {two} είναι ίσο με το 1, άρα και ο αντίστροφός του είναι 1.</> : <>είναι το <Frac n={d} d={c} />, γιατί <Eq>{two} · <Frac n={d} d={c} /> = 1</Eq>.</>}</p>
        <p><strong>Από διαίρεση σε πολλαπλασιασμό:</strong> <Eq>{one} : {two} = {one} · <Frac n={d} d={c} /></Eq>.</p>
        {steps.length > 0 && <ol className="list-decimal space-y-2 pl-5">
          {steps.map(({ divisor: g, from, terms: t }, i) => <li key={i}>Το {from[0]} και το {from[1]} διαιρούνται με το {g}. Μένει <Eq><Frac n={t[0]} d={t[1]} /> · <Frac n={t[2]} d={t[3]} /></Eq>.</li>)}
        </ol>}
        <p><strong>Πολλαπλασιασμός:</strong> <Eq><Frac n={`${p}·${r}`} d={`${q}·${s}`} /> = {answer}</Eq>{result.isMixed && <>, δηλαδή <Mixed item={result} /></>}.</p>
        <p><strong>Έλεγχος:</strong> πηλίκο επί διαιρέτη. <Eq>{answer} · {two} = {one}</Eq>.</p>
      </div>
      {mistake && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> <Value n={mistake.numerator} d={mistake.denominator} />. Εδώ πολλαπλασιάσαμε με το {two}, χωρίς να πάρουμε τον αντίστροφό του.</p>}
    </div>
  );
}

const VERDICT = {
  '<': ['μικρότερος από το 1', 'μεγαλύτερο από το'],
  '=': ['ίσος με το 1', 'ίσο με το'],
  '>': ['μεγαλύτερος από το 1', 'μικρότερο από το'],
};

function SizeResult({ q, w, n, d }) {
  const item = divideNatural(q, w, n, d);
  if (!item.possible) return <Undefined />;
  const { top, divisorSign, result, value, mistake } = item, divisor = <Num w={w} n={n} d={d} />, answer = <Mixed item={result} />, max = Math.max(q, value, 1);
  const spoken = [result.whole || !result.rest ? result.whole : null, result.rest ? `${result.rest}/${result.denominator}` : null].filter(part => part !== null).join(' και ');
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black"><Eq>{q} : {divisor} = {answer}</Eq></p>
        <div className="max-w-xl space-y-2">
          <p className="text-sm font-bold">Διαιρετέος: {q}</p>
          <LengthBar value={q} max={max} kind="painted" label={`Λωρίδα με μήκος ${q}.`} />
          <p className="text-sm font-bold">Πηλίκο: {answer}</p>
          <LengthBar value={value} max={max} kind="taken" label={`Λωρίδα με μήκος ${spoken}, στην ίδια κλίμακα.`} />
        </div>
        {q === 0
          ? <p>Το 0 με όποιον αριθμό κι αν διαιρεθεί, εκτός από το 0, δίνει 0.</p>
          : <p>Ο διαιρέτης είναι {VERDICT[divisorSign][0]}. Άρα το πηλίκο είναι {VERDICT[divisorSign][1]} {q}.{divisorSign === '<' && ' Ένα κομμάτι μικρότερο από τη μονάδα χωρά περισσότερες φορές από όσες χωρά η μονάδα.'}</p>}
        {n > 0
          ? <>
            {w > 0 && <p><strong>Ο μεικτός ως κλάσμα:</strong> <Eq>{divisor} = <Frac n={top} d={d} /></Eq>.</p>}
            <p><strong>Πράξη:</strong> <Eq>{q} : <Frac n={top} d={d} /> = {q} · <Value n={d} d={top} /> = {answer}</Eq>.</p>
          </>
          : <p>Ο διαιρέτης είναι φυσικός αριθμός: <Eq>{q} : {w} = {w === 1 ? q : <Frac n={q} d={w} />}{w > 1 && (result.whole > 0 || result.denominator !== w) && <> = {answer}</>}</Eq>.</p>}
      </div>
      {mistake && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> <Mixed item={mistake} />. Εδώ πολλαπλασιάσαμε με το {divisor} αντί να διαιρέσουμε. {divisorSign === '<' ? `Έτσι βγήκε μικρότερο από το ${q}, ενώ έπρεπε να βγει μεγαλύτερο.` : `Έτσι βγήκε μεγαλύτερο από το ${q}, ενώ έπρεπε να βγει μικρότερο.`}</p>}
    </div>
  );
}

export function DividingFractionExplorer() {
  const [mode, setMode] = useState(0), [shown, setShown] = useState(false);
  const [a, setA] = useState(5), [b, setB] = useState(2), [c, setC] = useState(3), [d, setD] = useState(4);
  const [p, setP] = useState(3), [q, setQ] = useState(10), [r, setR] = useState(9), [s, setS] = useState(20);
  const [amount, setAmount] = useState(6), [w, setW] = useState(0), [n, setN] = useState(3), [den, setDen] = useState(5);

  // Any change of the data hides the result, so the prediction always comes first.
  const changing = setter => value => { setter(value); setShown(false); };
  const changeB = value => { setB(value); setA(Math.min(a, 3 * value)); };
  const changeD = value => { setD(value); setC(Math.min(c, 2 * value)); };
  const changeDen = value => { setDen(value); setN(Math.min(n, value - 1)); };

  const reveal = question => (
    <div className={cardClass}>
      <p className="text-base leading-loose"><strong>Πρόβλεψε πρώτα:</strong> {question}</p>
      <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={() => setShown(current => !current)}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
    </div>
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο διαίρεσης κλασμάτων</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Μέτρα πόσες φορές χωρά ο διαιρέτης, κάνε τη διαίρεση πολλαπλασιασμό και δες πότε το πηλίκο είναι μεγαλύτερο από τον διαιρετέο.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((label, i) => <button type="button" key={label} aria-pressed={mode === i} onClick={() => changing(setMode)(i)} className={buttonClass(mode === i)}>{label}</button>)}
        </div>

        {mode === 0 && <>
          <div className="grid gap-5 sm:grid-cols-2">
            <Slider label="Αριθμητής του διαιρετέου" value={a} onChange={changing(setA)} min={0} max={3 * b} />
            <Slider label="Παρονομαστής του διαιρετέου" value={b} onChange={changing(changeB)} min={1} max={8} />
            <Slider label="Αριθμητής του διαιρέτη" value={c} onChange={changing(setC)} min={0} max={2 * d} />
            <Slider label="Παρονομαστής του διαιρέτη" value={d} onChange={changing(changeD)} min={1} max={8} />
          </div>
          {reveal(<>πόσες φορές χωρά το <Value n={c} d={d} /> στο <Value n={a} d={b} />; Χωρά ακριβώς ή κάτι περισσεύει;</>)}
        </>}

        {mode === 1 && <>
          <div className="grid gap-5 sm:grid-cols-2">
            <Slider label="Αριθμητής του διαιρετέου" value={p} onChange={changing(setP)} min={1} max={20} />
            <Slider label="Παρονομαστής του διαιρετέου" value={q} onChange={changing(setQ)} min={1} max={20} />
            <Slider label="Αριθμητής του διαιρέτη" value={r} onChange={changing(setR)} min={0} max={20} />
            <Slider label="Παρονομαστής του διαιρέτη" value={s} onChange={changing(setS)} min={1} max={20} />
          </div>
          {reveal(<>στο <Eq><Frac n={p} d={q} /> : <Frac n={r} d={s} /></Eq> έχει αντίστροφο ο διαιρέτης; Ποιος είναι; Με ποιον πολλαπλασιασμό θα βρεις το πηλίκο;</>)}
        </>}

        {mode === 2 && <>
          <div className="grid gap-5 sm:grid-cols-2">
            <Slider label="Διαιρετέος" value={amount} onChange={changing(setAmount)} min={0} max={12} />
            <Slider label="Μονάδες του διαιρέτη" value={w} onChange={changing(setW)} min={0} max={3} />
            <Slider label="Αριθμητής του διαιρέτη" value={n} onChange={changing(setN)} min={0} max={den - 1} />
            <Slider label="Παρονομαστής του διαιρέτη" value={den} onChange={changing(changeDen)} min={2} max={6} />
          </div>
          {reveal(<>το <Eq>{amount} : <Num w={w} n={n} d={den} /></Eq> είναι μικρότερο, ίσο ή μεγαλύτερο από το {amount}; Πώς το καταλαβαίνεις πριν από την πράξη;</>)}
        </>}

        <div role="status" aria-live="polite">
          {shown && mode === 0 && <FitResult a={a} b={b} c={c} d={d} />}
          {shown && mode === 1 && <RuleResult a={p} b={q} c={r} d={s} />}
          {shown && mode === 2 && <SizeResult q={amount} w={w} n={n} d={den} />}
        </div>
      </div>
    </section>
  );
}
