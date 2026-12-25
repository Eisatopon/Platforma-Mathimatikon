import { useState } from 'react';
import { TextInput } from './DecimalExplorer';
import { Eq, Frac, blockClass, buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { proportion, ratio, scale } from './ratioModel';
import { parseAmount, show, whole } from './unitsModel';

const MODES = ['Λόγος', 'Κλίμακα', 'Αναλογία'];
const LENGTH = 'Γράψε αριθμό μεγαλύτερο από το 0, έως 9.999, με το πολύ δύο δεκαδικά ψηφία.', SCALE = 'Γράψε φυσικό αριθμό από 1 έως 1.000.000.', SIDE = 'Γράψε αριθμό από 1 έως 40, με το πολύ δύο δεκαδικά ψηφία.';
const number = text => Number(text.replace(/\./g, '').replace(',', '.'));
const s = v => show(v).text;
const length = v => v !== null && v > 0n && v <= 9999000n && v % 10n === 0n, side = v => v !== null && v >= 1000n && v <= 40000n && v % 10n === 0n, natural = v => v !== null && v >= 1000n && v <= 1000000000n && v % 1000n === 0n;
const small = item => !item.exact && item.text === '0';
const Value = ({ f }) => (f.d === 1n ? whole(f.n) : <Frac n={whole(f.n)} d={whole(f.d)} />);

function RatioResult({ a, b, units }) {
  const { converted, top, bottom, reduced, isReduced, decimal, inverse, slip } = ratio(a, units[0], b, units[1]), sizes = [number(top), number(bottom)], longest = Math.max(...sizes), equal = reduced.n === reduced.d;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <div className="space-y-2">{['A', 'B'].map((name, i) => <div key={name}><div className="text-sm font-bold">{name}: {s([a, b][i])} {units[i]}</div><div className={`mt-1 h-7 ${i ? 'bg-orange-600' : 'bg-teal-700'}`} style={{ width: `${Math.max(100 * sizes[i] / longest, 0.5)}%` }} /></div>)}</div>
        {converted && <p><strong>Ίδια μονάδα:</strong> το A είναι {top} cm και το B είναι {bottom} cm.</p>}
        <p><strong>Λόγος του A προς το B:</strong> <Eq><Frac n={top} d={bottom} />{!isReduced && <> = <Value f={reduced} /></>}</Eq></p>
        {reduced.d !== 1n && <p>Σε δεκαδική μορφή: <Eq>{small(decimal) ? 'μικρότερο από 0,001' : <>{decimal.sign === '≈' && 'περίπου '}{decimal.text}</>}</Eq>.</p>}
        <p><strong>Τι σημαίνει:</strong> {equal ? 'τα δύο μήκη είναι ίσα.' : reduced.d === 1n ? <>το A είναι {whole(reduced.n)} φορές το B.</> : <>το A είναι {reduced.n === 1n ? 'το' : 'τα'} <Eq><Value f={reduced} /></Eq> του B.</>}</p>
        {!equal && <p><strong>Με άλλη σειρά:</strong> ο λόγος του B προς το A είναι ο αντίστροφος, <Eq><Value f={inverse} /></Eq>.</p>}
      </div>
      {slip && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> <Eq>{s(a)} : {s(b)}{!small(slip) && ` ${slip.sign} ${slip.text}`}</Eq>. Έτσι διαιρείς {units[0]} με {units[1]}. Πρώτα κάνω ίδιες τις μονάδες.</p>}
    </div>
  );
}

function ScaleResult({ n, value, toReality }) {
  const { cm, m, km, drawing, slip } = scale(n, value, toReality), v = s(value), k = whole(n), tiny = !toReality && number(drawing.text) < 0.01;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p><strong>Κλίμακα 1 : {k}:</strong> 1 cm στο σχέδιο είναι {k} cm στην πραγματικότητα.</p>
        {toReality ? <>
          <p><strong>Πολλαπλασιάζω:</strong> <Eq>{v} · {k} = {cm}</Eq> cm.</p>
          <p><strong>Σε μέτρα:</strong> <Eq>{cm} : 100 = {m}</Eq> m{km && <>, δηλαδή {km.exact ? '' : 'περίπου '}<Eq>{km.text}</Eq> km</>}.</p>
        </> : <>
          <p><strong>Ίδια μονάδα:</strong> <Eq>{v} m = {cm} cm</Eq>.</p>
          <p><strong>Διαιρώ:</strong> <Eq>{cm} : {k}{!small(drawing) && ` ${drawing.sign} ${drawing.text}`}</Eq>{small(drawing) ? ', δηλαδή λιγότερο από 0,001 cm στο σχέδιο.' : ' cm στο σχέδιο.'}</p>
          {tiny && <p>Στο σχέδιο το μήκος είναι τόσο μικρό, που δεν φαίνεται.</p>}
          {!drawing.exact && !tiny && <p>Στρογγυλοποίησα στο χιλιοστό του εκατοστού.</p>}
        </>}
      </div>
      {slip && toReality && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> να διαιρέσεις, <Eq>{v} : {k}</Eq>. Έτσι το πραγματικό μήκος βγαίνει μικρότερο από το σχέδιο.</p>}
      {!toReality && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> <Eq>{v} : {k}</Eq>. Έτσι το αποτέλεσμα είναι σε μέτρα, όχι σε εκατοστά.</p>}
    </div>
  );
}

function ProportionResult({ a, b, d }) {
  const { product, x, size, wrong, wrongSize } = proportion(a, b, d), [A, B, D] = [a, b, d].map(s), sizes = [Number(a), Number(b), Number(d)].map(v => v / 1000);
  const shapes = [{ title: 'Αρχική', w: sizes[0], h: sizes[1], tone: 'bg-teal-700' }, { title: 'Σωστή', w: size, h: sizes[2], tone: 'bg-orange-600' }, wrong && { title: d > b ? 'Με πρόσθεση' : 'Με αφαίρεση', w: wrongSize, h: sizes[2], tone: 'bg-rose-700' }].filter(Boolean);
  const unit = 100 / Math.max(...shapes.flatMap(item => [item.w, item.h]));
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <div className="grid grid-cols-3 items-start gap-3">{shapes.map(({ title, w, h, tone }) => (
          <div key={title} className="min-w-0 text-center"><div className="relative aspect-square w-full"><div className={`absolute bottom-0 left-1/2 -translate-x-1/2 ${tone}`} style={{ width: `${w * unit}%`, height: `${h * unit}%` }}>
            {/* The diagonals make a distortion visible. */}
            <svg viewBox="0 0 10 10" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true"><path d="M0 0L10 10M0 10L10 0" stroke="white" strokeWidth="1.5" vectorEffect="non-scaling-stroke" /></svg></div></div>
          <div className="mt-2 text-sm font-bold">{title}</div></div>
        ))}</div>
        <p><strong>Άγνωστος:</strong> x είναι το νέο πλάτος σε εκατοστά.</p>
        <p><strong>Αναλογία, πλάτος προς ύψος:</strong> <Eq><Frac n={A} d={B} /> = <Frac n="x" d={D} /></Eq></p>
        <p><strong>Χιαστί γινόμενα:</strong> <Eq>{B}x = {A} · {D}</Eq>, δηλαδή <Eq>{B}x = {product}</Eq>.</p>
        <p><strong>Λύση:</strong> <Eq>x = {product} : {B} {x.sign} {x.text}</Eq>. Το νέο πλάτος είναι {x.exact ? '' : 'περίπου '}{x.text} cm.</p>
      </div>
      {wrong && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> πλάτος {wrong} cm. Αυτό βγαίνει, αν {d > b ? 'προσθέσεις στο πλάτος όσα πρόσθεσες' : 'αφαιρέσεις από το πλάτος όσα αφαίρεσες'} στο ύψος, δηλαδή {s(d > b ? d - b : b - d)} cm. Τότε ο λόγος αλλάζει και η εικόνα παραμορφώνεται.</p>}
    </div>
  );
}

export function RatioExplorer() {
  const [mode, setMode] = useState(0), [shown, setShown] = useState(false), [toReality, setToReality] = useState(true), [units, setUnits] = useState(['cm', 'm']);
  const [first, setFirst] = useState(['36', '0,9']), [second, setSecond] = useState(['250', '8']), [third, setThird] = useState(['12', '8', '14']);

  // Any change of the data hides the result, so the prediction always comes first.
  const changing = setter => value => { setter(value); setShown(false); };
  const [state, setter] = [[first, setFirst], [second, setSecond], [third, setThird]][mode], values = state.map(parseAmount);
  const checks = [[length, length], [natural, length], [side, side, side]][mode], rules = [[LENGTH, LENGTH], [SCALE, LENGTH], [SIDE, SIDE, SIDE]][mode], ok = values.map((v, i) => checks[i](v)), ready = ok.every(Boolean);
  const labels = [[`Μήκος A (${units[0]})`, `Μήκος B (${units[1]})`], ['Κλίμακα 1 προς', toReality ? 'Μήκος στο σχέδιο (cm)' : 'Πραγματικό μήκος (m)'], ['Αρχικό πλάτος (cm)', 'Αρχικό ύψος (cm)', 'Νέο ύψος (cm)']][mode];
  const [p, q, r] = values;
  const question = ready && [
    () => `το A είναι ${s(p)} ${units[0]} και το B είναι ${s(q)} ${units[1]}. Ποιος είναι ο λόγος του A προς το B; Είναι μεγαλύτερος, μικρότερος ή ίσος με το 1;`,
    () => (toReality ? `στο σχέδιο ένα μήκος είναι ${s(q)} cm. Πόσα μέτρα είναι στην πραγματικότητα;` : `ένα πραγματικό μήκος είναι ${s(q)} m. Πόσα εκατοστά είναι στο σχέδιο;`),
    () => `μια εικόνα έχει πλάτος ${s(p)} cm και ύψος ${s(q)} cm. Το ύψος θα γίνει ${s(r)} cm. Πόσο πρέπει να γίνει το πλάτος, για να μην παραμορφωθεί;`,
  ][mode]();

  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο λόγων</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Άλλαξε τους αριθμούς, γράψε στο χαρτί σου την πρόβλεψή σου και μετά σύγκρινε.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((label, i) => <button type="button" key={label} aria-pressed={mode === i} onClick={() => changing(setMode)(i)} className={buttonClass(mode === i)}>{label}</button>)}
        </div>
        {mode === 0 && <div className="flex flex-wrap gap-x-6 gap-y-3">{['A', 'B'].map((name, i) => <div key={name} className="flex items-center gap-2" role="group" aria-label={`Μονάδα του ${name}`}><span className="text-sm font-bold">Μονάδα του {name}:</span>
          {['cm', 'm'].map(unit => <button type="button" key={unit} aria-label={`${name} σε ${unit}`} aria-pressed={units[i] === unit} onClick={() => changing(setUnits)(units.map((old, k) => (k === i ? unit : old)))} className={buttonClass(units[i] === unit)}>{unit}</button>)}</div>)}</div>}
        {mode === 1 && <div className="flex flex-wrap gap-2" role="group" aria-label="Κατεύθυνση">
          {[['Από το σχέδιο', true], ['Από την πραγματικότητα', false]].map(([label, value]) => <button type="button" key={label} aria-pressed={toReality === value} onClick={() => changing(setToReality)(value)} className={buttonClass(toReality === value)}>{label}</button>)}
        </div>}
        <div className={`grid gap-5 ${mode === 2 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>{labels.map((label, i) => <TextInput key={`${mode}${i}`} label={label} value={state[i]} onChange={changing(value => setter(state.map((old, k) => (k === i ? value : old))))} valid={ok[i]} rule={rules[i]} mode="decimal" />)}</div>
        {ready && <div className={cardClass}>
          <p className="text-base leading-loose"><strong>Πρόβλεψε πρώτα:</strong> {question}</p>
          <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={() => setShown(current => !current)}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
        </div>}
        <div role="status" aria-live="polite">
          {shown && ready && mode === 0 && <RatioResult a={p} b={q} units={units} />}
          {shown && ready && mode === 1 && <ScaleResult n={p / 1000n} value={q} toReality={toReality} />}
          {shown && ready && mode === 2 && <ProportionResult a={p} b={q} d={r} />}
        </div>
      </div>
    </section>
  );
}
