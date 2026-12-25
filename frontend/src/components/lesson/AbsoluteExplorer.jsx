import { useState } from 'react';
import { Eq, Frac, buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { rightClass } from './PointsExplorer';
import { EDGE, INTEGERS, PAIRS, PLACES, RULES, explain, judgePlace, judgeSet, relation } from './absoluteModel';
import { write } from './rationalModel';

const MODES = ['Βρες τη θέση', 'Σύγκρινε', 'Βρες όλους τους ακέραιους'];
const UNIT = 40, MID = EDGE * UNIT + 30, WIDTH = 2 * MID, X = n => MID + n * UNIT;
const Wrong = ({ children }) => <p className={mistakeClass}><strong>Όχι ακόμη.</strong> {children}</p>;
const Actions = ({ onCheck, ready = true, onNext, next }) => (
  <div className="flex flex-wrap gap-2">
    {onCheck && <button type="button" disabled={!ready} className={`${buttonClass(true)} disabled:opacity-50`} onClick={onCheck}>Έλεγξε</button>}
    <button type="button" className={buttonClass(false)} onClick={onNext}>{next}</button>
  </div>
);

/** The axis from −6 to 6 with marks at `points`; `reach` draws the distance of a mark from 0. */
function Axis({ points = [], hollow, reach = [], onPick, label }) {
  const pick = event => { const box = event.currentTarget.getBoundingClientRect(); onPick(((event.clientX - box.left) * WIDTH / box.width - MID) / UNIT); };
  return (
    <svg viewBox={`0 0 ${WIDTH} 96`} role="img" aria-label={label} onClick={onPick ? pick : undefined} className={`mx-auto block w-full max-w-xl text-foreground ${onPick ? 'cursor-crosshair' : ''}`}>
      <g stroke="currentColor" strokeWidth="2.5"><line x1="4" y1="42" x2={WIDTH - 14} y2="42" />{INTEGERS.map(n => <line key={n} x1={X(n)} x2={X(n)} y1={n ? 33 : 27} y2={n ? 51 : 57} />)}</g>
      <path d={`M${WIDTH - 2} 42l-13 -6v12z`} fill="currentColor" />
      {reach.map(n => <line key={n} className={n < 0 ? 'stroke-orange-600' : 'stroke-violet-600 dark:stroke-violet-400'} strokeWidth="6" x1={X(0)} x2={X(n)} y1="42" y2="42" />)}
      <g fill="currentColor" fontSize="18" fontWeight="600" textAnchor="middle">{INTEGERS.map(n => <text key={n} x={X(n)} y="80" fontWeight={n ? 600 : 800}>{write(n)}</text>)}</g>
      {points.map(n => <circle key={n} cx={X(n)} cy="42" r="8.5" className={n === hollow ? 'fill-white stroke-teal-700' : 'fill-teal-700 stroke-white'} strokeWidth={n === hollow ? 4 : 2} />)}
    </svg>
  );
}

function PlaceMode() {
  const [index, setIndex] = useState(0), [at, setAt] = useState(0), [checked, setChecked] = useState(false), { say, math, q } = PLACES[index], verdict = judgePlace(q, at), right = checked && verdict === 'right';
  const move = to => { setAt(Math.min(EDGE, Math.max(-EDGE, Math.round(2 * to) / 2)) + 0); setChecked(false); };
  const help = { start: 'Το σημάδι είναι ακόμη στο 0. Μετακίνησέ το.', side: 'Η απόσταση από το 0 είναι σωστή, αλλά είσαι στην άλλη πλευρά. Σκέψου αν ο αριθμός είναι θετικός ή αρνητικός.', distance: 'Βρες πρώτα πόσες μονάδες απέχει ο αριθμός από το 0 και μετά σε ποια πλευρά είναι.' }[verdict];
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Βάλε το σημάδι {say} <Eq>{math}</Eq>. Πάτησε πάνω στον άξονα ή χρησιμοποίησε τα κουμπιά.</p>
      <div className={cardClass}>
        <Axis points={right ? [q, -q] : [at]} hollow={right ? -q : undefined} reach={right ? [q, -q] : []} onPick={move} label={`Άξονας από το −6 ως το 6. Το σημάδι είναι στο ${write(at)}`} />
        <div className="mx-auto mt-3 grid max-w-xl grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Μετακίνηση του σημαδιού">
          {[['1 αριστερά', -1], ['1 δεξιά', 1], ['0,5 αριστερά', -0.5], ['0,5 δεξιά', 0.5]].map(([label, step]) => <button type="button" key={label} className={buttonClass(false)} onClick={() => move(at + step)}>{label}</button>)}
        </div>
      </div>
      <Actions onCheck={() => setChecked(true)} onNext={() => { setIndex((index + 1) % PLACES.length); move(0); }} next="Άλλος αριθμός" />
      <div role="status" aria-live="polite">
        {checked && (right
          ? <p className={rightClass}><strong>Σωστά.</strong> Είναι ο αριθμός <Eq>{write(q)}</Eq>. Ο άδειος κύκλος δείχνει τον αντίθετό του, τον <Eq>{write(-q)}</Eq>. Απέχουν το ίδιο από το 0: <Eq>|{write(q)}| = |{write(-q)}| = {write(Math.abs(q))}</Eq>.</p>
          : <Wrong>{help}</Wrong>)}
      </div>
    </div>
  );
}

const Num = ({ item }) => (item.frac ? <>−<Frac n={item.frac[0]} d={item.frac[1]} /></> : item.text);
function CompareMode() {
  const [index, setIndex] = useState(0), [choice, setChoice] = useState(null), pair = PAIRS[index], { a, b } = pair, sign = relation(a.v, b.v), right = choice === sign, wrongAbs = choice && !right && choice === relation(Math.abs(a.v), Math.abs(b.v));
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Ποιο σύμβολο ταιριάζει ανάμεσα στους δύο αριθμούς;</p>
      <div className={cardClass}><p className="flex items-center justify-center gap-5 text-3xl font-black"><span><Num item={a} /></span><span className="grid h-14 w-14 place-items-center rounded-xl border-2 border-dashed border-teal-600">{choice || '?'}</span><span><Num item={b} /></span></p></div>
      <div className="grid max-w-sm grid-cols-3 gap-2" role="group" aria-label="Σύμβολο">{[['<', 'μικρότερο'], ['=', 'ίσο'], ['>', 'μεγαλύτερο']].map(([value, name]) => <button type="button" key={value} aria-label={name} aria-pressed={choice === value} className={`${buttonClass(choice === value)} text-2xl`} onClick={() => setChoice(value)}>{value}</button>)}</div>
      <Actions onNext={() => { setIndex((index + 1) % PAIRS.length); setChoice(null); }} next="Άλλο ζευγάρι" />
      <div role="status" aria-live="polite">
        {choice && (right
          ? <div className="space-y-4"><p className={rightClass}><strong>Σωστά.</strong> {explain(pair)}</p><div className={cardClass}><Axis points={a.v === b.v ? [a.v] : [a.v, b.v]} label={`Στον άξονα οι αριθμοί ${write(a.v)} και ${write(b.v)}`} /></div></div>
          : <Wrong>{sign === '=' ? 'Βρες πρώτα με ποιον αριθμό είναι ίση η απόλυτη τιμή.' : wrongAbs ? 'Αυτό ισχύει για τις απόλυτες τιμές τους, όχι για τους αριθμούς. Ποιος είναι πιο δεξιά στον άξονα;' : 'Σκέψου πού βρίσκεται κάθε αριθμός στον άξονα. Μεγαλύτερος είναι ο πιο δεξιός.'}</Wrong>)}
      </div>
    </div>
  );
}

function SetMode() {
  const [index, setIndex] = useState(0), [chosen, setChosen] = useState([]), [checked, setChecked] = useState(false), rule = RULES[index], verdict = judgeSet(rule, chosen);
  const toggle = n => { setChosen(chosen.includes(n) ? chosen.filter(x => x !== n) : [...chosen, n].sort((a, b) => a - b)); setChecked(false); };
  const missing = { left: 'Λείπει κάτι αριστερά από το 0.', right: 'Λείπει κάτι δεξιά από το 0.', zero: 'Έλεγξε και το 0.', both: 'Λείπουν και άλλοι αριθμοί.' }[verdict.side];
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Διάλεξε όλους τους ακέραιους από το −6 ως το 6 που ταιριάζουν:</p>
      <div className={cardClass}>
        <p className="mb-3 text-center text-3xl font-black">{rule.math}</p>
        <Axis points={chosen} label={chosen.length ? `Στον άξονα έχεις διαλέξει: ${chosen.map(write).join(', ')}` : 'Άξονας από το −6 ως το 6'} />
        <div className="mx-auto mt-3 flex max-w-xl flex-wrap justify-center gap-2" role="group" aria-label="Ακέραιοι">{INTEGERS.map(n => <button type="button" key={n} aria-pressed={chosen.includes(n)} className={`${buttonClass(chosen.includes(n))} min-w-12`} onClick={() => toggle(n)}>{write(n)}</button>)}</div>
      </div>
      <Actions onCheck={() => setChecked(true)} ready={chosen.length > 0} onNext={() => { setIndex((index + 1) % RULES.length); setChosen([]); setChecked(false); }} next="Άλλη σχέση" />
      <div role="status" aria-live="polite">
        {checked && chosen.length > 0 && (verdict.kind === 'right'
          ? <p className={rightClass}><strong>Σωστά.</strong> {chosen.length === 1 ? `Από το −6 ως το 6 ταιριάζει μόνο ο ${write(chosen[0])}.` : `Από το −6 ως το 6 ταιριάζουν ${chosen.length} αριθμοί: ${chosen.map(write).join(', ')}.`}</p>
          : <Wrong>{verdict.kind === 'extra' ? `Βάλε το ${write(verdict.extra)} στη θέση του x. Είναι σωστή η σχέση;` : `Οι αριθμοί που διάλεξες ταιριάζουν, αλλά δεν τους βρήκες όλους. ${missing}`}</Wrong>)}
      </div>
    </div>
  );
}

export function AbsoluteExplorer() {
  const [mode, setMode] = useState(0), Part = [PlaceMode, CompareMode, SetMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο απόλυτης τιμής</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Βρες αντίθετους αριθμούς και απόλυτες τιμές στον άξονα, σύγκρινε ρητούς και βρες όλους τους ακέραιους που ταιριάζουν σε μια σχέση.</p>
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
