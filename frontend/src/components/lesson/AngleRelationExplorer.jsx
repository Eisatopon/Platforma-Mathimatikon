import { useState } from 'react';
import { Label, Side, TONES, Wedge, arc, boardClass, violet } from './AdjacentAngleExplorer';
import { Choice } from './AnglesExplorer';
import { buttonClass, cardClass } from './FractionExplorer';
import { Actions, Verdict } from './LinesExplorer';
import { Slider } from './MeasureExplorer';
import { move } from './adjacentAngleModel';
import { FIND, PAIRS, RELATIONS, STEP, TURNS, explainPair, explainTurn, judgeFind, judgePair, judgeTurn } from './angleRelationModel';

const MODES = ['Ζευγάρια γωνιών', 'Στρίψε την ευθεία', 'Βρες τη γωνία'];
const Vertex = ({ at }) => <circle cx={at[0]} cy={at[1]} r="8" className="fill-foreground" />;

function PairMode() {
  const [index, setIndex] = useState(0), [answer, setAnswer] = useState(null), [checked, setChecked] = useState(false), pair = PAIRS[index], hint = answer && judgePair(pair, answer);
  const apart = pair[0].at[0] !== pair[1].at[0];
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed"><strong>Τι σχέση έχουν οι δύο γωνίες;</strong> Αποφάσισε από τα μέτρα και όχι από το πώς φαίνεται το σχήμα.</p>
      <div className={cardClass}>
        <svg viewBox="0 0 600 390" role="img" aria-label={`Δύο γωνίες, ${pair[0].size} μοιρών και ${pair[1].size} μοιρών, ${apart ? 'σε διαφορετικά σημεία' : 'η μία δίπλα στην άλλη'}`} className={boardClass}>
          {pair.map((angle, i) => <Wedge key={i} {...angle} r={apart ? 170 : [250, 220][i]} tone={i} name={`${angle.size}°`} nameAt={apart ? 112 : 140} />)}
          {pair.map(({ at }, i) => <Vertex key={i} at={at} />)}
        </svg>
      </div>
      <Choice label="Απάντηση" options={RELATIONS} value={answer} onChange={id => { setAnswer(id); setChecked(false); }} />
      <Actions ready={answer !== null} onCheck={() => setChecked(true)} next="Άλλο ζευγάρι" onNext={() => { setIndex((index + 1) % PAIRS.length); setAnswer(null); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>{explainPair(index)}</Verdict>
    </div>
  );
}

const O = [300, 225], AT = 10;
/** A small arc with its colour; the inside has the same colour. */
const Mark = ({ at, from, size, look, r = 70 }) => <g data-mark={size}><path d={`${arc(at, r, from, size)}L${at}Z`} className={look[0]} /><path d={arc(at, r, from, size)} fill="none" strokeWidth="5" className={look[1]} /></g>;
const Rays = ({ at, rays, r }) => Object.entries(rays).map(([name, angle]) => <g key={name}><Side at={at} angle={angle} r={r} stroke="currentColor" /><Label at={move(at, angle, r + 24)}>{name}</Label></g>);

function TurnMode() {
  const [index, setIndex] = useState(0), [v, setV] = useState(TURNS[0].start), [checked, setChecked] = useState(false), item = TURNS[index], hint = checked ? judgeTurn(item, v) : null, right = checked && hint === null;
  const angles = [[AT, v], [AT + v, 180 - v], [AT + 180, v], [AT + 180 + v, 180 - v]].slice(0, right ? 4 : 1);
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Οι ευθείες AK και BM τέμνονται στο O. Στρίψε την ευθεία BM, ώστε <strong>{item.goal}</strong>. Το σχήμα δείχνει μόνο το μέτρο της AOB. Τα άλλα τα υπολογίζεις εσύ.</p>
      <div className={cardClass}>
        <svg viewBox="0 0 600 450" role="img" aria-label={`Δύο ευθείες AK και BM που τέμνονται στο O. Η γωνία AOB είναι ${v} μοίρες${right ? ` και η BOK ${180 - v} μοίρες` : ''}`} className={boardClass}>
          {angles.map(([from, size], i) => <Mark key={i} at={O} from={from} size={size} look={TONES[i % 2]} />)}
          <Rays at={O} rays={{ A: AT, B: AT + v, K: AT + 180, M: AT + 180 + v }} r={178} />
          {angles.map(([from, size], i) => <Label key={i} at={move(O, from + size / 2, size < 30 ? 135 : 108)} className={TONES[i % 2][2]} size={28}>{size}°</Label>)}
          <Vertex at={O} />
          <Label at={move(O, v < 90 ? AT + 270 + v / 2 : AT + 180 + v / 2, 36)} size={26}>O</Label>
        </svg>
        <Slider label="Στρίψιμο της ευθείας BM" step="5 μοίρες" says={`Η γωνία AOB είναι ${v} μοίρες`} value={v / STEP} min={2} max={180 / STEP - 2} onChange={next => { setV(next * STEP); setChecked(false); }} />
      </div>
      <Actions ready onCheck={() => setChecked(true)} next="Άλλο ερώτημα" onNext={() => { const next = (index + 1) % TURNS.length; setIndex(next); setV(TURNS[next].start); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>{explainTurn(item, v)}</Verdict>
    </div>
  );
}

function FindMode() {
  const [index, setIndex] = useState(0), [text, setText] = useState(''), [checked, setChecked] = useState(false), item = FIND[index], hint = checked ? judgeFind(item, text) : null, right = checked && hint === null, half = item.square !== undefined;
  const at = half ? [230, 310] : O, r = half ? 235 : 178, [from, size] = item.ask, corner = half && [move(at, item.square, 34), move(at, item.square + 45, 34 * Math.SQRT2), move(at, item.square + 90, 34)];
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">{item.text} <strong>Πόσες μοίρες είναι η γωνία με το ερωτηματικό;</strong></p>
      <div className={cardClass}>
        <svg viewBox={`0 0 600 ${half ? 370 : 450}`} role="img" aria-label={`Ημιευθείες με αρχή το O, με τη σειρά: ${Object.keys(item.rays).map(name => `O${name}`).join(', ')}. ${item.known.map(([start, n]) => `Η γωνία ${nameOf(item, start, n)} είναι ${n} μοίρες. `).join('')}Η γωνία ${nameOf(item, from, size)} ${right ? `είναι ${size} μοίρες` : 'είναι άγνωστη'}`} className={boardClass}>
          {item.known.map(([start, n], i) => <Mark key={start} at={at} from={start} size={n} look={TONES[i]} r={80} />)}
          <Mark at={at} from={from} size={size} look={['fill-violet-500/25', violet[0]]} r={80} />
          {corner && <path d={`M${corner[0]}L${corner[1]}L${corner[2]}`} fill="none" stroke="currentColor" strokeWidth="4" data-square />}
          <Rays at={at} rays={item.rays} r={r} />
          {item.known.map(([start, n], i) => <Label key={start} at={move(at, start + n / 2, 124)} className={TONES[i][2]} size={28}>{n}°</Label>)}
          <Label at={move(at, from + size / 2, 118)} className={violet[1]}>{right ? `${size}°` : '?'}</Label>
          <Vertex at={at} />
          <Label at={half ? [at[0], at[1] + 36] : move(at, item.o, 36)} size={26}>O</Label>
        </svg>
      </div>
      <label className="flex flex-wrap items-center gap-2 text-lg font-bold">Άγνωστη γωνία =<input type="text" inputMode="numeric" aria-label="Μέτρο της άγνωστης γωνίας σε μοίρες" value={text} onChange={event => { setText(event.target.value); setChecked(false); }} className="h-11 w-24 rounded-lg border border-input bg-background px-3 text-center text-lg" />°</label>
      <Actions ready={text.trim() !== ''} onCheck={() => setChecked(true)} next="Άλλο σχήμα" onNext={() => { setIndex((index + 1) % FIND.length); setText(''); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>{item.why}</Verdict>
    </div>
  );
}
/** The name of the angle between two of the drawn rays. */
export const nameOf = ({ rays }, from, size) => { const ray = angle => Object.keys(rays).find(name => rays[name] === angle % 360); return `${ray(from)}O${ray(from + size)}`; };

export function AngleRelationExplorer() {
  const [mode, setMode] = useState(0), Part = [PairMode, TurnMode, FindMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο σχέσεων γωνιών</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Εξέτασε ζευγάρια γωνιών, στρίψε μια ευθεία και βρες άγνωστες γωνίες χωρίς μοιρογνωμόνιο.</p>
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
