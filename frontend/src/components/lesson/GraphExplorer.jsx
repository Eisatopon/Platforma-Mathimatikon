import { useState } from 'react';
import { Eq, Slider, blockClass, buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { Plane, rightClass } from './PointsExplorer';
import { SIZE, equal, inside, name } from './pointsModel';
import { RELATIONS, coefficient, end, formula, growth, judge, steeper } from './graphModel';

const MODES = ['Βάλε σημείο', 'Σύγκρινε', 'Αρχίζει από το O;'];
const written = point => { const c = coefficient([point[1], point[0]]); return `${c.exact ? '=' : '≈'} ${c.text}`; };

const Predict = ({ shown, onToggle, children }) => (
  <div className={cardClass}>
    <p className="text-base leading-loose"><strong>Πρόβλεψε πρώτα:</strong> {children}</p>
    <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={onToggle}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
  </div>
);

function PointMode() {
  const [index, setIndex] = useState(0), [mark, setMark] = useState([0, 0]), [checked, setChecked] = useState(false);
  const relation = RELATIONS[index], rule = formula(relation), { kind, expected } = judge(relation, mark), right = checked && kind === 'right', times = coefficient(relation).text;
  const move = to => { setMark(to.map(inside)); setChecked(false); };
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Βάλε το σημάδι σε ένα σημείο της γραφικής παράστασης της <Eq>{rule}</Eq>, όχι στο O. Πάτησε πάνω στο σχήμα ή χρησιμοποίησε τα κουμπιά. Το σημάδι μπαίνει μόνο εκεί που συναντιούνται οι γραμμές.</p>
      <div className={cardClass}>
        <Plane points={[{ at: mark }]} lines={right ? [{ from: [0, 0], to: end([relation[1], relation[0]]) }] : []} onPick={move} label={`Ημιάξονες Ox και Oy από το 0 έως το 10. Το σημάδι είναι ${mark[0]} δεξιά και ${mark[1]} πάνω`} />
        <div className="mx-auto mt-3 grid max-w-md grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Μετακίνηση κατά 1 μονάδα">
          {[['Αριστερά', -1, 0], ['Δεξιά', 1, 0], ['Κάτω', 0, -1], ['Πάνω', 0, 1]].map(([label, dx, dy]) => <button type="button" key={label} className={buttonClass(false)} onClick={() => move([mark[0] + dx, mark[1] + dy])}>{label}</button>)}
        </div>
      </div>
      <div className="flex flex-wrap gap-2"><button type="button" className={buttonClass(true)} onClick={() => setChecked(true)}>Έλεγξε</button><button type="button" className={buttonClass(false)} onClick={() => { setIndex((index + 1) % RELATIONS.length); move([0, 0]); }}>Άλλη σχέση</button></div>
      <div role="status" aria-live="polite">
        {right && <div className={rightClass}><p><strong>Σωστά.</strong> Για x = {mark[0]} είναι <Eq>y = {times} · {mark[0]} = {mark[1]}</Eq>, άρα το {name(mark)} ανήκει στη γραφική παράσταση. Τώρα που ξέρεις το O και ένα ακόμη σημείο, σχεδιάζεις την ημιευθεία.</p></div>}
        {checked && !right && <p className={mistakeClass}><strong>Όχι ακόμη.</strong> {{
          origin: 'Το O ανήκει στη γραφική παράσταση κάθε τέτοιας σχέσης. Βρες ένα διαφορετικό σημείο.',
          swapped: <>Το σημάδι σου είναι στο {name(mark)}. Για x = {mark[1]} θα ήταν y = {mark[0]}, άρα αντάλλαξες τις δύο συντεταγμένες.</>,
          wrong: <>Το σημάδι σου είναι στο {name(mark)}. Για x = {mark[0]} είναι y = {expected}, όχι {mark[1]}.{mark[0] > 0 && (expected.includes(',') ? ' Δοκίμασε μια άλλη τιμή του x, ώστε να βγει φυσικός αριθμός.' : Number(expected) > SIZE ? ' Δοκίμασε μικρότερη τιμή του x, για να χωράει στο σχήμα.' : '')}</>,
        }[kind]}</p>}
      </div>
    </div>
  );
}

function CompareMode() {
  const [a, setA] = useState([4, 9]), [b, setB] = useState([10, 7]), [shown, setShown] = useState(false), first = steeper(a, b);
  const slider = (tag, point, setter, i) => <Slider key={tag + i} label={`${i ? 'Τεταγμένη' : 'Τετμημένη'} του ${tag}`} value={point[i]} min={1} max={SIZE} onChange={value => { setter(point.map((old, k) => (k === i ? Number(value) : old))); setShown(false); }} />;
  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">{[0, 1].map(i => slider('A', a, setA, i))}{[0, 1].map(i => slider('B', b, setB, i))}</div>
      <Predict shown={shown} onToggle={() => setShown(current => !current)}>φέρνω τις ημιευθείες από το O που περνούν από τα <Eq>A{name(a)}</Eq> και <Eq>B{name(b)}</Eq>. Ποια είναι πιο απότομη; Ποιοι είναι οι συντελεστές αναλογίας;</Predict>
      <div className={cardClass}><Plane points={equal(a, b) ? [{ at: a, tag: 'A, B' }] : [{ at: a, tag: 'A' }, { at: b, tag: 'B' }]} lines={shown ? [{ from: [0, 0], to: end(a) }, { from: [0, 0], to: end(b), second: true }] : []} label={`Το A είναι στο ${name(a)} και το B στο ${name(b)}`} /></div>
      <div role="status" aria-live="polite">
        {shown && <div className={blockClass}>
          <p><strong>Από το A{name(a)}:</strong> <Eq>{a[1]} : {a[0]} {written(a)}</Eq></p>
          <p><strong>Από το B{name(b)}:</strong> <Eq>{b[1]} : {b[0]} {written(b)}</Eq></p>
          {first ? <p><strong>Πιο απότομη είναι η ημιευθεία που περνά από το {first}</strong>, γιατί έχει μεγαλύτερο συντελεστή αναλογίας.</p>
            : equal(a, b) ? <p>Τα A και B είναι το ίδιο σημείο. Άλλαξε το ένα από τα δύο.</p> : <p><strong>Είναι η ίδια ημιευθεία.</strong> Τα A και B είναι διαφορετικά σημεία, αλλά δίνουν τον ίδιο συντελεστή.</p>}
        </div>}
      </div>
    </div>
  );
}

function StartMode() {
  const [rate, setRate] = useState(2), [start, setStart] = useState(3), [shown, setShown] = useState(false), { points, from, to } = growth(rate, start);
  const change = setter => value => { setter(Number(value)); setShown(false); };
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Ένα φυτό ψηλώνει κάθε εβδομάδα το ίδιο. Με x συμβολίζω τις εβδομάδες και με y το ύψος του σε εκατοστά.</p>
      <div className="grid gap-5 sm:grid-cols-2"><Slider label="Ύψος στην αρχή (cm)" value={start} onChange={change(setStart)} min={0} max={4} /><Slider label="Πόσο ψηλώνει κάθε εβδομάδα (cm)" value={rate} onChange={change(setRate)} min={1} max={3} /></div>
      <div className={cardClass}><Plane points={points.map(at => ({ at, id: name(at) }))} lines={shown ? [{ from, to }] : []} label={`Τα σημεία ${points.map(name).join(', ')}`} /></div>
      <Predict shown={shown} onToggle={() => setShown(current => !current)}>από ποιο σημείο αρχίζει η γραφική παράσταση; Είναι ανάλογα οι εβδομάδες και το ύψος;</Predict>
      <div role="status" aria-live="polite">
        {shown && <div className={blockClass}>
          <p><strong>Σχέση:</strong> <Eq>y = {rate === 1 ? '' : rate}x{start > 0 && ` + ${start}`}</Eq></p>
          {start === 0 ? <p><strong>Τα ποσά είναι ανάλογα.</strong> Η γραφική παράσταση είναι ημιευθεία που αρχίζει από το O. Ο συντελεστής είναι {rate}, όσα εκατοστά ψηλώνει κάθε εβδομάδα.</p>
            : <p><strong>Τα ποσά δεν είναι ανάλογα.</strong> Η γραμμή είναι ίσια, αλλά αρχίζει από το {name(from)} και όχι από το O. Μετά από 1 εβδομάδα το ύψος είναι {start + rate} cm και μετά από 2 είναι {start + 2 * rate} cm, όχι {2 * (start + rate)} cm. Μηδένισε το ύψος στην αρχή και δες τι αλλάζει.</p>}
        </div>}
      </div>
    </div>
  );
}

export function GraphExplorer() {
  const [mode, setMode] = useState(0), Part = [PointMode, CompareMode, StartMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο γραφικών παραστάσεων</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Βρες σημεία, σύγκρινε ημιευθείες και δες πότε μια ίσια γραμμή δείχνει ανάλογα ποσά.</p>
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
