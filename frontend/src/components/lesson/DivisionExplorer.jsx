import { useState } from 'react';
import { describeDivision, describeDivisibility, PROBLEMS, solveProblem, WEEKDAYS } from './divisionModel';

const MODES = ['Πηλίκο και υπόλοιπο', 'Διαιρεί ή όχι;', 'Τι σημαίνει το υπόλοιπο'];

const buttonClass = active => `rounded-xl border px-3 py-2 text-sm font-bold transition ${active ? 'border-violet-700 bg-violet-700 text-white' : 'border-border bg-background hover:border-violet-500'}`;
const cardClass = 'rounded-xl border border-border bg-card p-4';
const textClass = `${cardClass} text-base leading-relaxed`;
const mistakeClass = 'rounded-lg bg-rose-50 p-3 text-base leading-relaxed text-rose-900 dark:bg-rose-500/10 dark:text-rose-200';
const stepClass = 'grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-border bg-background text-lg font-bold disabled:opacity-30';

// Equalities stay on one line, also on a phone.
const Eq = ({ children }) => <span className="whitespace-nowrap font-bold tabular-nums">{children}</span>;

function Slider({ label, value, onChange, min, max }) {
  return (
    <div className={cardClass}>
      <div className="text-sm font-bold">{label}: <strong>{value}</strong></div>
      <div className="mt-2 flex items-center gap-2">
        <button type="button" className={stepClass} aria-label={`${label}: ένα λιγότερο`} disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
        <input className="block w-full min-w-0 accent-violet-700" type="range" aria-label={label} min={min} max={max} value={value} onChange={event => onChange(Number(event.target.value))} />
        <button type="button" className={stepClass} aria-label={`${label}: ένα περισσότερο`} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
      </div>
    </div>
  );
}

function Dots({ amount, color }) {
  return Array.from({ length: amount }, (_, i) => <span key={i} data-dot={color} className={`h-3 w-3 rounded-full ${color === 'group' ? 'bg-sky-600 dark:bg-sky-400' : 'bg-orange-600 dark:bg-orange-400'}`} />);
}
// The dividend as full groups of δ and the dots that are left.
function GroupsModel({ divisor, quotient, remainder }) {
  const columns = { gridTemplateColumns: `repeat(${Math.min(divisor, divisor > 4 ? Math.ceil(divisor / 2) : 2)}, max-content)` };
  return (
    <div role="img" aria-label={`Πλήρεις ομάδες των ${divisor}: ${quotient}. Περισσεύουν: ${remainder}.`} className="flex flex-wrap items-center gap-2">
      {Array.from({ length: quotient }, (_, i) => <div key={i} data-group className="grid gap-1 rounded-lg border-2 border-sky-700 p-1.5 dark:border-sky-400" style={columns}><Dots amount={divisor} color="group" /></div>)}
      {remainder > 0 && <div className="grid gap-1 rounded-lg border-2 border-dashed border-orange-600 p-1.5 dark:border-orange-400" style={columns}><Dots amount={remainder} color="left" /></div>}
    </div>
  );
}

// The number between the multiples of δ.
function MultiplesLine({ number, divisor, from, to }) {
  const x = value => 28 + ((value - from) / (to - from)) * 304;
  const units = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return (
    <svg viewBox="0 0 360 104" className="w-full" role="img" aria-label={`Αριθμογραμμή από το ${from} έως το ${to}, με τα πολλαπλάσια του ${divisor} και τον αριθμό ${number}`}>
      <line x1="14" x2="346" y1="58" y2="58" stroke="currentColor" strokeWidth="1.5" />
      {units.map(value => <line key={value} x1={x(value)} x2={x(value)} y1={value % divisor === 0 ? 48 : 54} y2={value % divisor === 0 ? 68 : 62} stroke="currentColor" strokeWidth={value % divisor === 0 ? 2.5 : 1} />)}
      {units.filter(value => value % divisor === 0).map(value => <text key={value} x={x(value)} y="88" textAnchor="middle" fontSize="16" fontWeight="700" fill="currentColor">{value}</text>)}
      <circle cx={x(number)} cy="58" r="6" className="fill-orange-600 dark:fill-orange-400" />
      <text x={x(number)} y="34" textAnchor="middle" fontSize="18" fontWeight="800" className="fill-orange-700 dark:fill-orange-300">{number}</text>
    </svg>
  );
}

function DivisionResult({ dividend, divisor }) {
  const item = describeDivision(dividend, divisor);
  if (item === null) {
    return (
      <div className={`${cardClass} space-y-2 text-base leading-relaxed`}>
        <p className="text-xl font-black">Η διαίρεση με το 0 δεν ορίζεται.</p>
        <p>{dividend === 0
          ? 'Κάθε αριθμός επί 0 κάνει 0. Άρα οποιοδήποτε πηλίκο θα ταίριαζε και δεν υπάρχει μία μόνο απάντηση.'
          : `Κάθε αριθμός επί 0 κάνει 0, άρα δεν φτάνουμε ποτέ στο ${dividend}. Ούτε γίνεται το υπόλοιπο να είναι μικρότερο από το 0.`}</p>
      </div>
    );
  }
  const { quotient, remainder, exact, line, tooSmall, tooLarge, exchanged } = item;
  return (
    <div className="space-y-5">
      <div className={`${cardClass} space-y-3 text-base leading-relaxed`}>
        {dividend > 0 && <GroupsModel divisor={divisor} quotient={quotient} remainder={remainder} />}
        <p className="text-xl font-black tabular-nums">{line}</p>
        <p>Πηλίκο <strong>{quotient}</strong> και υπόλοιπο <strong>{remainder}</strong>.</p>
        <p><strong>Δοκιμή:</strong> <Eq>{divisor}·{quotient} + {remainder} = {dividend}</Eq> και <Eq>{remainder} &lt; {divisor}</Eq>.</p>
        {dividend === 0 && <p>Δεν υπάρχει τίποτα να μοιράσεις, άρα το πηλίκο και το υπόλοιπο είναι 0.</p>}
        {dividend > 0 && quotient === 0 && <p>Ο διαιρετέος είναι μικρότερος από τον διαιρέτη. Δεν γίνεται ούτε μία ομάδα, άρα περισσεύουν όλα.</p>}
        {exact && dividend > 0 && <p>Δεν περισσεύει τίποτα: η διαίρεση είναι <strong>τέλεια</strong>.</p>}
        {divisor === 1 && dividend > 0 && <p>Όταν διαιρούμε με το 1, το πηλίκο είναι ο ίδιος ο αριθμός.</p>}
      </div>
      <div className={`${cardClass} space-y-2 text-base leading-relaxed`}>
        <h4 className="font-bold">Γιατί όχι άλλο πηλίκο;</h4>
        {tooSmall && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> <Eq>{tooSmall.line}</Eq>. Η ισότητα είναι σωστή, αλλά το {tooSmall.remainder} δεν είναι μικρότερο από το {divisor}. Γίνεται ακόμη μία ομάδα.</p>}
        <p>Με πηλίκο {tooLarge.quotient} θα θέλαμε <Eq>{divisor}·{tooLarge.quotient} = {tooLarge.product}</Eq>, που είναι περισσότερα από {dividend}.</p>
      </div>
      {exchanged && (
        <p className={textClass}>
          <strong>Πρόκληση: Δείχνει η ίδια ισότητα και διαίρεση με το {exchanged.divisor};</strong>{' '}
          {exchanged.valid
            ? <>Ναι, επειδή <Eq>{remainder} &lt; {exchanged.divisor}</Eq>. Τότε το πηλίκο είναι {divisor} και το υπόλοιπο {remainder}.</>
            : <>Όχι, επειδή το υπόλοιπο {remainder} δεν είναι μικρότερο από το {exchanged.divisor}.</>}
        </p>
      )}
    </div>
  );
}

function DivisibilityResult({ number, divisor }) {
  const item = describeDivisibility(number, divisor);
  return (
    <div className="space-y-5">
      <div className={`${cardClass} space-y-3 text-base leading-relaxed`}>
        <p className="text-xl font-black">{item.divides ? `Ναι, το ${divisor} διαιρεί το ${number}.` : `Όχι, το ${divisor} δεν διαιρεί το ${number}.`}</p>
        <p><Eq>{number} = {divisor}·{item.quotient} + {item.remainder}</Eq>. Το υπόλοιπο {item.divides ? 'είναι 0' : 'δεν είναι 0'}.</p>
        <div className="mx-auto w-full max-w-md"><MultiplesLine number={number} divisor={divisor} from={item.from} to={item.to} /></div>
        <p>{item.divides ? `Ο αριθμός ${number} πέφτει πάνω σε πολλαπλάσιο του ${divisor}.` : `Ο αριθμός ${number} πέφτει ανάμεσα σε δύο πολλαπλάσια του ${divisor}: το ${item.lower} και το ${item.upper}.`}</p>
      </div>
      {item.divides ? <>
        <div className={textClass}>
          <strong>Το ίδιο με τρεις τρόπους:</strong>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Το {divisor} διαιρεί το {number}.</li>
            <li>Το {divisor} είναι διαιρέτης του {number}.</li>
            <li>Το {number} είναι πολλαπλάσιο του {divisor}.</li>
          </ul>
        </div>
        {number === divisor
          ? <p className={textClass}>Κάθε φυσικός αριθμός, εκτός από το 0, διαιρεί τον εαυτό του.</p>
          : <p className={mistakeClass}><strong>Συχνό λάθος:</strong> «το {number} διαιρεί το {divisor}». Εδώ το {number} είναι το πολλαπλάσιο και το {divisor} είναι ο διαιρέτης.</p>}
        {divisor === 1 && <p className={textClass}>Το 1 διαιρεί κάθε φυσικό αριθμό.</p>}
      </> : <>
        <p className={textClass}><strong>Πώς θα γινόταν τέλεια;</strong> Αν αφαιρέσεις {item.toLower}, φτάνεις στο {item.lower}. Αν προσθέσεις {item.toUpper}, φτάνεις στο {item.upper}.</p>
        {item.quotient > 0 && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> «το {divisor} διαιρεί το {number}, επειδή βρήκα πηλίκο {item.quotient}». Πηλίκο υπάρχει πάντα. Αυτό που κοιτάμε είναι αν το υπόλοιπο είναι 0.</p>}
      </>}
    </div>
  );
}

export function DivisionExplorer() {
  const [mode, setMode] = useState(0);
  const [dividend, setDividend] = useState(23), [divisor, setDivisor] = useState(4);
  const [number, setNumber] = useState(86), [candidate, setCandidate] = useState(7);
  const [problemId, setProblemId] = useState('pack'), [total, setTotal] = useState(130), [size, setSize] = useState(50), [start, setStart] = useState(1);
  const [shown, setShown] = useState(false);

  // Any change of the data hides the result, so the prediction always comes first.
  const changing = setter => value => { setter(value); setShown(false); };
  const problem = PROBLEMS.find(entry => entry.id === problemId);
  const solution = solveProblem(problem, total, size, start);

  const reveal = question => (
    <div className={cardClass}>
      <p className="text-base leading-relaxed"><strong>Πρόβλεψε πρώτα:</strong> {question}</p>
      <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={() => setShown(current => !current)}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
    </div>
  );
  const big = text => <div className="rounded-xl bg-card p-4 text-center text-4xl font-black tabular-nums">{text}</div>;

  return (
    <section className="overflow-hidden rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-fuchsia-50 dark:border-violet-500/30 dark:from-violet-500/10 dark:via-card dark:to-fuchsia-500/10">
      <header className="border-b border-violet-200 p-4 sm:p-5 dark:border-violet-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-violet-800 dark:text-violet-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο διαίρεσης</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Φτιάξε ίσες ομάδες, δες πότε ένας αριθμός διαιρεί έναν άλλον και αποφάσισε τι σημαίνει το υπόλοιπο σε ένα πρόβλημα.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((label, i) => <button type="button" key={label} aria-pressed={mode === i} onClick={() => changing(setMode)(i)} className={buttonClass(mode === i)}>{label}</button>)}
        </div>

        {mode === 0 && <>
          <div className="grid gap-5 sm:grid-cols-2">
            <Slider label="Διαιρετέος Δ" value={dividend} onChange={changing(setDividend)} min={0} max={60} />
            <Slider label="Διαιρέτης δ" value={divisor} onChange={changing(setDivisor)} min={0} max={12} />
          </div>
          {big(`${dividend} : ${divisor}`)}
          {reveal(divisor === 0 ? 'γίνεται αυτή η διαίρεση;' : `πόσες ομάδες των ${divisor} γίνονται και πόσα περισσεύουν;`)}
        </>}

        {mode === 1 && <>
          <div className="grid gap-5 sm:grid-cols-2">
            <Slider label="Αριθμός" value={number} onChange={changing(setNumber)} min={1} max={200} />
            <Slider label="Πιθανός διαιρέτης" value={candidate} onChange={changing(setCandidate)} min={1} max={20} />
          </div>
          {reveal(`το ${candidate} διαιρεί το ${number}; Αν όχι, ποιο είναι το πιο κοντινό πολλαπλάσιο του ${candidate};`)}
        </>}

        {mode === 2 && <>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή προβλήματος">
            {PROBLEMS.map(entry => <button key={entry.id} type="button" aria-pressed={problemId === entry.id} className={buttonClass(problemId === entry.id)} onClick={() => changing(setProblemId)(entry.id)}>{entry.label}</button>)}
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Slider label="Συνολικό πλήθος" value={total} onChange={changing(setTotal)} min={10} max={300} />
            {problem.fixedDivisor
              ? <label className={`${cardClass} block text-sm font-bold`}>Σημερινή ημέρα
                <select aria-label="Σημερινή ημέρα" className="mt-2 block w-full rounded-lg border border-border bg-background px-3 py-2 text-base" value={start} onChange={event => changing(setStart)(Number(event.target.value))}>
                  {WEEKDAYS.map((day, i) => <option key={day} value={i}>{day}</option>)}
                </select>
              </label>
              : <Slider label="Διαιρέτης" value={size} onChange={changing(setSize)} min={2} max={60} />}
          </div>
          <p className="rounded-xl bg-card p-4 text-lg font-bold leading-relaxed">{solution.question}</p>
          {reveal('ποια διαίρεση θα κάνεις; Η απάντηση είναι το πηλίκο, το υπόλοιπο ή κάτι άλλο;')}
        </>}

        <div role="status" aria-live="polite">
          {shown && mode === 0 && <DivisionResult dividend={dividend} divisor={divisor} />}
          {shown && mode === 1 && <DivisibilityResult number={number} divisor={candidate} />}
          {shown && mode === 2 && (
            <div className={`${cardClass} space-y-3 text-base leading-relaxed`}>
              <p><Eq>{solution.line}</Eq>, με <Eq>{solution.division.remainder} &lt; {solution.divisor}</Eq>.</p>
              <p>{solution.why}</p>
              <p className="text-xl font-black">Απάντηση: {solution.answer}</p>
              <p>Την απάντηση τη δίνει {solution.uses.toLocaleLowerCase('el-GR')}{solution.uses === 'Το πηλίκο συν 1' ? ', για να μη μείνει κανείς έξω' : ''}.</p>
              {solution.mistake && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> {solution.mistake.value}. {solution.mistake.why}</p>}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
