import { useState } from 'react';
import { Label, TONES, boardClass, violet } from './AdjacentAngleExplorer';
import { Choice } from './AnglesExplorer';
import { buttonClass, cardClass } from './FractionExplorer';
import { Actions, Verdict } from './LinesExplorer';
import { Slider } from './MeasureExplorer';
import { move } from './adjacentAngleModel';
import { ANSWERS, FACTS, FAR, HALF, MOVES, POSITIONS, SLIDES, TURN, TURNS, UNIT, ZOOM, along, judgeFact, judgeFar, judgeMove, meeting, position, reveals } from './linePositionModel';

const MODES = ['Δες πιο μακριά', 'Φέρε την παράλληλη', 'Τι συμπεραίνω;'];
export const Line = ({ from, to, ...rest }) => <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} strokeLinecap="round" {...rest} />;
/** The small square of a right angle between the directions a and b of the screen. */
export const Square = ({ at, a, b, size = 24 }) => { const p = move(at, a, size), q = move(p, b, size), r = move(at, b, size); return <path d={`M${p}L${q}L${r}`} fill="none" strokeWidth="4" strokeLinejoin="round" className="stroke-foreground" data-square />; };
const FARAWAY = 900;

function FarMode() {
  const [index, setIndex] = useState(0), [zoom, setZoom] = useState(1), [answer, setAnswer] = useState(null), [checked, setChecked] = useState(false), item = FAR[index], hint = answer && judgeFar(item, answer, zoom), right = checked && hint === null;
  const [W, H] = HALF, screen = ([x, y]) => [W + x / zoom, H - y / zoom], at = meeting(...item.lines), a = item.lines[0].a, foot = meeting({ a: a + 90, p: item.lines[0].p }, item.lines[1]);
  const check = () => { if (judgeFar(item, answer, zoom) === null) setZoom(at ? Math.max(zoom, reveals(item)) : 1); setChecked(true); };
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Οι ευθείες ε και ζ συνεχίζονται έξω από το σχέδιο. Κοίταξε πιο μακριά και απάντησε: <strong>τέμνονται ή είναι παράλληλες;</strong></p>
      <div className={cardClass}>
        <p className="mb-3 text-base" data-zoom={zoom}>{zoom === 1 ? 'Βλέπεις το αρχικό σχέδιο.' : `Βλέπεις ${zoom} φορές πιο μακριά. Το διακεκομμένο πλαίσιο είναι το αρχικό σχέδιο.`}</p>
        <svg viewBox={`0 0 ${2 * W} ${2 * H}`} role="img" aria-label={`Δύο ευθείες ε και ζ. ${at && zoom >= reveals(item) ? 'Στο σχέδιο φαίνεται ένα κοινό σημείο' : 'Στο σχέδιο δεν φαίνεται κοινό σημείο'}`} className={boardClass}>
          {zoom > 1 && <rect x={W - W / zoom} y={H - H / zoom} width={(2 * W) / zoom} height={(2 * H) / zoom} fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="8 7" opacity="0.6" />}
          {right && !at && <><Line from={move(screen(item.lines[0].p), a + 90, -FARAWAY)} to={move(screen(item.lines[0].p), a + 90, FARAWAY)} strokeWidth="4" strokeDasharray="12 10" className={violet[0]} data-common />{[item.lines[0].p, foot].map((p, i) => <Square key={i} at={screen(p)} a={a} b={a + 90} />)}</>}
          {item.lines.map(({ a: angle, p }, i) => <Line key={i} from={move(screen(p), angle, -FARAWAY)} to={move(screen(p), angle, FARAWAY)} strokeWidth="6" className={TONES[i][1]} />)}
          {item.lines.map(({ a: angle, p }, i) => { const other = item.lines[1 - i].p, up = Math.sign((p[1] - other[1]) * Math.cos((angle * Math.PI) / 180) - (p[0] - other[0]) * Math.sin((angle * Math.PI) / 180)); return <Label key={i} at={move(move(screen(p), angle, item.tag * 160), angle + 90 * up, 28)} className={TONES[i][2]}>{'εζ'[i]}</Label>; })}
          {right && at && <circle cx={screen(at)[0]} cy={screen(at)[1]} r="10" className="fill-violet-700 stroke-background dark:fill-violet-400" strokeWidth="3" data-meeting />}
        </svg>
        <Slider label="Πόσο μακριά βλέπω" step="ένα βήμα" says={zoom === 1 ? 'Αρχικό σχέδιο' : `${zoom} φορές πιο μακριά`} value={zoom} min={1} max={ZOOM} onChange={next => { setZoom(next); setChecked(false); }} />
      </div>
      <Choice label="Απάντηση" options={POSITIONS} value={answer} onChange={id => { setAnswer(id); setChecked(false); }} />
      <Actions ready={answer !== null} onCheck={check} next="Άλλο ζευγάρι" onNext={() => { setIndex((index + 1) % FAR.length); setZoom(1); setAnswer(null); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>{position(item) === 'cross' ? 'Στο αρχικό σχέδιο δεν φαινόταν κοινό σημείο. Πιο μακριά όμως οι ευθείες τέμνονται.' : 'Το μάτι δεν φτάνει, για να είμαι σίγουρος. Η διακεκομμένη ευθεία όμως είναι κάθετη και στην ε και στη ζ, άρα είναι παράλληλες.'}</Verdict>
    </div>
  );
}

const LEGS = [190, 130], RULER = [250, 44];
function MoveMode() {
  const [index, setIndex] = useState(0), [place, setPlace] = useState(MOVES[0].start), [checked, setChecked] = useState(false), item = MOVES[index], { direction, base } = item, hint = checked ? judgeMove(item, place) : null, right = checked && hint === null;
  const change = next => { setPlace({ ...place, ...next }); setChecked(false); }, a = direction + place.turn * TURN, b = a + 90, at = move(base, b, place.slide * UNIT), M = move(move(base, direction + 90, item.height * UNIT), direction, item.reach), top = move(base, direction + 90, item.height * UNIT);
  const inner = move(move(at, a, 32), b, 30), hole = [inner, move(inner, a, 78), move(inner, b, 53)], ends = [-RULER[0], RULER[0]].map(r => move(base, b, r)), left = item.height - place.slide;
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Στρίψε τον γνώμονα, ώστε η μία πλευρά της ορθής γωνίας του να είναι πάνω στην ε. Μετά μετακίνησέ τον κατά μήκος του χάρακα, <strong>για να σχεδιάσεις την παράλληλη στην ε από το M</strong>.</p>
      <div className={cardClass}>
        <svg viewBox="0 0 600 420" role="img" aria-label={`Μια πλάγια ευθεία ε, ένα σημείο M έξω από αυτήν, ένας χάρακας και ένας γνώμονας που ακουμπά στον χάρακα${right ? '. Από το M περνά η ευθεία ζ, παράλληλη στην ε' : ''}`} className={boardClass}>
          <path d={`M${ends[0]}L${ends[1]}L${move(ends[1], a, -RULER[1])}L${move(ends[0], a, -RULER[1])}Z`} className="fill-amber-200/80 stroke-amber-700 dark:fill-amber-900/60 dark:stroke-amber-300" strokeWidth="3" data-ruler />
          <path d={`M${at}L${move(at, a, LEGS[0])}L${move(at, b, LEGS[1])}ZM${hole.join('L')}Z`} fillRule="evenodd" className="fill-teal-200/70 stroke-teal-700 dark:fill-teal-800/60 dark:stroke-teal-300" strokeWidth="3" strokeLinejoin="round" data-set-square />
          <Square at={at} a={a} b={b} size={18} />
          <Line from={move(base, direction, -FARAWAY)} to={move(base, direction, FARAWAY)} strokeWidth="6" className={TONES[1][1]} />
          <Label at={move(move(base, direction, 300), direction - 90 * Math.sign(item.height), 28)} className={TONES[1][2]}>ε</Label>
          {right && <><Line from={move(top, direction, -FARAWAY)} to={move(top, direction, FARAWAY)} strokeWidth="6" className={violet[0]} data-parallel /><Label at={move(move(top, direction, 260), direction + 90 * Math.sign(item.height), 26)} className={violet[1]}>ζ</Label></>}
          <circle cx={M[0]} cy={M[1]} r="9" className="fill-foreground stroke-background" strokeWidth="2" /><Label at={move(M, direction - 90, 28)}>M</Label>
        </svg>
        <p className="mt-4 text-base font-bold">Στρίψε τον γνώμονα μαζί με τον χάρακα</p>
        <Slider label="Στρίψιμο του γνώμονα" step="5 μοίρες" says={place.turn === 0 ? 'Η πλευρά του γνώμονα έχει την ίδια κατεύθυνση με την ε' : `Η πλευρά του γνώμονα σχηματίζει γωνία ${Math.abs(place.turn * TURN)} μοιρών με την ε`} value={-place.turn + 0} min={-TURNS} max={TURNS} onChange={next => change({ turn: next === 0 ? 0 : -next })} />
        <p className="mt-4 text-base font-bold">Μετακίνησε τον γνώμονα κατά μήκος του χάρακα</p>
        <Slider label="Μετακίνηση του γνώμονα" step="1 βήμα" says={place.turn !== 0 ? 'Ο γνώμονας δεν είναι ακόμη στη σωστή κατεύθυνση. Διόρθωσε πρώτα το στρίψιμο' : left === 0 ? 'Η πλευρά του γνώμονα είναι στο ύψος του M' : `Για να φτάσει στο ύψος του M, ο γνώμονας χρειάζεται ${Math.abs(left)} ${Math.abs(left) === 1 ? 'βήμα' : 'βήματα'} ${left > 0 ? 'προς τα πάνω' : 'προς τα κάτω'}`} value={place.slide} min={-SLIDES} max={SLIDES} onChange={next => change({ slide: next })} />
      </div>
      <Actions ready onCheck={() => setChecked(true)} next="Άλλο σημείο" onNext={() => { const next = (index + 1) % MOVES.length; setIndex(next); setPlace(MOVES[next].start); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>Ο χάρακας είναι κάθετος και στην ε και στη ζ, άρα ε ∥ ζ. Άλλη παράλληλη στην ε από το M δεν υπάρχει.</Verdict>
    </div>
  );
}

const COLOURS = { ε: TONES[0], ζ: TONES[1], η: ['', ...violet] }, TILT = 8, MID = [300, 160];
function Drawing({ lines, marks, label, reach }) {
  const screen = p => { const r = Math.hypot(...p), t = (Math.atan2(p[1], p[0]) * 180) / Math.PI; return move(MID, t + TILT, r); };
  return (
    <svg viewBox="0 0 600 320" role="img" aria-label={label} className={boardClass}>
      {Object.entries(lines).map(([name, { a, p }]) => <Line key={name} from={move(screen(p), a + TILT, -FARAWAY)} to={move(screen(p), a + TILT, FARAWAY)} strokeWidth="6" className={COLOURS[name][1]} />)}
      {marks.map(([p, q]) => { const at = meeting(lines[p], lines[q]); return <Square key={p + q} at={screen(at)} a={TILT} b={TILT + 90} />; })}
      {Object.entries(lines).map(([name, { a, p }]) => <Label key={name} at={screen(along(along(p, a, a === 0 ? 235 : reach), a - 90, 28))} className={COLOURS[name][2]}>{name}</Label>)}
    </svg>
  );
}
function FactMode() {
  const [index, setIndex] = useState(0), [answer, setAnswer] = useState(null), [checked, setChecked] = useState(false), item = FACTS[index], hint = answer && judgeFact(item, answer), right = checked && hint === null;
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">Οι ευθείες ε, ζ και η είναι διαφορετικές και βρίσκονται στο ίδιο επίπεδο. Κάνε πρώτα ένα πρόχειρο σχήμα στο τετράδιο.</p>
      <div className={`${cardClass} space-y-3`}>
        <p className="text-lg"><strong>Ξέρω ότι:</strong> {item.data}.</p>
        <p className="text-lg"><strong>Τι ισχύει σίγουρα για τις {item.ask[0]} και {item.ask[1]};</strong></p>
        {right && <div className={item.drawings.length > 1 ? 'grid gap-3 sm:grid-cols-2' : ''}>{item.drawings.map((lines, i) => <Drawing key={i} lines={lines} marks={item.marks} reach={item.drawings.length > 1 ? -105 : 112} label={`${item.drawings.length > 1 ? `Σχήμα ${i + 1}: οι` : 'Οι'} ευθείες ε, ζ και η`} />)}</div>}
      </div>
      <Choice label="Απάντηση" options={ANSWERS} value={answer} onChange={id => { setAnswer(id); setChecked(false); }} />
      <Actions ready={answer !== null} onCheck={() => setChecked(true)} next="Άλλο ερώτημα" onNext={() => { setIndex((index + 1) % FACTS.length); setAnswer(null); setChecked(false); }} />
      <Verdict checked={checked} hint={hint}>{item.why}</Verdict>
    </div>
  );
}

export function LinePositionExplorer() {
  const [mode, setMode] = useState(0), Part = [FarMode, MoveMode, FactMode][mode];
  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο θέσεων ευθειών</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Κοίταξε έξω από το σχέδιο, σχεδίασε παράλληλες με χάρακα και γνώμονα και βγάλε συμπεράσματα.</p>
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
