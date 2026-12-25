import { useState } from 'react';
import { TextInput } from './DecimalExplorer';
import { Eq, Frac, Slider, blockClass, buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { rightClass } from './PointsExplorer';
import { SITUATIONS, cheaper, threeWays } from './problemModel';
import { parseAmount, show } from './unitsModel';

const MODES = ['Τρεις τρόποι', 'Είναι ανάλογα;', 'Ποια συμφέρει;'];
const RULE = 'Γράψε αριθμό μεγαλύτερο από το 0, έως 9.999, με το πολύ δύο δεκαδικά ψηφία.';
const valid = v => v !== null && v > 0n && v <= 9999000n && v % 10n === 0n;
const s = v => show(v).text;
const written = item => `${item.sign} ${item.text}${!item.exact && item.text === '0' ? ' (όχι ακριβώς 0)' : ''}`;
const soaps = n => (n === 1 ? '1 σαπούνι' : `${n} σαπούνια`);

const Predict = ({ shown, onToggle, children }) => (
  <div className={cardClass}>
    <p className="text-base leading-loose"><strong>Πρόβλεψε πρώτα:</strong> {children}</p>
    <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={onToggle}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
  </div>
);

function WaysMode() {
  const [a, setA] = useState(6), [text, setText] = useState('510'), [c, setC] = useState(10), [shown, setShown] = useState(false);
  const b = parseAmount(text), ready = valid(b), way = ready && threeWays(a, b, c), change = setter => value => { setter(value); setShown(false); };
  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-3"><Slider label="Σαπούνια που έφτιαξα" value={a} onChange={change(setA)} min={1} max={12} /><TextInput label="Λάδι που χρειάστηκε (g)" value={text} onChange={change(setText)} valid={ready} rule={RULE} mode="decimal" /><Slider label="Σαπούνια που θέλω" value={c} onChange={change(setC)} min={1} max={20} /></div>
      {ready && <Predict shown={shown} onToggle={() => setShown(current => !current)}>για {soaps(a)} {a === 1 ? 'χρειάστηκε' : 'χρειάστηκαν'} {s(b)} g λάδι. Πόσα γραμμάρια χρειάζονται για {soaps(c)}; Περισσότερα, λιγότερα ή τα ίδια;</Predict>}
      <div role="status" aria-live="polite">
        {shown && ready && <div className="space-y-5">
          <div className={blockClass}><p><strong>1. Αναγωγή στη μονάδα.</strong> Για 1 σαπούνι: <Eq>{s(b)} : {a} {written(way.unit)}</Eq> g. {way.unit.exact ? <>Για {soaps(c)}: <Eq>{c} · {way.unit.text} {written(way.x)}</Eq> g.</> : 'Η διαίρεση δεν τελειώνει, γι’ αυτό εδώ προτιμώ άλλον τρόπο.'}</p></div>
          <div className={blockClass}><p><strong>2. Απλή μέθοδος των τριών.</strong> <Eq><Frac n={s(b)} d={a} /> = <Frac n="x" d={c} /></Eq>, άρα <Eq>{a === 1 ? '' : `${a} · `}x = {s(b)} · {c} = {way.product.text}</Eq>{a > 1 && <> και <Eq>x = {way.product.text} : {a} {written(way.x)}</Eq></>}. Χρειάζονται {way.x.exact ? '' : 'περίπου '}{way.x.text} g.</p></div>
          <div className={blockClass}><p><strong>3. Πόσες φορές;</strong> {way.back ? <><Eq>{a} : {c} = {way.back}</Eq>. Τα {a} σαπούνια είναι {way.back} φορές {c === 1 ? 'το 1' : `τα ${c}`}, άρα διαιρώ και το λάδι με το {way.back}: <Eq>{s(b)} : {way.back} {written(way.x)}</Eq> g.</> : <><Eq>{c} : {a} {written(way.times)}</Eq>. {way.times.exact ? <>Πολλαπλασιάζω και το λάδι με το {way.times.text}: <Eq>{way.times.text} · {s(b)} {written(way.x)}</Eq> g.</> : 'Η διαίρεση δεν τελειώνει, άρα αυτός ο τρόπος δεν βολεύει εδώ.'}</>}</p></div>
          <p className={rightClass}><strong>Τι βολεύει εδώ;</strong> {{
            same: 'Δεν χρειάζεται πράξη. Τα σαπούνια είναι τα ίδια.',
            one: 'Η αναγωγή στη μονάδα. Ζητώ ακριβώς πόσο χρειάζεται για το 1.',
            times: way.shrinks ? `Ο τρίτος τρόπος. Το ${a} διαιρείται ακριβώς με το ${c}.` : `Ο τρίτος τρόπος. Το ${c} είναι πολλαπλάσιο του ${a}.`,
            unit: 'Η αναγωγή στη μονάδα, γιατί η πρώτη διαίρεση τελειώνει.',
            three: 'Η απλή μέθοδος των τριών, γιατί κάνω τη διαίρεση μόνο στο τέλος.',
          }[way.best]}</p>
        </div>}
      </div>
    </div>
  );
}

function DecideMode() {
  const [index, setIndex] = useState(0), [choice, setChoice] = useState(null), { ask, yes, why, answer } = SITUATIONS[index];
  return (
    <div className="space-y-5">
      <div className={cardClass}><p className="text-sm font-bold">Κατάσταση {index + 1} από {SITUATIONS.length}</p><p className="mt-2 text-lg leading-relaxed">{ask}</p></div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Είναι ανάλογα τα δύο ποσά;">
        {[['Είναι ανάλογα', true], ['Δεν είναι ανάλογα', false]].map(([label, value]) => <button type="button" key={label} aria-pressed={choice === value} className={buttonClass(choice === value)} onClick={() => setChoice(value)}>{label}</button>)}
        <button type="button" className={buttonClass(false)} onClick={() => { setIndex((index + 1) % SITUATIONS.length); setChoice(null); }}>Επόμενη κατάσταση</button>
      </div>
      <div role="status" aria-live="polite">
        {choice !== null && (choice === yes
          ? <div className={rightClass}><p><strong>Σωστά.</strong> {why}</p><p><strong>Απάντηση:</strong> {answer}</p></div>
          : <p className={mistakeClass}><strong>Σκέψου ξανά.</strong> Φαντάσου τι γίνεται στην πραγματικότητα, όταν το πρώτο ποσό διπλασιάζεται. Διπλασιάζεται και το δεύτερο;</p>)}
      </div>
    </div>
  );
}

function OfferMode() {
  const [state, setState] = useState(['400', '2,60', '750', '4,50']), [shown, setShown] = useState(false);
  const values = state.map(parseAmount), ok = values.map(valid), ready = ok.every(Boolean), result = ready && cheaper(values.slice(0, 2), values.slice(2));
  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">{['Συσκευασία A: γραμμάρια', 'Συσκευασία A: τιμή (€)', 'Συσκευασία B: γραμμάρια', 'Συσκευασία B: τιμή (€)'].map((label, i) => <TextInput key={label} label={label} value={state[i]} onChange={value => { setState(state.map((old, k) => (k === i ? value : old))); setShown(false); }} valid={ok[i]} rule={RULE} mode="decimal" />)}</div>
      {ready && <Predict shown={shown} onToggle={() => setShown(current => !current)}>οι δύο συσκευασίες έχουν το ίδιο προϊόν. Σε ποια είναι φθηνότερο το 1 kg, δηλαδή τα 1.000 g;</Predict>}
      <div role="status" aria-live="polite">
        {shown && ready && <div className={blockClass}>
          {[['A', values[0], values[1], result.a], ['B', values[2], values[3], result.b]].map(([tag, grams, price, unit]) => <p key={tag}><strong>Συσκευασία {tag}:</strong> <Eq><Frac n={s(price)} d={s(grams)} /> = <Frac n="x" d="1.000" /></Eq>, άρα <Eq>x = {s(price)} · 1.000 : {s(grams)} {written(unit)}</Eq> € το κιλό.</p>)}
          {result.best ? <p><strong>Φθηνότερο είναι το 1 kg στη συσκευασία {result.best}.</strong>{result.lookAlike ? ' Η διαφορά είναι τόσο μικρή, που χάνεται στη στρογγυλοποίηση.' : (result.best === 'A' ? values[0] > values[2] : values[2] > values[0]) ? ' Συμφέρει, αν χρειάζομαι τόση ποσότητα.' : ''}</p> : <p><strong>Το 1 kg κοστίζει το ίδιο.</strong> Τα γραμμάρια και η τιμή των δύο συσκευασιών είναι ανάλογα.</p>}
        </div>}
      </div>
    </div>
  );
}

export function ProblemExplorer() {
  const [mode, setMode] = useState(0), Part = [WaysMode, DecideMode, OfferMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο προβλημάτων</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Σύγκρινε τρεις τρόπους λύσης, αποφάσισε πότε ισχύουν και βρες ποια αγορά συμφέρει.</p>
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
