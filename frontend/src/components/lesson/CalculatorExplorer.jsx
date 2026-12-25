import { useState } from 'react';
import { parseDecimal } from './decimalModel';
import { DECIMAL_RULE, TextInput } from './DecimalExplorer';
import { estimate, firstDigit, isNear, make, press, remainder, roundedText, scientific, screen, simple, toFraction, written } from './calculatorModel';
import { Eq, blockClass, buttonClass, cardClass, mistakeClass } from './FractionExplorer';

const MODES = ['Πάτα τα πλήκτρα', 'Εκτίμηση', 'Πηλίκο και υπόλοιπο'];
const KEYS = ['C', '⌫', '(', ')', '7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '.', '²', '+'];
const NAMES = { C: 'Καθαρισμός', '⌫': 'Σβήσε το τελευταίο', '(': 'Άνοιγμα παρένθεσης', ')': 'Κλείσιμο παρένθεσης', '÷': 'Διά', '×': 'Επί', '−': 'Μείον', '+': 'Συν', '.': 'Υποδιαστολή', '²': 'Στο τετράγωνο' };
const spaced = entry => entry.replace(/([+−×÷])/g, ' $1 ');
const ERRORS = {
  syntax: 'Η πληκτρολόγηση δεν είναι πλήρης. Δες αν λείπει ένας αριθμός ή μια παρένθεση.',
  zero: 'Ο υπολογιστής δείχνει μήνυμα λάθους, γιατί η διαίρεση με το 0 δεν γίνεται.',
  negative: 'Εδώ αφαιρείται μεγαλύτερος αριθμός από μικρότερο. Αυτή την αφαίρεση δεν την έχουμε μάθει ακόμη.',
  keys: 'Δεν έχει πλήκτρα για παρένθεση και τετράγωνο. Κάνε την παράσταση σε κομμάτια και γράφε στο χαρτί κάθε ενδιάμεσο αποτέλεσμα.',
};
const NATURAL_RULES = ['Γράψε φυσικό αριθμό από 1 έως 99999, χωρίς τελεία.', 'Γράψε φυσικό αριθμό από 1 έως 999.'];
const natural = (text, digits) => (new RegExp(`^\\d{1,${digits}}$`).test(text.trim()) && Number(text) > 0 ? Number(text) : null);
const GUESS = /^(\d{1,7}|\d{1,3}(\.\d{3})+|\d{1,7}[.,]\d{1,6})$/;
const parseGuess = text => { const t = text.trim(); return !GUESS.test(t) ? null : toFraction(/^[1-9]\d{0,2}(\.\d{3})+$/.test(t) ? t.replace(/\./g, '') : t); };

function Screen({ text, label }) {
  return <output aria-label={label} className="block min-h-[3rem] break-all rounded-lg bg-slate-900 px-3 py-2 text-right font-mono text-2xl font-bold tabular-nums text-emerald-200">{text}</output>;
}

function Machine({ title, item }) {
  const shown = item.value && screen(item.value), tiny = shown && shown.text === '0' && item.value.n > 0n;
  return (
    <div className={blockClass}>
      <p className="font-black">{title}</p>
      {item.error ? <p>{ERRORS[item.error]}</p> : !shown ? <p>Το αποτέλεσμα δεν χωρά στην οθόνη. Δοκίμασε μικρότερους αριθμούς.</p> : tiny ? <p>Το αποτέλεσμα δεν είναι 0, αλλά είναι τόσο μικρό που δεν χωρά στην οθόνη.</p> : <>
        <Screen text={shown.text} label={`${title}: οθόνη`} />
        {item.steps.length > 0 && <><p>Έκανε με τη σειρά:</p><ol className="list-decimal space-y-1 pl-5">{item.steps.map((step, i) => <li key={i}><Eq>{step}</Eq></li>)}</ol></>}
        {!shown.exact && <p>Τα δεκαδικά ψηφία δεν χωρούν όλα στην οθόνη. Το τελευταίο που βλέπεις είναι στρογγυλοποιημένο.</p>}
      </>}
    </div>
  );
}

function KeysResult({ entry }) {
  const good = scientific(entry), quick = simple(entry), both = good.value && quick.value && screen(good.value) && screen(quick.value);
  if (good.error === 'syntax') return <p className={mistakeClass} role="alert">{ERRORS.syntax}</p>;
  const equal = both && good.value.n * quick.value.d === quick.value.n * good.value.d;
  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2"><Machine title="Επιστημονικός υπολογιστής" item={good} /><Machine title="Απλός υπολογιστής" item={quick} /></div>
      {both && (equal
        ? <p className={blockClass}>Εδώ βρίσκουν και οι δύο το ίδιο. Άλλαξε τις πράξεις ώστε να βρουν διαφορετικό αποτέλεσμα.</p>
        : <p className={mistakeClass}><strong>Διαφορετικά αποτελέσματα:</strong> σωστός είναι ο επιστημονικός, γιατί κρατά τη σειρά των πράξεων. Αυτός ο απλός κάνει κάθε πράξη μόλις πατήσεις το επόμενο πλήκτρο πράξης.</p>)}
      {quick.value && good.error === 'negative' && <p className={blockClass}>Ο απλός έκανε τις πράξεις με άλλη σειρά, γι’ αυτό έδειξε αριθμό. Δεν είναι η τιμή της παράστασης.</p>}
    </div>
  );
}

function EstimateResult({ x, sign, y, guess }) {
  const item = estimate(x, sign, y), paper = sign === '×' ? '·' : ':';
  if (item.error) return <p className={blockClass}>{ERRORS.zero}</p>;
  const { value, first, second, about, mistake } = item, shown = screen(value), aboutText = written(about), endless = aboutText.endsWith('…');
  const near = guess && isNear(guess, value), fair = guess && isNear(guess, about);
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p>Η οθόνη δείχνει:</p>
        <Screen text={shown.text} label="Οθόνη" />
        {!shown.exact && <p>Το τελευταίο ψηφίο της οθόνης είναι στρογγυλοποιημένο.</p>}
        <p><strong>Μια εκτίμηση με το μυαλό:</strong> <Eq>{written(first)} {paper} {written(second)} {endless ? `≈ ${about.n >= about.d ? roundedText(about, 0) : written(firstDigit(about))}` : `= ${aboutText}`}</Eq>.</p>
        {guess && <p><strong>Η δική σου εκτίμηση:</strong> {written(guess)}. {near ? 'Είναι κοντά στο αποτέλεσμα.' : fair ? 'Είναι λογική εκτίμηση. Η στρογγυλοποίηση άλλαξε εδώ αρκετά τους αριθμούς, γι’ αυτό απέχει από το αποτέλεσμα.' : 'Απέχει πολύ από το αποτέλεσμα. Στρογγυλοποίησε ξανά τους δύο αριθμούς και υπολόγισε με το μυαλό.'}</p>}
      </div>
      {mistake && screen(mistake.value) && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> αν ξεχάσεις την υποδιαστολή και πατήσεις {mistake.typed} αντί για {mistake.number.replace(',', '.')}, η οθόνη δείχνει {screen(mistake.value).text}. Είναι {mistake.times === 1000 ? '1.000' : mistake.times} φορές {mistake.larger ? 'μεγαλύτερο' : 'μικρότερο'} από το σωστό και η εκτίμηση το φανερώνει.</p>}
    </div>
  );
}

function RemainderResult({ a, b }) {
  const { quotient, product, rest, screen: shown } = remainder(a, b), paper = n => written(make(BigInt(n))), decimals = shown.text.split('.')[1];
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p>Πατάω {a} ÷ {b} = και η οθόνη δείχνει:</p>
        <Screen text={shown.text} label="Οθόνη" />
        <ol className="list-decimal space-y-2 pl-5">
          <li>Κρατώ μόνο το ακέραιο μέρος, δηλαδή τον αριθμό πριν από την τελεία, χωρίς στρογγυλοποίηση. Το πηλίκο είναι {paper(quotient)}.</li>
          <li>Βρίσκω πόσα μοιράστηκαν: <Eq>{paper(quotient)} · {paper(b)} = {paper(product)}</Eq>.</li>
          <li>Αφαιρώ από τον διαιρετέο: <Eq>{paper(a)} − {paper(product)} = {paper(rest)}</Eq>. Το υπόλοιπο είναι {paper(rest)}.</li>
        </ol>
        <p><strong>Έλεγχος:</strong> <Eq>{paper(a)} = {paper(b)} · {paper(quotient)} + {paper(rest)}</Eq> και <Eq>{paper(rest)} &lt; {paper(b)}</Eq>.{rest === 0 && ' Η διαίρεση είναι τέλεια.'}</p>
      </div>
      {decimals && (b === 10 || b === 100) && <p className={blockClass}>Εδώ τα ψηφία μετά την τελεία μοιάζουν με το υπόλοιπο, επειδή διαίρεσες με το {b}. Με άλλους διαιρέτες συνήθως δεν συμβαίνει.</p>}
      {decimals && b !== 10 && b !== 100 && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> τα ψηφία μετά την τελεία της οθόνης δεν είναι το υπόλοιπο. Δείχνουν ποιο μέρος του {paper(b)} περισσεύει.</p>}
    </div>
  );
}

export function CalculatorExplorer() {
  const [mode, setMode] = useState(0), [shown, setShown] = useState(false), [entry, setEntry] = useState('6+4×9'), [sign, setSign] = useState('×');
  const [factors, setFactors] = useState(['31,5', '7,8']), [guess, setGuess] = useState(''), [numbers, setNumbers] = useState(['750', '32']);

  // Any change of the data hides the result, so the prediction always comes first.
  const changing = setter => value => { setter(value); setShown(false); };
  const put = (list, setter, place) => changing(value => setter(list.map((old, k) => (k === place ? value : old))));
  const [x, y] = factors.map(text => text.trim().replace('.', ',')), decimals = factors.map(parseDecimal);
  const naturals = [natural(numbers[0], 5), natural(numbers[1], 3)], guessed = parseGuess(guess);
  const ready = [entry !== '', decimals.every(Boolean) && (guess.trim() === '' || guessed !== null), naturals.every(Boolean)][mode];
  const question = [
    <>ποια πράξη πρέπει να γίνει πρώτη; Θα δείξουν το ίδιο ένας επιστημονικός και ένας απλός υπολογιστής;</>,
    <>πόσο περίπου κάνει <Eq>{x} {sign === '×' ? '·' : ':'} {y}</Eq>; Γράψε την εκτίμησή σου πριν δεις την οθόνη.</>,
    <>πόσες ολόκληρες φορές χωρά το {numbers[1]} στο {numbers[0]}; Περισσεύει κάτι;</>,
  ][mode];

  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο υπολογιστή τσέπης</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Πρόβλεψε τι θα δείξει η οθόνη, πάτα τα πλήκτρα και σύγκρινε.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((label, i) => <button type="button" key={label} aria-pressed={mode === i} onClick={() => changing(setMode)(i)} className={buttonClass(mode === i)}>{label}</button>)}
        </div>
        {mode === 0 && <div className="mx-auto max-w-sm rounded-2xl border border-border bg-card p-4">
          <Screen text={spaced(entry) || '0'} label="Τι έχεις πληκτρολογήσει" />
          <div className="mt-3 grid grid-cols-4 gap-2" role="group" aria-label="Πλήκτρα υπολογιστή">
            {KEYS.map(key => <button type="button" key={key} aria-label={NAMES[key] || key} onClick={() => changing(setEntry)(press(entry, key))} className={`min-h-[2.75rem] rounded-xl border border-border text-lg font-bold transition hover:border-teal-500 ${/[\d.]/.test(key) ? 'bg-background' : 'bg-teal-100 text-teal-950 dark:bg-teal-900 dark:text-teal-50'}`}>{key === '²' ? <>x²</> : key}</button>)}
          </div>
        </div>}
        {mode === 1 && <>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Πράξη">
            {[['×', 'Πολλαπλασιασμός'], ['÷', 'Διαίρεση']].map(([value, label]) => <button key={value} type="button" aria-pressed={sign === value} className={buttonClass(sign === value)} onClick={() => changing(setSign)(value)}>{label}</button>)}
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {factors.map((value, i) => <TextInput key={i} label={(sign === '×' ? ['Πρώτος παράγοντας', 'Δεύτερος παράγοντας'] : ['Διαιρετέος', 'Διαιρέτης'])[i]} value={value} onChange={put(factors, setFactors, i)} valid={Boolean(decimals[i])} rule={DECIMAL_RULE} mode="decimal" />)}
          </div>
          <TextInput label="Η εκτίμησή σου" value={guess} onChange={changing(setGuess)} valid={guess.trim() === '' || guessed !== null} rule="Γράψε έναν αριθμό, όπως 25 ή 0,4." mode="decimal" />
        </>}
        {mode === 2 && <div className="grid gap-5 sm:grid-cols-2">
          {numbers.map((value, i) => <TextInput key={i} label={['Διαιρετέος', 'Διαιρέτης'][i]} value={value} onChange={put(numbers, setNumbers, i)} valid={Boolean(naturals[i])} rule={NATURAL_RULES[i]} mode="numeric" />)}
        </div>}
        {ready && <div className={cardClass}>
          <p className="text-base leading-loose"><strong>Πρόβλεψε πρώτα:</strong> {question}</p>
          <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={() => setShown(current => !current)}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
        </div>}
        <div role="status" aria-live="polite">
          {shown && ready && mode === 0 && <KeysResult entry={entry} />}
          {shown && ready && mode === 1 && <EstimateResult x={x} sign={sign} y={y} guess={guess.trim() === '' ? null : guessed} />}
          {shown && ready && mode === 2 && <RemainderResult a={naturals[0]} b={naturals[1]} />}
        </div>
      </div>
    </section>
  );
}
