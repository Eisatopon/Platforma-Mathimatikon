import { useState } from 'react';
import { compareFractions, cutParts, simplify } from './equivalentFractionModel';
import { Bar, Eq, Frac, Slider, blockClass, buttonClass, cardClass, mistakeClass } from './FractionExplorer';

const MODES = ['Κόψε τα μέρη', 'Απλοποίησε', 'Είναι ισοδύναμα;'];

const barLabel = (n, d) => `Λωρίδα με ${d} ίσα μέρη. Χρωματισμένα: ${n}.`;

// A fraction followed by its bar. All bars have the same length, so equal painted parts are seen at once.
export function BarRow({ n, d }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-10 shrink-0 text-center text-lg"><Frac n={n} d={d} /></span>
      <div className="min-w-0 flex-1"><Bar widths={Array(d).fill(1)} painted={n} label={barLabel(n, d)} height={56} stroke={d > 15 ? 1.5 : 3} /></div>
    </div>
  );
}

function CutResult({ numerator, denominator, cuts }) {
  const item = cutParts(numerator, denominator, cuts), first = <Frac n={numerator} d={denominator} />, second = <Frac n={item.numerator} d={item.denominator} />;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black">{cuts === 1 ? <>Δεν κόψαμε τίποτα. Μένει το {first}.</> : <Eq>{first} = {second}</Eq>}</p>
        <div className="max-w-xl space-y-3"><BarRow n={numerator} d={denominator} />{cuts > 1 && <BarRow n={item.numerator} d={item.denominator} />}</div>
        {cuts > 1 && <>
          <p><strong>Όλα τα μέρη:</strong> <Eq>{denominator}·{cuts} = {item.denominator}</Eq><br /><strong>Τα χρωματισμένα:</strong> <Eq>{numerator}·{cuts} = {item.numerator}</Eq></p>
          <p>{numerator === 0
            ? 'Δεν είναι χρωματισμένο τίποτα. Και τα δύο κλάσματα είναι ίσα με 0.'
            : numerator === denominator
              ? 'Είναι χρωματισμένη όλη η λωρίδα. Και τα δύο κλάσματα είναι ίσα με 1.'
              : `Τα μέρη έγιναν ${cuts} φορές περισσότερα, αλλά το χρωματισμένο κομμάτι έμεινε ίδιο. Τα κλάσματα είναι ισοδύναμα.`}</p>
        </>}
      </div>
      {item.mistake && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> <Frac n={item.mistake.numerator} d={item.mistake.denominator} />. Εδώ πολλαπλασιάσαμε μόνο τον παρονομαστή. Όμως κόπηκαν και τα χρωματισμένα μέρη.</p>}
    </div>
  );
}

function SimplifyResult({ numerator, denominator, divisor }) {
  const item = simplify(numerator, denominator, divisor), { best, result } = item, fraction = <Frac n={numerator} d={denominator} />;
  const reduced = <Frac n={best.numerator} d={best.denominator} />;
  let title;
  if (divisor === 1) title = <>Με το 1 το {fraction} μένει ίδιο.</>;
  else if (!item.works) title = <>Το {divisor} δεν διαιρεί και τους δύο όρους.</>;
  else title = <Eq>{fraction} = <Frac n={`${numerator}:${divisor}`} d={`${denominator}:${divisor}`} /> = <Frac n={result.numerator} d={result.denominator} /></Eq>;
  const check = (number, divides) => <Eq>{number} {divides ? `= ${divisor}·${number / divisor}` : `= ${divisor}·${Math.floor(number / divisor)} + ${number % divisor}`}</Eq>;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black">{title}</p>
        {!item.works && <p>Αριθμητής: {check(numerator, item.dividesNumerator)}<br />Παρονομαστής: {check(denominator, item.dividesDenominator)}<br />Χρειαζόμαστε διαίρεση χωρίς υπόλοιπο και στους δύο.</p>}
        {best.divisor === 1
          ? <p>Ο ΜΚΔ των {numerator} και {denominator} είναι 1. Το {fraction} είναι <strong>ανάγωγο</strong>: δεν απλοποιείται.</p>
          : item.left === 1
            ? <p>Διαίρεσες με τον ΜΚΔ των {numerator} και {denominator}. Το {reduced} είναι <strong>ανάγωγο</strong>. Τελείωσες με ένα βήμα.</p>
            : <p>{item.works && divisor > 1 && <>Το κλάσμα απλοποιήθηκε, αλλά δεν είναι ακόμη ανάγωγο: οι όροι {result.numerator} και {result.denominator} διαιρούνται και με το {item.left}. </>}Ο ΜΚΔ των {numerator} και {denominator} είναι {best.divisor}. Με αυτόν φτάνεις αμέσως στο ανάγωγο: <Eq>{fraction} = {reduced}</Eq>.</p>}
        {numerator === 0 && <p>Ο αριθμητής είναι 0, άρα το κλάσμα είναι ίσο με 0.</p>}
        {numerator > 0 && best.denominator === 1 && <p>Παρονομαστής 1 σημαίνει φυσικός αριθμός: <Eq>{fraction} = {best.numerator}</Eq>.</p>}
        {numerator <= denominator && best.divisor > 1 && <div className="max-w-xl space-y-3">
          <BarRow n={numerator} d={denominator} /><BarRow n={best.numerator} d={best.denominator} />
          <p>Ενώσαμε τα μέρη ανά {best.divisor}. Το χρωματισμένο κομμάτι είναι το ίδιο.</p>
        </div>}
      </div>
      {item.mistake && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> <Frac n={item.mistake.numerator} d={item.mistake.denominator} />. Εδώ διαιρέσαμε μόνο τον {item.mistake.term === 'numerator' ? 'αριθμητή' : 'παρονομαστή'}. Το κλάσμα άλλαξε τιμή.</p>}
    </div>
  );
}

// Two number lines, one under the other, with the same unit. The dashed guide shows whether the points agree.
// With `half` the guides are the fixed positions 1/2 and 1 instead of the first point.
export function TwoLines({ a, b, c, d, length, half = false, note }) {
  const x = value => 30 + (640 * value) / length;
  const row = (n, den, y, labelY, colour, textColour) => (
    <g>
      <line x1="15" x2="690" y1={y} y2={y} strokeWidth="3" className="stroke-foreground" />
      {Array.from({ length: length * den + 1 }, (_, i) => {
        const unit = i % den === 0;
        return <line key={i} data-tick x1={x(i / den)} x2={x(i / den)} y1={y - (unit ? 18 : 10)} y2={y + (unit ? 18 : 10)} strokeWidth={unit ? 4 : 2} className="stroke-foreground" />;
      })}
      <circle cx={x(n / den)} cy={y} r="12" strokeWidth="3" className={`${colour} stroke-white dark:stroke-slate-900`} />
      <text x={Math.min(655, Math.max(45, x(n / den)))} y={labelY} textAnchor="middle" fontSize="36" fontWeight="800" className={textColour}>{n}/{den}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 700 270" className="block w-full" role="img" aria-label={`Δύο αριθμογραμμές από το 0 έως το ${length}, η μία κάτω από την άλλη. Τα σημεία ${a}/${b} και ${c}/${d} ${a * d === b * c ? 'είναι στην ίδια θέση' : 'είναι σε διαφορετικές θέσεις'}.${note ? ` ${note}` : ''}`}>
      {/* On a natural number the guide leaves room for the number itself. */}
      {half && [0.5, 1].map(value => [[70, 112], [156, 200]].map(([from, to]) => <line key={`${value}-${from}`} x1={x(value)} x2={x(value)} y1={from} y2={to} strokeWidth="4" strokeDasharray="9 7" className="stroke-indigo-600 dark:stroke-indigo-300" />))}
      {half && <text x={x(0.5)} y="146" textAnchor="middle" fontSize="34" fontWeight="700" className="fill-indigo-700 dark:fill-indigo-300">1/2</text>}
      {!half && (a % b === 0 ? [[88, 112], [154, 200]] : [[70, 200]]).map(([from, to]) => <line key={from} x1={x(a / b)} x2={x(a / b)} y1={from} y2={to} strokeWidth="4" strokeDasharray="9 7" className="stroke-orange-500 dark:stroke-orange-400" />)}
      {row(a, b, 70, 36, 'fill-orange-500 dark:fill-orange-400', 'fill-orange-700 dark:fill-orange-300')}
      {row(c, d, 200, 258, 'fill-teal-600 dark:fill-teal-400', 'fill-teal-800 dark:fill-teal-300')}
      {Array.from({ length: length + 1 }, (_, i) => <text key={i} x={x(i)} y="146" textAnchor="middle" fontSize="34" fontWeight="700" stroke="none" className="fill-foreground">{i}</text>)}
    </svg>
  );
}

function CheckResult({ a, b, c, d }) {
  const item = compareFractions(a, b, c, d), first = <Frac n={a} d={b} />, second = <Frac n={c} d={d} />, sign = item.equivalent ? '=' : '≠';
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black">{item.identical ? <>Έγραψες δύο φορές το ίδιο κλάσμα.</> : item.equivalent ? <>Ναι, είναι ισοδύναμα: <Eq>{first} = {second}</Eq></> : <>Όχι, δεν είναι ισοδύναμα: <Eq>{first} ≠ {second}</Eq></>}</p>
        <div className="max-w-xl"><TwoLines a={a} b={b} c={c} d={d} length={item.length} /></div>
        <p>{item.equivalent ? 'Τα δύο σημεία βρίσκονται στην ίδια θέση.' : 'Τα δύο σημεία βρίσκονται σε διαφορετική θέση.'}</p>
        <p><strong>Χιαστί γινόμενα:</strong> <Eq>{a}·{d} = {item.products[0]}</Eq> και <Eq>{b}·{c} = {item.products[1]}</Eq>. {item.equivalent ? 'Είναι ίσα.' : 'Δεν είναι ίσα.'}</p>
        <p><strong>Γιατί αρκούν αυτά;</strong> Γράφουμε και τα δύο κλάσματα με παρονομαστή <Eq>{b}·{d} = {item.common}</Eq>. Γίνονται <Eq>{first} = <Frac n={item.products[0]} d={item.common} /></Eq> και <Eq>{second} = <Frac n={item.products[1]} d={item.common} /></Eq>. Οι αριθμητές τους είναι τα χιαστί γινόμενα: <Eq>{item.products[0]} {sign} {item.products[1]}</Eq>.</p>
      </div>
      {item.mistake && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> «Και στους δύο όρους {item.mistake.added > 0 ? 'προσθέσαμε' : 'αφαιρέσαμε'} το {Math.abs(item.mistake.added)}, άρα είναι ισοδύναμα». Η πρόσθεση και η αφαίρεση αλλάζουν την τιμή. Μόνο ο πολλαπλασιασμός και η διαίρεση των όρων με τον ίδιο αριθμό, όχι το 0, την κρατούν ίδια.</p>}
    </div>
  );
}

export function EquivalentFractionExplorer() {
  const [mode, setMode] = useState(0);
  const [part, setPart] = useState(2), [parts, setParts] = useState(3), [cuts, setCuts] = useState(4);
  const [numerator, setNumerator] = useState(18), [denominator, setDenominator] = useState(24), [divisor, setDivisor] = useState(2);
  const [a, setA] = useState(4), [b, setB] = useState(6), [c, setC] = useState(6), [d, setD] = useState(9);
  const [shown, setShown] = useState(false);

  // Any change of the data hides the result, so the prediction always comes first.
  const changing = setter => value => { setter(value); setShown(false); };
  const changeParts = value => { setParts(value); setPart(Math.min(part, value)); };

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
        <h3 className="mt-1 text-xl font-black">Εργαστήριο ισοδύναμων κλασμάτων</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Άλλαξε τη γραφή ενός κλάσματος χωρίς να αλλάξεις την τιμή του. Μετά έλεγξε αν δύο κλάσματα είναι ο ίδιος αριθμός.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((label, i) => <button type="button" key={label} aria-pressed={mode === i} onClick={() => changing(setMode)(i)} className={buttonClass(mode === i)}>{label}</button>)}
        </div>

        {mode === 0 && <>
          <div className="grid gap-5 sm:grid-cols-3">
            <Slider label="Ίσα μέρη" value={parts} onChange={changing(changeParts)} min={2} max={6} />
            <Slider label="Χρωματισμένα" value={part} onChange={changing(setPart)} min={0} max={parts} />
            <Slider label="Κόβω κάθε μέρος σε" value={cuts} onChange={changing(setCuts)} min={1} max={6} />
          </div>
          <div className="mx-auto max-w-xl"><BarRow n={part} d={parts} /></div>
          {reveal(cuts === 1
            ? 'αν δεν κόψουμε τα μέρη, αλλάζει κάτι στο κλάσμα;'
            : `κόβουμε κάθε μέρος, χρωματισμένο ή λευκό, σε ${cuts} ίσα κομμάτια. Πόσα κομμάτια έχει τώρα η λωρίδα και πόσα είναι χρωματισμένα; Αλλάζει το χρωματισμένο κομμάτι;`)}
        </>}

        {mode === 1 && <>
          <div className="grid gap-5 sm:grid-cols-3">
            <Slider label="Αριθμητής" value={numerator} onChange={changing(setNumerator)} min={0} max={36} />
            <Slider label="Παρονομαστής" value={denominator} onChange={changing(setDenominator)} min={1} max={36} />
            <Slider label="Διαιρώ με το" value={divisor} onChange={changing(setDivisor)} min={1} max={18} />
          </div>
          {reveal(<>διαιρεί το {divisor} και τους δύο όρους του <Frac n={numerator} d={denominator} />; Θα βγει κλάσμα που δεν απλοποιείται άλλο;</>)}
        </>}

        {mode === 2 && <>
          <div className="grid gap-5 sm:grid-cols-2">
            <Slider label="Πρώτος αριθμητής" value={a} onChange={changing(setA)} min={0} max={12} />
            <Slider label="Πρώτος παρονομαστής" value={b} onChange={changing(setB)} min={2} max={12} />
            <Slider label="Δεύτερος αριθμητής" value={c} onChange={changing(setC)} min={0} max={12} />
            <Slider label="Δεύτερος παρονομαστής" value={d} onChange={changing(setD)} min={2} max={12} />
          </div>
          {reveal(<>τα <Frac n={a} d={b} /> και <Frac n={c} d={d} /> είναι ο ίδιος αριθμός; Πώς θα το ελέγξεις;</>)}
        </>}

        <div role="status" aria-live="polite">
          {shown && mode === 0 && <CutResult numerator={part} denominator={parts} cuts={cuts} />}
          {shown && mode === 1 && <SimplifyResult numerator={numerator} denominator={denominator} divisor={divisor} />}
          {shown && mode === 2 && <CheckResult a={a} b={b} c={c} d={d} />}
        </div>
      </div>
    </section>
  );
}
