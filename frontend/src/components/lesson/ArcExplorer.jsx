import { useState } from 'react';
import { Label, TONES, arc, boardClass, violet } from './AdjacentAngleExplorer';
import { buttonClass, cardClass } from './FractionExplorer';
import { Line } from './LinePositionExplorer';
import { Actions, Verdict } from './LinesExplorer';
import { Slider } from './MeasureExplorer';
import { move } from './adjacentAngleModel';
import { FEWEST, LEAST, MAKE, MANY, MOST, PARTS, READ, START, STEP, choices, convex, explainMake, explainParts, explainRead, isCentral, judgeMake, judgeParts, judgeRead, sight, total } from './arcModel';

const MODES = ['Φτιάξε το τόξο', 'Ποιο είναι το μέτρο;', 'Ίσα μέρη'];
const O = [300, 215], R = 140;
const Dot = ({ at }) => <circle cx={at[0]} cy={at[1]} r="9" className="fill-foreground stroke-background" strokeWidth="2" />;
const Arc = ({ from, size, r = R, ...rest }) => <path d={arc(O, r, from, size)} fill="none" strokeWidth="9" {...rest} />;

function MakeMode() {
  const [index, setIndex] = useState(0), [turns, setTurns] = useState(START), [checked, setChecked] = useState(false), item = MAKE[index], size = turns * STEP, hint = checked ? judgeMake(item, size) : null, small = convex(size), A = move(O, 0, R), B = move(O, size, R);
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Μετακίνησε το B πάνω στον κύκλο, ώστε <strong>{item.wish}</strong>.</p>
      <div className={cardClass}>
        <p className="mb-3 text-lg font-bold tabular-nums" data-reading>{size === 180 ? 'Ευθεία' : 'Κυρτή'} γωνία AOB = {small}°</p>
        <svg viewBox="0 0 600 430" role="img" aria-label={`Κύκλος με κέντρο το O και δύο σημεία του, το A και το B. Το τόξο 1 είναι ${size === 180 ? 'ίσο με το' : size < 180 ? 'μικρότερο από το' : 'μεγαλύτερο από το'} τόξο 2`} className={boardClass}>
          <Arc from={0} size={size} className={TONES[0][1]} /><Arc from={size} size={360 - size} className={TONES[1][1]} strokeDasharray="22 7" />
          <Line from={O} to={A} strokeWidth="4" className="stroke-foreground" /><Line from={O} to={B} strokeWidth="4" className="stroke-foreground" />
          <Arc from={size <= 180 ? 0 : size} size={small} r={42} strokeWidth="4" className={violet[0]} />
          <Label at={move(O, size / 2, R + 58)} className={TONES[0][2]}>1</Label><Label at={move(O, size / 2 + 180, R + 58)} className={TONES[1][2]}>2</Label>
          <Dot at={O} /><Label at={move(O, (size <= 180 ? size / 2 : size / 2 + 180) + 180, 30)}>O</Label>
          <Dot at={A} /><Label at={move(O, 0, R + 28)}>A</Label><Dot at={B} /><Label at={move(O, size, R + 28)}>B</Label>
        </svg>
        <p className="mt-4 text-base font-bold">Θέση του B</p>
        <Slider label="Θέση του B πάνω στον κύκλο" step="5 μοίρες" says={`${size === 180 ? 'Ευθεία' : 'Κυρτή'} γωνία AOB ${small} μοίρες, τόξο 1 ${size < 180 ? 'μικρό' : size > 180 ? 'μεγάλο' : 'ημικύκλιο'}`} value={turns} min={LEAST} max={MOST} onChange={next => { setTurns(next); setChecked(false); }} />
      </div>
      <Actions ready onCheck={() => setChecked(true)} next="Άλλο ερώτημα" onNext={() => { setIndex((index + 1) % MAKE.length); setTurns(START); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>{explainMake(item)}</Verdict>
    </div>
  );
}

function ReadMode() {
  const [index, setIndex] = useState(0), [answer, setAnswer] = useState(null), [checked, setChecked] = useState(false), item = READ[index], hint = checked ? judgeRead(item, answer) : null, central = isCentral(item);
  const V = move(O, item.vertex[1], item.vertex[0] * R), [P, Q] = item.points.map(p => move(O, p, R)), first = sight(item, item.points[item.reflex ? 1 : 0]), middle = first + item.size / 2, inner = item.points[0] + (item.points[1] - item.points[0]) / 2;
  const where = central ? 'στο κέντρο O' : item.vertex[0] === 1 ? 'πάνω στον κύκλο' : 'μέσα στον κύκλο, αλλά όχι στο κέντρο O';
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Το O είναι το κέντρο του κύκλου και η σημειωμένη γωνία είναι {item.size}°. <strong>Πόσες μοίρες είναι το χοντρό πορτοκαλί τόξο;</strong> Αν η γωνία δεν είναι επίκεντρη, διάλεξε την τελευταία απάντηση.</p>
      <div className={cardClass}>
        <svg viewBox="0 0 600 430" role="img" aria-label={`Κύκλος με κέντρο το O. Η κορυφή της γωνίας είναι ${where}. Η σημειωμένη γωνία είναι ${item.size} μοιρών. Πορτοκαλί είναι το τόξο που βρίσκεται ${central && item.arc[1] !== item.size ? 'έξω από ' : 'μέσα σ'}τη σημειωμένη γωνία`} className={boardClass}>
          <circle cx={O[0]} cy={O[1]} r={R} fill="none" strokeWidth="5" className="stroke-muted-foreground" />
          <Arc from={item.arc[0]} size={item.arc[1]} strokeWidth="13" className={TONES[1][1]} data-arc />
          <path d={arc(V, 40, first, item.size)} fill="none" strokeWidth="5" className={violet[0]} />
          <Line from={V} to={P} strokeWidth="4" className="stroke-foreground" /><Line from={V} to={Q} strokeWidth="4" className="stroke-foreground" />
          <Label at={move(V, middle, item.tag || 74)} className={violet[1]}>{item.size}°</Label>
          <Dot at={O} /><Label at={central ? move(O, middle + 180, 32) : move(O, item.vertex[1] + 90, 30)}>O</Label>{!central && <><Dot at={V} /><Label at={move(V, inner + 180, 30)}>K</Label></>}
          <Dot at={P} /><Label at={move(O, item.points[0], R + 30)}>A</Label><Dot at={Q} /><Label at={move(O, item.points[1], R + 30)}>B</Label>
        </svg>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Μέτρο του πορτοκαλί τόξου">
          {choices(item).map(choice => <button type="button" key={choice} aria-pressed={answer === choice} className={buttonClass(answer === choice)} onClick={() => { setAnswer(choice); setChecked(false); }}>{choice}</button>)}
        </div>
      </div>
      <Actions ready={answer !== null} onCheck={() => setChecked(true)} next="Άλλο σχήμα" onNext={() => { setIndex((index + 1) % READ.length); setAnswer(null); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>{explainRead(item)}</Verdict>
    </div>
  );
}

function PartsMode() {
  const [index, setIndex] = useState(0), [n, setN] = useState(4), [k, setK] = useState(1), [checked, setChecked] = useState(false), want = PARTS[index], hint = checked ? judgeParts(want, n, k) : null;
  const parts = [...Array(n)].map((_, i) => (360 * i) / n);
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Χώρισε τον κύκλο σε ίσα τόξα και χρωμάτισε μερικά, ώστε <strong>το χρωματισμένο τόξο να είναι {want}°</strong>.</p>
      <div className={cardClass}>
        <svg viewBox="0 0 600 430" role="img" aria-label={`Κύκλος χωρισμένος σε ${n} ίσα τόξα. ${k === 1 ? 'Χρωματισμένο είναι ένα' : `Χρωματισμένα είναι ${k}`}`} className={boardClass}>
          <circle cx={O[0]} cy={O[1]} r={R + 30} fill="none" strokeWidth="5" className="stroke-muted-foreground" />
          <Arc from={0} size={total(n, k)} r={R + 30} strokeWidth="17" className={TONES[1][1]} data-coloured />
          {parts.map((angle, i) => <Line key={angle} from={O} to={move(O, angle, R + 30)} strokeWidth={i === 0 || i === k ? 5 : 2} className="stroke-foreground" data-cut />)}
          {parts.map(angle => <circle key={angle} cx={move(O, angle, R + 30)[0]} cy={move(O, angle, R + 30)[1]} r="7" className="fill-foreground" />)}
          <Dot at={O} />
        </svg>
        <p className="mt-4 text-base font-bold">Ίσα μέρη: {n}</p>
        <Slider label="Σε πόσα ίσα τόξα χωρίζεται ο κύκλος" step="ένα" says={`${n} ίσα τόξα`} value={n} min={FEWEST} max={MANY} onChange={next => { setN(next); setK(Math.min(k, next - 1)); setChecked(false); }} />
        <p className="mt-4 text-base font-bold">Χρωματισμένα μέρη: {k}</p>
        <Slider label="Πόσα τόξα είναι χρωματισμένα" step="ένα" says={`${k} από τα ${n}`} value={k} min={1} max={n - 1} onChange={next => { setK(next); setChecked(false); }} />
      </div>
      <Actions ready onCheck={() => setChecked(true)} next="Άλλο ερώτημα" onNext={() => { setIndex((index + 1) % PARTS.length); setN(4); setK(1); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>{explainParts(n, k)}</Verdict>
    </div>
  );
}

export function ArcExplorer() {
  const [mode, setMode] = useState(0), Part = [MakeMode, ReadMode, PartsMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο τόξων</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Φτιάξε τόξα με το μέτρο που σου ζητούν, βρες πόσες μοίρες είναι ένα τόξο και χώρισε τον κύκλο σε ίσα μέρη.</p>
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
