import { useState } from 'react';
import { TextInput } from './DecimalExplorer';
import { Eq, Frac, Slider, blockClass, buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { asPercent, percentOf, squares } from './percentModel';
import { parseAmount, show, whole } from './unitsModel';

const MODES = ['Πλέγμα', 'Από κλάσμα', 'Ποσοστό ποσότητας'];
const PERCENT = 'Γράψε αριθμό μεγαλύτερο από το 0, έως 999, με το πολύ δύο δεκαδικά ψηφία.', AMOUNT = 'Γράψε αριθμό μεγαλύτερο από το 0, έως 9.999, με το πολύ δύο δεκαδικά ψηφία.';
const PART = 'Γράψε φυσικό αριθμό από το 0 έως το 9.999.', WHOLE = 'Γράψε φυσικό αριθμό από το 1 έως το 9.999.';
const natural = (value, min) => value !== null && value % 1000n === 0n && value >= min && value <= 9999000n;
const amount = (value, max) => value !== null && value > 0n && value <= max && value % 10n === 0n;

function Grid({ p }) {
  return (
    <div className="mx-auto grid w-full max-w-xs grid-cols-10 gap-0.5" role="img" aria-label={`Πλέγμα με 100 ίσα τετραγωνάκια. Χρωματισμένα: ${p}.`}>
      {Array.from({ length: 100 }, (_, i) => <div key={i} data-painted={i < p || undefined} className={`aspect-square ${i < p ? 'bg-teal-700 dark:bg-teal-400' : 'bg-slate-200 dark:bg-slate-700'}`} />)}
    </div>
  );
}

function SquaresResult({ p }) {
  const { simple, decimal, slip } = squares(p);
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p><strong>Κλάσμα:</strong> {p} στα 100, δηλαδή <Eq><Frac n={p} d={100} />{simple && <> = <Frac n={simple.n} d={simple.d} /></>}</Eq>.</p>
        <p><strong>Δεκαδικός:</strong> <Eq>{p} : 100 = {decimal}</Eq>.</p>
        <p className="text-xl font-black"><Eq>{p}% = {decimal}</Eq></p>
        <p>{p === 100 ? 'Είναι χρωματισμένο όλο το πλέγμα.' : p === 0 ? 'Δεν είναι χρωματισμένο τίποτα.' : `Δεν είναι χρωματισμένο το υπόλοιπο ${100 - p}% του πλέγματος.`}</p>
      </div>
      {slip && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> <Eq>{p}% = {slip.decimal}</Eq>. Το {slip.decimal} όμως είναι {slip.percent}%, δηλαδή {slip.percent} τετραγωνάκια.</p>}
    </div>
  );
}

function FractionResult({ part, total }) {
  const { exact, decimal, percent, hundredths, slip, size, edge } = asPercent(part, total), k = whole(part), n = whole(total), sign = exact ? '=' : '≈';
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        {hundredths && <p><strong>Με παρονομαστή 100:</strong> πολλαπλασιάζω και τους δύο όρους με το {hundredths.factor}: <Eq><Frac n={k} d={n} /> = <Frac n={whole(hundredths.n)} d={100} /> = {percent}%</Eq>.</p>}
        <p><strong>Με διαίρεση:</strong> <Eq><Frac n={k} d={n} /> = {k} : {n} {sign} {decimal}</Eq>.</p>
        <p className="text-xl font-black"><Eq><Frac n={k} d={n} /> {sign} {percent}%</Eq></p>
        {!exact && <p>Η διαίρεση δεν τελειώνει ή έχει πολλά δεκαδικά ψηφία. Στρογγυλοποίησα το πηλίκο στο χιλιοστό, δηλαδή το ποσοστό στο δέκατο.{edge && ` Το ακριβές ποσοστό είναι ${edge}.`}</p>}
        {size > 0 && <p>Το {k} είναι μεγαλύτερο από το {n}, άρα το ποσοστό είναι πάνω από 100%. Αυτό δεν είναι μέρος ενός όλου. Είναι σύγκριση δύο ποσοτήτων.</p>}
        {size === 0 && <p>Είναι όλη η ποσότητα, δηλαδή το 100%.</p>}
      </div>
      {slip && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> {k}%. Αυτό σημαίνει {k} στα 100, ενώ εδώ έχεις {k} στα {n}.</p>}
    </div>
  );
}

const Strip = ({ name, width, value, tone }) => <div><div className="text-sm font-bold">{name}: {value}</div><div className={`mt-1 h-8 ${tone}`} style={{ width: `${Math.max(width, 0.5)}%` }} /></div>;

function AmountResult({ percent, value }) {
  const { decimal, result, tenth, times, mistake, size, p, a } = percentOf(percent, value), part = Number(percent) / 1000, longest = Math.max(100, part);
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <div className="space-y-2" role="img" aria-label={`Δύο λωρίδες: όλη η ποσότητα ${a.text} και το ${p.text}% της.`}>
          <Strip name="100%" width={100 * 100 / longest} value={a.text} tone="bg-teal-700" />
          <Strip name={`${p.text}%`} width={100 * part / longest} value={result.text} tone="bg-orange-600" />
        </div>
        <p><strong>Με δεκαδικό:</strong> <Eq>{p.text}% = {decimal.text}</Eq>, άρα <Eq>{decimal.text} · {a.text} = {result.text}</Eq>.</p>
        <p><strong>Με το 10%:</strong> Το 10% είναι <Eq>{a.text} : 10 = {tenth.text}</Eq>. {times.text === '1' ? 'Αυτή είναι ήδη η απάντηση.' : <>Επειδή <Eq>{p.text} : 10 = {times.text}</Eq>, το {p.text}% είναι <Eq>{times.text} · {tenth.text} = {result.text}</Eq>.</>}</p>
        <p>{size < 0 ? 'Το ποσοστό είναι κάτω από 100%, άρα βρίσκω λιγότερο από όλη την ποσότητα.' : size === 0 ? 'Το 100% είναι όλη η ποσότητα.' : 'Το ποσοστό είναι πάνω από 100%, άρα βρίσκω περισσότερο από όλη την ποσότητα.'}</p>
      </div>
      {mistake && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> <Eq>{a.text} : {p.text} {mistake.sign} {mistake.text}</Eq>. Η διαίρεση με τον αριθμό του ποσοστού δίνει σωστό αποτέλεσμα μόνο για το 10%.</p>}
    </div>
  );
}

export function PercentExplorer() {
  const [mode, setMode] = useState(0), [shown, setShown] = useState(false), [p, setP] = useState(44);
  const [pair, setPair] = useState(['11', '50']), [data, setData] = useState(['55', '140']);

  // Any change of the data hides the result, so the prediction always comes first.
  const changing = setter => value => { setter(value); setShown(false); };
  const edit = (state, setter, i) => changing(value => setter(state.map((old, k) => (k === i ? value : old))));
  const [part, total] = pair.map(parseAmount), okPair = [natural(part, 0n), natural(total, 1000n)];
  const [percent, value] = data.map(parseAmount), okData = [amount(percent, 999000n), amount(value, 9999000n)];
  const ready = [true, okPair.every(Boolean), okData.every(Boolean)][mode], count = v => Number(v / 1000n);
  const question = ready && [
    () => <>{p === 1 ? 'είναι χρωματισμένο 1 από τα 100 ίσα τετραγωνάκια' : `είναι χρωματισμένα ${p} από τα 100 ίσα τετραγωνάκια`}. Ποιο κλάσμα και ποιος δεκαδικός είναι ίσος με το {p}%;</>,
    () => <>με ποιο ποσοστό είναι ίσο το <Frac n={whole(count(part))} d={whole(count(total))} />; Είναι κάτω από 50%, ακριβώς 50% ή πάνω από 50%;</>,
    () => <>πόσο είναι το {show(percent).text}% του αριθμού {show(value).text}; Ξεκίνα από το 10% του.</>,
  ][mode]();

  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο ποσοστών</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Άλλαξε τους αριθμούς, γράψε στο χαρτί σου την πρόβλεψή σου και μετά σύγκρινε.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((label, i) => <button type="button" key={label} aria-pressed={mode === i} onClick={() => changing(setMode)(i)} className={buttonClass(mode === i)}>{label}</button>)}
        </div>
        {mode === 0 && <><Slider label="Ποσοστό (%)" value={p} onChange={changing(setP)} min={0} max={100} /><div className={cardClass}><Grid p={p} /></div></>}
        {mode === 1 && <div className="grid gap-5 sm:grid-cols-2">{['Αριθμητής', 'Παρονομαστής'].map((label, i) => <TextInput key={label} label={label} value={pair[i]} onChange={edit(pair, setPair, i)} valid={okPair[i]} rule={[PART, WHOLE][i]} mode="numeric" />)}</div>}
        {mode === 2 && <div className="grid gap-5 sm:grid-cols-2">{['Ποσοστό (%)', 'Όλη η ποσότητα'].map((label, i) => <TextInput key={label} label={label} value={data[i]} onChange={edit(data, setData, i)} valid={okData[i]} rule={[PERCENT, AMOUNT][i]} mode="decimal" />)}</div>}
        {ready && <div className={cardClass}>
          <p className="text-base leading-loose"><strong>Πρόβλεψε πρώτα:</strong> {question}</p>
          <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={() => setShown(current => !current)}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
        </div>}
        <div role="status" aria-live="polite">
          {shown && ready && mode === 0 && <SquaresResult p={p} />}
          {shown && ready && mode === 1 && <FractionResult part={count(part)} total={count(total)} />}
          {shown && ready && mode === 2 && <AmountResult percent={percent} value={value} />}
        </div>
      </div>
    </section>
  );
}
