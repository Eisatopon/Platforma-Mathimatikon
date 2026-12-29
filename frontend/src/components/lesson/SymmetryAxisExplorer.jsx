import { useState } from 'react';
import { Label, TONES, boardClass, violet } from './AdjacentAngleExplorer';
import { Choice } from './AnglesExplorer';
import { buttonClass, cardClass } from './FractionExplorer';
import { Line } from './LinePositionExplorer';
import { Actions, Verdict } from './LinesExplorer';
import { Slider } from './MeasureExplorer';
import { COUNTS, PAINT, SHAPES, SIDE, STARTS, STEP, TURN, axesOf, judgeCount, judgePaint, judgeTurn, key, mirror } from './symmetryAxisModel';

const MODES = ['Βρες έναν άξονα', 'Πόσους άξονες έχει;', 'Συμπλήρωσε το σχέδιο'];
const X = 230, Y = 170, at = ([x, y]) => [X + x, Y + y], corners = points => points.map(p => at(p).map(v => v.toFixed(1)).join()).join(' ');
const ray = (degrees, r) => { const t = (degrees * Math.PI) / 180; return [r * Math.cos(t), -r * Math.sin(t)]; };
/** Half the length of a line that ends just before the edge of the board. */
const span = degrees => { const [x, y] = ray(degrees, 1).map(Math.abs); return Math.min((X - 8) / Math.max(x, 0.001), (Y - 8) / Math.max(y, 0.001)); };
const Axis = ({ degrees, reach = span(degrees) }) => <Line from={at(ray(degrees, -reach))} to={at(ray(degrees, reach))} strokeWidth="5" className={TONES[1][1]} data-axis />;
/** The name sits beside the end of the line, on its right side as seen from the middle. */
const nameAt = degrees => { const [x, y] = ray(degrees, span(degrees) - 16), [u, v] = ray(degrees - 90, 22); return at([x + u, y + v]); };

function Board({ points, label, children }) {
  return (
    <svg viewBox={`0 0 ${2 * X} ${2 * Y}`} role="img" aria-label={label} className={boardClass}>
      <polygon points={corners(points)} strokeWidth="5" strokeLinejoin="round" className={`${TONES[0][0]} ${TONES[0][1]}`} data-shape />
      {children}
    </svg>
  );
}

/** What the pupil may take as given, so that nothing has to be judged by eye. */
const Name = ({ children }) => <p className="mb-3 text-base leading-relaxed" data-name><strong>Σχήμα:</strong> {children}.</p>;

function TurnMode() {
  const [index, setIndex] = useState(0), [turn, setTurn] = useState(STARTS), [checked, setChecked] = useState(false), item = TURN[index], degrees = turn * STEP, hint = checked ? judgeTurn(item, degrees) : null;
  const says = degrees === 0 ? 'οριζόντια' : degrees === 90 ? 'κατακόρυφη' : `πλάγια, ${degrees} μοίρες από την οριζόντια`;
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Στρίψε την ευθεία ε, ώστε <strong>{item.wish}</strong>. Με το «Έλεγξε» βλέπεις με μοβ γραμμή το συμμετρικό του σχήματος ως προς την ε.</p>
      <div className={cardClass}>
        <Name>{item.name}</Name>
        <Board points={item.points} label={`Σχήμα: ${item.name}. Η ευθεία ε περνά από τη μέση του και είναι ${says}`}>
          {checked && <polygon points={corners(item.points.map(p => mirror(degrees, p)))} strokeWidth="4" strokeDasharray="10 8" strokeLinejoin="round" className={`fill-violet-500/20 ${violet[0]}`} data-image />}
          <Axis degrees={degrees} /><Label at={nameAt(degrees)} className={TONES[1][2]} size={24}>ε</Label>
        </Board>
        <p className="mt-4 text-base font-bold">Στροφή της ε</p>
        <Slider label="Στροφή της ευθείας ε" step={`${STEP} μοίρες`} says={says} value={turn} min={0} max={180 / STEP - 1} onChange={v => { setTurn(v); setChecked(false); }} />
      </div>
      <Actions ready onCheck={() => setChecked(true)} next="Άλλο σχήμα" onNext={() => { setIndex((index + 1) % TURN.length); setTurn(STARTS); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>{item.found}</Verdict>
    </div>
  );
}

function CountMode() {
  const [index, setIndex] = useState(0), [answer, setAnswer] = useState(null), [checked, setChecked] = useState(false), item = SHAPES[index], hint = checked ? judgeCount(item, answer) : null;
  return (
    <div className="space-y-5">
      <p className="text-lg font-bold leading-relaxed">Πόσους άξονες συμμετρίας έχει το σχήμα;</p>
      <div className={cardClass}>
        <Name>{item.name}</Name>
        <Board points={item.points} label={item.name}>{checked && hint === null && axesOf(item.points).map(d => <Axis key={d} degrees={d} />)}</Board>
      </div>
      <Choice label="Πλήθος αξόνων" options={COUNTS} value={answer} onChange={id => { setAnswer(id); setChecked(false); }} />
      <Actions ready={answer !== null} onCheck={() => setChecked(true)} next="Επόμενο σχήμα" onNext={() => { setIndex((index + 1) % SHAPES.length); setAnswer(null); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>{item.found}</Verdict>
    </div>
  );
}

const EDGE = 30, CELL = 40, END = EDGE + SIDE * CELL, MID = (EDGE + END) / 2;
const LINES = { upright: { ends: [[MID, 4], [MID, END + EDGE - 4]], name: [MID + 18, 16], says: 'κατακόρυφη στη μέση' }, level: { ends: [[4, MID], [END + EDGE - 4, MID]], name: [END + 18, MID - 27], says: 'οριζόντια στη μέση' }, slanted: { ends: [[8, 8], [END + 22, END + 22]], name: [36, 16], says: 'πλάγια, από την πάνω αριστερή ως την κάτω δεξιά γωνία' } };
function PaintMode() {
  const [index, setIndex] = useState(0), [painted, setPainted] = useState([]), [checked, setChecked] = useState(false), item = PAINT[index], hint = checked ? judgePaint(item, painted) : null, both = item.axes.length > 1, given = item.given.map(key);
  const toggle = k => { setPainted(painted.includes(k) ? painted.filter(v => v !== k) : [...painted, k]); setChecked(false); };
  const names = ['ε', 'ζ'];
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Πάτησε στα τετραγωνάκια για να τα βάψεις. Βάψε <strong>όσο γίνεται λιγότερα</strong>, ώστε {both ? 'η ε και η ζ να είναι και οι δύο άξονες' : 'η ε να είναι άξονας'} συμμετρίας του σχεδίου.</p>
      <div className={cardClass}>
        <svg viewBox={`0 0 ${END + EDGE} ${END + EDGE}`} role="group" aria-label={`Σχέδιο με ${SIDE} επί ${SIDE} τετραγωνάκια. ${item.axes.map((axis, i) => `Η ${names[i]} είναι ${LINES[axis].says}`).join('. ')}. Βαμμένα από την αρχή: ${item.given.map(([r, c]) => `γραμμή ${r + 1} στήλη ${c + 1}`).join(', ')}`} className={boardClass}>
          {Array.from({ length: SIDE * SIDE }, (_, i) => {
            const r = Math.floor(i / SIDE), c = i % SIDE, k = key([r, c]), fixed = given.includes(k), on = fixed || painted.includes(k);
            const press = fixed ? {} : { tabIndex: 0, onClick: () => toggle(k), onKeyDown: e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(k); } } };
            return <rect key={k} x={EDGE + c * CELL} y={EDGE + r * CELL} width={CELL} height={CELL} role="checkbox" aria-checked={on} aria-disabled={fixed || undefined} aria-label={`Γραμμή ${r + 1}, στήλη ${c + 1}`} data-cell={k} strokeWidth="1.5" className={`stroke-foreground/40 ${fixed ? 'fill-teal-600 dark:fill-teal-400' : on ? 'fill-violet-500' : 'fill-background'} ${fixed ? '' : 'cursor-pointer focus-visible:outline focus-visible:outline-4 focus-visible:outline-orange-500'}`} {...press} />;
          })}
          {item.axes.map((axis, i) => <g key={axis} className="pointer-events-none"><Line from={LINES[axis].ends[0]} to={LINES[axis].ends[1]} strokeWidth="5" className={TONES[1][1]} data-axis /><Label at={LINES[axis].name} className={TONES[1][2]} size={24}>{names[i]}</Label></g>)}
        </svg>
      </div>
      <Actions ready={painted.length > 0} onCheck={() => setChecked(true)} next="Άλλο σχέδιο" onNext={() => { setIndex((index + 1) % PAINT.length); setPainted([]); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>{both ? 'Κάθε τετραγωνάκι έχει το συμμετρικό του και ως προς τους δύο άξονες.' : 'Κάθε τετραγωνάκι έχει το συμμετρικό του ως προς την ε.'}</Verdict>
    </div>
  );
}

export function SymmetryAxisExplorer() {
  const [mode, setMode] = useState(0), Part = [TurnMode, CountMode, PaintMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο αξόνων συμμετρίας</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Στρίψε μια ευθεία ώσπου να γίνει άξονας, μέτρησε τους άξονες ενός σχήματος και συμπλήρωσε ένα σχέδιο.</p>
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
