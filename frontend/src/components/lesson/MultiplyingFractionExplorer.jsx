import { useState } from 'react';
import { partOfPart, scale, simplifyFirst } from './multiplyingFractionModel';
import { Eq, Frac, Slider, blockClass, buttonClass, cardClass, mistakeClass } from './FractionExplorer';

const MODES = ['Μέρος ενός μέρους', 'Πρώτα απλοποίηση', 'Μεγαλώνει ή μικραίνει;'];
const KIND = {
  taken: 'fill-teal-700 dark:fill-teal-500',
  painted: 'fill-orange-300 dark:fill-orange-400',
  empty: 'fill-white dark:fill-slate-700',
};

export const the = n => (n > 1 ? 'τα' : 'το');

// A natural number, a fraction or a mixed number, whichever fits.
export const Num = ({ w = 0, n, d }) => (n === 0 ? <span className="font-bold tabular-nums">{w}</span> : <Frac whole={w} n={n} d={d} />);
export const Mixed = ({ item }) => <Num w={item.whole} n={item.rest} d={item.denominator} />;

// A rectangle with d columns (c of them painted) and b rows (a of them taken from the painted part).
function Grid({ a = 0, b = 1, c, d, label }) {
  const width = 480 / d, height = 240 / b;
  return (
    <svg viewBox="0 0 484 244" className="block w-full" role="img" aria-label={label}>
      {Array.from({ length: b * d }, (_, i) => {
        const row = Math.floor(i / d), column = i % d, kind = column >= c ? 'empty' : row < a ? 'taken' : 'painted';
        return <rect key={i} data-kind={kind} x={2 + column * width} y={2 + row * height} width={width} height={height} strokeWidth="3" className={`stroke-slate-700 dark:stroke-slate-200 ${KIND[kind]}`} />;
      })}
    </svg>
  );
}

function PartResult({ a, b, c, d }) {
  const item = partOfPart(a, b, c, d), { numerator, denominator, result, mistake } = item;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black"><Eq><Frac n={a} d={b} /> · <Frac n={c} d={d} /> = <Frac n={numerator} d={denominator} /></Eq></p>
        <div className="max-w-md"><Grid a={a} b={b} c={c} d={d} label={`Ορθογώνιο με ${d} στήλες και ${b} γραμμές, δηλαδή ${denominator} ίσα μέρη. Χρωματισμένα δύο φορές: ${numerator}.`} /></div>
        <p className="text-sm text-muted-foreground">Πορτοκαλί και πράσινο μαζί: {the(c)} <Frac n={c} d={d} /> του ορθογωνίου. Μόνο το πράσινο: {the(a)} <Frac n={a} d={b} /> αυτού του μέρους.</p>
        <p><strong>Όλα τα μέρη:</strong> <Eq>{b} · {d} = {denominator}</Eq>. Είναι το γινόμενο των παρονομαστών.<br /><strong>Τα πράσινα μέρη:</strong> <Eq>{a} · {c} = {numerator}</Eq>. Είναι το γινόμενο των αριθμητών.</p>
        {numerator === 0
          ? <p>Δεν παίρνουμε τίποτα: <Eq><Frac n={0} d={denominator} /> = 0</Eq>.</p>
          : result.isNatural
            ? <p>Παίρνουμε όλο το ορθογώνιο: <Eq><Frac n={numerator} d={denominator} /> = 1</Eq>.</p>
            : result.divisor > 1 && <p><strong>Απλοποίηση με το {result.divisor}:</strong> <Eq><Frac n={numerator} d={denominator} /> = <Frac n={result.numerator} d={result.denominator} /></Eq>.</p>}
      </div>
      {mistake && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> <Frac n={mistake.numerator} d={mistake.denominator} />. Εδώ μετρήσαμε για σύνολο μόνο τα χρωματισμένα μέρη: <Eq>{b} · {c} = {mistake.denominator}</Eq>. Το αποτέλεσμα όμως είναι μέρος όλου του ορθογωνίου.</p>}
    </div>
  );
}

function SimplifyResult({ a, b, c, d }) {
  const { steps, terms: [p, q, r, s], numerator, denominator, divisor, result, mistake } = simplifyFirst(a, b, c, d);
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black"><Eq><Frac n={a} d={b} /> · <Frac n={c} d={d} /> = {result.isNatural ? result.whole : <Frac n={result.numerator} d={result.denominator} />}</Eq></p>
        {steps.length === 0
          ? <p>Κανένας αριθμητής δεν έχει κοινό διαιρέτη με παρονομαστή, εκτός από το 1. Δεν γίνεται απλοποίηση.</p>
          : <ol className="list-decimal space-y-2 pl-5">
            {steps.map(({ divisor: g, from, to, terms: t }, i) => <li key={i}>Το {from[0]} και το {from[1]} διαιρούνται με το {g}: <Eq>{from[0]} : {g} = {to[0]}</Eq> και <Eq>{from[1]} : {g} = {to[1]}</Eq>. Μένει <Eq><Frac n={t[0]} d={t[1]} /> · <Frac n={t[2]} d={t[3]} /></Eq>.</li>)}
          </ol>}
        <p><strong>Πολλαπλασιασμός:</strong> <Eq><Frac n={`${p}·${r}`} d={`${q}·${s}`} /> = <Frac n={p * r} d={q * s} /></Eq>.</p>
        {result.isMixed && <p><strong>Ως μεικτός:</strong> <Eq><Frac n={result.numerator} d={result.denominator} /> = <Mixed item={result} /></Eq>.</p>}
        {result.isNatural && <p>Το αποτέλεσμα είναι φυσικός αριθμός: {result.whole}.</p>}
        {steps.length > 0 && <p><strong>Με απλοποίηση στο τέλος:</strong> <Eq><Frac n={`${a}·${c}`} d={`${b}·${d}`} /> = <Frac n={numerator} d={denominator} /></Eq>. Μετά πρέπει να απλοποιήσουμε με το {divisor}. Βγαίνει το ίδιο, αλλά με μεγαλύτερους αριθμούς.</p>}
      </div>
      {mistake && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> {mistake.denominator === 1 ? <strong>{mistake.numerator}</strong> : <Frac n={mistake.numerator} d={mistake.denominator} />}. Εδώ διαιρέσαμε με το {mistake.divisor} τους δύο {mistake.kind === 'numerators' ? 'αριθμητές' : 'παρονομαστές'}, το {mistake.pair[0]} και το {mistake.pair[1]}. Έτσι αλλάζει το γινόμενο. Απλοποιούμε πάντα έναν αριθμητή με έναν παρονομαστή.</p>}
    </div>
  );
}

const VERDICT = {
  '<': ['μικρότερος από το 1', 'μικρότερο από το'],
  '=': ['ίσος με το 1', 'ίσο με το'],
  '>': ['μεγαλύτερος από το 1', 'μεγαλύτερο από το'],
};

export function LengthBar({ value, max, kind, label }) {
  const width = 480 * value / max, units = Math.ceil(value) - 1;
  return (
    <svg viewBox="0 0 484 44" className="block w-full" role="img" aria-label={label}>
      <line x1="2" x2="2" y1="2" y2="42" strokeWidth="3" className="stroke-slate-700 dark:stroke-slate-200" />
      {value > 0 && <rect data-kind={kind} x="2" y="2" width={width} height="40" strokeWidth="3" className={`stroke-slate-700 dark:stroke-slate-200 ${KIND[kind]}`} />}
      {units <= 48 && Array.from({ length: Math.max(0, units) }, (_, i) => <line key={i} x1={2 + 480 * (i + 1) / max} x2={2 + 480 * (i + 1) / max} y1="2" y2="42" strokeWidth={max > 24 ? 1 : 2} className="stroke-slate-700 dark:stroke-slate-200" />)}
    </svg>
  );
}

function ScaleResult({ q, w, n, d }) {
  const { top, numerator, factorSign, result, mistake } = scale(q, w, n, d), factor = <Num w={w} n={n} d={d} />;
  const value = numerator / d, max = Math.max(q, value, 1), answer = <Mixed item={result} />;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black"><Eq>{q} · {factor} = {answer}</Eq></p>
        <div className="max-w-xl space-y-2">
          <p className="text-sm font-bold">Στην αρχή: {q}</p>
          <LengthBar value={q} max={max} kind="painted" label={`Λωρίδα με μήκος ${q}.`} />
          <p className="text-sm font-bold">Μετά τον πολλαπλασιασμό: {answer}</p>
          <LengthBar value={value} max={max} kind="taken" label={`Λωρίδα με μήκος ${[result.whole || !result.rest ? result.whole : '', result.rest ? `${result.rest}/${result.denominator}` : ''].filter(part => part !== '').join(' και ')}, στην ίδια κλίμακα.`} />
        </div>
        {q === 0
          ? <p>Το 0 με όποιον αριθμό κι αν πολλαπλασιαστεί δίνει 0. Εδώ δεν μεγαλώνει ούτε μικραίνει τίποτα.</p>
          : <p>Ο δεύτερος παράγοντας είναι {VERDICT[factorSign][0]}. Άρα το γινόμενο είναι {VERDICT[factorSign][1]} {q}.</p>}
        {n > 0
          ? <>
            {w > 0 && <p><strong>Ο μεικτός ως κλάσμα:</strong> <Eq>{factor} = <Frac n={top} d={d} /></Eq>.</p>}
            <p><strong>Πράξη:</strong> <Eq><Frac n={q} d={1} /> · <Frac n={top} d={d} /> = <Frac n={numerator} d={d} /></Eq>{result.isNatural || result.isMixed || result.divisor > 1 ? <Eq> = {answer}</Eq> : null}.</p>
            {w > 0 && q > 0 && <p><strong>Με την επιμεριστική ιδιότητα:</strong> <Eq>{q} · {w} = {q * w}</Eq> και <Eq>{q} · <Frac n={n} d={d} /> = <Frac n={q * n} d={d} /></Eq>. Μαζί κάνουν {answer}.</p>}
          </>
          : <p>Ο δεύτερος παράγοντας είναι φυσικός αριθμός, άρα κάνουμε έναν απλό πολλαπλασιασμό.</p>}
      </div>
      {mistake && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> <Frac whole={mistake.whole} n={mistake.numerator} d={mistake.denominator} />. {mistake.kind === 'units'
        ? <>Εδώ πολλαπλασιάσαμε μόνο τις μονάδες: <Eq>{q} · {w} = {q * w}</Eq>. Πρέπει να πολλαπλασιαστεί και το <Frac n={n} d={d} />.</>
        : <>Εδώ πολλαπλασιάσαμε και τους δύο όρους με το {q}. Βγήκε κλάσμα ισοδύναμο με το <Frac n={n} d={d} />, σαν να μην έγινε πολλαπλασιασμός.</>}</p>}
    </div>
  );
}

export function MultiplyingFractionExplorer() {
  const [mode, setMode] = useState(0), [shown, setShown] = useState(false);
  const [a, setA] = useState(3), [b, setB] = useState(4), [c, setC] = useState(2), [d, setD] = useState(5);
  const [p, setP] = useState(6), [q, setQ] = useState(25), [r, setR] = useState(10), [s, setS] = useState(9);
  const [amount, setAmount] = useState(6), [w, setW] = useState(0), [n, setN] = useState(2), [den, setDen] = useState(3);

  // Any change of the data hides the result, so the prediction always comes first.
  const changing = setter => value => { setter(value); setShown(false); };
  const changeB = value => { setB(value); setA(Math.min(a, value)); };
  const changeD = value => { setD(value); setC(Math.min(c, value)); };
  const changeDen = value => { setDen(value); setN(Math.min(n, value - 1)); };

  const reveal = (question, picture) => (
    <div className={cardClass}>
      <p className="text-base leading-loose"><strong>Πρόβλεψε πρώτα:</strong> {question}</p>
      {picture}
      <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={() => setShown(current => !current)}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
    </div>
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο πολλαπλασιασμού κλασμάτων</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Πάρε μέρος από ένα μέρος, απλοποίησε πριν από την πράξη και δες πότε ένα γινόμενο είναι μικρότερο από τον αρχικό αριθμό.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((label, i) => <button type="button" key={label} aria-pressed={mode === i} onClick={() => changing(setMode)(i)} className={buttonClass(mode === i)}>{label}</button>)}
        </div>

        {mode === 0 && <>
          <div className="grid gap-5 sm:grid-cols-2">
            <Slider label="Αριθμητής του μέρους που παίρνω" value={a} onChange={changing(setA)} min={0} max={b} />
            <Slider label="Παρονομαστής του μέρους που παίρνω" value={b} onChange={changing(changeB)} min={2} max={8} />
            <Slider label="Αριθμητής του χρωματισμένου μέρους" value={c} onChange={changing(setC)} min={0} max={d} />
            <Slider label="Παρονομαστής του χρωματισμένου μέρους" value={d} onChange={changing(changeD)} min={2} max={8} />
          </div>
          {reveal(
            <>έχουμε χρωματίσει {the(c)} <Frac n={c} d={d} /> του ορθογωνίου και παίρνουμε {the(a)} <Frac n={a} d={b} /> από το χρωματισμένο. Ποιο μέρος όλου του ορθογωνίου παίρνουμε;</>,
            !shown && <div className="mt-3 max-w-xs"><Grid c={c} d={d} label={`Ορθογώνιο με ${d} ίσες στήλες. Χρωματισμένες: ${c}.`} /></div>,
          )}
        </>}

        {mode === 1 && <>
          <div className="grid gap-5 sm:grid-cols-2">
            <Slider label="Πρώτος αριθμητής" value={p} onChange={changing(setP)} min={1} max={30} />
            <Slider label="Πρώτος παρονομαστής" value={q} onChange={changing(setQ)} min={2} max={30} />
            <Slider label="Δεύτερος αριθμητής" value={r} onChange={changing(setR)} min={1} max={30} />
            <Slider label="Δεύτερος παρονομαστής" value={s} onChange={changing(setS)} min={2} max={30} />
          </div>
          {reveal(<>στο <Eq><Frac n={p} d={q} /> · <Frac n={r} d={s} /></Eq> υπάρχει αριθμητής που έχει κοινό διαιρέτη, εκτός από το 1, με κάποιον παρονομαστή; Τι θα μείνει μετά την απλοποίηση;</>)}
        </>}

        {mode === 2 && <>
          <div className="grid gap-5 sm:grid-cols-2">
            <Slider label="Αρχικός αριθμός" value={amount} onChange={changing(setAmount)} min={0} max={12} />
            <Slider label="Μονάδες του δεύτερου παράγοντα" value={w} onChange={changing(setW)} min={0} max={3} />
            <Slider label="Αριθμητής του δεύτερου παράγοντα" value={n} onChange={changing(setN)} min={0} max={den - 1} />
            <Slider label="Παρονομαστής του δεύτερου παράγοντα" value={den} onChange={changing(changeDen)} min={2} max={12} />
          </div>
          {reveal(<>το <Eq>{amount} · <Num w={w} n={n} d={den} /></Eq> είναι μικρότερο, ίσο ή μεγαλύτερο από το {amount}; Πώς το καταλαβαίνεις πριν από την πράξη;</>)}
        </>}

        <div role="status" aria-live="polite">
          {shown && mode === 0 && <PartResult a={a} b={b} c={c} d={d} />}
          {shown && mode === 1 && <SimplifyResult a={p} b={q} c={r} d={s} />}
          {shown && mode === 2 && <ScaleResult q={amount} w={w} n={n} d={den} />}
        </div>
      </div>
    </section>
  );
}
