import { useState } from 'react';
import { onLine, partOfWhole, partsText, share } from './fractionModel';

const MODES = ['Μέρος του όλου', 'Δίκαιη μοιρασιά', 'Θέση στην αριθμογραμμή'];

export const buttonClass = active => `rounded-xl border px-3 py-2 text-sm font-bold transition ${active ? 'border-teal-700 bg-teal-700 text-white' : 'border-border bg-background hover:border-teal-500'}`;
export const cardClass = 'rounded-xl border border-border bg-card p-4';
export const blockClass = `${cardClass} space-y-3 text-base leading-relaxed`;
export const mistakeClass = 'rounded-lg bg-rose-50 p-3 text-base leading-loose text-rose-900 dark:bg-rose-500/10 dark:text-rose-200';
const stepClass = 'grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-border bg-background text-lg font-bold disabled:opacity-30';
const paintedClass = 'fill-orange-500 dark:fill-orange-400', emptyClass = 'fill-white dark:fill-slate-700';

// Equalities stay on one line, also on a phone.
export const Eq = ({ children }) => <span className="whitespace-nowrap font-bold tabular-nums">{children}</span>;

// A fraction (or a mixed number) with a horizontal bar. Screen readers get plain text.
export function Frac({ n, d, whole = 0 }) {
  return (
    <span className="whitespace-nowrap font-bold tabular-nums">
      <span className="sr-only">{whole > 0 ? `${whole} και ` : ''}{n}/{d}</span>
      <span aria-hidden="true">
        {whole > 0 && <span className="mr-0.5">{whole}</span>}
        <span className="mx-0.5 inline-flex flex-col items-center align-middle text-[0.85em] leading-tight">
          <span className="px-0.5">{n}</span>
          <span className="w-full border-t-2 border-current px-0.5 text-center">{d}</span>
        </span>
      </span>
    </span>
  );
}

export function Slider({ label, value, onChange, min, max }) {
  return (
    <div className={cardClass}>
      <div className="text-sm font-bold">{label}: <strong>{String(value).replace('-', '−')}</strong></div>
      <div className="mt-2 flex items-center gap-2">
        <button type="button" className={stepClass} aria-label={`${label}: ένα λιγότερο`} disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
        <input className="block w-full min-w-0 accent-teal-700" type="range" aria-label={label} min={min} max={max} value={value} onChange={event => onChange(Number(event.target.value))} />
        <button type="button" className={stepClass} aria-label={`${label}: ένα περισσότερο`} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
      </div>
    </div>
  );
}

export function Bar({ widths, painted, label, height = 80, stroke = 3 }) {
  const total = widths.reduce((sum, width) => sum + width, 0), unit = 480 / total;
  let x = 2;
  return (
    <svg viewBox={`0 0 484 ${height + 4}`} className="block w-full" role="img" aria-label={label}>
      {widths.map((width, i) => {
        const left = x; x += width * unit;
        return <rect key={i} data-painted={i < painted || undefined} x={left} y="2" width={width * unit} height={height} strokeWidth={stroke} className={`stroke-slate-700 dark:stroke-slate-200 ${i < painted ? paintedClass : emptyClass}`} />;
      })}
    </svg>
  );
}

const barLabel = (parts, coloured, equal) => `Λωρίδα με ${parts} ${equal ? 'ίσα' : 'άνισα'} μέρη. Χρωματισμένα: ${coloured}.`;

function PartResult({ parts, coloured, equal }) {
  const item = partOfWhole(parts, coloured, equal), { numerator: n, denominator: d } = item;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        {!equal && <>
          <p className="text-xl font-black">Δεν αρκεί να μετρήσεις τα μέρη, γιατί δεν είναι ίσα.</p>
          <p>Το πρώτο μέρος είναι διπλάσιο από καθένα από τα άλλα. Το κόβουμε στη μέση. Τώρα υπάρχουν {d} ίσα μέρη:</p>
          <div className="max-w-md"><Bar widths={Array(d).fill(1)} painted={n} label={barLabel(d, n, true)} height={60} /></div>
        </>}
        <p className="text-xl font-black">Είναι χρωματισμέν{n === 1 ? 'ο το' : 'α τα'} <Frac n={n} d={d} /> της λωρίδας.</p>
        <p><strong>Παρονομαστής {d}:</strong> σε τόσα ίσα μέρη χωρίστηκε όλη η λωρίδα.<br /><strong>Αριθμητής {n}:</strong> τόσα από αυτά είναι χρωματισμένα.</p>
        {n === 0 && <p>Δεν χρωματίστηκε τίποτα: <Eq><Frac n={0} d={d} /> = 0</Eq>.</p>}
        {n === d && <p>Χρωματίστηκε ολόκληρη η λωρίδα: <Eq><Frac n={d} d={d} /> = 1</Eq>.</p>}
        {n > 0 && n < d && <p>{item.restNumerator === 1 ? 'Λευκό έμεινε το' : 'Λευκά έμειναν τα'} <Frac n={item.restNumerator} d={d} />. Χρωματισμένα και λευκά μαζί: <Eq>{n} + {item.restNumerator} = {d}</Eq> μέρη, δηλαδή όλη η λωρίδα.</p>}
      </div>
      {item.mistake && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> <Frac n={item.mistake.numerator} d={item.mistake.denominator} />. {equal
        ? 'Εδώ συγκρίναμε τα χρωματισμένα με τα λευκά. Ο παρονομαστής όμως μετρά όλα τα ίσα μέρη, όχι μόνο τα λευκά.'
        : 'Εδώ μετρήσαμε τα μέρη σαν να ήταν ίσα.'}</p>}
    </div>
  );
}

const bars = n => `${n} ${n === 1 ? 'σοκολάτα' : 'σοκολάτες'}`;
const children = n => `${n} ${n === 1 ? 'παιδί' : 'παιδιά'}`;

function ShareResult({ items, people }) {
  const item = share(items, people);
  if (!item.defined) return <div className={blockClass}><p className="text-xl font-black">Δεν υπάρχει κανείς για να μοιράσουμε.</p><p>Το <Frac n={items} d={0} /> δεν ορίζεται, επειδή δεν γίνεται διαίρεση με το 0. Ο παρονομαστής δεν είναι ποτέ 0.</p></div>;
  if (items === 0) return <div className={blockClass}><p className="text-xl font-black">Κάθε παιδί παίρνει 0.</p><p>Δεν υπάρχει σοκολάτα για μοίρασμα: <Eq>0 : {people} = <Frac n={0} d={people} /> = 0</Eq>.</p></div>;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black">Κάθε παιδί παίρνει <Frac n={items} d={people} /> σοκολάτας.</p>
        <div className="grid max-w-md grid-cols-2 gap-2 sm:grid-cols-4" role="img" aria-label={`${bars(items)}, καθεμία σε ${people} ίσα μέρη. Από καθεμία είναι χρωματισμένο 1 μέρος, αυτό που παίρνει το πρώτο παιδί.`}>
          {Array.from({ length: items }, (_, i) => <Bar key={i} widths={Array(people).fill(1)} painted={1} height={200} />)}
        </div>
        {people === 1
          ? <p>Υπάρχει ένα μόνο παιδί και τα παίρνει όλα: <Eq>{items} : 1 = <Frac n={items} d={1} /> = {items}</Eq>.</p>
          : <>
            <p>Κόβουμε κάθε σοκολάτα σε {people} ίσα μέρη. Το πρώτο παιδί παίρνει ένα μέρος από καθεμία, δηλαδή {partsText(items, people)}. Το ίδιο παίρνουν και τα άλλα.</p>
            <p><strong>Ως διαίρεση:</strong> <Eq>{items} : {people} = <Frac n={items} d={people} /></Eq></p>
          </>}
        {people > 1 && item.versusOne === 'less' && <p>Οι σοκολάτες είναι λιγότερες από τα παιδιά, άρα το μερίδιο είναι μικρότερο από 1 σοκολάτα.</p>}
        {people > 1 && item.versusOne === 'equal' && <p>Οι σοκολάτες είναι όσες και τα παιδιά, άρα το μερίδιο είναι ακριβώς 1 σοκολάτα.</p>}
        {people > 1 && item.versusOne === 'greater' && <p>Οι σοκολάτες είναι περισσότερες από τα παιδιά. <Eq>{items} = {people}·{item.whole} + {item.rest}</Eq>, άρα το μερίδιο είναι {item.isNatural ? <>ακριβώς {bars(item.whole)}.</> : <><Frac whole={item.whole} n={item.rest} d={people} />, δηλαδή {bars(item.whole)} και {partsText(item.rest, people)}.</>}</p>}
        {people > 1 && <p><strong>Έλεγχος:</strong> {children(people)} με {partsText(items, people)} το καθένα παίρνουν μαζί {partsText(item.pieces, people)}, δηλαδή {items === 1 ? 'όλη τη σοκολάτα' : `και τις ${bars(items)}`}.</p>}
      </div>
      {item.mistake && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> <Frac n={people} d={items} />. Οι όροι μπήκαν ανάποδα. Αυτό θα ήταν το μερίδιο αν μοιράζαμε {bars(people)} σε {children(items)}.</p>}
    </div>
  );
}

function NumberLine({ numerator, denominator, length, ticks }) {
  const x = tick => 30 + (640 * tick) / ticks, every = length > 12 ? 4 : 1;
  return (
    <svg viewBox="0 0 700 142" className="block w-full" role="img" aria-label={`Αριθμογραμμή από το 0 έως το ${length}. Κάθε μονάδα έχει ${denominator} ίσα μέρη. Το σημείο ${numerator}/${denominator} απέχει ${numerator} μέρη από το 0.`}>
      <line x1="15" x2="690" y1="70" y2="70" strokeWidth="3" className="stroke-foreground" />
      <line x1={x(0)} x2={x(numerator)} y1="70" y2="70" strokeWidth="9" className="stroke-orange-500 dark:stroke-orange-400" />
      {Array.from({ length: ticks + 1 }, (_, i) => {
        const unit = i % denominator === 0, value = i / denominator;
        return <g key={i}>
          <line data-tick x1={x(i)} x2={x(i)} y1={unit ? 50 : 60} y2={unit ? 90 : 80} strokeWidth={unit ? 4 : 2} className="stroke-foreground" />
          {unit && value % every === 0 && <text x={x(i)} y="126" textAnchor="middle" fontSize="36" fontWeight="700" className="fill-foreground">{value}</text>}
        </g>;
      })}
      <circle cx={x(numerator)} cy="70" r="12" strokeWidth="3" className="fill-orange-500 stroke-white dark:fill-orange-400 dark:stroke-slate-900" />
      <text x={Math.max(34, x(numerator))} y="36" textAnchor="middle" fontSize="36" fontWeight="800" className="fill-orange-700 dark:fill-orange-300">{numerator}/{denominator}</text>
    </svg>
  );
}

function LineResult({ numerator, denominator }) {
  const item = onLine(numerator, denominator), fraction = <Frac n={numerator} d={denominator} />;
  const relation = { less: ['<', 'μικρότερος από τον'], equal: ['=', 'ίσος με τον'], greater: ['>', 'μεγαλύτερος από τον'] }[item.versusOne];
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black">{item.isNatural ? <>Το {fraction} βρίσκεται ακριβώς στο {item.whole}.</> : <>Το {fraction} βρίσκεται ανάμεσα στο {item.whole} και στο {item.whole + 1}.</>}</p>
        <div className="max-w-xl"><NumberLine numerator={numerator} denominator={denominator} length={item.length} ticks={item.ticks} /></div>
        <p>{denominator === 1
          ? <>Με παρονομαστή 1 κάθε μέρος είναι μια ολόκληρη μονάδα.</>
          : <>Χωρίζουμε κάθε μονάδα σε {denominator} ίσα μέρη.</>} {numerator === 0 ? 'Δεν μετράμε κανένα, άρα μένουμε στο 0.' : `Ξεκινάμε από το 0 και μετράμε ${numerator}.`}</p>
        <p><strong>Σύγκριση με το 1:</strong> ο αριθμητής είναι {relation[1]} παρονομαστή, άρα <Eq>{fraction} {relation[0]} 1</Eq>.</p>
        {item.versusOne !== 'less' && <p><strong>Με διαίρεση:</strong> <Eq>{numerator} = {denominator}·{item.whole} + {item.rest}</Eq>, άρα <Eq>{fraction} = {item.isNatural ? item.whole : <Frac whole={item.whole} n={item.rest} d={denominator} />}</Eq>.</p>}
      </div>
      {item.mistake?.kind === 'line' && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> χωρίζουμε όλη τη γραμμή από το 0 έως το {item.length} σε {denominator} ίσα μέρη. Πρέπει να χωρίσουμε μία μονάδα, από το 0 έως το 1.</p>}
      {item.mistake?.kind === 'swap' && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> <Frac whole={item.mistake.whole} n={item.mistake.rest} d={denominator} />. Το πηλίκο και το υπόλοιπο μπήκαν ανάποδα. Το πηλίκο {item.whole} δείχνει τις ολόκληρες μονάδες.</p>}
    </div>
  );
}

export function FractionExplorer() {
  const [mode, setMode] = useState(0);
  const [parts, setParts] = useState(8), [coloured, setColoured] = useState(3), [equal, setEqual] = useState(true);
  const [items, setItems] = useState(3), [people, setPeople] = useState(4);
  const [numerator, setNumerator] = useState(11), [denominator, setDenominator] = useState(4);
  const [shown, setShown] = useState(false);

  // Any change of the data hides the result, so the prediction always comes first.
  const changing = setter => value => { setter(value); setShown(false); };
  const changeParts = value => { setParts(value); setColoured(Math.min(coloured, value)); };

  const reveal = question => (
    <div className={cardClass}>
      <p className={`text-base ${mode === 2 ? 'leading-loose' : 'leading-relaxed'}`}><strong>Πρόβλεψε πρώτα:</strong> {question}</p>
      <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={() => setShown(current => !current)}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
    </div>
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο κλασμάτων</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Δες το κλάσμα με τρεις τρόπους: ως μέρος ενός όλου, ως μερίδιο σε μια μοιρασιά και ως αριθμό με τη δική του θέση.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((label, i) => <button type="button" key={label} aria-pressed={mode === i} onClick={() => changing(setMode)(i)} className={buttonClass(mode === i)}>{label}</button>)}
        </div>

        {mode === 0 && <>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Είδος μερών">
            <button type="button" aria-pressed={equal} className={buttonClass(equal)} onClick={() => changing(setEqual)(true)}>Ίσα μέρη</button>
            <button type="button" aria-pressed={!equal} className={buttonClass(!equal)} onClick={() => changing(setEqual)(false)}>Άνισα μέρη</button>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Slider label="Μέρη" value={parts} onChange={changing(changeParts)} min={2} max={12} />
            <Slider label="Χρωματισμένα" value={coloured} onChange={changing(setColoured)} min={0} max={parts} />
          </div>
          <div className="mx-auto max-w-xl"><Bar widths={partOfWhole(parts, coloured, equal).widths} painted={coloured} label={barLabel(parts, coloured, equal)} /></div>
          {reveal('ποιο κλάσμα της λωρίδας είναι χρωματισμένο; Τι θα γράψεις στον παρονομαστή;')}
        </>}

        {mode === 1 && <>
          <div className="grid gap-5 sm:grid-cols-2">
            <Slider label="Σοκολάτες" value={items} onChange={changing(setItems)} min={0} max={8} />
            <Slider label="Παιδιά" value={people} onChange={changing(setPeople)} min={0} max={8} />
          </div>
          <p className="rounded-xl bg-card p-4 text-lg font-bold leading-relaxed">{items === 1 ? 'Μοιράζουμε 1 σοκολάτα' : `Μοιράζουμε ${items} ίδιες σοκολάτες`} εξίσου σε {children(people)}. Πόσο παίρνει το καθένα;</p>
          {reveal('θα πάρει λιγότερο από μία σοκολάτα, ακριβώς μία ή περισσότερο; Ποιο κλάσμα θα γράψεις;')}
        </>}

        {mode === 2 && <>
          <div className="grid gap-5 sm:grid-cols-2">
            <Slider label="Αριθμητής" value={numerator} onChange={changing(setNumerator)} min={0} max={24} />
            <Slider label="Παρονομαστής" value={denominator} onChange={changing(setDenominator)} min={1} max={8} />
          </div>
          {reveal(<>το <Frac n={numerator} d={denominator} /> είναι μικρότερο, ίσο ή μεγαλύτερο από το 1; Ανάμεσα σε ποιους φυσικούς αριθμούς βρίσκεται, ή σε ποιον φυσικό πέφτει;</>)}
        </>}

        <div role="status" aria-live="polite">
          {shown && mode === 0 && <PartResult parts={parts} coloured={coloured} equal={equal} />}
          {shown && mode === 1 && <ShareResult items={items} people={people} />}
          {shown && mode === 2 && <LineResult numerator={numerator} denominator={denominator} />}
        </div>
      </div>
    </section>
  );
}
