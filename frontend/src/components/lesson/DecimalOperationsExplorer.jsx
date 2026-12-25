import { useState } from 'react';
import { formatDecimal, parseDecimal } from './decimalModel';
import { DECIMAL_RULE, TextInput } from './DecimalExplorer';
import { addOrSubtract, divide, formatNatural, multiply, show } from './decimalOperationsModel';
import { Eq, blockClass, buttonClass, cardClass, mistakeClass } from './FractionExplorer';

const MODES = ['Πρόσθεση και αφαίρεση', 'Πολλαπλασιασμός', 'Διαίρεση'];
const digitsText = n => (n === 1 ? '1 δεκαδικό ψηφίο' : `${n} δεκαδικά ψηφία`);

// A column operation, digit under digit. The zeros added at the end are pale.
function Column({ rows, sign, result }) {
  return (
    <div className="flex justify-center">
      <div className="text-right font-mono text-2xl font-bold tabular-nums" role="img" aria-label={`${rows[0].text} ${sign === '+' ? 'συν' : 'μείον'} ${rows[1].text} ίσον ${result}`}>
        {rows.map(({ text, written }, i) => <div key={i}>{i === 1 && <span className="mr-3">{sign}</span>}{text.slice(0, written)}<span className="font-normal opacity-50">{text.slice(written)}</span></div>)}
        <div className="mt-1 border-t-2 border-current pt-1">{result}</div>
      </div>
    </div>
  );
}

function AddResult({ first, second, sign }) {
  const item = addOrSubtract(first, second, sign);
  if (!item.possible) return (
    <div className={blockClass}>
      <p className="text-xl font-black">Αυτή η αφαίρεση δεν γίνεται ακόμη.</p>
      <p>Ο {show(first)} είναι μικρότερος από τον {show(second)}. Βάλε τον μεγαλύτερο αριθμό πρώτο.</p>
    </div>
  );
  const { rows, digits, text, shortest, mistake } = item, x = show(first), y = show(second), reverse = sign === '+' ? '−' : '+';
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black"><Eq>{x} {sign} {y} = {shortest}</Eq></p>
        <Column rows={[{ text: rows[0], written: x.length }, { text: rows[1], written: y.length }]} sign={sign} result={text} />
        <p>{digits > 0 ? 'Γράφω μονάδες κάτω από μονάδες, δέκατα κάτω από δέκατα. Έτσι και οι υποδιαστολές μπαίνουν η μία κάτω από την άλλη.' : 'Γράφω μονάδες κάτω από μονάδες, δεκάδες κάτω από δεκάδες.'}</p>
        {first.digits !== second.digits && <p>Συμπλήρωσα μηδενικά στο τέλος, ώστε και οι δύο να έχουν {digitsText(digits)}.</p>}
        {shortest !== text && <p>Τα μηδενικά στο τέλος δεν αλλάζουν την τιμή: <Eq>{text} = {shortest}</Eq>.</p>}
        <p><strong>Έλεγχος:</strong> <Eq>{shortest} {reverse} {y} = {x}</Eq>.</p>
      </div>
      {mistake && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> {mistake}. Εδώ γράψαμε τα τελευταία ψηφία το ένα κάτω από το άλλο, χωρίς να κοιτάξουμε τη θέση τους.</p>}
    </div>
  );
}

function MultiplyResult({ first, second }) {
  const { a, b, product, digits, text, shortest, mistake, most, millionths } = multiply(first, second), x = show(first), y = show(second);
  const side = second.thousandths < 1000 ? ['μικρότερος από το 1', 'μικρότερο από το'] : second.thousandths > 1000 ? ['μεγαλύτερος από το 1', 'μεγαλύτερο από το'] : ['ίσος με το 1', 'ίσο με το'];
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black"><Eq>{x} · {y} = {shortest}</Eq></p>
        <ol className="list-decimal space-y-2 pl-5">
          <li>Πολλαπλασιάζω σαν να μην υπήρχαν υποδιαστολές: <Eq>{formatNatural(a)} · {formatNatural(b)} = {formatNatural(product)}</Eq>.</li>
          <li>Μετρώ τα δεκαδικά ψηφία και των δύο παραγόντων: <Eq>{first.digits} + {second.digits} = {digits}</Eq>.</li>
          <li>{digits === 0 ? 'Δεν χρειάζεται υποδιαστολή.' : <>Γράφω το γινόμενο με {digitsText(digits)}: <Eq>{text}</Eq>.</>}{shortest !== text && <> Τα μηδενικά στο τέλος δεν αλλάζουν την τιμή: <Eq>{text} = {shortest}</Eq>.</>}</li>
        </ol>
        {millionths > 0 && <p><strong>Είναι λογικό;</strong> Ο δεύτερος παράγοντας είναι {side[0]}. Άρα το γινόμενο είναι {side[1]} {x}.</p>}
      </div>
      {mistake && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> {mistake}. Εδώ κρατήσαμε {digitsText(most)}, όπως στην πρόσθεση. Στον πολλαπλασιασμό μετράμε τα δεκαδικά ψηφία και των δύο παραγόντων μαζί.</p>}
    </div>
  );
}

function DivideResult({ first, second }) {
  const item = divide(first, second), x = show(first), y = show(second);
  if (!item.possible) return (
    <div className={blockClass}>
      <p className="text-xl font-black">Διαίρεση με το 0 δεν γίνεται.</p>
      <p>Διάλεξε διαιρέτη που δεν είναι 0.</p>
    </div>
  );
  const { factor, divisor, dividend, exact, ends, digits, text, start, rounded, mistake } = item, short = formatDecimal(second.thousandths), zero = rounded === '0,00', small = second.thousandths < 1000, equal = second.thousandths === 1000;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black"><Eq>{x} : {y} {exact ? `= ${text}` : zero ? `= ${start}…` : `≈ ${rounded}`}</Eq></p>
        {short !== y && <p>Τα μηδενικά στο τέλος του διαιρέτη δεν αλλάζουν την τιμή του: <Eq>{y} = {short}</Eq>.</p>}
        {factor > 1
          ? <p><strong>Ο διαιρέτης γίνεται φυσικός:</strong> το {short} έχει {digitsText(digits)}, άρα πολλαπλασιάζω διαιρετέο και διαιρέτη με το {formatNatural(factor)}. Το πηλίκο δεν αλλάζει: <Eq>{x} : {short} = {dividend} : {formatNatural(divisor)}</Eq>.</p>
          : <p>Ο διαιρέτης είναι φυσικός αριθμός, άρα διαιρώ κατευθείαν.</p>}
        {exact
          ? <p><strong>Διαίρεση:</strong> <Eq>{dividend} : {formatNatural(divisor)} = {text}</Eq>.{text.includes(',') && ' Βάζω υποδιαστολή στο πηλίκο, όταν τελειώσουν οι μονάδες του διαιρετέου.'}</p>
          : <p><strong>Διαίρεση:</strong> τα πρώτα ψηφία του πηλίκου είναι {start}… και υπάρχει ακόμη υπόλοιπο. {ends ? 'Αν συνεχίσεις, η διαίρεση θα τελειώσει.' : 'Όσο και αν συνεχίσεις, η διαίρεση δεν τελειώνει.'} {zero ? 'Το πηλίκο δεν είναι 0. Είναι όμως τόσο μικρό, που στο εκατοστό στρογγυλοποιείται σε 0,00.' : `Στρογγυλοποιώ στο εκατοστό και γράφω ${rounded}.`}</p>}
        {exact && <p><strong>Έλεγχος:</strong> πηλίκο επί διαιρέτη. <Eq>{text} · {y} = {x}</Eq>.</p>}
        {first.thousandths > 0 && <p><strong>Είναι λογικό;</strong> Ο διαιρέτης είναι {equal ? 'ίσος με το 1' : small ? 'μικρότερος από το 1' : 'μεγαλύτερος από το 1'}. Άρα το πηλίκο είναι {equal ? 'ίσο με το' : small ? 'μεγαλύτερο από το' : 'μικρότερο από το'} {x}.</p>}
      </div>
      {mistake && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> {mistake}. Εδώ έγινε φυσικός μόνο ο διαιρέτης. Πρέπει να πολλαπλασιάσουμε και τον διαιρετέο με το {formatNatural(factor)}.</p>}
    </div>
  );
}

export function DecimalOperationsExplorer() {
  const [mode, setMode] = useState(0), [shown, setShown] = useState(false), [sign, setSign] = useState('+');
  const [pairs, setPairs] = useState([['7,8', '2,45'], ['2,6', '0,35'], ['3,9', '0,15']]);

  // Any change of the data hides the result, so the prediction always comes first.
  const changing = setter => value => { setter(value); setShown(false); };
  const [x, y] = pairs[mode], a = parseDecimal(x), b = parseDecimal(y), ready = Boolean(a && b);
  const write = place => changing(value => setPairs(pairs.map((pair, i) => (i === mode ? pair.map((old, k) => (k === place ? value : old)) : pair))));
  const names = [sign === '+' ? ['Πρώτος προσθετέος', 'Δεύτερος προσθετέος'] : ['Μειωτέος', 'Αφαιρετέος'], ['Πρώτος παράγοντας', 'Δεύτερος παράγοντας'], ['Διαιρετέος', 'Διαιρέτης']][mode];
  const task = ready && <Eq>{show(a)} {[sign, '·', ':'][mode]} {show(b)}</Eq>;
  const question = [
    <>πόσο περίπου κάνει {task}; Ποια ψηφία θα γράψεις το ένα κάτω από το άλλο;</>,
    <>πόσο περίπου κάνει {task}; Πόσα δεκαδικά ψηφία θα γράψεις στο γινόμενο;</>,
    <>πόσο περίπου κάνει {task}; Είναι φυσικός ο διαιρέτης; Αν όχι, με ποιον αριθμό θα πολλαπλασιάσεις;</>,
  ][mode];

  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο πράξεων με δεκαδικούς</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Γράψε δικούς σου αριθμούς, κάνε πρώτα μια εκτίμηση και δες πού μπαίνει η υποδιαστολή σε κάθε πράξη.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((label, i) => <button type="button" key={label} aria-pressed={mode === i} onClick={() => changing(setMode)(i)} className={buttonClass(mode === i)}>{label}</button>)}
        </div>
        {mode === 0 && <div className="flex flex-wrap gap-2" role="group" aria-label="Πράξη">
          {[['+', 'Πρόσθεση'], ['−', 'Αφαίρεση']].map(([value, label]) => <button key={value} type="button" aria-pressed={sign === value} className={buttonClass(sign === value)} onClick={() => changing(setSign)(value)}>{label}</button>)}
        </div>}
        <div className="grid gap-5 sm:grid-cols-2">
          <TextInput label={names[0]} value={x} onChange={write(0)} valid={Boolean(a)} rule={DECIMAL_RULE} mode="decimal" />
          <TextInput label={names[1]} value={y} onChange={write(1)} valid={Boolean(b)} rule={DECIMAL_RULE} mode="decimal" />
        </div>
        {ready && <div className={cardClass}>
          <p className="text-base leading-loose"><strong>Πρόβλεψε πρώτα:</strong> {question}</p>
          <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={() => setShown(current => !current)}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
        </div>}
        <div role="status" aria-live="polite">
          {shown && ready && mode === 0 && <AddResult first={a} second={b} sign={sign} />}
          {shown && ready && mode === 1 && <MultiplyResult first={a} second={b} />}
          {shown && ready && mode === 2 && <DivideResult first={a} second={b} />}
        </div>
      </div>
    </section>
  );
}
