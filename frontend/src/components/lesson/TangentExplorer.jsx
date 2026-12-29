import { useState } from 'react';
import { Label, TONES, boardClass, violet } from './AdjacentAngleExplorer';
import { Choice } from './AnglesExplorer';
import { buttonClass, cardClass } from './FractionExplorer';
import { Line, Square } from './LinePositionExplorer';
import { Actions, Verdict } from './LinesExplorer';
import { Slider } from './MeasureExplorer';
import { move } from './adjacentAngleModel';
import { FACTS, FARTHEST, FIRST, GAP, HIGHEST, KINDS, MAKE, SLIDE, START, WIDEST, cm, explainMake, explainSlide, judgeFact, judgeMake, judgeSlide, kind, show } from './tangentModel';

const MODES = ['Μετακίνησε την ευθεία', 'Τι θέση έχει;', 'Φτιάξε τον κύκλο'];
const units = text => text.replace(/(\d) cm/g, '$1\u00a0cm');
const Dot = ({ at }) => <circle cx={at[0]} cy={at[1]} r="8" className="fill-foreground stroke-background" strokeWidth="2" />;
const Ring = ({ at, r }) => <circle cx={at[0]} cy={at[1]} r={r} fill="none" strokeWidth="6" className={TONES[0][1]} data-circle />;

const CM = 38, CENTRE = [190, 215], TILT = 12;
function SlideMode() {
  const [index, setIndex] = useState(0), [halves, setHalves] = useState(START), [checked, setChecked] = useState(false), item = SLIDE[index], d = halves / 2, hint = checked ? judgeSlide(item, d) : null, { r } = item;
  const H = move(CENTRE, TILT, d * CM), up = TILT + 90, half = d < r ? Math.sqrt(r * r - d * d) : null, ends = half === null ? [] : [half, -half].map(v => move(H, up, v * CM)), solved = checked && hint === null;
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">{item.before && `${item.before} `}Μετακίνησε την ευθεία ε, ώστε <strong>{units(item.wish)}</strong>.</p>
      <div className={cardClass}>
        <p className="mb-3 text-lg font-bold leading-relaxed tabular-nums" data-reading>Ακτίνα: {cm(r)} · {d ? 'Απόσταση OH' : 'Απόσταση του O από την ε'}: {cm(d)}{half !== null && index === 3 ? ` · Χορδή: ${2 * half === Math.round(2 * half) ? '' : 'περίπου '}${cm(2 * half)}` : ''}</p>
        <svg viewBox="0 0 600 430" role="img" aria-label={`Κύκλος με κέντρο O και ακτίνα ${show(r)} cm. Η ευθεία ε απέχει ${show(d)} cm από το O`} className={boardClass}>
          <Ring at={CENTRE} r={r * CM} />
          <Line from={move(H, up, 700)} to={move(H, up, -700)} strokeWidth="6" className={TONES[1][1]} />
          {half !== null && index === 3 && <Line from={ends[0]} to={ends[1]} strokeWidth="9" className={violet[0]} />}
          {d > 0 && <><Line from={CENTRE} to={H} strokeWidth="4" strokeDasharray="10 9" className="stroke-foreground" /><Square at={H} a={TILT + 180} b={up} size={18} /></>}
          {solved && (half === null ? kind(d, r) === 'touch' && <circle cx={H[0]} cy={H[1]} r="15" fill="none" strokeWidth="5" className={violet[0]} data-common /> : ends.map(p => <circle key={p.join()} cx={p[0]} cy={p[1]} r="11" className={`${violet[1]} stroke-background`} strokeWidth="2" data-common />))}
          <Dot at={CENTRE} /><Label at={move(CENTRE, 205, 32)}>O</Label>
          {d > 0 && <><Dot at={H} /><Label at={d > 1.5 ? move(H, TILT + 222, 34) : move(H, TILT - 32, 36)}>H</Label></>}
          <Label at={move(move(H, up, -(392 - H[1]) / Math.cos((TILT * Math.PI) / 180)), TILT, 28)} className={TONES[1][2]}>ε</Label>
        </svg>
        <p className="mt-4 text-base font-bold">Απόσταση της ε από το O</p>
        <Slider label="Απόσταση της ευθείας από το κέντρο" step="μισό εκατοστό" says={`${show(d)} cm`} value={halves} min={0} max={FARTHEST} onChange={next => { setHalves(next); setChecked(false); }} />
      </div>
      <Actions ready onCheck={() => setChecked(true)} next="Άλλο ερώτημα" onNext={() => { setIndex((index + 1) % SLIDE.length); setHalves(START); setChecked(false); }} />
      <Verdict checked={checked} hint={hint && units(hint)}>{units(explainSlide(item, d))}</Verdict>
    </div>
  );
}

const MIDDLE = [270, 215], R = 130;
function FactMode() {
  const [index, setIndex] = useState(0), [answer, setAnswer] = useState(null), [checked, setChecked] = useState(false), item = FACTS[index], hint = checked ? judgeFact(item, answer) : null, solved = checked && hint === null;
  const [name, far] = item.point || [], along = name ? Math.sqrt(Math.max(0, far * far - item.lines[0] ** 2)) : 0, P = name && move(move(MIDDLE, 0, item.lines[0] * R), 90, along * R), B = name === 'A' && [P[0], 2 * MIDDLE[1] - P[1]], showsA = !name && item.fact.includes('OA');
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed" data-fact>{units(item.fact)} <strong>Τι θέση έχει η ευθεία ε ως προς τον κύκλο;</strong></p>
      <Choice label="Θέση της ευθείας" options={KINDS} value={answer} onChange={id => { setAnswer(id); setChecked(false); }} />
      <Actions ready={answer !== null} onCheck={() => setChecked(true)} next="Άλλη ευθεία" onNext={() => { setIndex((index + 1) % FACTS.length); setAnswer(null); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>{units(item.why)}</Verdict>
      {solved && <div className={cardClass}>
        <svg viewBox="0 0 600 430" role="img" aria-label={item.lines.length > 1 ? 'Δύο δυνατές θέσεις της ευθείας: μία τέμνουσα και μία εφαπτομένη του κύκλου' : `Ο κύκλος και η ευθεία ε, που είναι ${KINDS[item.answer].toLowerCase()}`} className={boardClass}>
          <Ring at={MIDDLE} r={R} />
          {item.lines.map((d, i) => <g key={d} data-line><Line from={[MIDDLE[0] + d * R, -20]} to={[MIDDLE[0] + d * R, 450]} strokeWidth="6" strokeDasharray={i < item.lines.length - 1 ? '16 12' : undefined} className={TONES[1][1]} /><Square at={[MIDDLE[0] + d * R, MIDDLE[1]]} a={180} b={270} size={18} /></g>)}
          <Line from={MIDDLE} to={[MIDDLE[0] + item.lines[item.lines.length - 1] * R, MIDDLE[1]]} strokeWidth="4" className="stroke-foreground" />
          {P && <><Line from={MIDDLE} to={P} strokeWidth="4" strokeDasharray="10 9" className="stroke-foreground" /><Dot at={P} /><Label at={name === 'K' ? move(P, 155, 32) : move(P, 25, 34)}>{name}</Label></>}
          {B && <><Dot at={B} /><Label at={move(B, -25, 34)}>B</Label></>}
          {showsA && <><Dot at={[MIDDLE[0] + R, MIDDLE[1]]} /><Label at={[MIDDLE[0] + R + 28, MIDDLE[1]]}>A</Label></>}
          <Dot at={MIDDLE} /><Label at={move(MIDDLE, 200, 30)}>O</Label><Label at={[MIDDLE[0] + item.lines[item.lines.length - 1] * R + 28, 40]} className={TONES[1][2]}>ε</Label>
        </svg>
      </div>}
    </div>
  );
}

const SMALL = 26, FLOOR = 290;
function MakeMode() {
  const [index, setIndex] = useState(0), [place, setPlace] = useState(FIRST), [checked, setChecked] = useState(false), item = MAKE[index], [h, r] = place.map(v => v / 2), hint = checked ? judgeMake(item, h, r) : null, O = [300, FLOOR - h * SMALL];
  const change = next => { setPlace(next); setChecked(false); };
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Οι ευθείες ε και ζ είναι παράλληλες και απέχουν {cm(GAP)}. Φτιάξε έναν κύκλο με κέντρο το O, <strong>{units(item.wish.replace(/^να /, 'ώστε να '))}</strong>.</p>
      <div className={cardClass}>
        <svg viewBox="0 0 600 430" role="img" aria-label={`Δύο οριζόντιες παράλληλες, η ζ πάνω και η ε κάτω. Ανάμεσά τους το κέντρο O, σε απόσταση ${show(h)} cm από την ε, και κύκλος με ακτίνα ${show(r)} cm`} className={boardClass}>
          {[['ζ', FLOOR - GAP * SMALL, -26], ['ε', FLOOR, 28]].map(([name, y, off]) => <g key={name}><Line from={[-20, y]} to={[620, y]} strokeWidth="5" className={TONES[1][1]} /><Label at={[570, y + off]} className={TONES[1][2]}>{name}</Label></g>)}
          <Line from={[300, FLOOR]} to={[300, FLOOR - GAP * SMALL]} strokeWidth="3" strokeDasharray="8 8" className="stroke-foreground" />
          <Ring at={O} r={r * SMALL} /><Dot at={O} /><Label at={[O[0] - (r < 2 ? r * SMALL + 20 : 24), O[1]]} size={26}>O</Label>
        </svg>
        <p className="mt-4 text-base font-bold">Απόσταση του O από την ε: {cm(h)}</p>
        <Slider label="Απόσταση του κέντρου από την ευθεία ε" step="μισό εκατοστό" says={`${show(h)} cm`} value={place[0]} min={2} max={HIGHEST} onChange={next => change([next, place[1]])} />
        <p className="mt-4 text-base font-bold">Ακτίνα: {cm(r)}</p>
        <Slider label="Ακτίνα του κύκλου" step="μισό εκατοστό" says={`${show(r)} cm`} value={place[1]} min={2} max={WIDEST} onChange={next => change([place[0], next])} />
      </div>
      <Actions ready onCheck={() => setChecked(true)} next="Άλλο ερώτημα" onNext={() => { setIndex((index + 1) % MAKE.length); change(FIRST); }} />
      <Verdict checked={checked} hint={hint}>{explainMake(h, r)}</Verdict>
    </div>
  );
}

export function TangentExplorer() {
  const [mode, setMode] = useState(0), Part = [SlideMode, FactMode, MakeMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο ευθείας και κύκλου</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Μετακίνησε μια ευθεία, βρες τη θέση της από τα δεδομένα και φτιάξε κύκλους που εφάπτονται σε ευθείες.</p>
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
