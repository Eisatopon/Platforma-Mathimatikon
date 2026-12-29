import { useState } from 'react';
import { Choice } from './AnglesExplorer';
import { buttonClass, cardClass } from './FractionExplorer';
import { Actions, Verdict } from './LinesExplorer';
import { Slider } from './MeasureExplorer';
import { CHECKS, NAMES, PLACE, REASONS, SAYS, STEP, UNKNOWN, explainPlace, explainUnknown, judgeCheck, judgePlace, judgeUnknown, move, position, reason, result, unknown } from './adjacentAngleModel';

const MODES = ['Είναι εφεξής;', 'Άθροισμα και διαφορά', 'Βρες την άγνωστη'];
export const boardClass = 'mx-auto block w-full max-w-xl overflow-hidden rounded-lg bg-background text-foreground';
export const TONES = [['fill-teal-500/25', 'stroke-teal-700 dark:stroke-teal-400', 'fill-teal-800 dark:fill-teal-300'], ['fill-orange-500/30', 'stroke-orange-600', 'fill-orange-700 dark:fill-orange-400']];
export const violet = ['stroke-violet-600 dark:stroke-violet-400', 'fill-violet-700 dark:fill-violet-400'];
export const Label = ({ at, children, className = 'fill-foreground', size = 30 }) => <text x={at[0]} y={at[1] + size * 0.36} textAnchor="middle" fontSize={size} fontWeight="800" className={`${className} stroke-background`} strokeWidth="7" strokeLinejoin="round" paintOrder="stroke">{children}</text>;
/** The arc of an angle, in pieces smaller than half a turn. */
export function arc(at, r, from, size) {
  const steps = Math.ceil(size / 90), points = [...Array(steps + 1)].map((_, i) => move(at, from + (size * i) / steps, r));
  return `M${points[0]}${points.slice(1).map(p => `A${r} ${r} 0 0 0 ${p}`).join('')}`;
}
export const Side = ({ at, angle, r, ...rest }) => { const to = move(at, angle, r); return <line x1={at[0]} y1={at[1]} x2={to[0]} y2={to[1]} strokeWidth="6" strokeLinecap="round" {...rest} />; };
/** A coloured angle: its inside up to the distance r, its two sides and its number. */
export function Wedge({ at, from, size, r, tone, name, nameAt, tag = [from + size / 2, nameAt] }) {
  const [fill, stroke, text] = TONES[tone], path = arc(at, r - 14, from, size);
  return (
    <g data-wedge={tone + 1}>
      <path d={`${path}L${at}Z`} className={fill} />
      {[from, from + size].map(angle => <Side key={angle} at={at} angle={angle} r={r} className={stroke} />)}
      <Label at={move(at, ...tag)} className={text} size={34}>{name}</Label>
    </g>
  );
}

function CheckMode() {
  const [index, setIndex] = useState(0), [answer, setAnswer] = useState(null), [checked, setChecked] = useState(false), pair = CHECKS[index], kind = reason(pair), hint = answer && judgeCheck(pair, answer);
  const radius = pair[0].from < 0 ? [205, 175] : [270, 230];
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Έλεγξε με αυτή τη σειρά: κοινή κορυφή, κοινή πλευρά, κανένα κοινό εσωτερικό. <strong>Είναι εφεξής οι γωνίες 1 και 2;</strong> Αν όχι, διάλεξε την πρώτη προϋπόθεση που λείπει.</p>
      <div className={cardClass}>
        <svg viewBox="0 0 600 410" role="img" aria-label={`Δύο γωνίες. Η γωνία 1 είναι ${pair[0].size} μοιρών και η γωνία 2 είναι ${pair[1].size} μοιρών. ${{ yes: 'Βρίσκονται δίπλα δίπλα, από την ίδια κορυφή, και ακουμπούν σε μια πλευρά', vertex: 'Ξεκινούν από δύο διαφορετικά σημεία', side: 'Ξεκινούν από το ίδιο σημείο και οι τέσσερις πλευρές τους είναι διαφορετικές', over: 'Ξεκινούν από το ίδιο σημείο με μια κοινή πλευρά και η γωνία 2 βρίσκεται μέσα στη γωνία 1' }[kind]}`} className={boardClass}>
          {pair.map((angle, i) => <Wedge key={i} {...angle} r={radius[i]} tone={i} name={i + 1} nameAt={120} />)}
          {pair.map(({ at }, i) => <circle key={i} cx={at[0]} cy={at[1]} r="8" className="fill-foreground" />)}
        </svg>
      </div>
      <Choice label="Απάντηση" options={REASONS} value={answer} onChange={id => { setAnswer(id); setChecked(false); }} />
      <Actions ready={answer !== null} onCheck={() => setChecked(true)} next="Άλλο ζευγάρι" onNext={() => { setIndex((index + 1) % CHECKS.length); setAnswer(null); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>{SAYS[kind]}</Verdict>
    </div>
  );
}

const O = [300, 230];
function PlaceMode() {
  const [index, setIndex] = useState(0), [r, setR] = useState(PLACE[0].start), [checked, setChecked] = useState(false), item = PLACE[index], hint = checked ? judgePlace(item, r) : null, right = checked && hint === null, arcOf = result(item, r);
  const where = { adjacent: 'Οι γωνίες ακουμπούν σε μια πλευρά, χωρίς να σκεπάζονται', inside: 'Η γωνία 2 είναι μέσα στη γωνία 1 και έχουν κοινή πλευρά', over: 'Η γωνία 2 σκεπάζει μέρος της γωνίας 1', apart: 'Ανάμεσα στις γωνίες υπάρχει κενό' }[position(item, r)];
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Η γωνία 1 είναι {item.p}° και η γωνία 2 είναι {item.q}°. Στρίψε τη γωνία 2 γύρω από την κορυφή, ώστε <strong>{item.goal === 'sum' ? 'να φανεί το άθροισμα των δύο γωνιών' : 'να φανεί η διαφορά των δύο γωνιών'}</strong>.</p>
      <div className={cardClass}>
        <svg viewBox="0 0 600 460" role="img" aria-label={`Δύο γωνίες με κοινή κορυφή. ${where}`} className={boardClass}>
          <Wedge at={O} from={item.at} size={item.p} r={200} tone={0} name="1" nameAt={183} />
          <Wedge at={O} from={item.at + r} size={item.q} r={165} tone={1} name="2" nameAt={140} />
          {right && <><path d={arc(O, 52, arcOf.from, arcOf.size)} fill="none" strokeWidth="7" className={violet[0]} data-result={arcOf.size} /><Label at={move(O, arcOf.from + arcOf.size / 2, 90)} className={violet[1]}>{arcOf.size}°</Label></>}
          <circle cx={O[0]} cy={O[1]} r="8" className="fill-foreground" />
        </svg>
        <Slider label="Στρίψιμο της γωνίας 2" step="5 μοίρες" says={`Στρίψιμο ${r} μοίρες. ${where}`} value={r / STEP} min={0} max={360 / STEP - 1} onChange={next => { setR(next * STEP); setChecked(false); }} />
      </div>
      <Actions ready onCheck={() => setChecked(true)} next="Άλλο ερώτημα" onNext={() => { const next = (index + 1) % PLACE.length; setIndex(next); setR(PLACE[next].start); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>{explainPlace(item)}</Verdict>
    </div>
  );
}

function UnknownMode() {
  const [index, setIndex] = useState(0), [text, setText] = useState(''), [checked, setChecked] = useState(false), item = UNKNOWN[index], hint = checked ? judgeUnknown(item, text) : null, x = unknown(item), full = item.total === 360, at = full ? [300, 225] : [300, 330], side = full ? 175 : 245;
  const sizes = item.sizes.map(v => v ?? x), starts = sizes.map((_, i) => item.at + sizes.slice(0, i).reduce((n, v) => n + v, 0)), names = NAMES.slice(0, sizes.length + (full ? 0 : 1)), right = checked && hint === null;
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">{item.text} <strong>Πόσες μοίρες είναι {item.sizes.filter(v => v === null).length > 1 ? 'καθεμία από τις γωνίες' : 'η γωνία'} με το ερωτηματικό;</strong></p>
      <div className={cardClass}>
        <svg viewBox={`0 0 600 ${full ? 450 : 400}`} role="img" aria-label={`Διαδοχικές γωνίες με κορυφή το O: ${item.sizes.map(v => (v === null && !right ? 'άγνωστη' : `${v ?? x} μοίρες`)).join(', ')}`} className={boardClass}>
          {sizes.map((size, i) => <path key={i} d={`${arc(at, 95, starts[i], size)}L${at}Z`} className={item.sizes[i] === null ? 'fill-violet-500/25' : TONES[i % 2][0]} />)}
          {sizes.map((size, i) => <path key={`a${i}`} d={arc(at, 95, starts[i], size)} fill="none" strokeWidth="5" className={item.sizes[i] === null ? violet[0] : TONES[i % 2][1]} />)}
          {names.map((name, i) => { const angle = i < sizes.length ? starts[i] : item.at + item.total; return <g key={name}><Side at={at} angle={angle} r={side} stroke="currentColor" /><Label at={move(at, angle, side + 26)}>{name}</Label></g>; })}
          {sizes.map((size, i) => <Label key={`t${i}`} at={move(at, starts[i] + size / 2, 138)} className={item.sizes[i] === null ? violet[1] : 'fill-foreground'}>{item.sizes[i] === null ? (right ? `${x}°` : '?') : `${size}°`}</Label>)}
          <circle cx={at[0]} cy={at[1]} r="8" className="fill-foreground" />
          <Label at={full ? move(at, item.at - 48, 34) : [at[0], at[1] + 38]}>O</Label>
        </svg>
      </div>
      <label className="flex flex-wrap items-center gap-2 text-lg font-bold">Άγνωστη γωνία =<input type="text" inputMode="numeric" aria-label="Μέτρο της άγνωστης γωνίας σε μοίρες" value={text} onChange={event => { setText(event.target.value); setChecked(false); }} className="h-11 w-24 rounded-lg border border-input bg-background px-3 text-center text-lg" />°</label>
      <Actions ready={text.trim() !== ''} onCheck={() => setChecked(true)} next="Άλλο σχήμα" onNext={() => { setIndex((index + 1) % UNKNOWN.length); setText(''); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>{explainUnknown(item)}</Verdict>
    </div>
  );
}

export function AdjacentAngleExplorer() {
  const [mode, setMode] = useState(0), Part = [CheckMode, PlaceMode, UnknownMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο εφεξής γωνιών</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Εξέτασε αν δύο γωνίες είναι εφεξής, βάλε τη μία δίπλα στην άλλη και βρες άγνωστες γωνίες.</p>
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
