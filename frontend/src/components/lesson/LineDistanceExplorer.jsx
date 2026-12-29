import { useState } from 'react';
import { Label, TONES, boardClass, violet } from './AdjacentAngleExplorer';
import { buttonClass, cardClass } from './FractionExplorer';
import { Line, Square } from './LinePositionExplorer';
import { Actions, Verdict } from './LinesExplorer';
import { Slider } from './MeasureExplorer';
import { move } from './adjacentAngleModel';
import { GAPS, LAST, NEAR, PLACE, SIDEWAYS, angle, distances, gap, judgeGap, judgeNear, judgePlace, length, show, spot, top } from './lineDistanceModel';

const MODES = ['Ποιο σημείο είναι πιο κοντά;', 'Τοποθέτησε το M', 'Βρες την απόσταση'];
const FARAWAY = 900;
const Dot = ({ at }) => <circle cx={at[0]} cy={at[1]} r="9" className="fill-foreground stroke-background" strokeWidth="2" />;

function NearMode() {
  const [index, setIndex] = useState(0), [k, setK] = useState(NEAR[0].start), [checked, setChecked] = useState(false), item = NEAR[index], { tilt, side } = item, hint = checked ? judgeNear(item, k) : null, right = checked && hint === null;
  const A = top(item), K = spot(item, k), end = spot(item, item.drawn), cm = show(length(item, k)), exact = k === item.foot, degrees = Math.round(angle(item, k));
  const reading = item.reads === 'length' ? `AK ${exact ? '=' : '≈'} ${cm} cm` : `Γωνία του AK με την ε: ${exact ? '' : 'περίπου '}${degrees}°`;
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Το K κινείται πάνω στην ευθεία ε. Μετακίνησέ το, <strong>ώστε το τμήμα AK να γίνει όσο πιο σύντομο γίνεται</strong>.{item.reads === 'angle' && ' Τώρα δεν βλέπεις το μήκος, αλλά τη γωνία.'}{item.drawn < LAST && ' Η διακεκομμένη γραμμή είναι η συνέχεια της ευθείας.'}</p>
      <div className={cardClass}>
        <p className="mb-3 text-lg font-bold tabular-nums" data-reading>{reading}</p>
        <svg viewBox="0 0 600 450" role="img" aria-label={`Μια πλάγια ευθεία ε, ένα σημείο A έξω από αυτήν και το τμήμα AK, με το K πάνω στην ε${right ? '. Το AK είναι κάθετο στην ε' : ''}`} className={boardClass}>
          <Line from={move(end, tilt, item.drawn < LAST ? 0 : FARAWAY)} to={move(end, tilt, -FARAWAY)} strokeWidth="6" className={TONES[1][1]} />
          {item.drawn < LAST && <Line from={end} to={move(end, tilt, FARAWAY)} strokeWidth="4" strokeDasharray="12 12" className={TONES[1][1]} data-extension />}
          <Line from={A} to={K} strokeWidth="6" className={right ? violet[0] : TONES[0][1]} data-segment />
          {right && <Square at={K} a={tilt} b={tilt + 90 * side} />}
          <Label at={move(spot(item, LAST + 0.9), tilt + 90 * side, 28)} className={TONES[1][2]}>ε</Label>
          <Dot at={A} /><Label at={move(A, 180, 30)}>A</Label>
          <Dot at={K} /><Label at={move(K, tilt - 90 * side, 30)}>K</Label>
        </svg>
        <Slider label="Θέση του K πάνω στην ευθεία" step="1 cm" says={reading} value={k} min={0} max={LAST} onChange={next => { setK(next); setChecked(false); }} />
      </div>
      <Actions ready onCheck={() => setChecked(true)} next="Άλλη ευθεία" onNext={() => { const next = (index + 1) % NEAR.length; setIndex(next); setK(NEAR[next].start); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>Το AK είναι κάθετο στην ε. Το σημείο K λέγεται ίχνος της κάθετης. Το μήκος του AK λέγεται απόσταση του A από την ε και είναι {show(item.d)} cm.</Verdict>
    </div>
  );
}

const STEP = 28, MIDDLE = [300, 210];
function PlaceMode() {
  const [index, setIndex] = useState(0), [y, setY] = useState(PLACE[0].start), [x, setX] = useState(0), [checked, setChecked] = useState(false), item = PLACE[index], { D, want, range, tilt } = item, hint = checked ? judgePlace(item, y) : null, right = checked && hint === null;
  const mid = (range[0] + range[1]) / 2, screen = (u, v) => move(move(MIDDLE, tilt, u * STEP), tilt + 90, (v - mid) * STEP), M = screen(x + 1, y), marks = Array.from({ length: range[1] - range[0] + 1 }, (_, i) => range[0] + i);
  const across = (v, rest) => <Line from={move(screen(0, v), tilt, -FARAWAY)} to={move(screen(0, v), tilt, FARAWAY)} {...rest} />;
  const where = y === 0 ? 'πάνω στην ε' : y === -D ? 'πάνω στη ζ' : y > 0 ? 'πάνω από την ε' : y > -D ? 'ανάμεσα στις ε και ζ' : 'κάτω από τη ζ';
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Οι ε και ζ είναι παράλληλες. Τα σημάδια της κάθετης απέχουν 1 cm. <strong>{want[0] === want[1] ? 'Βάλε το M σε σημείο που να απέχει το ίδιο από τις δύο ευθείες.' : `Βάλε το M σε σημείο που να απέχει ${want[0]} cm από την ε και ${want[1]} cm από τη ζ.`}</strong></p>
      <div className={cardClass}>
        <svg viewBox="0 -30 600 480" role="img" aria-label={`Δύο παράλληλες ευθείες ε και ζ που απέχουν ${D} cm, μια κάθετη με σημάδια και ένα σημείο M ${where}`} className={boardClass}>
          <Line from={screen(-7.5, range[0])} to={screen(-7.5, range[1])} strokeWidth="3" className="stroke-foreground" />
          {marks.map(v => <Line key={v} from={screen(-7.8, v)} to={screen(-7.2, v)} strokeWidth="3" className="stroke-foreground" data-mark />)}
          {across(0, { strokeWidth: 6, className: TONES[0][1] })}{across(-D, { strokeWidth: 6, className: TONES[1][1] })}
          {right && <>{across(y, { strokeWidth: 4, strokeDasharray: '12 10', className: violet[0], 'data-trace': true })}{[0, -D].map((v, i) => <g key={v}><Line from={M} to={screen(x + 1, v)} strokeWidth="4" className="stroke-foreground" /><Square at={screen(x + 1, v)} a={tilt} b={tilt + (y > v ? 90 : -90)} size={16} /><Label at={screen(x + 1 + (i ? 1.6 : -1.6), i || y < 0 ? (y + v) / 2 : y / 2)} size={26}>{want[i]}</Label></g>)}</>}
          <Label at={screen(8.5, 0.95)} className={TONES[0][2]}>ε</Label><Label at={screen(8.5, -D - 0.95)} className={TONES[1][2]}>ζ</Label>
          <Dot at={M} /><Label at={screen(x + 2.1, y + 0.7)}>M</Label>
        </svg>
        <p className="mt-4 text-base font-bold">Μετακίνησε το M πάνω ή κάτω</p>
        <Slider label="Κάθετη μετακίνηση του M" step="1 cm" says={`Το M είναι ${where}, ${y === item.start ? 'στην αρχική του θέση' : `${Math.abs(y - item.start) === 1 ? '1 βήμα' : `${Math.abs(y - item.start)} βήματα`} πιο ${y > item.start ? 'πάνω' : 'κάτω'} από την αρχική του θέση`}`} value={y} min={range[0]} max={range[1]} onChange={next => { setY(next); setChecked(false); }} />
        <p className="mt-4 text-base font-bold">Μετακίνησε το M δεξιά ή αριστερά</p>
        <Slider label="Μετακίνηση του M παράλληλα στις ευθείες" step="1 cm" says={x === 0 ? 'Στη μέση' : `${Math.abs(x)} cm ${x > 0 ? 'δεξιά' : 'αριστερά'}`} value={x} min={-SIDEWAYS} max={SIDEWAYS} onChange={setX} />
      </div>
      <Actions ready onCheck={() => setChecked(true)} next="Άλλο σημείο" onNext={() => { const next = (index + 1) % PLACE.length; setIndex(next); setY(PLACE[next].start); setX(0); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>{want[0] === want[1] ? `Το M απέχει ${want[0]} cm από καθεμία. Η διακεκομμένη ευθεία είναι η μεσοπαράλληλη.` : `Το M απέχει ${distances(item, y).join(' cm από την ε και ')} cm από τη ζ.`} Μετακίνησέ το δεξιά ή αριστερά: οι αποστάσεις δεν αλλάζουν.</Verdict>
    </div>
  );
}

const TILT = 5, NAMES = { ε: TONES[0], ζ: TONES[1], η: ['', ...violet], μ: ['', ...violet] };
function GapMode() {
  const [index, setIndex] = useState(0), [text, setText] = useState(''), [checked, setChecked] = useState(false), item = GAPS[index], hint = checked ? judgeGap(item, text) : null, right = checked && hint === null;
  const depth = Math.max(...Object.values(item.lines).map(Math.abs)), unit = 260 / depth, screen = (x, v) => move(move(MIDDLE, TILT, x), TILT + 90, (v + depth / 2) * unit), gaps = [...item.given, item.ask];
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">{item.text} <strong>Πόσο απέχουν οι {item.ask[0]} και {item.ask[1]};</strong></p>
      <div className={cardClass}>
        <svg viewBox="0 0 600 420" role="img" aria-label={`Οι παράλληλες ευθείες ${Object.keys(item.lines).join(', ')} και οι αποστάσεις τους`} className={boardClass}>
          {Object.entries(item.lines).map(([name, v]) => <Line key={name} from={move(screen(0, v), TILT, -FARAWAY)} to={move(screen(0, v), TILT, FARAWAY)} strokeWidth={name === 'μ' ? 4 : 6} strokeDasharray={name === 'μ' ? '14 10' : undefined} className={NAMES[name][1]} />)}
          {gaps.map((pair, i) => { const x = i === gaps.length - 1 ? 110 : -150 + 130 * i, [p, q] = [...pair].map(n => item.lines[n]), asked = i === gaps.length - 1, inner = Object.values(item.lines).filter(v => v < Math.max(p, q) && v > Math.min(p, q)), clear = t => Math.min(...inner.map(v => Math.abs(p + (q - p) * t - v)), depth), t = [0.5, 0.25, 0.7].reduce((best, next) => (clear(next) > clear(best) + 0.01 ? next : best)); return <g key={pair}><Line from={screen(x, p)} to={screen(x, q)} strokeWidth="4" className="stroke-foreground" data-gap /><Square at={screen(x, q)} a={TILT} b={TILT + 90} size={16} /><Label at={screen(x - 42, p + (q - p) * t)} size={28}>{asked && !right ? '?' : show(gap(item, pair))}</Label></g>; })}
          {Object.entries(item.lines).map(([name, v]) => <Label key={name} at={move(screen(245, v), TILT + 90, 24)} className={NAMES[name][2]}>{name}</Label>)}
        </svg>
        <label className="mt-4 flex flex-wrap items-center gap-2 text-lg font-bold">Απόσταση των {item.ask[0]} και {item.ask[1]}:<span className="flex items-center gap-2"><input type="text" inputMode="decimal" autoComplete="off" aria-label={`Απόσταση των ${item.ask[0]} και ${item.ask[1]} σε εκατοστά`} value={text} onChange={event => { setText(event.target.value); setChecked(false); }} className="h-11 w-24 rounded-lg border border-input bg-background px-3 text-center text-lg" />cm</span></label>
      </div>
      <Actions ready={text.trim() !== ''} onCheck={() => setChecked(true)} next="Άλλο ερώτημα" onNext={() => { setIndex((index + 1) % GAPS.length); setText(''); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>{item.why}</Verdict>
    </div>
  );
}

export function LineDistanceExplorer() {
  const [mode, setMode] = useState(0), Part = [NearMode, PlaceMode, GapMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο αποστάσεων</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Ψάξε το πιο σύντομο τμήμα ως μια ευθεία, τοποθέτησε σημεία και υπολόγισε αποστάσεις παράλληλων ευθειών.</p>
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
