import { useState } from 'react';
import { TextInput } from './DecimalExplorer';
import { Eq, Slider, blockClass, buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { checkTable, missing, withFixed } from './proportionalModel';
import { parseAmount, show } from './unitsModel';

const MODES = ['Πίνακας', 'Σταθερό ποσό', 'Τιμή που λείπει'];
const RULE = 'Γράψε αριθμό μεγαλύτερο από το 0, έως 9.999, με το πολύ δύο δεκαδικά ψηφία.';
const valid = v => v !== null && v > 0n && v <= 9999000n && v % 10n === 0n;
const s = v => show(v).text;
const cell = 'border border-border px-2 py-2 text-center text-base tabular-nums', head = `${cell} bg-secondary font-bold`;
const good = 'bg-emerald-50 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-200', bad = 'bg-rose-50 text-rose-900 dark:bg-rose-500/10 dark:text-rose-200';
const gives = (left, item) => `${left} ${item.sign} ${item.text}${!item.exact && item.text === '0' ? ' (όχι ακριβώς 0)' : ''}`;
const times = item => (item.text === '1' ? 'x' : `${item.text}x`);
const ratioText = item => (!item.exact && item.text === '0' ? 'σχεδόν 0' : `${item.exact ? '' : '≈ '}${item.text}`);

const Predict = ({ shown, onToggle, children }) => (
  <div className={cardClass}>
    <p className="text-base leading-loose"><strong>Πρόβλεψε πρώτα:</strong> {children}</p>
    <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={onToggle}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
  </div>
);
const Table = ({ rows, label }) => <div className="overflow-x-auto"><table className="w-full border-collapse" aria-label={label}><tbody>{rows.map(({ name, cells, tones }) => <tr key={name}><th scope="row" className={head}>{name}</th>{cells.map((value, i) => <td key={i} className={`${cell} ${tones ? tones[i] : ''}`}>{value}</td>)}</tr>)}</tbody></table></div>;

function TableMode() {
  const [values, setValues] = useState([['2', '5', '8'], ['7', '17,5', '28']]), [shown, setShown] = useState(false);
  const parsed = values.map(row => row.map(parseAmount)), ok = parsed.map(row => row.map(valid)), ready = ok.flat().every(Boolean), result = ready && checkTable(...parsed);
  const set = (r, c) => event => { setValues(values.map((row, i) => row.map((old, k) => (i === r && k === c ? event.target.value : old)))); setShown(false); };
  const wrong = ready ? result.agree.map((fine, i) => (fine ? null : i)).filter(i => i !== null) : [];
  return (
    <div className="space-y-5">
      <div className={cardClass}>
        <table className="w-full table-fixed border-collapse" aria-label="Πίνακας τιμών"><tbody>{['x', 'y'].map((name, r) => <tr key={name}><th scope="row" className={`${head} w-10`}>{name}</th>{values[r].map((value, c) => <td key={c} className="border border-border p-1"><input type="text" inputMode="decimal" autoComplete="off" value={value} aria-label={`${name}, στήλη ${c + 1}`} aria-invalid={!ok[r][c]} onChange={set(r, c)} className={`block w-full min-w-0 rounded-lg border-2 bg-background px-1 py-2 text-center text-lg font-black tabular-nums outline-none focus:border-teal-600 ${ok[r][c] ? 'border-teal-200 dark:border-teal-500/30' : 'border-rose-500'}`} /></td>)}</tr>)}</tbody></table>
        {!ready && <p className="mt-2 text-sm leading-relaxed" role="alert">{RULE}</p>}
      </div>
      {ready && <Predict shown={shown} onToggle={() => setShown(current => !current)}>είναι ανάλογα τα x και y; Ποιος είναι ο λόγος y&nbsp;:&nbsp;x σε κάθε στήλη;</Predict>}
      <div role="status" aria-live="polite">
        {shown && ready && <div className="space-y-5">
          <div className={blockClass}>
            <Table label="Λόγοι σε κάθε στήλη" rows={[{ name: 'x', cells: parsed[0].map(s) }, { name: 'y', cells: parsed[1].map(s) }, { name: 'y : x', cells: result.ratios.map(ratioText), tones: result.agree.map(fine => `font-bold ${fine ? good : bad}`) }]} />
            {result.proportional && (result.oneColumn ? <p>Οι τρεις στήλες είναι ίδιες. Βάλε διαφορετικές τιμές του x, για να ελέγξεις αν τα ποσά είναι ανάλογα.</p> : <>
              <p><strong>Ο λόγος είναι ίδιος σε όλες τις στήλες.</strong> Οι τιμές του πίνακα είναι ανάλογες.</p>
              <p><strong>Σχέση:</strong> <Eq>{result.ratios[0].exact ? `y = ${times(result.ratios[0])}` : `y = (${s(parsed[1][0])} : ${s(parsed[0][0])}) · x`}</Eq></p>
            </>)}
            {!result.proportional && <>
              <p><strong>Ο λόγος δεν είναι ίδιος σε όλες τις στήλες.</strong> Τα ποσά δεν είναι ανάλογα.</p>
              {result.lookAlike && <p>Οι λόγοι διαφέρουν πολύ λίγο. Στη στρογγυλοποίηση φαίνονται ίδιοι, αλλά δεν είναι.</p>}
              <p>{result.base ? 'Οι άλλες δύο στήλες έχουν τον ίδιο λόγο. Με αυτόν' : 'Με τον λόγο της πρώτης στήλης'} {wrong.map((i, k) => <span key={i}>{k > 0 && ' και '}για x = {s(parsed[0][i])} θα ήταν <Eq>{gives('y', result.expected[i])}</Eq></span>)}.</p>
            </>}
          </div>
          {!result.proportional && result.sameDifference && <p className={mistakeClass}><strong>Πρόσεξε:</strong> η διαφορά του y από το x είναι ίδια σε όλες τις στήλες. Στα ανάλογα ποσά όμως είναι ίδιος ο λόγος, όχι η διαφορά.</p>}
        </div>}
      </div>
    </div>
  );
}

function FixedMode() {
  const [price, setPrice] = useState(3), [fixed, setFixed] = useState(5), [shown, setShown] = useState(false);
  const columns = withFixed(price, fixed), proportional = fixed === 0;
  const change = setter => value => { setter(value); setShown(false); };
  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2"><Slider label="Κόστος κάθε παιχνιδιού (€)" value={price} onChange={change(setPrice)} min={1} max={10} /><Slider label="Είσοδος στο λούνα παρκ (€)" value={fixed} onChange={change(setFixed)} min={0} max={10} /></div>
      <div className={blockClass}><p>Με x συμβολίζω τα παιχνίδια και με y το συνολικό κόστος σε ευρώ.</p><Table label="Παιχνίδια και κόστος" rows={[{ name: 'x', cells: columns.map(c => c.x) }, { name: 'y', cells: columns.map(c => c.y) }]} /></div>
      <Predict shown={shown} onToggle={() => setShown(current => !current)}>με διπλάσια παιχνίδια πληρώνω διπλάσια ευρώ; Τι θα συμβεί με τον λόγο y&nbsp;:&nbsp;x;</Predict>
      <div role="status" aria-live="polite">
        {shown && <div className={blockClass}>
          <Table label="Λόγος κόστους προς παιχνίδια" rows={[{ name: 'x', cells: columns.map(c => c.x) }, { name: 'y : x', cells: columns.map(c => ratioText(c.ratio)), tones: columns.map(() => `font-bold ${proportional ? good : bad}`) }]} />
          <p><strong>Σχέση:</strong> <Eq>y = {price === 1 ? '' : price}x{fixed > 0 && ` + ${fixed}`}</Eq></p>
          {proportional ? <p><strong>Τα ποσά είναι ανάλογα.</strong> Δεν υπάρχει είσοδος, άρα ο λόγος είναι πάντα {price}, όσο κοστίζει το ένα παιχνίδι.</p>
            : <p><strong>Τα ποσά δεν είναι ανάλογα.</strong> Για 1 παιχνίδι πληρώνω {columns[0].y} €. Για 2 πληρώνω {columns[1].y} €, όχι {2 * Number(columns[0].y)} €, γιατί η είσοδος πληρώνεται μία φορά. Μηδένισε την είσοδο και δες τι αλλάζει.</p>}
        </div>}
      </div>
    </div>
  );
}

function MissingMode() {
  const [findY, setFindY] = useState(true), [forY, setForY] = useState(['4', '26', '7']), [forX, setForX] = useState(['4', '26', '39']), [shown, setShown] = useState(false);
  const [state, setter] = findY ? [forY, setForY] : [forX, setForX], values = state.map(parseAmount), ok = values.map(valid), ready = ok.every(Boolean), [x1, y1, given] = values;
  const known = findY ? 'x' : 'y', wanted = findY ? 'y' : 'x', result = ready && missing(x1, y1, given, findY);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Τι ψάχνω">{[['Ψάχνω το y', true], ['Ψάχνω το x', false]].map(([label, value]) => <button type="button" key={label} aria-pressed={findY === value} onClick={() => { setFindY(value); setShown(false); }} className={buttonClass(findY === value)}>{label}</button>)}</div>
      <div className="grid gap-5 sm:grid-cols-3">{['Γνωστό x', 'Γνωστό y', `Νέο ${known}`].map((label, i) => <TextInput key={label} label={label} value={state[i]} onChange={value => { setter(state.map((old, k) => (k === i ? value : old))); setShown(false); }} valid={ok[i]} rule={RULE} mode="decimal" />)}</div>
      {ready && <Predict shown={shown} onToggle={() => setShown(current => !current)}>τα x και y είναι ανάλογα. Για x = {s(x1)} είναι y = {s(y1)}. Πόσο είναι το {wanted}, όταν {known} = {s(given)};</Predict>}
      <div role="status" aria-live="polite">
        {shown && ready && <div className="space-y-5">
          <div className={blockClass}>
            <Table label="Οι δύο στήλες" rows={[{ name: 'x', cells: [s(x1), findY ? s(given) : '?'] }, { name: 'y', cells: [s(y1), findY ? '?' : s(given)] }]} />
            {result.coefficient.exact ? <>
              <p><strong>Συντελεστής:</strong> <Eq>{s(y1)} : {s(x1)} = {result.coefficient.text}</Eq>, άρα <Eq>y = {times(result.coefficient)}</Eq>.</p>
              {result.coefficient.text === '1' ? <p>Το x και το y είναι πάντα ίσα, άρα <Eq>{wanted} = {result.value.text}</Eq>.</p> : findY ? <p><strong>Πολλαπλασιάζω:</strong> <Eq>{gives(`y = ${result.coefficient.text} · ${s(given)}`, result.value)}</Eq>.</p> : <p><strong>Λύνω την εξίσωση:</strong> <Eq>{result.coefficient.text}x = {s(given)}</Eq>, άρα <Eq>{gives(`x = ${s(given)} : ${result.coefficient.text}`, result.value)}</Eq>.</p>}
            </> : <>
              <p>Η διαίρεση {s(y1)} : {s(x1)} δεν τελειώνει, γι’ αυτό γράφω την αναλογία και χρησιμοποιώ χιαστί γινόμενα.</p>
              <p><strong>Ίσοι λόγοι:</strong> <Eq>{findY ? `y : ${s(given)}` : `${s(given)} : x`} = {s(y1)} : {s(x1)}</Eq></p>
              <p>{findY ? <Eq>{s(x1)} · y = {s(y1)} · {s(given)}</Eq> : <Eq>{s(y1)} · x = {s(x1)} · {s(given)}</Eq>}, άρα <Eq>{gives(wanted, result.value)}</Eq>.</p>
            </>}
          </div>
          {result.wrong && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> {wanted} = {result.wrong}. Αυτό βγαίνει, αν {result.grows ? 'προσθέσεις' : 'αφαιρέσεις'} και στα δύο {result.difference}. Στα ανάλογα ποσά μένει ίδιος ο λόγος, όχι η διαφορά.</p>}
        </div>}
      </div>
    </div>
  );
}

export function ProportionalExplorer() {
  const [mode, setMode] = useState(0), Part = [TableMode, FixedMode, MissingMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο ανάλογων ποσών</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Άλλαξε τους αριθμούς, γράψε στο χαρτί σου την πρόβλεψή σου και μετά σύγκρινε.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((label, i) => <button type="button" key={label} aria-pressed={mode === i} onClick={() => setMode(i)} className={buttonClass(mode === i)}>{label}</button>)}
        </div>
        <Part key={mode} />
      </div>
    </section>
  );
}
