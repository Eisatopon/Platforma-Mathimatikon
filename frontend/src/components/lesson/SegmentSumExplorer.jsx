import { useState } from 'react';
import { buttonClass, cardClass } from './FractionExplorer';
import { Actions, Board, Stroke, Verdict } from './LinesExplorer';
import { Slider } from './MeasureExplorer';
import { BUILDS, LINE, PIECES, PLACES, ROUTE, ROUTES, between, cm, fits, judgeBuild, judgePlace, judgeRoute, parts, reach, same, total } from './segmentSumModel';

const MODES = ['Πρόσθεσε και αφαίρεσε', 'Πού είναι το K;', 'Τεθλασμένη ή ευθεία;'];
const boardClass = 'mx-auto block w-full max-w-xl overflow-hidden rounded-lg bg-background text-foreground';
const COLOURS = { AB: ['stroke-teal-600 dark:stroke-teal-400', 'fill-teal-800 dark:fill-teal-300'], KE: ['stroke-orange-600', 'fill-orange-700 dark:fill-orange-400'] };
const Label = ({ x, y, children, className = 'fill-foreground', size = 26 }) => <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="800" className={className}>{children}</text>;
const Dot = ({ x, y, className = 'fill-teal-700' }) => <circle cx={x} cy={y} r="7" className={`${className} stroke-white`} strokeWidth="2" />;

const MOVES = [['Μπροστά κατά AB', 'AB', 1], ['Μπροστά κατά KE', 'KE', 1], ['Πίσω κατά AB', 'AB', -1], ['Πίσω κατά KE', 'KE', -1]];
function BuildMode() {
  const [index, setIndex] = useState(0), [moves, setMoves] = useState([]), [checked, setChecked] = useState(false), task = BUILDS[index], x = v => 22 + v * 40, at = reach(moves), hint = checked ? judgeBuild(task, moves) : null, right = checked && hint === null;
  const change = next => { setMoves(next); setChecked(false); };
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Ξεκίνα από το O και μετάφερε τμήματα με τον διαβήτη, ώστε <strong>ON = {task.text}</strong>.</p>
      <div className={cardClass}>
        <svg viewBox="0 0 600 270" role="img" aria-label={`Τα τμήματα AB και KE και μια ημιευθεία Ox${moves.length ? '. Κινήσεις από το O: ' + moves.map(({ piece, way }) => `${way > 0 ? 'μπροστά' : 'πίσω'} κατά ${piece}`).join(', ') : ''}`} className={boardClass}>
          {[['AB', 1], ['KE', 7.5]].map(([piece, from]) => <g key={piece}><line x1={x(from)} x2={x(from + PIECES[piece])} y1="50" y2="50" strokeWidth="6" className={COLOURS[piece][0]} />{[[piece[0], from], [piece[1], from + PIECES[piece]]].map(([name, v]) => <g key={name}><Dot x={x(v)} y={50} /><Label x={x(v)} y={32} className={COLOURS[piece][1]}>{name}</Label></g>)}</g>)}
          <line x1={x(0)} x2="600" y1="200" y2="200" strokeWidth="3" className="stroke-foreground" />
          {right && <line x1={x(0)} x2={x(at)} y1="200" y2="200" strokeWidth="9" className="stroke-violet-600 dark:stroke-violet-400" data-result />}
          {moves.map(({ piece, way }, i) => { const p = x(reach(moves.slice(0, i))), q = x(reach(moves.slice(0, i + 1))), r = Math.abs(q - p) / 2; return <path key={i} d={`M${p} 200A${r} ${r * (way > 0 ? 0.95 : 0.55)} 0 0 ${way > 0 ? 1 : 0} ${q} 200`} fill="none" strokeWidth="4" strokeDasharray={way > 0 ? undefined : '10 7'} className={COLOURS[piece][0]} transform={way > 0 ? undefined : 'translate(0 400) scale(1 -1)'} data-move={`${piece}${way}`} />; })}
          <Dot x={x(0)} y={200} className="fill-orange-700" /><Label x={x(0)} y={238}>O</Label><Label x={586} y={186}><tspan fontStyle="italic">x</tspan></Label>
          {moves.length > 0 && <><Dot x={x(at)} y={200} className="fill-violet-700" /><Label x={Math.max(56, x(at) - (moves[moves.length - 1].way < 0 ? 18 : 0))} y={238} className="fill-violet-700 dark:fill-violet-400">N</Label></>}
        </svg>
        <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label="Κινήσεις του διαβήτη">{MOVES.map(([label, piece, way]) => <button type="button" key={label} disabled={!fits(moves, { piece, way })} className={`${buttonClass(false)} disabled:opacity-50`} onClick={() => change([...moves, { piece, way }])}>{label}</button>)}</div>
        <div className="mt-2 flex justify-center"><button type="button" disabled={!moves.length} className={`${buttonClass(false)} disabled:opacity-50`} onClick={() => change(moves.slice(0, -1))}>Αναίρεση</button></div>
        <p className="mt-3 text-sm text-muted-foreground">Ένα κουμπί δεν πατιέται, όταν η κίνηση βγάζει το N έξω από το σχέδιο ή το φέρνει στο O ή πιο πίσω.</p>
      </div>
      <Actions ready={moves.length > 0} onCheck={() => setChecked(true)} next="Άλλη κατασκευή" onNext={() => { setIndex((index + 1) % BUILDS.length); change([]); }} />
      <Verdict checked={checked} hint={hint}>Το μοβ τμήμα ON είναι ίσο με {task.text}.</Verdict>
    </div>
  );
}

function PlaceMode() {
  const [index, setIndex] = useState(0), [half, setHalf] = useState(6), [checked, setChecked] = useState(false), task = PLACES[index], k = half / 2, x = v => 34 + (v - LINE.from) * 38, hint = checked ? judgePlace(task, k) : null, right = checked && hint === null, order = between(k);
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Τα A, B και K είναι στην ίδια ευθεία και AB = 6 cm. Βάλε το K, ώστε <strong>AK = {cm(task.AK)} cm και BK = {cm(task.BK)} cm</strong>.</p>
      <div className={cardClass}>
        <p className="mb-3 text-base">Κάθε διάστημα ανάμεσα σε δύο γραμμές είναι 1 cm.</p>
        <svg viewBox="0 0 600 150" role="img" aria-label="Μια ευθεία χωρισμένη σε εκατοστά, με τα σημεία A, B και K" className={boardClass}>
          <line x1="0" x2="600" y1="80" y2="80" strokeWidth="3" className="stroke-foreground" />
          {[...Array(LINE.to - LINE.from + 1)].map((_, i) => <line key={i} x1={x(LINE.from + i)} x2={x(LINE.from + i)} y1="70" y2="90" strokeWidth="2" className="stroke-foreground" />)}
          {right && <line x1={x(Math.min(0, k))} x2={x(Math.max(6, k))} y1="80" y2="80" strokeWidth="8" className="stroke-violet-600 dark:stroke-violet-400" data-whole />}
          {['A', 'B'].map(name => <g key={name}><Dot x={x(LINE[name])} y={80} /><Label x={x(LINE[name])} y={126} size={28}>{name}</Label></g>)}
          <Dot x={x(k)} y={80} className="fill-orange-700" /><Label x={x(k)} y={50} size={28} className="fill-orange-700 dark:fill-orange-400">K</Label>
        </svg>
        <Slider label="Θέση του K" step="μισό εκατοστό" says={k < 0 ? `${cm(-k)} εκατοστά αριστερά από το A` : `${cm(k)} εκατοστά δεξιά από το A`} value={half} min={LINE.from * 2} max={LINE.to * 2} onChange={value => { setHalf(value); setChecked(false); }} />
      </div>
      <Actions ready onCheck={() => setChecked(true)} next="Άλλο ερώτημα" onNext={() => { setIndex((index + 1) % PLACES.length); setHalf(6); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>Το {order.middle} είναι ανάμεσα στα {order.others}, άρα {order.sum}.</Verdict>
    </div>
  );
}

const ARROWS = [['←', 'αριστερά', -1, 0], ['→', 'δεξιά', 1, 0], ['↑', 'πάνω', 0, 1], ['↓', 'κάτω', 0, -1]];
const length = value => `${same(value, Math.round(value)) ? '=' : '≈'} ${String(Math.round(value * 100) / 100).replace('.', ',')} cm`;
const where = ([x, y]) => [[x - ROUTE.A[0], 'δεξιά', 'αριστερά'], [y - ROUTE.A[1], 'πάνω', 'κάτω']].filter(([d]) => d !== 0).map(([d, more, less]) => `${Math.abs(d)} ${Math.abs(d) === 1 ? 'εκατοστό' : 'εκατοστά'} ${d > 0 ? more : less}`).join(' και ').concat(' από το A').replace(/^ από το/, 'πάνω στο');
function RouteMode() {
  const [index, setIndex] = useState(0), [K, setK] = useState(ROUTE.start), [checked, setChecked] = useState(false), task = ROUTES[index], [first, second] = parts(K), U = 20;
  const inside = (dx, dy) => K[0] + dx >= ROUTE.x[0] && K[0] + dx <= ROUTE.x[1] && K[1] + dy >= ROUTE.y[0] && K[1] + dy <= ROUTE.y[1];
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Μετακίνησε το K, ώστε <strong>{task.text}</strong>.</p>
      <div className={cardClass}>
        <Board points={{ A: ROUTE.A, B: ROUTE.B, K }} labels={{ A: [-34, 34], B: [14, 34], K: [14, -14] }} chosen={[]} label={`Πλέγμα του 1 εκατοστού με τα σημεία A, B και K. Το B είναι 8 εκατοστά δεξιά από το A. Το K είναι ${where(K)}. Η διαδρομή από το A στο K και μετά στο B ${length(total(K))}`}>
          <path d={[...Array(16)].map((_, i) => `M${i * 40} 0V400`).join('') + [...Array(11)].map((_, i) => `M0 ${i * 40}H600`).join('')} className="stroke-border" strokeWidth="1.5" />
          <Stroke from={ROUTE.A} to={ROUTE.B} strokeWidth="4" strokeDasharray="12 9" className="stroke-violet-600 dark:stroke-violet-400" />
          <Stroke from={ROUTE.A} to={K} strokeWidth="5" className="stroke-teal-600 dark:stroke-teal-400" /><Stroke from={K} to={ROUTE.B} strokeWidth="5" className="stroke-orange-600" />
        </Board>
        <div className="mt-3 flex justify-center gap-2" role="group" aria-label="Μετακίνηση του K">{ARROWS.map(([sign, label, dx, dy]) => <button type="button" key={label} aria-label={`Το K 1 εκατοστό ${label}`} disabled={!inside(dx, dy)} className={`${buttonClass(false)} min-w-11 disabled:opacity-50`} onClick={() => { setK([K[0] + dx, K[1] + dy]); setChecked(false); }}>{sign}</button>)}</div>
        <svg viewBox="0 0 600 64" role="img" aria-label="Οι δύο δρόμοι απλωμένοι ο ένας κάτω από τον άλλο" className={`${boardClass} mt-4`}>
          <line x1="12" x2={12 + first * U} y1="20" y2="20" strokeWidth="12" className="stroke-teal-600 dark:stroke-teal-400" /><line x1={12 + first * U} x2={12 + (first + second) * U} y1="20" y2="20" strokeWidth="12" className="stroke-orange-600" />
          <line x1="12" x2={12 + 8 * U} y1="46" y2="46" strokeWidth="12" className="stroke-violet-600 dark:stroke-violet-400" />
        </svg>
        <p className="mt-2 text-base" aria-live="polite" data-lengths>AK {length(first)}, KB {length(second)}, <strong>AK + KB {length(total(K))}</strong>. Το AB = 8 cm.</p>
        <p className="mt-2 text-sm text-muted-foreground">Το ≈ σημαίνει στρογγυλοποίηση στο εκατοστό (δύο δεκαδικά ψηφία). Γι’ αυτό το τελευταίο ψηφίο του αθροίσματος μπορεί να διαφέρει λίγο.</p>
      </div>
      <Actions ready onCheck={() => setChecked(true)} next="Άλλο ερώτημα" onNext={() => { setIndex((index + 1) % ROUTES.length); setK(ROUTE.start); setChecked(false); }} />
      <Verdict checked={checked} hint={checked ? judgeRoute(task, K) : null}>{task.done}</Verdict>
    </div>
  );
}

export function SegmentSumExplorer() {
  const [mode, setMode] = useState(0), Part = [BuildMode, PlaceMode, RouteMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο πρόσθεσης τμημάτων</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Φτιάξε αθροίσματα και διαφορές με διαβήτη, βρες τη θέση ενός σημείου από τις αποστάσεις του και σύγκρινε μια διαδρομή με στροφή με την ευθεία.</p>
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
