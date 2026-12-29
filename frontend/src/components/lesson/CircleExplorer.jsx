import { useState } from 'react';
import { Label, TONES, boardClass, violet } from './AdjacentAngleExplorer';
import { buttonClass, cardClass } from './FractionExplorer';
import { Line } from './LinePositionExplorer';
import { Actions, Verdict } from './LinesExplorer';
import { Slider } from './MeasureExplorer';
import { move } from './adjacentAngleModel';
import { COLLECT, COUNTS, DIRECTIONS, FAR, KINDS, LARGEST, NAME, NEEDED, START, TURN, TWO, common, describe, explainTwo, fits, judgeCollect, judgeName, judgeTwo, place, same, show } from './circleModel';

const MODES = ['Μάζεψε σημεία', 'Βρες τι είναι', 'Δύο αποστάσεις'];
const units = text => text.replace(/(\d) cm/g, '$1\u00a0cm').replace(/(\d) \+ (\d) = (\d)/g, '$1\u00a0+\u00a0$2\u00a0=\u00a0$3');
const Dot = ({ at, r = 9, className = 'fill-foreground stroke-background', ...rest }) => <circle cx={at[0]} cy={at[1]} r={r} className={className} strokeWidth="2" {...rest} />;
const Ring = ({ at, r, className, ...rest }) => <circle cx={at[0]} cy={at[1]} r={r} fill="none" strokeWidth="6" className={className} {...rest} />;
const CENTRE = [300, 215];

const CM = 33;
function CollectMode() {
  const [index, setIndex] = useState(0), [turns, setTurns] = useState(START[0]), [halves, setHalves] = useState(START[1]), [kept, setKept] = useState([]), [checked, setChecked] = useState(false);
  const item = COLLECT[index], { least, most } = item, hint = checked ? judgeCollect(item, kept) : null, right = checked && hint === null, now = [turns, halves], at = ([t, h]) => move(CENTRE, t * TURN, (h / 2) * CM), M = at(now), known = kept.some(p => same(p, now)), distance = show(halves / 2);
  const change = next => { setKept(next); setChecked(false); };
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Μετακίνησε το M και κράτησε τουλάχιστον {NEEDED} διαφορετικά σημεία που <strong>{units(item.wish)}</strong>. Τι σχήμα θα βγει, αν κρατήσεις όλα τα σημεία που ταιριάζουν;</p>
      <div className={cardClass}>
        <p className="mb-3 text-lg font-bold tabular-nums" data-reading>{halves === 0 ? 'Το M βρίσκεται πάνω στο O. ' : ''}OM = {distance}{'\u00a0'}cm</p>
        <svg viewBox="0 0 600 430" role="img" aria-label={`Το σημείο O, το σημείο M σε απόσταση ${distance} cm και ${kept.length} σημεία που κράτησες${right ? '. Φαίνεται και το σχήμα που σχηματίζουν όλα τα σημεία' : ''}`} className={boardClass}>
          {right && least !== most && <circle cx={CENTRE[0]} cy={CENTRE[1]} r={((least + most) / 2) * CM} fill="none" strokeWidth={(most - least) * CM} className="stroke-violet-500/25" data-region />}
          {right && [least, most].filter((r, i, all) => r > 0 && all.indexOf(r) === i).map(r => <Ring key={r} at={CENTRE} r={r * CM} className={violet[0]} data-circle />)}
          <Line from={CENTRE} to={M} strokeWidth="3" strokeDasharray="8 9" className="stroke-foreground" />
          <Dot at={CENTRE} />{halves > 0 && <Label at={move(CENTRE, turns * TURN + 180, 30)}>O</Label>}
          {kept.map(p => {
            const [x, y] = at(p), wrong = checked && !fits(item, p);
            return <g key={p.join()} data-kept><Dot at={[x, y]} r={p[1] === 0 ? 14 : 10} className={wrong ? 'fill-orange-600 stroke-foreground' : 'fill-teal-700 stroke-background dark:fill-teal-400'} />{wrong && <path d={`M${x - 17} ${y - 17}L${x + 17} ${y + 17}M${x - 17} ${y + 17}L${x + 17} ${y - 17}`} strokeWidth="5" className="stroke-foreground" data-wrong />}</g>;
          })}
          <circle cx={M[0]} cy={M[1]} r="12" fill="none" strokeWidth="5" className="stroke-foreground" /><Label at={move(M, turns * TURN + 90, 36)}>M</Label>
        </svg>
        <p className="mt-4 text-base font-bold">Απόσταση από το O</p>
        <Slider label="Απόσταση του M από το O" step="μισό εκατοστό" says={`${distance} cm`} value={halves} min={0} max={FAR} onChange={setHalves} />
        <p className="mt-4 text-base font-bold">Γύρω από το O: {turns * TURN}°</p>
        <Slider label="Κατεύθυνση του M γύρω από το O" step="15 μοίρες" says={`${turns * TURN} μοίρες`} value={turns} min={0} max={DIRECTIONS - 1} onChange={setTurns} />
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button type="button" className={buttonClass(!known)} onClick={() => change(known ? kept.filter(p => !same(p, now)) : [...kept, now])}>{known ? 'Σβήσε αυτό το σημείο' : 'Κράτησε το σημείο'}</button>
          <button type="button" disabled={kept.length === 0} className={`${buttonClass(false)} disabled:opacity-50`} onClick={() => change(kept.slice(0, -1))}>Σβήσε το τελευταίο</button>
          <span className="text-base font-bold" aria-live="polite" data-count>Σημεία: {kept.length}</span>
        </div>
      </div>
      <Actions ready={kept.length > 0} onCheck={() => setChecked(true)} next="Άλλο ερώτημα" onNext={() => { setIndex((index + 1) % COLLECT.length); setTurns(START[0]); setHalves(START[1]); change([]); }} />
      <Verdict checked={checked} hint={hint && units(hint)}>{units(item.found)}</Verdict>
    </div>
  );
}

const RADIUS = 150;
function NameMode() {
  const [index, setIndex] = useState(0), [answer, setAnswer] = useState(null), [checked, setChecked] = useState(false), item = NAME[index], hint = checked ? judgeName(item, answer) : null;
  const [P, Q] = item.ends.map(end => place(CENTRE, RADIUS, end)), [first, second] = item.names, out = (end, other) => (end[0] === 0 ? move(CENTRE, other[1] + 180, 30) : place(CENTRE, RADIUS, [end[0] + 0.2, end[1]]));
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Το O είναι το κέντρο του κύκλου. <strong>Τι είναι το τμήμα {item.names};</strong></p>
      <div className={cardClass}>
        <svg viewBox="0 0 600 430" role="img" aria-label={describe(item)} className={boardClass}>
          <Ring at={CENTRE} r={RADIUS} className={TONES[0][1]} />
          <Line from={P} to={Q} strokeWidth="6" className={TONES[1][1]} data-segment />
          <Dot at={CENTRE} />{first !== 'O' && <Label at={move(CENTRE, (item.ends[0][1] + item.ends[1][1]) / 2 + 180, 32)}>O</Label>}
          <Dot at={P} /><Label at={out(item.ends[0], item.ends[1])}>{first}</Label><Dot at={Q} /><Label at={out(item.ends[1], item.ends[0])}>{second}</Label>
        </svg>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={`Τι είναι το τμήμα ${item.names}`}>
          {KINDS.map((kind, i) => <button type="button" key={kind} aria-pressed={answer === i} className={buttonClass(answer === i)} onClick={() => { setAnswer(i); setChecked(false); }}>{kind}</button>)}
        </div>
      </div>
      <Actions ready={answer !== null} onCheck={() => setChecked(true)} next="Άλλο τμήμα" onNext={() => { setIndex((index + 1) % NAME.length); setAnswer(null); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>{item.why}</Verdict>
    </div>
  );
}

const SCALE = 27;
function TwoMode() {
  const [index, setIndex] = useState(0), [radii, setRadii] = useState([1, 1]), [answer, setAnswer] = useState(null), [checked, setChecked] = useState(false), item = TWO[index], { AB, want } = item, hint = checked ? judgeTwo(item, radii, answer) : null, right = checked && hint === null;
  const at = ([x, y]) => [300 + (x - AB / 2) * SCALE, CENTRE[1] - y * SCALE], A = at([0, 0]), B = at([AB, 0]), points = right ? common(AB, radii) : [];
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Είναι AB = {AB}{'\u00a0'}cm. Άλλαξε τις ακτίνες των δύο κύκλων. <strong>Πόσα σημεία απέχουν {want[0]}{'\u00a0'}cm από το A και {want[1]}{'\u00a0'}cm από το B;</strong></p>
      <div className={cardClass}>
        <svg viewBox="0 0 600 430" role="img" aria-label={`Κύκλος με κέντρο το A και ακτίνα ${radii[0]} cm, κύκλος με κέντρο το B και ακτίνα ${radii[1]} cm. Τα κέντρα απέχουν ${AB} cm`} className={boardClass}>
          <Line from={A} to={B} strokeWidth="4" className="stroke-foreground" />
          <Ring at={A} r={radii[0] * SCALE} className={TONES[0][1]} /><Ring at={B} r={radii[1] * SCALE} className={TONES[1][1]} />
          {points.map(p => <g key={p[1]}><Line from={A} to={at(p)} strokeWidth="4" className={violet[0]} /><Line from={B} to={at(p)} strokeWidth="4" className={violet[0]} /></g>)}
          {points.map((p, i) => <g key={p[1]} data-common><Dot at={at(p)} r={10} className={`${violet[1]} stroke-background`} /><Label at={at(points.length === 1 ? [p[0] + 0.3, 2.3] : [p[0], p[1] + (i ? -1.3 : 1.3)])} className={violet[1]}>{'KM'[i]}</Label></g>)}
          <Dot at={A} /><Label at={[A[0], A[1] + 41]} className={TONES[0][2]}>A</Label><Dot at={B} /><Label at={[B[0], B[1] + 41]} className={TONES[1][2]}>B</Label>
        </svg>
        {['A', 'B'].map((name, i) => <div key={name}><p className="mt-4 text-base font-bold">Κύκλος με κέντρο το {name}: ακτίνα {radii[i]}{'\u00a0'}cm</p><Slider label={`Ακτίνα του κύκλου με κέντρο το ${name}`} step="1 cm" says={`${radii[i]} cm`} value={radii[i]} min={1} max={LARGEST} onChange={next => { setRadii(radii.map((r, j) => (j === i ? next : r))); setChecked(false); }} /></div>)}
        <p className="mt-4 text-base font-bold">Πόσα σημεία υπάρχουν;</p>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Πλήθος σημείων">
          {COUNTS.map((name, i) => <button type="button" key={name} aria-pressed={answer === i} className={buttonClass(answer === i)} onClick={() => { setAnswer(i); setChecked(false); }}>{name}</button>)}
        </div>
      </div>
      <Actions ready={answer !== null} onCheck={() => setChecked(true)} next="Άλλο ερώτημα" onNext={() => { setIndex((index + 1) % TWO.length); setRadii([1, 1]); setAnswer(null); setChecked(false); }} />
      <Verdict checked={checked} hint={hint && units(hint)}>{units(explainTwo(item))}</Verdict>
    </div>
  );
}

export function CircleExplorer() {
  const [mode, setMode] = useState(0), Part = [CollectMode, NameMode, TwoMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο κύκλου</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Μάζεψε σημεία με την απόσταση που σου ζητούν, αναγνώρισε τα στοιχεία του κύκλου και βρες σημεία με δύο κύκλους.</p>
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
