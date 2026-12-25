import { useState } from 'react';
import { TextInput } from './DecimalExplorer';
import { Eq, Slider, blockClass, buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { SIZE, equal, inside, judge, name, relation } from './pointsModel';

const MODES = ['Τοποθέτησε', 'Διάβασε', 'Δύο σημεία'];
const PLACE = [[5, 8], [8, 5], [0, 3], [9, 0], [1, 10], [10, 4]];
const READ = [[[3, 10], [1, 1]], [[9, 7], [1, 1]], [[0, 1], [1, 1]], [[6, 2], [5, 20]], [[4, 9], [2, 10]], [[0, 7], [3, 100]]];
const STEP = 36, LEFT = 46, TOP = 24, WIDTH = LEFT + SIZE * STEP + 34, HEIGHT = TOP + SIZE * STEP + 40;
const X = n => LEFT + n * STEP, Y = n => TOP + (SIZE - n) * STEP;
const ticks = Array.from({ length: SIZE + 1 }, (_, i) => i);
const units = n => (n === 1 ? '1 μονάδα' : `${n} μονάδες`);
export const rightClass = 'rounded-lg bg-emerald-50 p-3 text-base leading-loose text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-200';

/** The grid. Points are given in squares; `unit` is what a square is worth on each semi-axis. */
export function Plane({ points, guide, filled, segment, lines = [], unit = [1, 1], onPick, label }) {
  const pick = event => {
    const box = event.currentTarget.getBoundingClientRect(), scale = WIDTH / box.width;
    onPick([inside(Math.round(((event.clientX - box.left) * scale - LEFT) / STEP)), inside(Math.round(SIZE - ((event.clientY - box.top) * scale - TOP) / STEP))]);
  };
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={label} onClick={onPick ? pick : undefined} className={`mx-auto block w-full max-w-md text-foreground ${onPick ? 'cursor-crosshair' : ''}`}>
      {ticks.map(n => <g key={n} stroke="currentColor" strokeOpacity="0.18"><line x1={X(n)} y1={Y(0)} x2={X(n)} y2={Y(SIZE)} /><line x1={X(0)} y1={Y(n)} x2={X(SIZE)} y2={Y(n)} /></g>)}
      <g stroke="currentColor" strokeWidth="2.5" fill="currentColor">
        <line x1={X(0)} y1={Y(0)} x2={X(SIZE) + 16} y2={Y(0)} /><path d={`M${X(SIZE) + 26} ${Y(0)}l-11 -5v10z`} stroke="none" />
        <line x1={X(0)} y1={Y(0)} x2={X(0)} y2={Y(SIZE) - 8} /><path d={`M${X(0)} ${Y(SIZE) - 18}l-5 11h10z`} stroke="none" />
      </g>
      <g fill="currentColor" fontSize="15" fontWeight="600">
        {ticks.slice(1).map(n => <g key={n}><text x={X(n)} y={Y(0) + 20} textAnchor="middle">{n * unit[0]}</text><text x={X(0) - 8} y={Y(n) + 5} textAnchor="end">{n * unit[1]}</text></g>)}
        <text x={X(0) - 8} y={Y(0) + 20} textAnchor="end">0</text>
        <text x={X(SIZE) + 24} y={Y(0) + 22} textAnchor="middle" fontStyle="italic">x</text><text x={X(0) + 16} y={Y(SIZE) - 8} textAnchor="middle" fontStyle="italic">y</text>
      </g>
      {guide && filled && <rect className="fill-orange-500/25" x={X(0)} y={Y(guide[1])} width={X(guide[0]) - X(0)} height={Y(0) - Y(guide[1])} />}
      {guide && <g strokeWidth="4" fill="none" strokeLinecap="round"><line className="stroke-orange-600" x1={X(0)} y1={Y(0)} x2={X(guide[0])} y2={Y(0)} /><line className="stroke-violet-600 dark:stroke-violet-400" x1={X(guide[0])} y1={Y(0)} x2={X(guide[0])} y2={Y(guide[1])} /><line className="stroke-violet-600 dark:stroke-violet-400" strokeWidth="2" strokeDasharray="5 6" x1={X(0)} y1={Y(guide[1])} x2={X(guide[0])} y2={Y(guide[1])} /></g>}
      {lines.map(({ from, to, second }, i) => <line key={i} className={second ? 'stroke-violet-600 dark:stroke-violet-400' : 'stroke-orange-600'} strokeWidth="4" strokeDasharray={second ? '10 6' : undefined} x1={X(from[0])} y1={Y(from[1])} x2={X(to[0])} y2={Y(to[1])} />)}
      {segment && <line className="stroke-orange-600" strokeWidth="4" x1={X(segment[0][0])} y1={Y(segment[0][1])} x2={X(segment[1][0])} y2={Y(segment[1][1])} />}
      {points.map(({ at, tag, id }) => <g key={tag || id || 'mark'}><circle cx={X(at[0])} cy={Y(at[1])} r="8" className="fill-teal-700 stroke-white" strokeWidth="2" />{tag && <text x={X(at[0]) + (at[0] === SIZE ? -11 : 11)} textAnchor={at[0] === SIZE ? 'end' : 'start'} y={Y(at[1]) + (at[1] === SIZE ? 24 : -11)} fontSize="18" fontWeight="800" fill="currentColor">{tag}</text>}</g>)}
    </svg>
  );
}

const Way = ({ to: [x, y] }) => <>{x ? `${units(x)} δεξιά` : 'καθόλου δεξιά'} και {y ? `${units(y)} πάνω` : 'καθόλου πάνω'}</>;
const OnAxis = ({ to: [x, y] }) => (y === 0 ? <p>Η τεταγμένη είναι 0, άρα το σημείο είναι πάνω στον Ox.</p> : x === 0 ? <p>Η τετμημένη είναι 0, άρα το σημείο είναι πάνω στον Oy.</p> : null);
const Next = ({ onClick }) => <button type="button" className={buttonClass(false)} onClick={onClick}>Άλλο σημείο</button>;

function Place() {
  const [index, setIndex] = useState(0), [mark, setMark] = useState([0, 0]), [checked, setChecked] = useState(false);
  const target = PLACE[index], verdict = judge(target, mark);
  const move = to => { setMark(to.map(inside)); setChecked(false); };
  const help = {
    swapped: <>Αντάλλαξες τις δύο συντεταγμένες. Ο πρώτος αριθμός του {name(target)} δείχνει πόσο δεξιά πηγαίνω.</>,
    first: <>Το ύψος είναι σωστό. Μέτρησε ξανά πόσα διαστήματα πήγες δεξιά.</>,
    second: <>Η τετμημένη είναι σωστή. Μέτρησε ξανά πόσα διαστήματα ανέβηκες.</>,
    both: <>Ξεκίνα πάλι από το O. Ο πρώτος αριθμός δείχνει πόσο δεξιά πηγαίνω και ο δεύτερος πόσο πάνω.</>,
  }[verdict];
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Βάλε το σημάδι στο σημείο <Eq>{name(target)}</Eq>. Πάτησε πάνω στο σχήμα ή χρησιμοποίησε τα κουμπιά.</p>
      <div className={cardClass}>
        <Plane points={[{ at: mark }]} guide={checked && verdict === 'right' ? target : null} onPick={move} label={`Ημιάξονες Ox και Oy από το 0 έως το 10. Το σημάδι είναι ${mark[0]} δεξιά και ${mark[1]} πάνω`} />
        <div className="mx-auto mt-3 grid max-w-md grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Μετακίνηση κατά 1 μονάδα">
          {[['Αριστερά', -1, 0], ['Δεξιά', 1, 0], ['Κάτω', 0, -1], ['Πάνω', 0, 1]].map(([label, dx, dy]) => <button type="button" key={label} className={buttonClass(false)} onClick={() => move([mark[0] + dx, mark[1] + dy])}>{label}</button>)}
        </div>
      </div>
      <div className="flex flex-wrap gap-2"><button type="button" className={buttonClass(true)} onClick={() => setChecked(true)}>Έλεγξε</button><Next onClick={() => { setIndex((index + 1) % PLACE.length); move([0, 0]); }} /></div>
      <div role="status" aria-live="polite">
        {checked && (verdict === 'right'
          ? <div className={rightClass}><p><strong>Σωστά.</strong> Από το O πήγες <Way to={target} />. Η τετμημένη είναι {target[0]} και η τεταγμένη {target[1]}.</p><OnAxis to={target} /></div>
          : <p className={mistakeClass}><strong>Όχι ακόμη.</strong> {equal(mark, [0, 0]) ? 'Το σημάδι είναι ακόμη στο O. Μετακίνησέ το.' : <>Το σημάδι σου είναι στο {name(mark)}. {help}</>}</p>)}
      </div>
    </div>
  );
}

function Read() {
  const [index, setIndex] = useState(0), [values, setValues] = useState(['', '']), [checked, setChecked] = useState(false);
  const [cells, unit] = READ[index], target = cells.map((n, i) => n * unit[i]), scaled = unit[0] > 1 || unit[1] > 1;
  const fine = values.map(value => /^\d{1,4}$/.test(value.trim())), ready = fine[0] && fine[1], answer = values.map(Number), verdict = judge(target, answer, cells);
  const set = i => value => { setValues(values.map((old, k) => (k === i ? value : old))); setChecked(false); };
  const help = {
    cells: 'Έγραψες πόσα τετραγωνάκια μέτρησες. Κοίταξε τους αριθμούς πάνω στους ημιάξονες.',
    swapped: 'Αντάλλαξες τις δύο συντεταγμένες. Η τετμημένη διαβάζεται στον οριζόντιο ημιάξονα.',
    first: 'Η τεταγμένη είναι σωστή. Για την τετμημένη κατέβα από το P κάθετα στον Ox.',
    second: cells[0] === 0 ? 'Η τετμημένη είναι σωστή. Το P είναι πάνω στον Oy. Διάβασε τον αριθμό που είναι δίπλα του.' : 'Η τετμημένη είναι σωστή. Για την τεταγμένη πήγαινε από το P κάθετα στον Oy.',
    both: 'Από το P κατέβα κάθετα στον Ox για την τετμημένη. Μετά ξεκίνα πάλι από το P και πήγαινε κάθετα στον Oy για την τεταγμένη.',
  }[verdict];
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Ποιες είναι οι συντεταγμένες του P;{scaled && <strong> Πρόσεξε πόσο αξίζει κάθε τετραγωνάκι.</strong>}</p>
      <div className={cardClass}><Plane points={[{ at: cells, tag: 'P' }]} unit={unit} guide={checked && ready && verdict === 'right' ? cells : null} label="Ημιάξονες Ox και Oy με το σημείο P" /></div>
      <div className="grid gap-5 sm:grid-cols-2">{['Τετμημένη', 'Τεταγμένη'].map((label, i) => <TextInput key={label} label={label} value={values[i]} onChange={set(i)} valid={fine[i] || values[i] === ''} rule="Γράψε έναν φυσικό αριθμό με το πολύ τέσσερα ψηφία." mode="numeric" />)}</div>
      <div className="flex flex-wrap gap-2">{ready && <button type="button" className={buttonClass(true)} onClick={() => setChecked(true)}>Έλεγξε</button>}<Next onClick={() => { setIndex((index + 1) % READ.length); setValues(['', '']); setChecked(false); }} /></div>
      <div role="status" aria-live="polite">
        {checked && ready && (verdict === 'right'
          ? <div className={rightClass}><p><strong>Σωστά.</strong> Είναι το σημείο <Eq>P{name(target)}</Eq>.</p>{scaled && <p>Στον Ox κάθε τετραγωνάκι αξίζει {unit[0]}: <Eq>{cells[0]} · {unit[0]} = {target[0]}</Eq>. Στον Oy αξίζει {unit[1]}: <Eq>{cells[1]} · {unit[1]} = {target[1]}</Eq>.</p>}<OnAxis to={target} /></div>
          : <p className={mistakeClass}><strong>Όχι ακόμη.</strong> {help}</p>)}
      </div>
    </div>
  );
}

function TwoPoints() {
  const [a, setA] = useState([3, 4]), [b, setB] = useState([9, 4]), [shown, setShown] = useState(false);
  const { kind, high, low, length, onAxis } = relation(a, b), flat = kind === 'horizontal';
  const slider = (tag, point, setter, i) => <Slider key={tag + i} label={`${i ? 'Τεταγμένη' : 'Τετμημένη'} του ${tag}`} value={point[i]} min={0} max={SIZE} onChange={value => { setter(point.map((old, k) => (k === i ? Number(value) : old))); setShown(false); }} />;
  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">{[0, 1].map(i => slider('A', a, setA, i))}{[0, 1].map(i => slider('B', b, setB, i))}</div>
      <div className={cardClass}><Plane points={kind === 'same' ? [{ at: a, tag: 'A, B' }] : [{ at: a, tag: 'A' }, { at: b, tag: 'B' }]} segment={kind === 'same' ? null : [a, b]} label={`Το A είναι στο ${name(a)} και το B στο ${name(b)}`} /></div>
      <div className={cardClass}>
        <p className="text-base leading-loose"><strong>Πρόβλεψε πρώτα:</strong> είναι τα <Eq>A{name(a)}</Eq> και <Eq>B{name(b)}</Eq> στο ίδιο ύψος, το ένα πάνω από το άλλο ή τίποτα από τα δύο; Μπορείς να βρεις πόσο απέχουν με μία αφαίρεση;</p>
        <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={() => setShown(current => !current)}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
      </div>
      <div role="status" aria-live="polite">
        {shown && <div className={blockClass}>
          {kind === 'same' && <p>Τα A και B έχουν τις ίδιες συντεταγμένες, άρα είναι το ίδιο σημείο.</p>}
          {length && <>
            <p><strong>Θέση:</strong> έχουν ίδια {flat ? 'τεταγμένη' : 'τετμημένη'}, {flat ? 'άρα είναι στο ίδιο ύψος' : 'άρα είναι το ένα πάνω από το άλλο'}. Το AB είναι {onAxis ? `πάνω στον ${flat ? 'Ox' : 'Oy'}` : `παράλληλο στον ${flat ? 'Ox' : 'Oy'}`}.</p>
            <p><strong>Μήκος:</strong> αφαιρώ τις {flat ? 'τετμημένες' : 'τεταγμένες'}: <Eq>AB = {high} − {low} = {length}</Eq> {length === 1 ? 'μονάδα' : 'μονάδες'}.</p>
          </>}
          {kind === 'slanted' && <p>Διαφέρουν και οι δύο συντεταγμένες. Το AB είναι πλάγιο, άρα δεν βρίσκω το μήκος του με μία αφαίρεση. Άλλαξε το B, ώστε να έχει ίδια τετμημένη ή ίδια τεταγμένη με το A.</p>}
        </div>}
      </div>
    </div>
  );
}

export function PointsExplorer() {
  const [mode, setMode] = useState(0), Part = [Place, Read, TwoPoints][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο σημείων</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Βάλε σημεία, διάβασε συντεταγμένες και σύγκρινε δύο σημεία.</p>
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
