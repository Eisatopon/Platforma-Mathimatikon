import { useState } from 'react';
import { DENOMINATORS, PLACES, ROUNDING_UNITS, chainRounding, compareDecimals, digitsOf, formatDecimal, fromFraction, parseDecimal, roundDecimal } from './decimalModel';
import { Eq, Frac, blockClass, buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { RoundingLine } from './NumberSenseExplorer';

const MODES = ['Από κλάσμα σε δεκαδικό', 'Σύγκριση', 'Στρογγυλοποίηση'];
export const DECIMAL_RULE = 'Γράψε αριθμό από 0 έως 99,999 με το πολύ τρία δεκαδικά ψηφία, όπως 4,25.';
const PALE_ZEROS = ' Τα αχνά μηδενικά τα προσθέσαμε εμείς στο τέλος και δεν αλλάζουν την τιμή.';
const dotted = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.');

export function TextInput({ label, value, onChange, valid, rule, mode }) {
  return (
    <div className={cardClass}>
      <label className="block text-sm font-bold">
        {label}
        <input type="text" inputMode={mode} autoComplete="off" value={value} aria-label={label} aria-invalid={!valid} onChange={event => onChange(event.target.value)}
          className="mt-2 block w-full rounded-xl border-2 border-teal-200 bg-background px-4 py-3 text-xl font-black tabular-nums outline-none transition focus:border-teal-600 dark:border-teal-500/30" />
      </label>
      {!valid && <p className="mt-2 text-sm leading-relaxed" role="alert">{rule}</p>}
    </div>
  );
}

// The digits place by place, with a pale 0 when there are no tens. `written` tells how many decimal digits the number was written with; the zeros added after them are pale.
function PlaceTable({ rows, marked = -1, caption }) {
  const tens = rows.some(row => row.thousandths >= 10000), first = tens ? 0 : 1;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-center">
        <caption className="sr-only">{caption}</caption>
        <thead><tr className="text-xs text-muted-foreground">{PLACES.slice(first).map(place => <th key={place.name} scope="col" className="px-1 py-1">{place.name}</th>)}</tr></thead>
        <tbody>
          {rows.map(({ thousandths, written }, row) => (
            <tr key={row} className="border-t border-border">
              {digitsOf(thousandths).slice(first).map((digit, k) => {
                const i = k + first, added = i > 1 + written, lead = i === 0 && thousandths < 10000;
                return <td key={i} className={`px-1 py-1 text-2xl font-black tabular-nums ${i === 1 ? 'border-r-4 border-orange-500' : ''} ${marked === i ? 'bg-amber-100 dark:bg-amber-500/20' : ''} ${added || lead ? 'font-normal text-muted-foreground' : ''}`}>{digit}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function FractionResult({ n, denominator }) {
  const item = fromFraction(n, denominator), { digits, one, many } = DENOMINATORS.find(entry => entry.value === denominator);
  const { whole, rest, text, shortest, zeros, mistake, thousandths } = item, name = count => (count === 1 ? one : many);
  const parts = digitsOf(thousandths).slice(2).map((digit, i) => [digit, DENOMINATORS[i].value]).filter(([digit]) => digit > 0);
  const natural = [Math.floor(whole / 10) * 10, whole % 10].filter(Boolean);
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black"><Eq><Frac n={dotted(n)} d={dotted(denominator)} /> = {text}</Eq></p>
        <PlaceTable rows={[{ thousandths, written: digits }]} caption={`Τα ψηφία του ${text}, θέση προς θέση`} />
        <p className="text-sm text-muted-foreground">Η πορτοκαλί γραμμή δείχνει την υποδιαστολή.{digits < 3 && PALE_ZEROS}</p>
        <p><strong>Δεκαδικά ψηφία:</strong> ο παρονομαστής {dotted(denominator)} έχει {digits === 1 ? 'ένα μηδενικό, άρα γράφω ένα δεκαδικό ψηφίο' : `${digits === 2 ? 'δύο' : 'τρία'} μηδενικά, άρα γράφω ${digits === 2 ? 'δύο' : 'τρία'} δεκαδικά ψηφία`}.</p>
        {whole > 0 && <p><strong>Με μονάδες:</strong> {dotted(n)} {name(n)} είναι {whole} {whole === 1 ? 'μονάδα' : 'μονάδες'}{rest > 0 && ` και ${rest} ${name(rest)}`}.</p>}
        {zeros > 0 && <p>Το {rest} έχει λιγότερα ψηφία από όσα χρειάζονται. Βάζω {zeros === 1 ? 'ένα 0' : 'δύο 0'} αμέσως μετά την υποδιαστολή.</p>}
        {parts.length > 0 && natural.length + parts.length > 1 && <p><strong>Αξία κάθε ψηφίου:</strong> {text} = {natural.map(value => `${value} + `)}{parts.map(([digit, d], i) => <span key={d}>{i > 0 && ' + '}<Frac n={digit} d={dotted(d)} /></span>)}.</p>}
        {shortest !== text && <p>Τα μηδενικά στο τέλος του δεκαδικού μέρους δεν αλλάζουν την τιμή: <Eq>{text} = {shortest}</Eq>.</p>}
      </div>
      {mistake && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> {mistake}. {zeros === 1 ? 'Λείπει το 0 που κρατά τη θέση' : 'Λείπουν τα δύο 0 που κρατούν τις θέσεις'}, και τα ψηφία μετακινούνται σε θέση με μεγαλύτερη αξία.</p>}
    </div>
  );
}

function CompareResult({ first, second }) {
  const { symbol, place, digits, mistake } = compareDecimals(first, second), show = item => formatDecimal(item.thousandths, item.digits), padded = Math.max(first.digits, second.digits);
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black"><Eq>{show(first)} {symbol} {show(second)}</Eq></p>
        <PlaceTable rows={[{ thousandths: first.thousandths, written: first.digits }, { thousandths: second.thousandths, written: second.digits }]} marked={place} caption={`Τα ψηφία του ${show(first)} και του ${show(second)}, θέση προς θέση`} />
        <p className="text-sm text-muted-foreground">Η πορτοκαλί γραμμή δείχνει την υποδιαστολή.{Math.min(first.digits, second.digits) < 3 && PALE_ZEROS}</p>
        {first.digits !== second.digits && <p><strong>Με ίσο πλήθος δεκαδικών ψηφίων:</strong> συγκρίνω το <Eq>{formatDecimal(first.thousandths, padded)}</Eq> με το <Eq>{formatDecimal(second.thousandths, padded)}</Eq>.</p>}
        {place < 0
          ? <p>Σε κάθε θέση έχουν το ίδιο ψηφίο. Οι αριθμοί είναι ίσοι.</p>
          : <p>Από αριστερά προς τα δεξιά, η πρώτη διαφορά βρίσκεται {PLACES[place].where}: <Eq>{digits[0]} {symbol} {digits[1]}</Eq>.{place < 4 && ' Τα επόμενα ψηφία δεν χρειάζεται να τα κοιτάξω.'}</p>}
      </div>
      {mistake && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> {mistake.symbol === '=' ? `λέμε ότι είναι ίσοι, γιατί βλέπουμε ${mistake.parts[0]} και στους δύο` : `γράφουμε ${show(first)} ${mistake.symbol} ${show(second)}, γιατί ${mistake.parts[0]} ${mistake.symbol} ${mistake.parts[1]}`}. Τα δεκαδικά ψηφία δεν συγκρίνονται σαν φυσικοί αριθμοί. Συγκρίνω θέση με θέση.</p>}
    </div>
  );
}

function RoundResult({ number, unit }) {
  const info = ROUNDING_UNITS.find(item => item.value === unit), result = roundDecimal(number.thousandths, unit), chain = chainRounding(number.thousandths, unit);
  const shown = formatDecimal(number.thousandths, number.digits), answer = formatDecimal(result.rounded, info.digits);
  const nothing = number.digits <= info.digits; // no digit was written after this place
  const digitsFor = value => ROUNDING_UNITS.find(item => item.value === value).digits;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        {result.number === result.rounded
          ? <p className="text-xl font-black"><Eq>{shown}{shown !== answer && ` = ${answer}`}</Eq></p>
          : <p className="text-xl font-black"><Eq>{shown} ≈ {answer}</Eq></p>}
        <RoundingLine result={result} format={value => (value === result.number ? shown : formatDecimal(value, value === result.middle ? info.digits + 1 : info.digits))} />
        {nothing ? <p>Ο αριθμός δεν έχει ψηφία δεξιότερα από αυτή την τάξη, άρα η τιμή δεν αλλάζει.{number.digits < info.digits && ` Συμπληρώνω μηδενικά στο τέλος: ${answer}.`}</p> : <>
        <ol className="list-decimal space-y-2 pl-5">
          <li>Στρογγυλοποιώ {info.article}. Το ψηφίο {info.kept} είναι {result.keptDigit}.</li>
          <li>Κοιτάζω το αμέσως δεξιότερο ψηφίο, {info.deciding}. Είναι {result.decidingDigit}.</li>
          <li>{result.up ? `${result.decidingDigit} ≥ 5, άρα το ψηφίο ${info.kept} αυξάνεται κατά 1.` : `${result.decidingDigit} < 5, άρα το ψηφίο ${info.kept} μένει όπως είναι.`}{result.carries && ' Το 9 γίνεται 10: γράφω 0 και μεταφέρω 1 στην επόμενη θέση αριστερά.'}</li>
          <li>Σβήνω τα δεξιότερα ψηφία.{info.digits === 0 && ' Δεν μένει δεκαδικό μέρος.'}</li>
        </ol>
        {result.number === result.lower
          ? <p>Τα δεξιότερα ψηφία είναι μηδενικά, άρα η τιμή δεν άλλαξε.</p>
          : result.number === result.middle
            ? <p>Ο αριθμός βρίσκεται ακριβώς στη μέση. Σε αυτή την περίπτωση συμφωνούμε να στρογγυλοποιούμε προς τα πάνω.</p>
            : <p>Από τους δύο αριθμούς στα άκρα της γραμμής, ο {answer} είναι ο πιο κοντινός.</p>}
        </>}
        <p>Σε {answer} στρογγυλοποιούνται {info.article} όλοι οι αριθμοί από το {formatDecimal(result.from)} και πάνω που είναι μικρότεροι από το {formatDecimal(result.before)}.</p>
      </div>
      {chain && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> {[shown, ...chain.map(step => formatDecimal(step.value, digitsFor(step.unit)))].join(' → ')}. Στρογγυλοποιώ μία φορά, από τον αρχικό αριθμό, όχι βήμα βήμα.</p>}
    </div>
  );
}

export function DecimalExplorer() {
  const [mode, setMode] = useState(0), [shown, setShown] = useState(false);
  const [numerator, setNumerator] = useState('604'), [denominator, setDenominator] = useState(1000);
  const [first, setFirst] = useState('3,8'), [second, setSecond] = useState('3,75');
  const [number, setNumber] = useState('2,647'), [unit, setUnit] = useState(100);

  // Any change of the data hides the result, so the prediction always comes first.
  const changing = setter => value => { setter(value); setShown(false); };
  // The result stays below 100, as many places as the table has.
  const limit = Math.min(9999, 100 * denominator - 1), n = /^\d{1,4}$/.test(numerator.trim()) && Number(numerator) <= limit ? Number(numerator) : null;
  const a = parseDecimal(first), b = parseDecimal(second), x = parseDecimal(number), info = ROUNDING_UNITS.find(item => item.value === unit);
  const ready = [n !== null, Boolean(a && b), Boolean(x)][mode];

  const reveal = question => ready && (
    <div className={cardClass}>
      <p className="text-base leading-loose"><strong>Πρόβλεψε πρώτα:</strong> {question}</p>
      <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={() => setShown(current => !current)}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
    </div>
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο δεκαδικών αριθμών</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Γράψε δικούς σου αριθμούς, πρόβλεψε και δες πώς η θέση κάθε ψηφίου καθορίζει την αξία, τη σύγκριση και τη στρογγυλοποίηση.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((label, i) => <button type="button" key={label} aria-pressed={mode === i} onClick={() => changing(setMode)(i)} className={buttonClass(mode === i)}>{label}</button>)}
        </div>

        {mode === 0 && <>
          <TextInput label="Αριθμητής" value={numerator} onChange={changing(setNumerator)} valid={n !== null} rule={`Γράψε φυσικό αριθμό από 0 έως ${limit}, χωρίς τελεία.`} mode="numeric" />
          <div className="flex flex-wrap gap-2" role="group" aria-label="Παρονομαστής">
            {DENOMINATORS.map(item => <button key={item.value} type="button" aria-pressed={denominator === item.value} className={buttonClass(denominator === item.value)} onClick={() => changing(setDenominator)(item.value)}>Παρονομαστής {dotted(item.value)}</button>)}
          </div>
          {reveal(<>πόσα δεκαδικά ψηφία θα έχει το <Frac n={dotted(n)} d={dotted(denominator)} />; Σε ποια θέση θα μπει κάθε ψηφίο;</>)}
        </>}

        {mode === 1 && <>
          <div className="grid gap-5 sm:grid-cols-2">
            <TextInput label="Πρώτος αριθμός" value={first} onChange={changing(setFirst)} valid={Boolean(a)} rule={DECIMAL_RULE} mode="decimal" />
            <TextInput label="Δεύτερος αριθμός" value={second} onChange={changing(setSecond)} valid={Boolean(b)} rule={DECIMAL_RULE} mode="decimal" />
          </div>
          {reveal('ποιος αριθμός είναι μεγαλύτερος ή μήπως είναι ίσοι; Σε ποια θέση το καταλαβαίνεις;')}
        </>}

        {mode === 2 && <>
          <TextInput label="Αριθμός για στρογγυλοποίηση" value={number} onChange={changing(setNumber)} valid={Boolean(x)} rule={DECIMAL_RULE} mode="decimal" />
          <div className="flex flex-wrap gap-2" role="group" aria-label="Τάξη στρογγυλοποίησης">
            {ROUNDING_UNITS.map(item => <button key={item.value} type="button" aria-pressed={unit === item.value} className={buttonClass(unit === item.value)} onClick={() => changing(setUnit)(item.value)}>{item.label}</button>)}
          </div>
          {reveal(`θέλω να στρογγυλοποιήσω ${info.article}. Ποιο ψηφίο θα κοιτάξω; Τι θα βρω;`)}
        </>}

        <div role="status" aria-live="polite">
          {shown && ready && mode === 0 && <FractionResult n={n} denominator={denominator} />}
          {shown && ready && mode === 1 && <CompareResult first={a} second={b} />}
          {shown && ready && mode === 2 && <RoundResult number={x} unit={unit} />}
        </div>
      </div>
    </section>
  );
}
