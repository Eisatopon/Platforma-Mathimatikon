import { useState } from 'react';
import { TextInput } from './DecimalExplorer';
import { Eq, Slider, blockClass, buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { QUANTITIES, convert, hours, parseAmount, show, whole } from './unitsModel';

const MODES = ['Μετατροπή', 'Ώρες με δεκαδικά', 'Μήκος, εμβαδόν, όγκος'];
const AMOUNT_RULE = 'Γράψε αριθμό με το πολύ 7 ψηφία πριν από την υποδιαστολή και 3 μετά, όπως 2,5 ή 1.250.';
const HOURS_RULE = 'Γράψε ώρες με το πολύ δύο δεκαδικά ψηφία, όπως 1,6. Ο αριθμός να είναι μικρότερος από το 100.';
const NAMES = { h: 'h (ώρα)', min: 'min (λεπτό)', s: 's (δευτερόλεπτο)', t: 't (τόνος)', L: 'L (λίτρο)', mL: 'mL (χιλιοστόλιτρο)' };
const count = (n, one, many) => `${whole(n)} ${n === 1 ? one : many}`;
const minutesText = n => count(n, 'λεπτό', 'λεπτά'), hoursText = n => count(n, 'ώρα', 'ώρες');
const join = parts => (parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} και ${parts[parts.length - 1]}`);
const PLURAL = { 'στρέμμα': 'στρέμματα', 'ημέρα': 'ημέρες' };
const tiny = result => !result.exact && result.text === '0';
const unit = (name, text) => (text === '1' ? name : PLURAL[name] || name);

function UnitSelect({ label, units, value, onChange }) {
  return (
    <label className={`${cardClass} block text-sm font-bold`}>{label}
      <select value={value} aria-label={label} onChange={event => onChange(event.target.value)} className="mt-2 block w-full rounded-xl border-2 border-teal-200 bg-background px-3 py-3 text-lg font-bold outline-none focus:border-teal-600 dark:border-teal-500/30">
        {units.map(({ name }) => <option key={name} value={name}>{NAMES[name] || name}</option>)}
      </select>
    </label>
  );
}

function ConvertResult({ value, quantity, from, to }) {
  const { smaller, same, factor, steps, result, mistake } = convert(value, quantity, from, to), given = show(value).text, sign = result.exact ? '=' : '≈', f = whole(factor);
  const [big, small] = smaller ? [from, to] : [to, from];
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="break-words text-xl font-black">{given} {unit(from, given)} {tiny(result) ? `< 0,001 ${to}` : `${sign} ${result.text} ${unit(to, result.text)}`}</p>
        {same ? <p>Το 1 {from} και το 1 {to} είναι ίσα, άρα ο αριθμός δεν αλλάζει.</p> : <>
          <p><strong>Σχέση:</strong> <Eq>1 {big} = {f} {unit(small, f)}</Eq>.</p>
          {value === 0n ? <p>Το 0 μένει 0 σε κάθε μονάδα.</p> : <p><strong>Πράξη:</strong> {smaller ? `πηγαίνω σε μικρότερη μονάδα. Χρειάζονται περισσότερες, άρα πολλαπλασιάζω με το ${f}.` : `πηγαίνω σε μεγαλύτερη μονάδα. Χρειάζονται λιγότερες, άρα διαιρώ με το ${f}.`}</p>}
          {steps.length > 1 && <p><strong>Βήμα βήμα:</strong> {steps.map(step => `από ${step.from} σε ${step.to} ${smaller ? 'επί' : 'διά'} ${whole(step.factor)}`).join(', ')}.</p>}
          {!result.exact && <p>{tiny(result) ? 'Το αποτέλεσμα είναι μικρότερο από ένα χιλιοστό της μονάδας.' : 'Η διαίρεση δεν τελειώνει. Στρογγυλοποίησα στο χιλιοστό.'}</p>}
        </>}
      </div>
      {mistake?.kind === 'edge' && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> {mistake.result.text} {to}. Το {whole(mistake.factor)} συνδέει τα μήκη {big.slice(0, -1)} και {small.slice(0, -1)}, όχι τα {big} και {small}.</p>}
      {mistake?.kind === 'opposite' && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> {tiny(mistake.result) ? 'αριθμός μικρότερος από 0,001' : `${mistake.result.exact ? '' : 'περίπου '}${mistake.result.text} ${unit(to, mistake.result.text)}`}. Αυτό βγαίνει, αν {smaller ? 'διαιρέσεις αντί να πολλαπλασιάσεις' : 'πολλαπλασιάσεις αντί να διαιρέσεις'}.</p>}
    </div>
  );
}

function HoursResult({ value }) {
  const item = hours(value), text = show(value).text, part = show(value % 1000n).text, tenths = item.hundredths % 10 === 0;
  const parts = [item.whole > 0 && hoursText(item.whole), item.minutes > 0 && minutesText(item.minutes), item.seconds > 0 && count(item.seconds, 'δευτερόλεπτο', 'δευτερόλεπτα')].filter(Boolean);
  const inMinutes = show(value % 1000n * 60n).text;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black">{text} h = {parts.length ? join(parts) : '0 λεπτά'}</p>
        {item.hundredths > 0 ? <>
          <div className="h-8 overflow-hidden rounded-lg border border-teal-300 bg-teal-50 dark:border-teal-700 dark:bg-teal-950" role="img" aria-label={`Το ${part} μιας ώρας είναι ${inMinutes} από τα 60 λεπτά`}><div className="h-full bg-teal-600" style={{ width: `${item.hundredths}%` }} /></div>
          <p className="text-sm text-muted-foreground">Η μπάρα είναι μία ώρα, δηλαδή 60 λεπτά.</p>
          <p><strong>Το δεκαδικό μέρος:</strong> <Eq>{part} · 60 = {inMinutes}</Eq> λεπτά.{item.seconds > 0 && <> Το δεκαδικό μέρος του λεπτού είναι <Eq>{show(BigInt(item.hundredths * 600 - item.minutes * 1000)).text} · 60 = {item.seconds}</Eq> δευτερόλεπτα.</>}</p>
        </> : <p>Δεν υπάρχει δεκαδικό μέρος, άρα οι ώρες είναι ακριβώς {item.whole}.</p>}
        <p><strong>Όλα σε λεπτά:</strong> <Eq>{text} · 60 = {show(value * 60n).text}</Eq>.</p>
      </div>
      {item.hundredths > 0 && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> {join([item.whole > 0 && hoursText(item.whole), minutesText(tenths ? item.hundredths / 10 : item.hundredths)].filter(Boolean))}. {tenths ? `Το ψηφίο ${item.hundredths / 10} δείχνει δέκατα της ώρας, όχι λεπτά.` : 'Τα δύο δεκαδικά ψηφία δείχνουν εκατοστά της ώρας, όχι λεπτά.'}</p>}
    </div>
  );
}

function EdgeResult({ n }) {
  const cm = n * 10;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <svg viewBox="0 0 100 100" className="mx-auto block w-full max-w-xs" role="img" aria-label={`Τετράγωνο με πλευρά ${n} dm χωρισμένο σε ${n * n} dm² και σε ${whole(cm * cm)} cm²`}>
          <rect width="100" height="100" fill="#e4f4ef" />
          {Array.from({ length: cm + 1 }, (_, i) => { const at = i * 100 / cm, thick = i % 10 === 0; return <g key={i} stroke={thick ? '#0f766e' : '#5eada3'} strokeWidth={thick ? 1 : 0.25}><line x1={at} y1="0" x2={at} y2="100" /><line x1="0" y1={at} x2="100" y2={at} /></g>; })}
          <rect width={100 / cm} height={100 / cm} fill="#d17a22" />
        </svg>
        <p className="text-sm text-muted-foreground">Οι χοντρές γραμμές χωρίζουν το τετράγωνο σε dm². Το πορτοκαλί τετραγωνάκι είναι 1 cm². Το σχήμα δεν είναι σε φυσικό μέγεθος.</p>
        <p><strong>Μήκος της πλευράς:</strong> <Eq>{n} dm = {cm} cm</Eq>, δηλαδή επί 10.</p>
        <p><strong>Εμβαδόν του τετραγώνου:</strong> <Eq>{n} · {n} = {n * n} dm²</Eq> ή <Eq>{cm} · {cm} = {whole(cm * cm)} cm²</Eq>, δηλαδή επί 100.</p>
        <p><strong>Όγκος κύβου με αυτή την ακμή:</strong> <Eq>{n} · {n} · {n} = {n ** 3} dm³</Eq> ή <Eq>{cm} · {cm} · {cm} = {whole(cm ** 3)} cm³</Eq>, δηλαδή επί 1.000.</p>
      </div>
      <p className={mistakeClass}><strong>Συχνό λάθος:</strong> {n * n} dm² = {n * n * 10} cm². Το 10 ισχύει για τα μήκη. Στο εμβαδόν το χρησιμοποιώ δύο φορές, μία για κάθε διάσταση.</p>
    </div>
  );
}

export function UnitsExplorer() {
  const [mode, setMode] = useState(0), [shown, setShown] = useState(false), [index, setIndex] = useState(0), [amount, setAmount] = useState('1,85');
  const [units, setUnits] = useState(['m', 'cm']), [time, setTime] = useState('1,6'), [edge, setEdge] = useState(1);

  // Any change of the data hides the result, so the prediction always comes first.
  const changing = setter => value => { setter(value); setShown(false); };
  const quantity = QUANTITIES[index], value = parseAmount(amount), decimalHours = parseAmount(time);
  const validHours = decimalHours !== null && decimalHours < 100000n && hours(decimalHours) !== null, different = units[0] !== units[1];
  const pickQuantity = changing(i => { setIndex(i); setUnits([QUANTITIES[i].from, QUANTITIES[i].to]); });
  const ready = [value !== null && different, validHours, true][mode], given = value === null ? '' : show(value).text;
  const question = ready && [
    () => <>πόσο είναι <Eq>{given} {unit(units[0], given)}</Eq> σε <Eq>{unit(units[1], '')}</Eq>; Θα βγει μεγαλύτερος, μικρότερος ή ο ίδιος αριθμός; Ποια πράξη θα κάνεις;</>,
    () => <>πόσες ώρες και πόσα λεπτά είναι <Eq>{show(decimalHours).text} h</Eq>;</>,
    () => <>η πλευρά είναι <Eq>{edge} dm</Eq>. Πόσα τετραγωνάκια του 1 cm² χωρούν στο τετράγωνο; Πόσα κυβάκια του 1 cm³ χωρούν σε κύβο με την ίδια ακμή;</>,
  ][mode]();

  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο μονάδων μέτρησης</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Άλλαξε μονάδες και δες πότε πολλαπλασιάζουμε, πότε διαιρούμε και με ποιον αριθμό.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((label, i) => <button type="button" key={label} aria-pressed={mode === i} onClick={() => changing(setMode)(i)} className={buttonClass(mode === i)}>{label}</button>)}
        </div>
        {mode === 0 && <>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Τι μετράμε">
            {QUANTITIES.map(({ name }, i) => <button type="button" key={name} aria-pressed={index === i} onClick={() => pickQuantity(i)} className={buttonClass(index === i)}>{name}</button>)}
          </div>
          <TextInput label="Αριθμός" value={amount} onChange={changing(setAmount)} valid={value !== null} rule={AMOUNT_RULE} mode="decimal" />
          <div className="grid gap-5 sm:grid-cols-2">
            <UnitSelect label="Από" units={quantity.units} value={units[0]} onChange={changing(name => setUnits([name, units[1]]))} />
            <UnitSelect label="Σε" units={quantity.units} value={units[1]} onChange={changing(name => setUnits([units[0], name]))} />
          </div>
          {!different && <p role="alert" className="text-base">Διάλεξε δύο διαφορετικές μονάδες.</p>}
        </>}
        {mode === 1 && <TextInput label="Ώρες" value={time} onChange={changing(setTime)} valid={validHours} rule={HOURS_RULE} mode="decimal" />}
        {mode === 2 && <Slider label="Πλευρά σε dm" value={edge} onChange={changing(setEdge)} min={1} max={5} />}
        {ready && <div className={cardClass}>
          <p className="text-base leading-loose"><strong>Πρόβλεψε πρώτα:</strong> {question}</p>
          <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={() => setShown(current => !current)}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
        </div>}
        <div role="status" aria-live="polite">
          {shown && ready && mode === 0 && <ConvertResult value={value} quantity={quantity} from={units[0]} to={units[1]} />}
          {shown && ready && mode === 1 && <HoursResult value={decimalHours} />}
          {shown && ready && mode === 2 && <EdgeResult n={edge} />}
        </div>
      </div>
    </section>
  );
}
