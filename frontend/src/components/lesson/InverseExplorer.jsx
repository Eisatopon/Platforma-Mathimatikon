import { useState } from 'react';
import { Eq, Slider, blockClass, buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { Plane, rightClass } from './PointsExplorer';
import { AREAS, CHOICES, PAIRS, checkColumns, curve, onCurve } from './inverseModel';
import { parseAmount, show } from './unitsModel';

const MODES = ['Ίσα γινόμενα', 'Έλεγξε πίνακα', 'Ποια σχέση έχουν;'];
const RULE = 'Γράψε αριθμό μεγαλύτερο από το 0, έως 9.999, με το πολύ δύο δεκαδικά ψηφία.';
const valid = v => v !== null && v > 0n && v <= 9999000n && v % 10n === 0n;
const s = v => show(v).text;
const cell = 'border border-border px-2 py-2 text-center text-base tabular-nums', head = `${cell} bg-secondary font-bold`;
const good = 'bg-emerald-50 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-200', bad = 'bg-rose-50 text-rose-900 dark:bg-rose-500/10 dark:text-rose-200';

const Predict = ({ shown, onToggle, children }) => (
  <div className={cardClass}>
    <p className="text-base leading-loose"><strong>Πρόβλεψε πρώτα:</strong> {children}</p>
    <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={onToggle}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
  </div>
);

function CurveMode() {
  const [area, setArea] = useState(8), [x, setX] = useState(2), [shown, setShown] = useState(false), { y, twice } = onCurve(area, x);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Εμβαδόν του ορθογωνίου"><span className="font-bold">Εμβαδόν:</span>{AREAS.map(value => <button type="button" key={value} aria-pressed={area === value} className={buttonClass(area === value)} onClick={() => { setArea(value); setShown(false); }}>{value} τετραγωνάκια</button>)}</div>
      <Slider label="Πλάτος x" value={x} onChange={setX} min={1} max={10} />
      <Predict shown={shown} onToggle={() => setShown(current => !current)}>ένα ορθογώνιο έχει εμβαδόν {area} τετραγωνάκια. Πόσο ύψος y έχει, όταν το πλάτος του είναι {x}; Τι θα γίνει με το ύψος, αν διπλασιάσω το πλάτος;</Predict>
      <div role="status" aria-live="polite">
        {shown && <div className={blockClass}>
          <Plane points={[{ at: [x, area / x] }]} guide={[x, area / x]} filled lines={curve(area)} label={`Η καμπύλη x · y = ${area}. Ορθογώνιο με πλάτος ${x} και ύψος ${y.exact ? '' : 'περίπου '}${y.text}`} />
          <p><Eq>{x} · y = {area}</Eq>, άρα <Eq>y = {area} : {x} {y.sign} {y.text}</Eq>.</p>
          <p><strong>Με διπλάσιο πλάτος,</strong> x = {2 * x}, το ύψος είναι <Eq>{area} : {2 * x} {twice.sign} {twice.text}</Eq>, δηλαδή το μισό.</p>
          <p>Άλλαξε το πλάτος. Το ορθογώνιο αλλάζει σχήμα, αλλά όχι εμβαδόν. Η πάνω δεξιά κορυφή του μένει πάντα πάνω στην καμπύλη.</p>
        </div>}
      </div>
    </div>
  );
}

function TableMode() {
  const [values, setValues] = useState([['3', '5', '6'], ['50', '30', '25']]), [shown, setShown] = useState(false);
  const parsed = values.map(row => row.map(parseAmount)), ok = parsed.map(row => row.map(valid)), ready = ok.flat().every(Boolean), result = ready && checkColumns(...parsed);
  const set = (r, c) => event => { setValues(values.map((row, i) => row.map((old, k) => (i === r && k === c ? event.target.value : old)))); setShown(false); };
  const products = [['x', parsed[0]], ['y', parsed[1]]];
  return (
    <div className="space-y-5">
      <div className={cardClass}>
        <table className="w-full table-fixed border-collapse" aria-label="Πίνακας τιμών"><tbody>{['x', 'y'].map((name, r) => <tr key={name}><th scope="row" className={`${head} w-10`}>{name}</th>{values[r].map((value, c) => <td key={c} className="border border-border p-1"><input type="text" inputMode="decimal" autoComplete="off" value={value} aria-label={`${name}, στήλη ${c + 1}`} aria-invalid={!ok[r][c]} onChange={set(r, c)} className={`block w-full min-w-0 rounded-lg border-2 bg-background px-1 py-2 text-center text-lg font-black tabular-nums outline-none focus:border-teal-600 ${ok[r][c] ? 'border-teal-200 dark:border-teal-500/30' : 'border-rose-500'}`} /></td>)}</tr>)}</tbody></table>
        {!ready && <p className="mt-2 text-sm leading-relaxed" role="alert">{RULE}</p>}
      </div>
      {ready && <Predict shown={shown} onToggle={() => setShown(current => !current)}>είναι οι τιμές αντιστρόφως ανάλογες; Βρες το γινόμενο x&nbsp;·&nbsp;y σε κάθε στήλη.</Predict>}
      <div role="status" aria-live="polite">
        {shown && ready && <div className={blockClass}>
          <div className="overflow-x-auto"><table className="w-full border-collapse" aria-label="Γινόμενα σε κάθε στήλη"><tbody>{products.map(([name, row]) => <tr key={name}><th scope="row" className={head}>{name}</th>{row.map((value, i) => <td key={i} className={cell}>{s(value)}</td>)}</tr>)}<tr><th scope="row" className={head}>x · y</th>{result.products.map((item, i) => <td key={i} className={`${cell} font-bold ${result.agree[i] ? good : bad}`}>{item.text}</td>)}</tr></tbody></table></div>
          {{
            oneX: <p>Το x είναι ίδιο σε όλες τις στήλες. Βάλε διαφορετικές τιμές, για να συγκρίνεις.</p>,
            clash: <p>Δύο στήλες έχουν το ίδιο x, αλλά διαφορετικό y. Διόρθωσε τη μία, για να συγκρίνεις.</p>,
            inverse: <><p><strong>Το γινόμενο είναι ίδιο σε όλες τις στήλες.</strong> Οι τιμές του πίνακα είναι αντιστρόφως ανάλογες.</p><p><strong>Σχέση:</strong> <Eq>x · y = {result.products[0].text}</Eq></p></>,
            proportional: <><p><strong>Το γινόμενο αλλάζει.</strong> Οι τιμές δεν είναι αντιστρόφως ανάλογες.</p><p>Μένει όμως ίδιος ο λόγος: <Eq>y : x {result.ratio.sign} {result.ratio.text}</Eq>. Οι τιμές είναι ανάλογες.</p></>,
            sum: <><p><strong>Το γινόμενο αλλάζει.</strong> Οι τιμές δεν είναι αντιστρόφως ανάλογες.</p><p>Μένει ίδιο το άθροισμα: <Eq>x + y = {result.sum.text}</Eq>. Αυτό δεν αρκεί.</p></>,
            none: <p><strong>Το γινόμενο δεν είναι ίδιο σε όλες τις στήλες.</strong> Οι τιμές δεν είναι αντιστρόφως ανάλογες. Δεν είναι ούτε ανάλογες.</p>,
          }[result.kind]}
        </div>}
      </div>
    </div>
  );
}

function PairMode() {
  const [index, setIndex] = useState(0), [choice, setChoice] = useState(null), { pair, kind, why } = PAIRS[index];
  const help = { inverse: 'Διπλασίασε το πρώτο ποσό. Γίνεται πάντα το δεύτερο ακριβώς το μισό;', proportional: 'Διπλασίασε το πρώτο ποσό. Διπλασιάζεται πάντα και το δεύτερο;', none: 'Δοκίμασε με αριθμούς. Βρες το γινόμενο και τον λόγο σε δύο περιπτώσεις.' }[choice];
  return (
    <div className="space-y-5">
      <div className={cardClass}><p className="text-sm font-bold">Κατάσταση {index + 1} από {PAIRS.length}</p><p className="mt-2 text-lg leading-relaxed">{pair}</p></div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Τι σχέση έχουν τα δύο ποσά;">{CHOICES.map(([id, label]) => <button type="button" key={id} aria-pressed={choice === id} className={buttonClass(choice === id)} onClick={() => setChoice(id)}>{label}</button>)}</div>
      <div role="status" aria-live="polite">{choice && (choice === kind ? <p className={rightClass}><strong>Σωστά.</strong> {why}</p> : <p className={mistakeClass}><strong>Σκέψου ξανά.</strong> {help}</p>)}</div>
      <button type="button" className={buttonClass(false)} onClick={() => { setIndex((index + 1) % PAIRS.length); setChoice(null); }}>Επόμενη κατάσταση</button>
    </div>
  );
}

export function InverseExplorer() {
  const [mode, setMode] = useState(0), Part = [CurveMode, TableMode, PairMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο αντιστρόφως ανάλογων ποσών</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Άλλαξε ένα ορθογώνιο χωρίς να αλλάξει το εμβαδόν του, έλεγξε πίνακες και αποφάσισε τι σχέση έχουν δύο ποσά.</p>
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
