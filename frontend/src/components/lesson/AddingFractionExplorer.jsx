import { useState } from 'react';
import { combine, combineMixed } from './addingFractionModel';
import { Eq, Frac, Slider, blockClass, buttonClass, cardClass, mistakeClass } from './FractionExplorer';

const MODES = ['Ίδια μέρη', 'Διαφορετικά μέρη', 'Μεικτοί αριθμοί'];
const SIGN = { '+': '+', '-': '−' };
const KIND = {
  first: 'fill-orange-500 dark:fill-orange-400',
  second: 'fill-teal-600 dark:fill-teal-400',
  removed: 'fill-slate-200 dark:fill-slate-800',
  empty: 'fill-white dark:fill-slate-700',
};

// A natural number, a fraction or a mixed number, whichever fits.
const Num = ({ w = 0, n, d }) => (n === 0 ? <span className="font-bold tabular-nums">{w}</span> : <Frac whole={w} n={n} d={d} />);
const Final = ({ item }) => (item.isNatural ? <Num w={item.whole} n={0} /> : <Num n={item.numerator} d={item.denominator} />);

// One bar for every unit. `runs` lists [kind, pieces] in order; the rest of the last unit stays empty.
function Units({ den, runs, label, grid = false }) {
  const kinds = runs.flatMap(([kind, count]) => Array(count).fill(kind)), units = Math.max(1, Math.ceil(kinds.length / den));
  const fine = den > 40, width = 480 / den; // too many pieces: only the borders between the colours are drawn
  return (
    <div className={grid ? 'grid grid-cols-3 gap-2 sm:grid-cols-5' : 'space-y-2'} role="img" aria-label={label}>
      {Array.from({ length: units }, (_, u) => {
        const cells = Array.from({ length: den }, (_, i) => kinds[u * den + i] || 'empty'), pieces = [];
        cells.forEach((kind, i) => { if (fine && i && kind === cells[i - 1]) pieces[pieces.length - 1].count += 1; else pieces.push({ kind, at: i, count: 1 }); });
        return (
          <svg key={u} viewBox={`0 0 484 ${grid ? 164 : 60}`} className="block w-full" aria-hidden="true">
            {pieces.map(({ kind, at, count }) => {
              const x = 2 + at * width, w = count * width, h = grid ? 160 : 56;
              return <g key={at}>
                <rect data-kind={kind} data-count={count} x={x} y="2" width={w} height={h} strokeWidth={grid ? 6 : den > 15 ? 1.5 : 3} className={`stroke-slate-700 dark:stroke-slate-200 ${KIND[kind]}`} />
                {kind === 'removed' && <line x1={x} x2={x + w} y1={h + 2} y2="2" strokeWidth={grid ? 8 : den > 15 ? 2 : 4} className="stroke-rose-600 dark:stroke-rose-400" />}
              </g>;
            })}
          </svg>
        );
      })}
    </div>
  );
}

const Row = ({ n, d, runs, label }) => (
  <div className="flex items-start gap-3">
    <span className="w-10 shrink-0 text-center text-lg"><Frac n={n} d={d} /></span>
    <div className="min-w-0 flex-1"><Units den={d} runs={runs} label={label} /></div>
  </div>
);

const resultRuns = (op, first, second) => (op === '+' ? [['first', first], ['second', second]] : [['first', first - second], ['removed', second]]);
const resultLabel = (op, first, second, d) => (op === '+'
  ? `Κάθε λωρίδα έχει ${d} ίσα μέρη. Χρωματισμένα: ${first} από τον πρώτο αριθμό και ${second} από τον δεύτερο.`
  : `Κάθε λωρίδα έχει ${d} ίσα μέρη. Από τα ${first} χρωματισμένα διαγράφονται ${second} και μένουν ${first - second}.`);
const Legend = ({ op }) => <p className="text-sm text-muted-foreground">{op === '+' ? 'Πορτοκαλί: ο πρώτος αριθμός. Πράσινο: ο δεύτερος.' : 'Πορτοκαλί: ό,τι μένει. Διαγραμμένα: ό,τι αφαιρέσαμε.'}</p>;

function Impossible({ one, two, reason }) {
  return (
    <div className={blockClass}>
      <p className="text-xl font-black">Αυτή η αφαίρεση δεν γίνεται με τους αριθμούς που ξέρουμε ως τώρα.</p>
      <p>{reason} Το {one} είναι μικρότερο από το {two}. Δεν μπορούμε να αφαιρέσουμε περισσότερο από όσο έχουμε.</p>
      <p>Μεγάλωσε τον πρώτο αριθμό ή μίκρυνε τον δεύτερο.</p>
    </div>
  );
}

// Simplified and mixed form of the result, when they differ from what is already written.
function Forms({ n, d, result }) {
  if (n === 0) return <p>Δεν μένει τίποτα: <Eq><Frac n={0} d={d} /> = 0</Eq>.</p>;
  return <>
    {result.isNatural
      ? <p>Το αποτέλεσμα είναι φυσικός αριθμός: <Eq><Frac n={n} d={d} /> = {result.whole}</Eq>.</p>
      : result.divisor > 1 && <p><strong>Απλοποίηση με το {result.divisor}:</strong> <Eq><Frac n={n} d={d} /> = <Frac n={result.numerator} d={result.denominator} /></Eq>.</p>}
    {result.isMixed && <p><strong>Ως μεικτός:</strong> <Eq><Frac n={result.numerator} d={result.denominator} /> = <Frac whole={result.whole} n={result.rest} d={result.denominator} /></Eq>.</p>}
  </>;
}

function Mistake({ mistake, one, two }) {
  if (!mistake) return null;
  const { kind, numerator, denominator, than } = mistake;
  return (
    <p className={mistakeClass}><strong>Συχνό λάθος:</strong> <Frac n={numerator} d={denominator} />. {kind === 'zero'
      ? 'Εδώ αφαιρέσαμε και τους παρονομαστές και βγήκε παρονομαστής 0. Τέτοιο κλάσμα δεν υπάρχει. Το μέγεθος των μερών δεν αλλάζει.'
      : kind === 'both'
        ? 'Εδώ αφαιρέσαμε χωριστά αριθμητές και παρονομαστές. Τα μέρη όμως δεν έχουν ίδιο μέγεθος. Πρώτα τα κάνουμε ίδια.'
        : kind === 'equal'
          ? <>Εδώ προσθέσαμε και τους παρονομαστές. Βγήκε ίσο με το {one}, σαν να μην προσθέσαμε το {two}.</>
          : <>Εδώ προσθέσαμε και τους παρονομαστές. Βγήκε μικρότερο από το <Frac n={than[0]} d={than[1]} />. Ένα άθροισμα δεν γίνεται να είναι μικρότερο από έναν προσθετέο.</>}</p>
  );
}

function SameResult({ op, p, a, c }) {
  const item = combine(op, a, p, c, p), one = <Frac n={a} d={p} />, two = <Frac n={c} d={p} />;
  if (!item.possible) return <Impossible one={one} two={two} reason={<>Έχουμε {a} {a === 1 ? 'μέρος' : 'μέρη'} και θέλουμε να αφαιρέσουμε {c}.</>} />;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black"><Eq>{one} {SIGN[op]} {two} = <Frac n={item.numerator} d={p} /></Eq></p>
        <div className="max-w-xl"><Row n={item.numerator} d={p} runs={resultRuns(op, a, c)} label={resultLabel(op, a, c, p)} /></div>
        <Legend op={op} />
        <p>Όλα τα μέρη έχουν ίδιο μέγεθος: το καθένα είναι <Frac n={1} d={p} />. Άρα αρκεί να τα μετρήσουμε: <Eq>{a} {SIGN[op]} {c} = {item.numerator}</Eq>. Ο παρονομαστής μένει {p}.</p>
        <Forms n={item.numerator} d={p} result={item.result} />
      </div>
      <Mistake mistake={item.mistake} one={one} two={two} />
    </div>
  );
}

function DifferentResult({ op, a, b, c, d }) {
  const item = combine(op, a, b, c, d), { common, factors, numerators: [x, y], numerator } = item;
  const one = <Frac n={a} d={b} />, two = <Frac n={c} d={d} />;
  const convert = (n, den, factor, result) => (factor === 1 ? <>Το <Frac n={n} d={den} /> μένει όπως είναι.</> : <Eq><Frac n={n} d={den} /> = <Frac n={`${n}·${factor}`} d={`${den}·${factor}`} /> = <Frac n={result} d={common} /></Eq>);
  if (!item.possible) return <Impossible one={one} two={two} reason={b === d ? '' : <>Με παρονομαστή {common} είναι <Eq><Frac n={x} d={common} /> &lt; <Frac n={y} d={common} /></Eq>.</>} />;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black"><Eq>{one} {SIGN[op]} {two} = <Final item={item.result} /></Eq></p>
        {b === d
          ? <p>Τα κλάσματα είναι ήδη ομώνυμα.</p>
          : <>
            <p><strong>Κοινός παρονομαστής:</strong> το ΕΚΠ των {b} και {d} είναι {common}.</p>
            <p>{convert(a, b, factors[0], x)}<br />{convert(c, d, factors[1], y)}</p>
          </>}
        <p><strong>Πράξη στους αριθμητές:</strong> <Eq><Frac n={x} d={common} /> {SIGN[op]} <Frac n={y} d={common} /> = <Frac n={numerator} d={common} /></Eq>.</p>
        <Forms n={numerator} d={common} result={item.result} />
        <div className="max-w-xl space-y-3">
          <Row n={a} d={b} runs={[['first', a]]} label={`Λωρίδα με ${b} ίσα μέρη. Χρωματισμένα: ${a}.`} />
          <Row n={c} d={d} runs={[['second', c]]} label={`Λωρίδα με ${d} ίσα μέρη. Χρωματισμένα: ${c}.`} />
          <Row n={numerator} d={common} runs={resultRuns(op, x, y)} label={resultLabel(op, x, y, common)} />
        </div>
        <Legend op={op} />
        {common > 40 && <p className="text-sm text-muted-foreground">Τα {common} μέρη είναι πολύ λεπτά. Στην τελευταία λωρίδα φαίνονται μόνο τα χρώματα.</p>}
        {op === '-' && <p><strong>Έλεγχος με πρόσθεση:</strong> <Eq><Frac n={numerator} d={common} /> + <Frac n={y} d={common} /> = <Frac n={x} d={common} /></Eq>. Βρήκαμε πάλι το {one}.</p>}
      </div>
      <Mistake mistake={item.mistake} one={one} two={two} />
    </div>
  );
}

function MixedResult({ op, w1, n1, w2, n2, p }) {
  const item = combineMixed(op, w1, n1, w2, n2, p), one = <Num w={w1} n={n1} d={p} />, two = <Num w={w2} n={n2} d={p} />;
  if (!item.possible) return <Impossible one={one} two={two} reason="" />;
  const { first, second, total, wholes, parts, result, mistake } = item, answer = <Num w={result.whole} n={result.rest} d={result.denominator} />;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black"><Eq>{one} {SIGN[op]} {two} = {answer}</Eq></p>
        <Units grid den={p} runs={resultRuns(op, first, second)} label={resultLabel(op, first, second, p)} />
        <Legend op={op} />
        {item.borrow && <p><strong>Τα κλασματικά μέρη δεν φτάνουν:</strong> <Eq><Frac n={n1} d={p} /> &lt; <Frac n={n2} d={p} /></Eq>. Κόβουμε μία μονάδα σε {p} ίσα μέρη: <Eq>{one} = <Num w={item.from[0]} n={item.from[1]} d={p} /></Eq>.</p>}
        <p><strong>Μονάδες:</strong> <Eq>{op === '+' ? w1 : item.from[0]} {SIGN[op]} {w2} = {wholes}</Eq><br /><strong>Κλασματικά μέρη:</strong> <Eq><Frac n={op === '+' ? n1 : item.from[1]} d={p} /> {SIGN[op]} <Frac n={n2} d={p} /> = <Frac n={parts} d={p} /></Eq></p>
        {item.carry && <p>Τα <Frac n={parts} d={p} /> είναι {parts === p ? 'ακριβώς μία μονάδα' : <>μία μονάδα και <Frac n={parts - p} d={p} /></>}. Τη μεταφέρουμε στις μονάδες: <Eq>{wholes} + 1 = {wholes + 1}</Eq>.</p>}
        {result.rest > 0 && result.divisor > 1 && <p><strong>Απλοποίηση με το {result.divisor}:</strong> <Eq><Frac n={total % p} d={p} /> = <Frac n={result.rest} d={result.denominator} /></Eq>.</p>}
        <p><strong>Έλεγχος μόνο με κλάσματα:</strong> <Eq><Frac n={first} d={p} /> {SIGN[op]} <Frac n={second} d={p} /> = <Frac n={total} d={p} /></Eq>. {total === 0 ? 'Δεν μένει τίποτα.' : <>Είναι ο ίδιος αριθμός: {answer}.</>}</p>
      </div>
      {mistake && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> <Num w={mistake.whole} n={mistake.numerator} d={p} />. Εδώ αφαιρέσαμε ανάποδα τα κλασματικά μέρη: <Eq>{n2} − {n1}</Eq>. Τα {n2} είναι αυτά που θέλουμε να αφαιρέσουμε.</p>}
    </div>
  );
}

export function AddingFractionExplorer() {
  const [mode, setMode] = useState(0), [shown, setShown] = useState(false), [ops, setOps] = useState(['+', '+', '-']);
  const [parts, setParts] = useState(8), [first, setFirst] = useState(3), [second, setSecond] = useState(1);
  const [a, setA] = useState(3), [b, setB] = useState(4), [c, setC] = useState(5), [d, setD] = useState(6);
  const [p, setP] = useState(7), [w1, setW1] = useState(3), [n1, setN1] = useState(2), [w2, setW2] = useState(1), [n2, setN2] = useState(5);
  const op = ops[mode];

  // Any change of the data hides the result, so the prediction always comes first.
  const changing = setter => value => { setter(value); setShown(false); };
  const setOp = value => setOps(ops.map((old, i) => (i === mode ? value : old)));
  const changeParts = value => { setParts(value); setFirst(Math.min(first, value)); setSecond(Math.min(second, value)); };
  const changeB = value => { setB(value); setA(Math.min(a, value)); };
  const changeD = value => { setD(value); setC(Math.min(c, value)); };
  const changeP = value => { setP(value); setN1(Math.min(n1, value - 1)); setN2(Math.min(n2, value - 1)); };

  const reveal = question => (
    <div className={cardClass}>
      <p className="text-base leading-loose"><strong>Πρόβλεψε πρώτα:</strong> {question}</p>
      <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={() => setShown(current => !current)}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
    </div>
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο πρόσθεσης και αφαίρεσης</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Ένωσε και αφαίρεσε μέρη από λωρίδες. Δες γιατί χρειάζονται μέρη με ίδιο μέγεθος και τι κάνουμε όταν δεν φτάνουν.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((label, i) => <button type="button" key={label} aria-pressed={mode === i} onClick={() => changing(setMode)(i)} className={buttonClass(mode === i)}>{label}</button>)}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή πράξης">
          {[['+', 'Πρόσθεση'], ['-', 'Αφαίρεση']].map(([key, label]) => <button type="button" key={key} aria-pressed={op === key} onClick={() => changing(setOp)(key)} className={buttonClass(op === key)}>{label}</button>)}
        </div>

        {mode === 0 && <>
          <div className="grid gap-5 sm:grid-cols-3">
            <Slider label="Κοινός παρονομαστής" value={parts} onChange={changing(changeParts)} min={2} max={12} />
            <Slider label="Πρώτος αριθμητής" value={first} onChange={changing(setFirst)} min={0} max={parts} />
            <Slider label="Δεύτερος αριθμητής" value={second} onChange={changing(setSecond)} min={0} max={parts} />
          </div>
          {reveal(<>πόσο κάνει <Eq><Frac n={first} d={parts} /> {SIGN[op]} <Frac n={second} d={parts} /></Eq>; Τι θα γράψεις στον παρονομαστή και γιατί;</>)}
        </>}

        {mode === 1 && <>
          <div className="grid gap-5 sm:grid-cols-2">
            <Slider label="Πρώτος αριθμητής" value={a} onChange={changing(setA)} min={0} max={b} />
            <Slider label="Πρώτος παρονομαστής" value={b} onChange={changing(changeB)} min={2} max={12} />
            <Slider label="Δεύτερος αριθμητής" value={c} onChange={changing(setC)} min={0} max={d} />
            <Slider label="Δεύτερος παρονομαστής" value={d} onChange={changing(changeD)} min={2} max={12} />
          </div>
          {reveal(<>το <Eq><Frac n={a} d={b} /> {SIGN[op]} <Frac n={c} d={d} /></Eq> βγαίνει {op === '+' ? 'μικρότερο, ίσο ή μεγαλύτερο από το 1' : <>μικρότερο, ίσο ή μεγαλύτερο από το <Frac n={1} d={2} /></>}; Σε πόσα μέρη θα κόψεις τη λωρίδα για να ταιριάξουν και τα δύο;</>)}
        </>}

        {mode === 2 && <>
          <div className="grid gap-5 sm:grid-cols-2">
            <Slider label="Πρώτες μονάδες" value={w1} onChange={changing(setW1)} min={0} max={4} />
            <Slider label="Πρώτος αριθμητής" value={n1} onChange={changing(setN1)} min={0} max={p - 1} />
            <Slider label="Δεύτερες μονάδες" value={w2} onChange={changing(setW2)} min={0} max={4} />
            <Slider label="Δεύτερος αριθμητής" value={n2} onChange={changing(setN2)} min={0} max={p - 1} />
            <Slider label="Κοινός παρονομαστής" value={p} onChange={changing(changeP)} min={2} max={12} />
          </div>
          {reveal(<>πόσο κάνει <Eq><Num w={w1} n={n1} d={p} /> {SIGN[op]} <Num w={w2} n={n2} d={p} /></Eq>; {op === '+' ? 'Τα κλασματικά μέρη μαζί φτιάχνουν μία ακόμη μονάδα;' : 'Φτάνουν τα κλασματικά μέρη του πρώτου; Αν όχι, τι θα κάνεις;'}</>)}
        </>}

        <div role="status" aria-live="polite">
          {shown && mode === 0 && <SameResult op={op} p={parts} a={first} c={second} />}
          {shown && mode === 1 && <DifferentResult op={op} a={a} b={b} c={c} d={d} />}
          {shown && mode === 2 && <MixedResult op={op} w1={w1} n1={n1} w2={w2} n2={n2} p={p} />}
        </div>
      </div>
    </section>
  );
}
