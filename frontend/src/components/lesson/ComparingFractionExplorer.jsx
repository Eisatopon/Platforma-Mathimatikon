import { useState } from 'react';
import { benchmark, commonDenominator, compareSameTerm, zone } from './comparingFractionModel';
import { BarRow, TwoLines } from './EquivalentFractionExplorer';
import { Eq, Frac, Slider, blockClass, buttonClass, cardClass, mistakeClass } from './FractionExplorer';

const MODES = ['Ένας όρος ίδιος', 'Κάνε τα ομώνυμα', 'Οδηγοί: 1/2 και 1'];
const TERMS = [['denominator', 'Ίδιος παρονομαστής'], ['numerator', 'Ίδιος αριθμητής']];

const lineNote = (a, b, c, d, sign) => (sign === '=' ? '' : `Δεξιότερα είναι το ${sign === '>' ? `${a}/${b}` : `${c}/${d}`}.`);

function SameTermResult({ same, shared, first, second }) {
  const { a, b, c, d, sign, mistake } = compareSameTerm(same, shared, first, second);
  const one = <Frac n={a} d={b} />, two = <Frac n={c} d={d} />;
  let why;
  if (a === c && b === d) why = <>Έγραψες δύο φορές το ίδιο κλάσμα.</>;
  else if (same === 'denominator') why = <>Τα μέρη έχουν ίδιο μέγεθος: το καθένα είναι <Frac n={1} d={b} />. Άρα μετράει μόνο πόσα παίρνουμε. Αφού <Eq>{a} {sign} {c}</Eq>, έχουμε <Eq>{one} {sign} {two}</Eq>.</>;
  else if (a === 0) why = <>Δεν παίρνουμε κανένα μέρος. Και τα δύο κλάσματα είναι ίσα με 0, όποιος και αν είναι ο παρονομαστής.</>;
  else why = <>Παίρνουμε {a === 1 ? 'από ένα μέρος' : `από ${a} μέρη`} και στις δύο λωρίδες. Στη λωρίδα με τα λιγότερα μέρη κάθε μέρος είναι μεγαλύτερο: <Eq><Frac n={1} d={Math.min(b, d)} /> &gt; <Frac n={1} d={Math.max(b, d)} /></Eq>.</>;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black"><Eq>{one} {sign} {two}</Eq></p>
        <div className="max-w-xl space-y-3"><BarRow n={a} d={b} /><BarRow n={c} d={d} /></div>
        <p>{why}</p>
      </div>
      {mistake && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> «{Math.max(b, d)} &gt; {Math.min(b, d)}, άρα το <Frac n={a} d={Math.max(b, d)} /> είναι μεγαλύτερο». Μεγαλύτερος παρονομαστής σημαίνει περισσότερα αλλά μικρότερα μέρη.</p>}
    </div>
  );
}

function CommonResult({ a, b, c, d }) {
  const item = commonDenominator(a, b, c, d), { sign, common, factors, numerators, products, mistake } = item;
  const one = <Frac n={a} d={b} />, two = <Frac n={c} d={d} />;
  const convert = (n, den, factor, result) => <Eq><Frac n={n} d={den} /> = {factor > 1 && <><Frac n={`${n}·${factor}`} d={`${den}·${factor}`} /> = </>}<Frac n={result} d={common} /></Eq>;
  const length = Math.max(1, Math.ceil(a / b), Math.ceil(c / d));
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black">{item.identical ? 'Έγραψες δύο φορές το ίδιο κλάσμα.' : <Eq>{one} {sign} {two}</Eq>}</p>
        {!item.identical && <>
          {b === d
            ? <p>Τα κλάσματα είναι ήδη ομώνυμα. Συγκρίνουμε τους αριθμητές: <Eq>{a} {sign} {c}</Eq>.</p>
            : <>
              <p><strong>Κοινός παρονομαστής:</strong> το ΕΚΠ των {b} και {d} είναι {common}.</p>
              <p>{factors[0] === 1 ? <>Το {one} μένει όπως είναι.</> : convert(a, b, factors[0], numerators[0])}<br />{factors[1] === 1 ? <>Το {two} μένει όπως είναι.</> : convert(c, d, factors[1], numerators[1])}</p>
              <p><strong>Συγκρίνουμε τους αριθμητές:</strong> <Eq>{numerators[0]} {sign} {numerators[1]}</Eq>.</p>
              <p><strong>Έλεγχος με χιαστί γινόμενα:</strong> <Eq>{a}·{d} = {products[0]}</Eq> για το {one} και <Eq>{c}·{b} = {products[1]}</Eq> για το {two}. Πράγματι <Eq>{products[0]} {sign} {products[1]}</Eq>.</p>
            </>}
          <div className="max-w-xl"><TwoLines a={a} b={b} c={c} d={d} length={length} note={lineNote(a, b, c, d, sign)} /></div>
          <p>{sign === '=' ? 'Τα δύο σημεία είναι στην ίδια θέση. Τα κλάσματα είναι ισοδύναμα.' : <>Δεξιότερα βρίσκεται το {sign === '>' ? one : two}. Αυτό είναι το μεγαλύτερο.</>}</p>
        </>}
      </div>
      {mistake?.kind === 'gap' && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> «{mistake.gap === 1 ? 'Λείπει 1 μέρος' : `Λείπουν ${mistake.gap} μέρη`} και από τα δύο για να γίνουν 1, άρα είναι ίσα». Τα μέρη που λείπουν δεν έχουν ίδιο μέγεθος: είναι <Frac n={mistake.gap} d={b} /> και <Frac n={mistake.gap} d={d} />.</p>}
      {mistake?.kind === 'terms' && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> «Το {mistake.bigger === 'first' ? one : two} έχει μεγαλύτερους όρους, άρα είναι μεγαλύτερο». Εδώ {sign === '=' ? 'τα κλάσματα είναι ίσα' : 'είναι το μικρότερο'}. Δεν συγκρίνουμε τους όρους χωριστά.</p>}
    </div>
  );
}

function ZoneLine({ n, d }) {
  const place = ['είναι ίσο με 0', 'είναι μικρότερο από το 1/2', 'είναι ίσο με 1/2', 'είναι ανάμεσα στο 1/2 και στο 1', 'είναι ίσο με 1', 'είναι μεγαλύτερο από το 1'][zone(n, d)];
  const sign = 2 * n < d ? '<' : 2 * n > d ? '>' : '=';
  return <p><Frac n={n} d={d} />: {n > 0 && n < d && <>το διπλάσιο του αριθμητή είναι <Eq>2·{n} = {2 * n}</Eq> και <Eq>{2 * n} {sign} {d}</Eq>. Άρα </>}{n >= d && <>ο αριθμητής είναι <Eq>{n} {n > d ? '>' : '='} {d}</Eq>. Άρα </>}{place}.</p>;
}

function BenchmarkResult({ a, b, c, d }) {
  const { sign, reason, gap, length } = benchmark(a, b, c, d), item = commonDenominator(a, b, c, d);
  const one = <Frac n={a} d={b} />, two = <Frac n={c} d={d} />, enough = reason === 'zones' || reason === 'equal';
  const bigger = sign === '>' ? one : two, parts = <><Frac n={gap} d={b} /> και <Frac n={gap} d={d} /></>;
  const small = <Eq><Frac n={gap} d={Math.max(b, d)} /> &lt; <Frac n={gap} d={Math.min(b, d)} /></Eq>;
  const homonyms = <>Τα κάνουμε ομώνυμα με παρονομαστή {item.common}: <Eq><Frac n={item.numerators[0]} d={item.common} /> {sign} <Frac n={item.numerators[1]} d={item.common} /></Eq>.</>;
  const next = {
    denominator: <>Έχουν όμως ίδιο παρονομαστή, άρα συγκρίνουμε τους αριθμητές: <Eq>{a} {sign} {c}</Eq>.</>,
    numerator: <>Έχουν όμως ίδιο αριθμητή, άρα μεγαλύτερο είναι αυτό με τον μικρότερο παρονομαστή: το {bigger}.</>,
    missing: <>{homonyms} <strong>Πρόκληση, χωρίς ομώνυμα:</strong> κοίτα πόσο λείπει από το 1. Λείπουν {parts}. Αφού {small}, το {bigger} είναι πιο κοντά στο 1. Άρα είναι μεγαλύτερο.</>,
    extra: <>{homonyms} <strong>Πρόκληση, χωρίς ομώνυμα:</strong> κοίτα πόσο περνούν το 1. Περνούν κατά {parts}. Αφού {small}, το {bigger} περνά το 1 περισσότερο. Άρα είναι μεγαλύτερο.</>,
    common: homonyms,
  }[reason];
  return (
    <div className={blockClass}>
      <p className="text-xl font-black">{reason === 'identical' ? 'Έγραψες δύο φορές το ίδιο κλάσμα.' : <>{enough ? 'Οι οδηγοί αρκούν' : 'Οι οδηγοί δεν αρκούν εδώ'}: <Eq>{one} {sign} {two}</Eq></>}</p>
      <ZoneLine n={a} d={b} />
      {reason !== 'identical' && <ZoneLine n={c} d={d} />}
      <div className="max-w-xl"><TwoLines a={a} b={b} c={c} d={d} length={length} half note={lineNote(a, b, c, d, sign)} /></div>
      {reason === 'zones' && <p>Τα δύο κλάσματα έχουν διαφορετική θέση ως προς τους οδηγούς. Δεν χρειάζεται κοινός παρονομαστής.</p>}
      {reason === 'equal' && <p>Και τα δύο είναι ίσα με τον ίδιο αριθμό.</p>}
      {next && <p>Βρίσκονται και τα δύο στην ίδια περιοχή. {next}</p>}
    </div>
  );
}

export function ComparingFractionExplorer() {
  const [mode, setMode] = useState(0), [shown, setShown] = useState(false);
  const [same, setSame] = useState('denominator');
  const [parts, setParts] = useState(8), [first, setFirst] = useState(3), [second, setSecond] = useState(5);
  const [taken, setTaken] = useState(3), [firstParts, setFirstParts] = useState(5), [secondParts, setSecondParts] = useState(8);
  const [a, setA] = useState(3), [b, setB] = useState(4), [c, setC] = useState(5), [d, setD] = useState(6);
  const [e, setE] = useState(3), [f, setF] = useState(7), [g, setG] = useState(5), [h, setH] = useState(9);

  // Any change of the data hides the result, so the prediction always comes first.
  const changing = setter => value => { setter(value); setShown(false); };
  const changeParts = value => { setParts(value); setFirst(Math.min(first, value)); setSecond(Math.min(second, value)); };
  // The bars show fractions up to 1, so no denominator is smaller than the common numerator.
  const changeTaken = value => { setTaken(value); setFirstParts(Math.max(firstParts, value)); setSecondParts(Math.max(secondParts, value)); };

  const reveal = question => (
    <div className={cardClass}>
      <p className="text-base leading-loose"><strong>Πρόβλεψε πρώτα:</strong> {question}</p>
      <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={() => setShown(current => !current)}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
    </div>
  );
  const pair = (n1, d1, n2, d2) => <><Frac n={n1} d={d1} /> και <Frac n={n2} d={d2} /></>;
  const fourSliders = (values, setters) => (
    <div className="grid gap-5 sm:grid-cols-2">
      {['Πρώτος αριθμητής', 'Πρώτος παρονομαστής', 'Δεύτερος αριθμητής', 'Δεύτερος παρονομαστής'].map((label, i) => <Slider key={label} label={label} value={values[i]} onChange={changing(setters[i])} min={i % 2 === 0 ? 0 : 2} max={12} />)}
    </div>
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο σύγκρισης κλασμάτων</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Βρες ποιο κλάσμα είναι μεγαλύτερο με τρεις τρόπους. Μετά διάλεξε ποιος τρόπος είναι πιο γρήγορος κάθε φορά.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((label, i) => <button type="button" key={label} aria-pressed={mode === i} onClick={() => changing(setMode)(i)} className={buttonClass(mode === i)}>{label}</button>)}
        </div>

        {mode === 0 && <>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Ποιος όρος είναι ίδιος">
            {TERMS.map(([key, label]) => <button type="button" key={key} aria-pressed={same === key} onClick={() => changing(setSame)(key)} className={buttonClass(same === key)}>{label}</button>)}
          </div>
          {same === 'denominator'
            ? <div className="grid gap-5 sm:grid-cols-3">
              <Slider label="Κοινός παρονομαστής" value={parts} onChange={changing(changeParts)} min={2} max={12} />
              <Slider label="Πρώτος αριθμητής" value={first} onChange={changing(setFirst)} min={0} max={parts} />
              <Slider label="Δεύτερος αριθμητής" value={second} onChange={changing(setSecond)} min={0} max={parts} />
            </div>
            : <div className="grid gap-5 sm:grid-cols-3">
              <Slider label="Κοινός αριθμητής" value={taken} onChange={changing(changeTaken)} min={0} max={8} />
              <Slider label="Πρώτος παρονομαστής" value={firstParts} onChange={changing(setFirstParts)} min={Math.max(2, taken)} max={12} />
              <Slider label="Δεύτερος παρονομαστής" value={secondParts} onChange={changing(setSecondParts)} min={Math.max(2, taken)} max={12} />
            </div>}
          {reveal(same === 'denominator'
            ? <>δύο ίδιες λωρίδες έχουν χρωματισμένα τα {pair(first, parts, second, parts)}. Σε ποια είναι μεγαλύτερο το χρωματισμένο κομμάτι;</>
            : <>δύο ίδιες λωρίδες έχουν χρωματισμένα τα {pair(taken, firstParts, taken, secondParts)}. Σε ποια είναι μεγαλύτερο κάθε μέρος; Σε ποια είναι μεγαλύτερο το χρωματισμένο κομμάτι;</>)}
        </>}

        {mode === 1 && <>
          {fourSliders([a, b, c, d], [setA, setB, setC, setD])}
          {reveal(<>ποιο είναι μεγαλύτερο από τα {pair(a, b, c, d)}; Με ποιον κοινό παρονομαστή θα το ελέγξεις;</>)}
        </>}

        {mode === 2 && <>
          {fourSliders([e, f, g, h], [setE, setF, setG, setH])}
          {reveal(<>πού βρίσκονται τα {pair(e, f, g, h)} σε σχέση με το <Frac n={1} d={2} /> και το 1; Αρκεί αυτό για να τα συγκρίνεις;</>)}
        </>}

        <div role="status" aria-live="polite">
          {shown && mode === 0 && <SameTermResult same={same} shared={same === 'denominator' ? parts : taken} first={same === 'denominator' ? first : firstParts} second={same === 'denominator' ? second : secondParts} />}
          {shown && mode === 1 && <CommonResult a={a} b={b} c={c} d={d} />}
          {shown && mode === 2 && <BenchmarkResult a={e} b={f} c={g} d={h} />}
        </div>
      </div>
    </section>
  );
}
