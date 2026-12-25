import { useState } from 'react';
import {
  MAX_NUMBER, PLACES, ROUNDING_UNITS, clampNumber, formatNumber, digitsOf, digitCount, expandedText, expandedSum,
  numberToWords, compareNumbers, sortAscending, roundNumber, chainRounding, ORDERING_SETS,
} from './naturalNumberModel';

const MODES = ['Αξία θέσης', 'Σύγκριση και διάταξη', 'Στρογγυλοποίηση'];
const PLACE_GENITIVE = ['στις δεκάδες χιλιάδων', 'στις χιλιάδες', 'στις εκατοντάδες', 'στις δεκάδες', 'στις μονάδες'];
const VALUE_PRESETS = [['Μηδενικά στη μέση', 30407], ['Χίλια', 1000], ['Ο μεγαλύτερος', 99999], ['Το μηδέν', 0]];
const ROUNDING_PRESETS = [['Ακριβώς στη μέση', 3450, 100], ['Με κρατούμενο', 3962, 100], ['Διαδοχικό λάθος', 3449, 100]];

const buttonClass = active => `rounded-xl border px-3 py-2 text-sm font-bold transition ${active ? 'border-sky-700 bg-sky-700 text-white' : 'border-border bg-background hover:border-sky-500'}`;
const cardClass = 'rounded-xl border border-border bg-card p-4';

// Kept for the lesson's earlier tests: the place-value and rounding summary of one number.
export function buildNumberModel(value, unit) {
  const safeNumber = clampNumber(value);
  const { lower, upper, rounded, position } = roundNumber(safeNumber, unit);
  return { safeNumber, digits: digitsOf(safeNumber), lower, upper, rounded, position, expanded: expandedSum(safeNumber) };
}

function NumberInput({ label, value, onChange }) {
  return (
    <label className="block text-sm font-bold">
      {label}
      <input
        type="number" inputMode="numeric" min="0" max={MAX_NUMBER} value={value} aria-label={label}
        onChange={event => onChange(clampNumber(Number.parseInt(event.target.value, 10)))}
        className="mt-2 block w-full rounded-xl border-2 border-sky-200 bg-background px-4 py-3 text-xl font-black tabular-nums outline-none transition focus:border-sky-600 dark:border-sky-500/30"
      />
    </label>
  );
}

export function RoundingLine({ result, format = formatNumber }) {
  const x = 30 + (result.position / 100) * 440;
  return (
    <svg viewBox="0 0 500 96" className="w-full" role="img" aria-label={`Αριθμογραμμή από ${format(result.lower)} έως ${format(result.upper)} με τη μέση στο ${format(result.middle)}. Ο αριθμός ${format(result.number)} είναι σημειωμένος.`}>
      <line x1="30" y1="50" x2="470" y2="50" stroke="currentColor" strokeWidth="2" />
      {[[30, result.lower], [250, result.middle], [470, result.upper]].map(([position, value]) => (
        <g key={position}>
          <line x1={position} y1="42" x2={position} y2="58" stroke="currentColor" strokeWidth={position === 250 ? 1.5 : 2.5} strokeDasharray={position === 250 ? '3 3' : undefined} />
          <text x={position} y="78" textAnchor="middle" fontSize="14" fontWeight={position === 250 ? 400 : 700} fill="currentColor">{format(value)}</text>
        </g>
      ))}
      <text x="250" y="92" textAnchor="middle" fontSize="11" fill="currentColor">μέση</text>
      <circle cx={x} cy="50" r="7" fill="#0369a1" stroke="#ffffff" strokeWidth="2" />
      <text x={x} y="30" textAnchor="middle" fontSize="14" fontWeight="700" className="fill-sky-700 dark:fill-sky-300">{format(result.number)}</text>
    </svg>
  );
}

export function NumberSenseExplorer() {
  const [mode, setMode] = useState(0);
  const [number, setNumber] = useState(30407);
  const [first, setFirst] = useState(6213), [second, setSecond] = useState(6231);
  const [setIndex, setSetIndex] = useState(0);
  const [roundingNumber, setRoundingNumber] = useState(3482), [unit, setUnit] = useState(100);
  const [shown, setShown] = useState(false), [orderShown, setOrderShown] = useState(false);

  // Any change of the data hides the result, so the prediction always comes first.
  const changing = setter => value => { setter(value); setShown(false); };

  const digits = digitsOf(number);
  const firstPlace = 5 - digitCount(number);
  const hasInnerZero = digits.some((digit, i) => digit === 0 && i > firstPlace);
  const even = number % 2 === 0;

  const comparison = compareNumbers(first, second);
  const firstDigits = digitsOf(first), secondDigits = digitsOf(second);
  const fewer = digitCount(first) < digitCount(second) ? first : second;
  const more = fewer === first ? second : first;
  const ordering = ORDERING_SETS[setIndex], sorted = sortAscending(ordering.numbers);

  const result = roundNumber(roundingNumber, unit);
  const unitInfo = ROUNDING_UNITS.find(item => item.value === unit);
  const mistake = chainRounding(roundingNumber, unit);

  const reveal = question => (
    <div className={cardClass}>
      <p className="text-base leading-relaxed"><strong>Πρόβλεψε πρώτα:</strong> {question}</p>
      <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={() => setShown(current => !current)}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
    </div>
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-sky-200 bg-gradient-to-br from-sky-50 via-white to-indigo-50 dark:border-sky-500/30 dark:from-sky-500/10 dark:via-card dark:to-indigo-500/10">
      <header className="border-b border-sky-200 p-4 sm:p-5 dark:border-sky-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-sky-800 dark:text-sky-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο φυσικών αριθμών</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Άλλαξε τους αριθμούς, πρόβλεψε τι θα συμβεί και δες πώς η θέση κάθε ψηφίου καθορίζει την αξία, τη σύγκριση και τη στρογγυλοποίηση.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((name, i) => <button type="button" key={name} aria-pressed={mode === i} onClick={() => { setMode(i); setShown(false); }} className={buttonClass(mode === i)}>{name}</button>)}
        </div>

        {mode === 0 && <>
          <div className={cardClass}><NumberInput label="Αριθμός από 0 έως 99.999" value={number} onChange={setNumber} /></div>
          <div className="rounded-xl bg-card p-4 text-center" role="status" aria-live="polite">
            <div className="text-3xl font-black tabular-nums">{formatNumber(number)}</div>
            <p className="mt-2 text-base text-muted-foreground">Με λόγια: {numberToWords(number)}</p>
          </div>
          <p className={`${cardClass} text-base leading-relaxed`}><strong>Πρόβλεψε πρώτα:</strong> αν προσθέσεις 1 στο ψηφίο των εκατοντάδων, κατά πόσο θα μεγαλώσει ο αριθμός; Δοκίμασε με τα κουμπιά + και −.</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {PLACES.map((place, i) => (
              <div key={place.value} className={`${cardClass} text-center`}>
                <div className="text-xs font-bold leading-tight text-muted-foreground">{place.name}</div>
                <div className="mt-2 text-2xl font-black tabular-nums text-sky-800 dark:text-sky-300">{digits[i]}</div>
                <div className="mt-1 text-sm font-semibold">αξία {formatNumber(digits[i] * place.value)}</div>
                <div className="mt-2 flex justify-center gap-2">
                  <button type="button" className={buttonClass(false)} aria-label={`Αφαίρεσε 1 ${PLACE_GENITIVE[i]}`} disabled={number - place.value < 0} onClick={() => setNumber(number - place.value)}>−</button>
                  <button type="button" className={buttonClass(false)} aria-label={`Πρόσθεσε 1 ${PLACE_GENITIVE[i]}`} disabled={number + place.value > MAX_NUMBER} onClick={() => setNumber(number + place.value)}>+</button>
                </div>
              </div>
            ))}
          </div>
          <div className={`${cardClass} space-y-2 text-base leading-relaxed`}>
            <p><strong>Αναπτυγμένη μορφή:</strong> <span className="tabular-nums">{formatNumber(number)} = {expandedText(number)}{number >= 10 && ` = ${expandedSum(number)}`}</span></p>
            <p>Κάθε θέση αξίζει δέκα φορές όσο η θέση που βρίσκεται δεξιά της.{hasInnerZero && ' Το 0 κρατά τη θέση του: χωρίς αυτό τα άλλα ψηφία θα άλλαζαν θέση και αξία.'}</p>
            <p>Ο αριθμός είναι {even ? 'άρτιος' : 'περιττός'}, επειδή το ψηφίο των μονάδων του είναι {digits[4]}. {number === 0 ? 'Το 0 δεν έχει προηγούμενο φυσικό αριθμό· ο επόμενός του είναι το 1.' : `Προηγούμενος: ${formatNumber(number - 1)}. Επόμενος: ${formatNumber(number + 1)}.`}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {VALUE_PRESETS.map(([label, value]) => <button key={label} type="button" className={buttonClass(false)} onClick={() => setNumber(value)}>{label}</button>)}
          </div>
        </>}

        {mode === 1 && <>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className={cardClass}><NumberInput label="Πρώτος αριθμός" value={first} onChange={changing(setFirst)} /></div>
            <div className={cardClass}><NumberInput label="Δεύτερος αριθμός" value={second} onChange={changing(setSecond)} /></div>
          </div>
          {reveal('ποιος αριθμός είναι μεγαλύτερος; Σε ποια θέση το καταλαβαίνεις;')}
          {shown && (
            <div className={`${cardClass} overflow-x-auto`} role="status" aria-live="polite">
              <table className="w-full text-center text-base">
                <caption className="sr-only">Τα ψηφία των δύο αριθμών, θέση προς θέση</caption>
                <thead><tr className="text-xs text-muted-foreground"><th scope="col" className="py-1 text-left">Αριθμός</th>{PLACES.map(place => <th key={place.value} scope="col" className="px-1">{place.name}</th>)}</tr></thead>
                <tbody>
                  {[[first, firstDigits], [second, secondDigits]].map(([value, valueDigits], row) => (
                    <tr key={row} className="border-t border-border">
                      <th scope="row" className="py-2 text-left font-bold tabular-nums">{formatNumber(value)}</th>
                      {valueDigits.map((digit, i) => <td key={i} className={`px-1 text-xl font-black tabular-nums ${comparison.place === i ? 'bg-amber-100 dark:bg-amber-500/20' : ''}`}>{i < 5 - digitCount(value) ? '' : digit}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-3 text-base leading-relaxed">
                {comparison.reason === 'equal' && 'Οι δύο αριθμοί έχουν τα ίδια ψηφία στις ίδιες θέσεις. Είναι ίσοι.'}
                {comparison.reason === 'length' && `Το ${formatNumber(more)} έχει ${digitCount(more)} ψηφία και το ${formatNumber(fewer)} έχει ${digitCount(fewer)}. Ο φυσικός αριθμός με τα περισσότερα ψηφία είναι μεγαλύτερος.`}
                {comparison.reason === 'digit' && `Οι αριθμοί έχουν το ίδιο πλήθος ψηφίων. Από αριστερά προς τα δεξιά, η πρώτη διαφορά βρίσκεται ${PLACE_GENITIVE[comparison.place]}: ${comparison.digits[0]} ${comparison.symbol} ${comparison.digits[1]}.`}
              </p>
              <p className="mt-2 text-center text-2xl font-black tabular-nums">{formatNumber(first)} {comparison.symbol} {formatNumber(second)}</p>
              {comparison.reason === 'length' && String(fewer)[0] > String(more)[0] && (
                <p className="mt-3 rounded-lg bg-rose-50 p-3 text-base leading-relaxed text-rose-900 dark:bg-rose-500/10 dark:text-rose-200"><strong>Συχνό λάθος:</strong> το {formatNumber(fewer)} αρχίζει με μεγαλύτερο ψηφίο, αλλά τα πρώτα ψηφία των δύο αριθμών δεν βρίσκονται στην ίδια θέση. Δεν τα συγκρίνουμε μεταξύ τους.</p>
              )}
            </div>
          )}
          <div className={cardClass}>
            <h4 className="font-bold">Διάταξη τεσσάρων αριθμών</h4>
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Ομάδα αριθμών">
              {ORDERING_SETS.map((set, i) => <button key={set.label} type="button" aria-pressed={setIndex === i} className={buttonClass(setIndex === i)} onClick={() => { setSetIndex(i); setOrderShown(false); }}>{set.label}</button>)}
            </div>
            <p className="mt-3 text-xl font-black tabular-nums">{ordering.numbers.map(formatNumber).join(' · ')}</p>
            <p className="mt-2 text-base leading-relaxed"><strong>Πρόβλεψε πρώτα:</strong> γράψε τους στο τετράδιό σου από τον μικρότερο προς τον μεγαλύτερο.</p>
            <button type="button" aria-expanded={orderShown} className={`${buttonClass(orderShown)} mt-3`} onClick={() => setOrderShown(current => !current)}>{orderShown ? 'Κρύψε τη διάταξη' : 'Δείξε τη διάταξη'}</button>
            {orderShown && (
              <div className="mt-3 space-y-1 text-base leading-relaxed" role="status" aria-live="polite">
                <p>Αύξουσα σειρά: <strong className="tabular-nums">{sorted.map(formatNumber).join(' < ')}</strong></p>
                <p>Φθίνουσα σειρά: <strong className="tabular-nums">{[...sorted].reverse().map(formatNumber).join(' > ')}</strong></p>
              </div>
            )}
          </div>
        </>}

        {mode === 2 && <>
          <div className={cardClass}><NumberInput label="Αριθμός για στρογγυλοποίηση" value={roundingNumber} onChange={changing(setRoundingNumber)} /></div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Τάξη στρογγυλοποίησης">
            {ROUNDING_UNITS.map(item => <button key={item.value} type="button" aria-pressed={unit === item.value} className={buttonClass(unit === item.value)} onClick={() => changing(setUnit)(item.value)}>{item.label}</button>)}
          </div>
          {reveal(`ποιο ψηφίο θα κοιτάξεις για να στρογγυλοποιήσεις το ${formatNumber(roundingNumber)} ${unitInfo.article}; Το αποτέλεσμα θα είναι μεγαλύτερο ή μικρότερο από τον αριθμό;`)}
          {shown && <>
            <div className={cardClass}><RoundingLine result={result} /></div>
            <div className={cardClass} role="status" aria-live="polite">
              <ol className="list-decimal space-y-2 pl-5 text-base leading-relaxed">
                <li>Στρογγυλοποιώ {unitInfo.article}. Το ψηφίο {unitInfo.kept} είναι {result.keptDigit}.</li>
                <li>Κοιτάζω μόνο το αμέσως δεξιότερο ψηφίο, {unitInfo.deciding}: είναι {result.decidingDigit}.</li>
                <li>{result.up ? `${result.decidingDigit} ≥ 5, άρα το ψηφίο ${unitInfo.kept} αυξάνεται κατά 1.` : `${result.decidingDigit} < 5, άρα το ψηφίο ${unitInfo.kept} μένει όπως είναι.`}{result.carries && ' Το 9 γίνεται 10: γράφω 0 και μεταφέρω 1 στην επόμενη θέση αριστερά.'}</li>
                <li>Όλα τα δεξιότερα ψηφία γίνονται 0.</li>
              </ol>
              <p className="mt-3 text-center text-2xl font-black tabular-nums">{formatNumber(result.number)} ≈ {formatNumber(result.rounded)}</p>
              <p className="mt-2 text-base leading-relaxed">
                {result.number === result.lower ? `Το ${formatNumber(result.number)} είναι ήδη στρογγυλός αριθμός σε αυτή την τάξη.`
                  : result.number === result.middle ? `Το ${formatNumber(result.number)} απέχει το ίδιο από το ${formatNumber(result.lower)} και από το ${formatNumber(result.upper)}. Σε αυτή την περίπτωση συμφωνούμε να στρογγυλοποιούμε προς τα πάνω.`
                    : `Το ${formatNumber(result.number)} απέχει ${formatNumber(result.number - result.lower)} από το ${formatNumber(result.lower)} και ${formatNumber(result.upper - result.number)} από το ${formatNumber(result.upper)}. Πηγαίνει στο πλησιέστερο.`}
              </p>
              <p className="mt-2 text-base leading-relaxed">Όλοι οι φυσικοί αριθμοί από {formatNumber(result.interval[0])} έως {formatNumber(result.interval[1])} στρογγυλοποιούνται σε {formatNumber(result.rounded)} {unitInfo.article}.</p>
              {mistake && (
                <p className="mt-3 rounded-lg bg-rose-50 p-3 text-base leading-relaxed text-rose-900 dark:bg-rose-500/10 dark:text-rose-200"><strong>Συχνό λάθος:</strong> {[result.number, ...mistake.steps].map(formatNumber).join(' → ')}. Η στρογγυλοποίηση γίνεται μία φορά, από τον αρχικό αριθμό, όχι βήμα βήμα.</p>
              )}
            </div>
          </>}
          <div className="flex flex-wrap gap-2">
            {ROUNDING_PRESETS.map(([label, value, presetUnit]) => <button key={label} type="button" className={buttonClass(false)} onClick={() => { setRoundingNumber(value); setUnit(presetUnit); setShown(false); }}>{label}</button>)}
          </div>
        </>}
      </div>
    </section>
  );
}
