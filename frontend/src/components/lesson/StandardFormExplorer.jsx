import { useState } from 'react';
import { formatDecimal, parseDecimal } from './decimalModel';
import { DECIMAL_RULE, TextInput } from './DecimalExplorer';
import { appendMistake, compare, digitsOf, full, parseExponent, parseNatural, power, standard, zerosMistake } from './standardFormModel';
import { Eq, blockClass, buttonClass, cardClass, mistakeClass } from './FractionExplorer';

const MODES = ['Από αριθμό σε τυποποιημένη μορφή', 'Από δύναμη σε αριθμό', 'Σύγκριση'];
const NATURAL_RULE = 'Γράψε φυσικό αριθμό με 2 έως 13 ψηφία, όπως 3.450.000 ή 3450000.';
const EXPONENT_RULE = 'Γράψε φυσικό αριθμό από 1 έως 12.';
const places = n => (n === 1 ? '1 θέση' : `${n} θέσεις`);
const zerosText = n => (n === 1 ? '1 μηδενικό' : `${n} μηδενικά`);
const Form = ({ a, n }) => <span className="whitespace-nowrap font-bold tabular-nums">{a} · 10<sup>{n}</sup></span>;
const FormOf = ({ item }) => <Form a={item.coefficient} n={item.exponent} />;

// The digits in a row. The digits after the first are counted: their number is the exponent.
function DigitRow({ digits, label }) {
  return (
    <div className="mx-auto grid max-w-lg gap-0.5 text-center font-bold tabular-nums sm:gap-1" style={{ gridTemplateColumns: `repeat(${digits.length}, minmax(0, 1fr))` }} role="img" aria-label={label}>
      {[...digits].map((digit, i) => (
        <div key={i}>
          <div className={`rounded border py-1 text-lg sm:text-2xl ${i === 0 ? 'border-orange-500 bg-orange-100 text-orange-950 dark:bg-orange-500/30 dark:text-orange-50' : 'border-teal-300 bg-teal-50 text-teal-950 dark:border-teal-700 dark:bg-teal-900 dark:text-teal-50'}`}>{digit}</div>
          <div className="mt-1 text-xs text-muted-foreground">{i || ''}</div>
        </div>
      ))}
    </div>
  );
}

function ToFormResult({ value }) {
  const form = standard(value), { digits, zeros } = digitsOf(value), mistake = zerosMistake(value);
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black"><Eq>{full(value)}</Eq> = <FormOf item={form} /></p>
        <DigitRow digits={digits} label={`Μετά το πρώτο ψηφίο υπάρχουν ακόμη ${form.exponent}`} />
        <ol className="list-decimal space-y-2 pl-5">
          <li>Βάζω την υποδιαστολή αμέσως μετά το πρώτο ψηφίο{zeros > 0 ? ' και σβήνω τα μηδενικά στο τέλος' : ''}: <Eq>{form.coefficient}</Eq>.{form.digits.length === 1 && ' Δεν μένουν δεκαδικά ψηφία, άρα δεν χρειάζεται υποδιαστολή.'}</li>
          <li>Μετρώ τα ψηφία μετά το πρώτο: {form.exponent}. Τόσες θέσεις μετακινήθηκε η υποδιαστολή, άρα ο εκθέτης είναι {form.exponent}.</li>
        </ol>
        <p><strong>Έλεγχος:</strong> <Eq>{form.coefficient} · {full(power(1000, form.exponent))}</Eq> = <Eq>{full(value)}</Eq>.</p>
      </div>
      {mistake && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> <Form a={form.coefficient} n={mistake.exponent} />. Ο αριθμός τελειώνει σε {zerosText(mistake.exponent)}, αλλά ο εκθέτης μετρά όλα τα ψηφία μετά το πρώτο.{mistake.exact && <> Αυτό κάνει {full(mistake.value)}.</>}</p>}
    </div>
  );
}

function ToNumberResult({ item, exponent }) {
  const value = power(item.thousandths, exponent), form = standard(value), a = formatDecimal(item.thousandths), shown = full(value), good = item.thousandths >= 1000 && item.thousandths < 10000;
  const wrong = appendMistake(item.thousandths, item.digits, exponent);
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black"><Form a={a} n={exponent} /> = <Eq>{shown}</Eq></p>
        {item.thousandths > 0 && <p>Πολλαπλασιάζω με το {full(power(1000, exponent))}, άρα η υποδιαστολή πηγαίνει {places(exponent)} δεξιά. Αν τελειώσουν τα ψηφία, συμπληρώνω μηδενικά.</p>}
        {good
          ? <p><strong>Είναι τυποποιημένη μορφή;</strong> Ναι, γιατί το {a} είναι ίσο με το 1 ή μεγαλύτερο και είναι μικρότερο από το 10.</p>
          : item.thousandths === 0 ? <p>Το 0 δεν γράφεται σε τυποποιημένη μορφή.</p>
          : <p><strong>Είναι τυποποιημένη μορφή;</strong> Όχι, γιατί το {a} {item.thousandths >= 10000 ? 'δεν είναι μικρότερο από το 10' : 'είναι μικρότερο από το 1'}. {form ? <>Η τυποποιημένη μορφή του ίδιου αριθμού είναι <FormOf item={form} />.</> : 'Εδώ ο αριθμός είναι μικρότερος από το 10 και δεν χρειάζεται δύναμη του 10.'}</p>}
      </div>
      {wrong && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> {wrong}. Εδώ αγνοήσαμε την υποδιαστολή και γράψαμε {zerosText(exponent)} μετά τα ψηφία.</p>}
    </div>
  );
}

function CompareResult({ items }) {
  const values = items.map(({ a, n }) => power(a.thousandths, n)), { a, b, sign, by } = compare(...values), forms = [a, b];
  const written = items.map(({ a: c, n }) => <Form a={formatDecimal(c.thousandths)} n={n} />), changed = items.some(({ a: c }) => c.thousandths < 1000 || c.thousandths >= 10000);
  const trap = by === 'exponent' && (a.exponent > b.exponent) !== (items[0].a.thousandths > items[1].a.thousandths) && !changed && items[0].a.thousandths !== items[1].a.thousandths;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black">{written[0]} {sign} {written[1]}</p>
        {changed && by !== 'size' && <p><strong>Τυποποιημένες μορφές:</strong> <FormOf item={forms[0]} /> και <FormOf item={forms[1]} />.</p>}
        {by === 'exponent' && <p>Οι εκθέτες είναι {a.exponent} και {b.exponent}. Στην τυποποιημένη μορφή, μεγαλύτερος είναι ο αριθμός με τον μεγαλύτερο εκθέτη.</p>}
        {by === 'coefficient' && <p>Οι εκθέτες είναι ίσοι, άρα συγκρίνω τους αριθμούς πριν από τη δύναμη: <Eq>{a.coefficient} {sign} {b.coefficient}</Eq>.</p>}
        {by === 'equal' && <p>Είναι ο ίδιος αριθμός.</p>}
        {by === 'size' && <p>Εδώ τουλάχιστον ένας αριθμός είναι μικρότερος από το 10. Συγκρίνω τους αριθμούς γραμμένους με όλα τα ψηφία τους.</p>}
        <p><strong>Έλεγχος με όλα τα ψηφία:</strong> <Eq>{full(values[0])}</Eq> {sign} <Eq>{full(values[1])}</Eq>.</p>
      </div>
      {trap && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> να συγκρίνουμε πρώτα το {formatDecimal(items[0].a.thousandths)} με το {formatDecimal(items[1].a.thousandths)}. Στην τυποποιημένη μορφή κοιτάζουμε πρώτα τους εκθέτες.</p>}
    </div>
  );
}

export function StandardFormExplorer() {
  const [mode, setMode] = useState(0), [shown, setShown] = useState(false), [number, setNumber] = useState('78.600.000');
  const [single, setSingle] = useState(['6,45', '5']), [pair, setPair] = useState(['8,3', '5', '1,6', '6']);

  // Any change of the data hides the result, so the prediction always comes first.
  const changing = setter => value => { setter(value); setShown(false); };
  const put = (list, setter, place) => changing(value => setter(list.map((old, k) => (k === place ? value : old))));
  const value = parseNatural(number), one = { a: parseDecimal(single[0]), n: parseExponent(single[1]) };
  const two = [0, 2].map(k => ({ a: parseDecimal(pair[k]), n: parseExponent(pair[k + 1]) }));
  const ready = [value !== null, Boolean(one.a && one.n), two.every(item => item.a && item.n)][mode];
  const show = ({ a, n }) => <Form a={formatDecimal(a.thousandths, a.digits)} n={n} />;
  const question = ready && [
    () => <>πού θα βάλεις την υποδιαστολή στο <Eq>{full(value)}</Eq>; Ποιος θα είναι ο εκθέτης του 10;</>,
    () => <>ποιος αριθμός είναι ο {show(one)}, αν τον γράψεις χωρίς δύναμη; Είναι ήδη σε τυποποιημένη μορφή;</>,
    () => <>ποιος είναι μεγαλύτερος, ο {show(two[0])} ή ο {show(two[1])}; Μήπως είναι ίσοι;</>,
  ][mode]();
  const field = (list, setter, k, label) => (k % 2
    ? <TextInput key={k} label={label} value={list[k]} onChange={put(list, setter, k)} valid={Boolean(parseExponent(list[k]))} rule={EXPONENT_RULE} mode="numeric" />
    : <TextInput key={k} label={label} value={list[k]} onChange={put(list, setter, k)} valid={Boolean(parseDecimal(list[k]))} rule={DECIMAL_RULE} mode="decimal" />);

  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο μεγάλων αριθμών</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Γράψε δικούς σου αριθμούς και δες πώς συνδέεται ο εκθέτης του 10 με τη θέση της υποδιαστολής.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((label, i) => <button type="button" key={label} aria-pressed={mode === i} onClick={() => changing(setMode)(i)} className={buttonClass(mode === i)}>{label}</button>)}
        </div>
        {mode === 0 && <TextInput label="Μεγάλος αριθμός" value={number} onChange={changing(setNumber)} valid={value !== null} rule={NATURAL_RULE} mode="text" />}
        {mode === 1 && <div className="grid gap-5 sm:grid-cols-2">{['Αριθμός πριν από τη δύναμη', 'Εκθέτης του 10'].map((label, k) => field(single, setSingle, k, label))}</div>}
        {mode === 2 && <div className="grid gap-5 sm:grid-cols-2">{['Πρώτος: πριν από τη δύναμη', 'Πρώτος: εκθέτης του 10', 'Δεύτερος: πριν από τη δύναμη', 'Δεύτερος: εκθέτης του 10'].map((label, k) => field(pair, setPair, k, label))}</div>}
        {ready && <div className={cardClass}>
          <p className="text-base leading-loose"><strong>Πρόβλεψε πρώτα:</strong> {question}</p>
          <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={() => setShown(current => !current)}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
        </div>}
        <div role="status" aria-live="polite">
          {shown && ready && mode === 0 && <ToFormResult value={value} />}
          {shown && ready && mode === 1 && <ToNumberResult item={one.a} exponent={one.n} />}
          {shown && ready && mode === 2 && <CompareResult items={two} />}
        </div>
      </div>
    </section>
  );
}
