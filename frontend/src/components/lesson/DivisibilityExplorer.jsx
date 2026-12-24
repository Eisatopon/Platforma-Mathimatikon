import { useState } from 'react';
import { formatNumber } from './naturalNumberModel';
import { checkRule, compareNumbers, describeFactors, DIVISORS, powerText, RULES, SITUATIONS } from './divisibilityModel';

const MODES = ['Διαιρείται ή όχι;', 'Ανάλυση σε πρώτους', 'ΜΚΔ ή ΕΚΠ;'];
const PLACES = ['Χιλιάδες', 'Εκατοντάδες', 'Δεκάδες', 'Μονάδες'];

const buttonClass = active => `rounded-xl border px-3 py-2 text-sm font-bold transition ${active ? 'border-violet-700 bg-violet-700 text-white' : 'border-border bg-background hover:border-violet-500'}`;
const cardClass = 'rounded-xl border border-border bg-card p-4';
const blockClass = `${cardClass} space-y-3 text-base leading-relaxed`;
const mistakeClass = 'rounded-lg bg-rose-50 p-3 text-base leading-relaxed text-rose-900 dark:bg-rose-500/10 dark:text-rose-200';
const stepClass = 'grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-border bg-background text-lg font-bold disabled:opacity-30';
const markClass = 'border-orange-600 bg-orange-100 text-orange-900 dark:border-orange-400 dark:bg-orange-500/20 dark:text-orange-100';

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

function DigitPicker({ digits, onChange }) {
  const change = (index, step) => onChange(digits.map((digit, i) => (i === index ? digit + step : digit)));
  return (
    <div className="mx-auto grid max-w-md grid-cols-4 gap-2" role="group" aria-label="Ψηφία του αριθμού">
      {digits.map((digit, i) => (
        <div key={PLACES[i]} className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card px-0.5 py-3">
          <button type="button" className={stepClass} aria-label={`${PLACES[i]}: ένα περισσότερο`} disabled={digit === 9} onClick={() => change(i, 1)}>+</button>
          <span data-digit className="text-3xl font-black tabular-nums">{digit}</span>
          <button type="button" className={stepClass} aria-label={`${PLACES[i]}: ένα λιγότερο`} disabled={digit === 0} onClick={() => change(i, -1)}>−</button>
          <span className="whitespace-nowrap text-[10px] font-bold tracking-tight text-muted-foreground sm:text-sm">{PLACES[i]}</span>
        </div>
      ))}
    </div>
  );
}

function Chips({ label, values, marked }) {
  return (
    <div>
      <p className="font-bold">{label}</p>
      <ul className="mt-1 flex flex-wrap gap-1.5" aria-label={label}>
        {values.map(value => <li key={value} data-marked={marked.includes(value) || undefined} className={`min-w-9 rounded-lg border px-2 py-1 text-center font-bold tabular-nums ${marked.includes(value) ? markClass : 'border-border bg-background'}`}>{formatNumber(value)}</li>)}
      </ul>
    </div>
  );
}

function RuleResult({ number, divisor }) {
  const item = checkRule(number, divisor), shownNumber = formatNumber(number);
  if (number === 0) return <p className={blockClass}><strong>Ναι, το 0 διαιρείται με το {divisor}.</strong> Ισχύει <Eq>0 = {divisor}·0</Eq>. Το 0 είναι πολλαπλάσιο κάθε αριθμού.</p>;
  const verdict = item.divides ? 'διαιρείται' : 'δεν διαιρείται';
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black">{item.divides ? 'Ναι' : 'Όχι'}, το {shownNumber} {verdict} με το {divisor}.</p>
        <p>{RULES[divisor]}</p>
        <div className="flex gap-1.5" role="img" aria-label={`Ψηφία που κοιτάμε: ${item.digits.slice(-item.usedDigits).join(', ')}`}>
          {item.digits.map((digit, i) => <span key={i} data-used={i >= item.digits.length - item.usedDigits || undefined} className={`grid h-11 w-9 place-items-center rounded-lg border-2 text-2xl font-black tabular-nums ${i >= item.digits.length - item.usedDigits ? markClass : 'border-border opacity-50'}`}>{digit}</span>)}
        </div>
        {item.kind === 'last' && <p>Το τελευταίο ψηφίο είναι {item.looked}.</p>}
        {item.kind === 'sum' && <p>{item.digits.length > 1 ? <><Eq>{item.digits.join(' + ')} = {item.looked}</Eq>. Το {item.looked}</> : <>Υπάρχει ένα μόνο ψηφίο, το {item.looked}, που</>} {verdict} με το {divisor}.</p>}
        {item.kind === 'lastTwo' && <p>{number < 100 ? `Ο αριθμός έχει το πολύ δύο ψηφία, άρα κοιτάμε όλο το ${number}. Το` : `${item.looked < 10 ? `Τα δύο τελευταία ψηφία είναι 0${item.looked}, δηλαδή ο αριθμός ${item.looked}.` : `Τα δύο τελευταία ψηφία σχηματίζουν το ${item.looked}.`} Το`} {item.looked} {verdict} με το {divisor}.</p>}
        <p><strong>Έλεγχος με διαίρεση:</strong> <Eq>{shownNumber} = {divisor}·{formatNumber(item.quotient)} + {item.remainder}</Eq></p>
      </div>
      {item.mistake && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> «το {shownNumber} {item.mistake}». Η διαίρεση δείχνει το αντίθετο.</p>}
      <div className={blockClass}>
        <p><strong>Αν αλλάξεις μόνο το τελευταίο ψηφίο,</strong> {item.lastDigits.length === 0 ? `δεν γίνεται να βρεις αριθμό που να διαιρείται με το ${divisor}. Πρέπει να αλλάξει και το ψηφίο των δεκάδων.` : <>ο αριθμός διαιρείται με το {divisor} όταν {item.lastDigits.length === 1 ? 'αυτό είναι' : 'αυτό είναι ένα από τα'} <strong>{item.lastDigits.join(', ')}</strong>.</>}</p>
      </div>
    </div>
  );
}

function FactorResult({ number }) {
  const item = describeFactors(number);
  if (item.kind === 'one') return <div className={blockClass}><p className="text-xl font-black">Το 1 δεν είναι ούτε πρώτος ούτε σύνθετος.</p><p>Έχει έναν μόνο διαιρέτη, το 1. Οι πρώτοι έχουν ακριβώς δύο και οι σύνθετοι περισσότερους από δύο.</p></div>;
  const prime = item.kind === 'prime';
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black">Το {number} είναι {prime ? 'πρώτος' : 'σύνθετος'} αριθμός.</p>
        <Chips label={prime ? 'Έχει ακριβώς δύο διαιρέτες:' : `Έχει ${item.divisors.length} διαιρέτες:`} values={item.divisors} marked={[]} />
        {prime && <p>{item.tried.length === 0
          ? `Κανένας αριθμός ανάμεσα στο 1 και στο ${number} δεν το διαιρεί.`
          : `Πώς το ελέγχουμε; ${item.tried.length === 1 ? `Αρκεί να δοκιμάσουμε το ${item.tried[0]}, που δεν το διαιρεί.` : `Αρκεί να δοκιμάσουμε τους πρώτους ${item.tried.join(', ')}. Κανένας δεν το διαιρεί.`} Ο επόμενος πρώτος, πολλαπλασιασμένος με τον εαυτό του, ξεπερνά το ${number}.`}</p>}
      </div>
      {!prime && <div className={blockClass}>
        <h4 className="font-bold">Διαδοχικές διαιρέσεις με πρώτους</h4>
        <table className="text-xl font-bold tabular-nums" aria-label={`Ανάλυση του ${number} με διαδοχικές διαιρέσεις`}>
          <thead className="sr-only"><tr><th>Αριθμός</th><th>Πρώτος διαιρέτης</th></tr></thead>
          <tbody>
            {item.steps.map((step, i) => <tr key={i} data-step><td className="border-r-2 border-foreground px-4 py-0.5 text-right">{step.number}</td><td className="px-4 py-0.5 text-orange-700 dark:text-orange-300">{step.prime}</td></tr>)}
            <tr><td className="border-r-2 border-foreground px-4 py-0.5 text-right">1</td><td /></tr>
          </tbody>
        </table>
        <p className="text-xl font-black"><Eq>{number} = {item.text}</Eq></p>
      </div>}
      {item.unfinished && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> <Eq>{number} = {item.unfinished.left}·{item.unfinished.right}</Eq>. Η ισότητα είναι σωστή, αλλά η ανάλυση δεν τελείωσε, επειδή το {item.unfinished.left} είναι σύνθετος.</p>}
    </div>
  );
}

function CompareResult({ a, b, situation }) {
  const item = compareNumbers(a, b), solution = situation.solve(a, b, item), packs = situation.uses === 'ΜΚΔ';
  const cell = 'whitespace-nowrap border border-border px-1.5 py-1.5 text-center sm:px-3', head = `${cell} text-left`;
  const row = (label, pick, total, strong) => (
    <tr className={strong ? 'font-black' : ''}>
      <th scope="row" className={head}>{label}</th>
      {item.columns.map(c => <td key={c.prime} className={cell}>{pick(c) === 0 ? '–' : powerText(c.prime, pick(c))}</td>)}
      <td className={cell}>{formatNumber(total)}</td>
    </tr>
  );
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black">Απάντηση: {solution.answer}</p>
        <p>{solution.why}</p>
        <p><strong>Έλεγχος:</strong> {solution.check}</p>
        {solution.mistake && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> {solution.mistake.value}. {solution.mistake.why}</p>}
      </div>
      <div className={blockClass}>
        {packs
          ? <><Chips label={`Διαιρέτες του ${a}`} values={item.divisorsA} marked={[item.gcd]} />{a !== b && <Chips label={`Διαιρέτες του ${b}`} values={item.divisorsB} marked={[item.gcd]} />}</>
          : item.multiplesA.length <= 12 && item.multiplesB.length <= 12
            ? <><Chips label={`Πολλαπλάσια του ${a}`} values={item.multiplesA} marked={[item.lcm]} />{a !== b && <Chips label={`Πολλαπλάσια του ${b}`} values={item.multiplesB} marked={[item.lcm]} />}</>
            : <p>Γράφουμε τα πολλαπλάσια του {Math.max(a, b)}. Το {formatNumber(item.lcm)} είναι το {item.lcm / Math.max(a, b)}ο στη σειρά και το πρώτο που διαιρείται και με το {Math.min(a, b)}.</p>}
      </div>
      <div className={blockClass}>
        <h4 className="font-bold">Προαιρετικά: με ανάλυση σε πρώτους</h4>
        {item.columns.length === 0 ? <p>Το 1 δεν έχει πρώτους παράγοντες. Ο ΜΚΔ και το ΕΚΠ είναι 1.</p> : <>
          <div className="overflow-x-auto">
            <table className="border-collapse text-sm tabular-nums sm:text-base" aria-label={`Πρώτοι παράγοντες του ${a} και του ${b}`}>
              <thead><tr><th scope="col" className={head}>Αριθμός</th>{item.columns.map(c => <th scope="col" key={c.prime} className={cell}><span className="sr-only">Πρώτος </span>{c.prime}</th>)}<th scope="col" className={cell}>Τιμή</th></tr></thead>
              <tbody>
                {row(a, c => c.a, a)}
                {a !== b && row(b, c => c.b, b)}
                {row('ΜΚΔ', c => Math.min(c.a, c.b), item.gcd, true)}
                {row('ΕΚΠ', c => Math.max(c.a, c.b), item.lcm, true)}
              </tbody>
            </table>
          </div>
          <p>ΜΚΔ: μόνο οι κοινοί πρώτοι, με τον μικρότερο εκθέτη. ΕΚΠ: όλοι οι πρώτοι, με τον μεγαλύτερο εκθέτη.</p>
        </>}
        {a === b ? <p>Οι αριθμοί είναι ίσοι, άρα ο ΜΚΔ και το ΕΚΠ είναι ο ίδιος ο αριθμός.</p>
          : item.coprime ? <p>Ο ΜΚΔ είναι 1. Οι αριθμοί λέγονται <strong>πρώτοι μεταξύ τους</strong> και το ΕΚΠ είναι το γινόμενό τους.</p>
            : item.gcd === Math.min(a, b) ? <p>Το {Math.min(a, b)} διαιρεί το {Math.max(a, b)}. Γι’ αυτό ο ΜΚΔ είναι ο μικρότερος αριθμός και το ΕΚΠ ο μεγαλύτερος.</p> : null}
      </div>
    </div>
  );
}

export function DivisibilityExplorer() {
  const [mode, setMode] = useState(0);
  const [digits, setDigits] = useState([1, 3, 1, 4]), [divisor, setDivisor] = useState(3);
  const [number, setNumber] = useState(84);
  const [situationId, setSituationId] = useState('packs'), [a, setA] = useState(18), [b, setB] = useState(24);
  const [shown, setShown] = useState(false);

  // Any change of the data hides the result, so the prediction always comes first.
  const changing = setter => value => { setter(value); setShown(false); };
  const built = Number(digits.join(''));
  const situation = SITUATIONS.find(entry => entry.id === situationId);

  const reveal = question => (
    <div className={cardClass}>
      <p className="text-base leading-relaxed"><strong>Πρόβλεψε πρώτα:</strong> {question}</p>
      <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={() => setShown(current => !current)}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
    </div>
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-fuchsia-50 dark:border-violet-500/30 dark:from-violet-500/10 dark:via-card dark:to-fuchsia-500/10">
      <header className="border-b border-violet-200 p-4 sm:p-5 dark:border-violet-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-violet-800 dark:text-violet-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο διαιρετότητας</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Δες από τα ψηφία αν ένας αριθμός διαιρείται, ανάλυσέ τον σε πρώτους και αποφάσισε αν ένα πρόβλημα θέλει ΜΚΔ ή ΕΚΠ.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((label, i) => <button type="button" key={label} aria-pressed={mode === i} onClick={() => changing(setMode)(i)} className={buttonClass(mode === i)}>{label}</button>)}
        </div>

        {mode === 0 && <>
          <DigitPicker digits={digits} onChange={changing(setDigits)} />
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Επιλογή διαιρέτη">
            <span className="text-sm font-bold">Διαιρέτης:</span>
            {DIVISORS.map(value => <button key={value} type="button" aria-label={`Διαιρέτης ${value}`} aria-pressed={divisor === value} className={buttonClass(divisor === value)} onClick={() => changing(setDivisor)(value)}>{value}</button>)}
          </div>
          {reveal(`το ${formatNumber(built)} διαιρείται με το ${divisor}; Ποια ψηφία πρέπει να κοιτάξεις;`)}
        </>}

        {mode === 1 && <>
          <Slider label="Αριθμός" value={number} onChange={changing(setNumber)} min={1} max={200} />
          {reveal(`το ${number} είναι πρώτος ή σύνθετος; Αν είναι σύνθετος, ποιοι πρώτοι το διαιρούν;`)}
        </>}

        {mode === 2 && <>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή προβλήματος">
            {SITUATIONS.map(entry => <button key={entry.id} type="button" aria-pressed={situationId === entry.id} className={buttonClass(situationId === entry.id)} onClick={() => changing(setSituationId)(entry.id)}>{entry.label}</button>)}
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Slider label={situation.first} value={a} onChange={changing(setA)} min={1} max={60} />
            <Slider label={situation.second} value={b} onChange={changing(setB)} min={1} max={60} />
          </div>
          <p className="rounded-xl bg-card p-4 text-lg font-bold leading-relaxed">{situation.question(a, b)}</p>
          {reveal('χρειάζεσαι τον ΜΚΔ ή το ΕΚΠ; Η απάντηση θα είναι μικρότερη ή μεγαλύτερη από τους δύο αριθμούς;')}
        </>}

        <div role="status" aria-live="polite">
          {shown && mode === 0 && <RuleResult number={built} divisor={divisor} />}
          {shown && mode === 1 && <FactorResult number={number} />}
          {shown && mode === 2 && <CompareResult a={a} b={b} situation={situation} />}
        </div>
      </div>
    </section>
  );
}
