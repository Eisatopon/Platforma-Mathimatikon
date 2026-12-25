import { useState } from 'react';
import { newPrice, percentChange, priceBefore } from './changeModel';
import { TextInput } from './DecimalExplorer';
import { Eq, Frac, blockClass, buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { parseAmount, show } from './unitsModel';

const MODES = ['Νέα τιμή', 'Πόσο άλλαξε', 'Αρχική τιμή'];
const PRICE = 'Γράψε τιμή μεγαλύτερη από το 0, έως 9.999, με το πολύ δύο δεκαδικά ψηφία.', PRICE0 = 'Γράψε τιμή από 0 έως 9.999, με το πολύ δύο δεκαδικά ψηφία.';
const valid = (value, max, zero) => value !== null && (zero ? value >= 0n : value > 0n) && value <= max && value % 10n === 0n;
const change = up => (up ? 'αύξηση' : 'μείωση');

const Bars = ({ items }) => {
  const longest = Math.max(...items.map(item => item.size));
  return <div className="space-y-2">{items.map(({ name, size, value, tone }) => <div key={name}><div className="text-sm font-bold">{name}: {value} €</div><div className={`mt-1 h-7 ${tone}`} style={{ width: `${Math.max(100 * size / longest, 0.5)}%` }} /></div>)}</div>;
};
const number = text => Number(text.replace(/\./g, '').replace(',', '.'));
const BEFORE = 'bg-teal-700', AFTER = 'bg-orange-600';
const Rounded = ({ items }) => (items.some(item => item && !item.exact) ? <p>Όπου βλέπεις ≈, έχω στρογγυλοποιήσει στο λεπτό του ευρώ.</p> : null);

function NewPriceResult({ up, percent, price }) {
  const { decimal, amount, whole, factor, final, slip, slipDiffers, back } = newPrice(up, percent, price), p = show(percent).text, a = show(price).text;
  const same = back && back.text === a;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <Bars items={[{ name: 'Αρχική', size: number(a), value: a, tone: BEFORE }, { name: 'Νέα', size: number(final.text), value: `${final.exact ? '' : '≈ '}${final.text}`, tone: AFTER }]} />
        <p><strong>Πρώτος τρόπος:</strong> η {change(up)} είναι <Eq>{decimal} · {a} {amount.sign} {amount.text}</Eq> € και η νέα τιμή <Eq>{a} {up ? '+' : '−'} {amount.text} {final.sign} {final.text}</Eq> €.</p>
        <p><strong>Δεύτερος τρόπος:</strong> η νέα τιμή είναι το <Eq>100% {up ? '+' : '−'} {p}% = {whole}%</Eq> της αρχικής: <Eq>{factor} · {a} {final.sign} {final.text}</Eq> €.</p>
        {back && !same && <p><strong>Και πίσω;</strong> Αν μετά κάνω {change(!up)} {p}% στη νέα τιμή, βρίσκω {back.exact ? '' : 'περίπου '}{back.text} €. Δεν γυρίζω στα {a} €, γιατί το δεύτερο ποσοστό υπολογίζεται πάνω στη νέα τιμή.</p>}
        <Rounded items={[amount, final, back]} />
      </div>
      {slipDiffers && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> {slip ? <><Eq>{a} {up ? '+' : '−'} {p} = {slip.text}</Eq> €. Έτσι άλλαξες την τιμή κατά {p} €, όχι κατά {p}%.</> : `να αφαιρέσεις ${p} € από τα ${a} €. Αυτό εδώ ούτε γίνεται. Το ${p}% δεν είναι ${p} €.`}</p>}
    </div>
  );
}

function PercentChangeResult({ before, after }) {
  const { up, same, difference, decimal, percent, wrong } = percentChange(before, after), a = show(before).text, b = show(after).text;
  if (same) return <div className={blockClass}><p>Η τιμή δεν άλλαξε. Η μεταβολή είναι 0%.</p></div>;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <Bars items={[{ name: 'Αρχική', size: number(a), value: a, tone: BEFORE }, { name: 'Τελική', size: number(b), value: b, tone: AFTER }]} />
        <p><strong>Μεταβολή:</strong> η τιμή {up ? 'αυξήθηκε' : 'μειώθηκε'} κατά <Eq>{up ? `${b} − ${a}` : `${a} − ${b}`} = {difference}</Eq> €.</p>
        <p><strong>Σύγκριση με την αρχική:</strong> <Eq><Frac n={difference} d={a} /> = {difference} : {a} {decimal.sign} {decimal.text}</Eq>.</p>
        <p className="text-xl font-black">{up ? 'Αύξηση' : 'Μείωση'} <Eq>{percent.exact ? '' : '≈ '}{percent.text}%</Eq></p>
        {!percent.exact && <p>Στρογγυλοποίησα το ποσοστό στο δέκατο.</p>}
        {up && number(percent.text) >= 100 && percent.exact && <p>{percent.text === '100' ? 'Η τιμή διπλασιάστηκε.' : 'Η αύξηση είναι μεγαλύτερη από όλη την αρχική τιμή.'}</p>}
      </div>
      {wrong && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> {wrong.exact ? '' : 'περίπου '}{wrong.text}%. Αυτό βγαίνει, αν συγκρίνεις τη μεταβολή με την τελική τιμή, δηλαδή με τα {b} €.</p>}
    </div>
  );
}

function PriceBeforeResult({ up, percent, final }) {
  const { whole, factor, x, amount, wrong, tiny } = priceBefore(up, percent, final), p = show(percent).text, b = show(final).text;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <Bars items={[{ name: 'Αρχική', size: number(x.text), value: `${x.exact ? '' : '≈ '}${x.text}`, tone: BEFORE }, { name: 'Τελική', size: number(b), value: b, tone: AFTER }]} />
        <p><strong>Άγνωστος:</strong> x είναι η αρχική τιμή σε ευρώ.</p>
        <p><strong>Τι ποσοστό της αρχικής τιμής είναι τα {b} €;</strong> Το <Eq>100% {up ? '+' : '−'} {p}% = {whole}%</Eq>.</p>
        <p className="text-xl font-black"><Eq>{factor}x = {b}</Eq></p>
        <p><strong>Λύση:</strong> <Eq>x = {b} : {factor} {x.sign} {x.text}</Eq>.</p>
        {tiny ? <p>Η αρχική τιμή είναι μικρότερη από μισό λεπτό του ευρώ. Διάλεξε μεγαλύτερη τελική τιμή.</p> : <p><strong>Έλεγχος:</strong> {x.exact ? '' : 'με τη στρογγυλοποιημένη τιμή, '}η {change(up)} είναι {p}% των {x.text} €, δηλαδή {amount.exact ? '' : 'περίπου '}{amount.text} €, και <Eq>{x.text} {up ? '+' : '−'} {amount.text} = {b}</Eq>.</p>}
        <Rounded items={[x, amount]} />
      </div>
      {wrong && !tiny && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> {wrong.exact ? '' : 'περίπου '}{wrong.text} €. Αυτό βγαίνει, αν πάρεις το {p}% των {b} €. Η {change(up)} όμως υπολογίστηκε πάνω στην αρχική τιμή.</p>}
    </div>
  );
}

export function ChangeExplorer() {
  const [mode, setMode] = useState(0), [shown, setShown] = useState(false), [up, setUp] = useState(false);
  const [first, setFirst] = useState(['28', '75']), [second, setSecond] = useState(['50', '68']), [third, setThird] = useState(['12', '110']);

  // Any change of the data hides the result, so the prediction always comes first.
  const changing = setter => value => { setter(value); setShown(false); };
  const [state, setter] = [[first, setFirst], [second, setSecond], [third, setThird]][mode], [p, q] = state.map(parseAmount);
  const max = up ? 200000n : mode === 0 ? 100000n : 99000n, rule = `Γράψε ποσοστό μεγαλύτερο από το 0, έως ${show(max).text}, με το πολύ δύο δεκαδικά ψηφία.`;
  const labels = [['Ποσοστό (%)', 'Αρχική τιμή (€)'], ['Αρχική τιμή (€)', 'Τελική τιμή (€)'], ['Ποσοστό (%)', 'Τελική τιμή (€)']][mode];
  const ok = mode === 1 ? [valid(p, 9999000n), valid(q, 9999000n, true)] : [valid(p, max), valid(q, 9999000n)], ready = ok.every(Boolean), rules = mode === 1 ? [PRICE, PRICE0] : [rule, PRICE];
  const s = v => show(v).text;
  const question = ready && [
    () => `μια τιμή είναι ${s(q)} € και έχει ${change(up)} ${s(p)}%. Ποια είναι η νέα τιμή;`,
    () => `μια τιμή από ${s(p)} € έγινε ${s(q)} €. Κατά πόσο τοις εκατό άλλαξε;`,
    () => `μετά από ${change(up)} ${s(p)}% μια τιμή έγινε ${s(q)} €. Ποια ήταν η αρχική τιμή; Ήταν μεγαλύτερη ή μικρότερη;`,
  ][mode]();

  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο μεταβολών</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Άλλαξε τους αριθμούς, γράψε στο χαρτί σου την πρόβλεψή σου και μετά σύγκρινε.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((label, i) => <button type="button" key={label} aria-pressed={mode === i} onClick={() => changing(setMode)(i)} className={buttonClass(mode === i)}>{label}</button>)}
        </div>
        {mode !== 1 && <div className="flex flex-wrap gap-2" role="group" aria-label="Είδος μεταβολής">
          {['Μείωση', 'Αύξηση'].map((label, i) => <button type="button" key={label} aria-pressed={up === (i === 1)} onClick={() => changing(setUp)(i === 1)} className={buttonClass(up === (i === 1))}>{label}</button>)}
        </div>}
        <div className="grid gap-5 sm:grid-cols-2">{labels.map((label, i) => <TextInput key={`${mode}${label}`} label={label} value={state[i]} onChange={changing(value => setter(state.map((old, k) => (k === i ? value : old))))} valid={ok[i]} rule={rules[i]} mode="decimal" />)}</div>
        {ready && <div className={cardClass}>
          <p className="text-base leading-loose"><strong>Πρόβλεψε πρώτα:</strong> {question}</p>
          <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={() => setShown(current => !current)}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
        </div>}
        <div role="status" aria-live="polite">
          {shown && ready && mode === 0 && <NewPriceResult up={up} percent={p} price={q} />}
          {shown && ready && mode === 1 && <PercentChangeResult before={p} after={q} />}
          {shown && ready && mode === 2 && <PriceBeforeResult up={up} percent={p} final={q} />}
        </div>
      </div>
    </section>
  );
}
