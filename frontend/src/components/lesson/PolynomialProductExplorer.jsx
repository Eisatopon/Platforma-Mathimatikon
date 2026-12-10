import { useState } from 'react';
import { MathText } from '@/components/MathText';
import { polynomial, fromTerms, isZero, terms, termLatex, polynomialLatex, evaluate, coefficientSumsLatex } from './polynomialModel';
import {
  multiply, partialProducts, distributedLatex, productCount, factorLatex, productDegree,
  firstTermOnlyProduct, outerTermsOnlyProduct, areaParts, CHECK_VALUES,
} from './polynomialProductModel';

const MODES = ['Μονώνυμο επί πολυώνυμο', 'Πίνακας γινομένων', 'Μοντέλο εμβαδού'];
const POWER_NAMES = ['Σταθερός όρος', 'Συντελεστής του x', 'Συντελεστής του x²'];
const INITIAL = { monomial: [3, 1], polynomial: [5, -2, 1], a: [3, 1], b: [-2, 1, 0] };
const TABLE_PRESETS = [
  ['Διώνυμο επί τριώνυμο', [2, 1], [1, -3, 1]],
  ['Οι μεσαίοι όροι απαλείφονται', [3, 1], [-3, 1, 0]],
  ['Αρχικά δεδομένα', INITIAL.a, INITIAL.b],
];
// Like terms share a tint; the reduction line below the table states the same grouping in words.
const POWER_TINT = ['bg-amber-50 dark:bg-amber-500/10', 'bg-sky-50 dark:bg-sky-500/10', 'bg-emerald-50 dark:bg-emerald-500/10', 'bg-violet-50 dark:bg-violet-500/10'];

const buttonClass = active => `rounded-xl border px-3 py-2 text-sm font-bold transition ${active ? 'border-sky-700 bg-sky-700 text-white' : 'border-border bg-background hover:border-sky-500'}`;
const cardClass = 'rounded-xl border border-border bg-card p-4';
const minus = value => String(value).replace('-', '−');
const times = n => (n === 1 ? 'x' : `${n}x`);
const wrapNegative = ([coefficient, power]) => (coefficient < 0 ? `\\left(${termLatex(coefficient, power)}\\right)` : termLatex(coefficient, power));

function Slider({ label, value, onChange, min, max }) {
  return (
    <label className="block text-sm font-bold">
      {label}: <strong>{minus(value)}</strong>
      <input className="mt-2 block w-full accent-sky-700" type="range" aria-label={label} min={min} max={max} value={value} onChange={event => onChange(Number(event.target.value))} />
    </label>
  );
}

function CoefficientInputs({ name, values, powers, onChange }) {
  const set = power => value => onChange(values.map((old, i) => (i === power ? value : old)));
  return (
    <div className={`${cardClass} space-y-3`}>
      {powers.map(power => <Slider key={power} label={`${POWER_NAMES[power]} στο ${name}`} value={values[power]} onChange={set(power)} min={-5} max={5} />)}
      <p className="text-lg font-bold">{name} = <MathText text={`$${polynomialLatex(polynomial(values))}$`} /></p>
    </div>
  );
}

function AreaModel({ x, a, b }) {
  const unit = 30, left = 46, top = 34;
  const width = (x + b) * unit, height = (x + a) * unit;
  const parts = [
    { x: 0, y: 0, w: x, h: x, label: 'x²', fill: '#e0f2fe' },
    { x, y: 0, w: b, h: x, label: times(b), fill: '#dcfce7' },
    { x: 0, y: x, w: x, h: a, label: times(a), fill: '#dcfce7' },
    { x, y: x, w: b, h: a, label: String(a * b), fill: '#fef3c7' },
  ];
  return (
    <div className="mx-auto max-w-md">
      <svg viewBox={`0 0 ${11 * unit + left + 10} ${height + top + 10}`} className="w-full" role="img" aria-label={`Ορθογώνιο με πλευρές x+${a} και x+${b}, χωρισμένο σε τέσσερα μέρη: x², ${times(b)}, ${times(a)} και ${a * b}`}>
        {parts.map(part => (
          <g key={`${part.x}-${part.y}`}>
            <rect x={left + part.x * unit} y={top + part.y * unit} width={part.w * unit} height={part.h * unit} fill={part.fill} stroke="#0369a1" strokeWidth="1.5" />
            <text x={left + (part.x + part.w / 2) * unit} y={top + (part.y + part.h / 2) * unit + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill="#0c4a6e">{part.label}</text>
          </g>
        ))}
        <text x={left + (x / 2) * unit} y={top - 10} textAnchor="middle" fontSize="15" fill="currentColor">x</text>
        <text x={left + (x + b / 2) * unit} y={top - 10} textAnchor="middle" fontSize="15" fill="currentColor">{b}</text>
        <text x={left - 14} y={top + (x / 2) * unit + 5} textAnchor="middle" fontSize="15" fill="currentColor">x</text>
        <text x={left - 14} y={top + (x + a / 2) * unit + 5} textAnchor="middle" fontSize="15" fill="currentColor">{a}</text>
        <rect x={left} y={top} width={width} height={height} fill="none" stroke="#0c4a6e" strokeWidth="2.5" />
      </svg>
    </div>
  );
}

export function PolynomialProductExplorer() {
  const [mode, setMode] = useState(0);
  const [mono, setMono] = useState(INITIAL.monomial);
  const [poly, setPoly] = useState(INITIAL.polynomial);
  const [a, setA] = useState(INITIAL.a), [b, setB] = useState(INITIAL.b);
  const [shown, setShown] = useState(false);
  const [checkIndex, setCheckIndex] = useState(0);
  const [side, setSide] = useState(3), [alpha, setAlpha] = useState(2), [beta, setBeta] = useState(4);

  // Any change of the data hides the result, so the prediction always comes first.
  const changing = setter => value => { setter(value); setShown(false); };

  const first = mode === 0 ? fromTerms([mono]) : polynomial(a);
  const second = mode === 0 ? polynomial(poly) : polynomial(b);
  const product = multiply(first, second);
  const rows = partialProducts(first, second);
  const allProducts = rows.flatMap(row => row.products);
  const zero = isZero(first) || isZero(second);
  const expression = `${factorLatex(first)}${factorLatex(second).startsWith('\\left') ? '' : '\\cdot '}${factorLatex(second)}`;
  const mistake = mode === 0 ? firstTermOnlyProduct(first, second) : outerTermsOnlyProduct(first, second);
  const mistakeReason = mode === 0 ? 'Πολλαπλασιάστηκε μόνο ο πρώτος όρος του πολυωνύμου.' : 'Υπολογίστηκαν μόνο το γινόμενο των πρώτων και το γινόμενο των τελευταίων όρων.';
  const check = CHECK_VALUES[checkIndex];
  const valueFirst = evaluate(first, check), valueSecond = evaluate(second, check), valueProduct = evaluate(product, check);
  const count = productCount(first, second);
  const parts = areaParts(side, alpha, beta);

  const reveal = question => (
    <div className={cardClass}>
      <p className="text-base leading-relaxed"><strong>Πρόβλεψε πρώτα:</strong> {question}</p>
      <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={() => setShown(current => !current)}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
    </div>
  );
  const checkBlock = (
    <div className={cardClass}>
      <h4 className="font-bold">Έλεγχος με αριθμητική τιμή</h4>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Τιμή για τον έλεγχο">
        {CHECK_VALUES.map((item, i) => <button key={item} type="button" aria-pressed={checkIndex === i} className={buttonClass(checkIndex === i)} onClick={() => setCheckIndex(i)}>{`x=${minus(item)}`}</button>)}
      </div>
      <p className="mt-3 text-base leading-relaxed">
        Για x={minus(check)} οι παράγοντες δίνουν {minus(valueFirst)} και {minus(valueSecond)}, άρα το γινόμενό τους είναι {minus(valueFirst * valueSecond + 0)}. Το ανάπτυγμα δίνει {minus(valueProduct)}: οι δύο τιμές συμφωνούν.
      </p>
      {mistake && (
        <p className="mt-3 rounded-lg bg-rose-50 p-3 text-base leading-relaxed text-rose-900 dark:bg-rose-500/10 dark:text-rose-200">
          <MathText text={`**Συχνό λάθος:** $${polynomialLatex(mistake)}$. ${mistakeReason} ${evaluate(mistake, check) === valueProduct
            ? `Για αυτή την τιμή δίνει τυχαία το ίδιο αποτέλεσμα, ${minus(valueProduct)}. Δοκίμασε άλλη τιμή.`
            : `Εδώ δίνει ${minus(evaluate(mistake, check))} αντί για ${minus(valueProduct)}.`}`} />
        </p>
      )}
      <p className="mt-3 text-sm text-muted-foreground">Ένα αριθμητικό παράδειγμα μπορεί να αποκαλύψει λάθος, αλλά δεν αποδεικνύει την ισότητα. Την εξασφαλίζει η επιμεριστική ιδιότητα.</p>
    </div>
  );
  const resultLine = (
    <div className="overflow-x-auto"><MathText className="text-lg font-bold" text={`$$${expression}=${polynomialLatex(product)}$$`} /></div>
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-sky-200 bg-gradient-to-br from-sky-50 via-white to-cyan-50 dark:border-sky-500/30 dark:from-sky-500/10 dark:via-card dark:to-cyan-500/10">
      <header className="border-b border-sky-200 p-4 sm:p-5 dark:border-sky-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-sky-800 dark:text-sky-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο πολλαπλασιασμού</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Δες κάθε γινόμενο χωριστά, πρόβλεψε το ανάπτυγμα και έλεγξέ το με αριθμητικές τιμές. Όλοι οι υπολογισμοί γίνονται ακριβώς.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((name, i) => <button type="button" key={name} aria-pressed={mode === i} onClick={() => { setMode(i); setShown(false); }} className={buttonClass(mode === i)}>{name}</button>)}
        </div>

        {mode === 0 && <>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className={`${cardClass} space-y-3`}>
              <Slider label="Συντελεστής του μονωνύμου" value={mono[0]} onChange={changing(v => setMono([v, mono[1]]))} min={-5} max={5} />
              <Slider label="Εκθέτης του μονωνύμου" value={mono[1]} onChange={changing(v => setMono([mono[0], v]))} min={0} max={2} />
              <p className="text-lg font-bold">Μονώνυμο = <MathText text={`$${polynomialLatex(first)}$`} /></p>
            </div>
            <CoefficientInputs name="Πολυώνυμο" values={poly} powers={[2, 1, 0]} onChange={changing(setPoly)} />
          </div>
          {reveal('πόσα γινόμενα θα κάνεις και ποιο πρόσημο θα έχει το καθένα;')}
          {shown && <>
            <div className={cardClass} role="status" aria-live="polite">
              {zero ? <p className="text-base leading-relaxed">Ένας παράγοντας είναι 0, άρα το γινόμενο είναι 0.</p> : <>
                <p className="text-base leading-relaxed">Το πολυώνυμο έχει {terms(second).length} {terms(second).length === 1 ? 'όρο' : 'όρους'}, άρα το μονώνυμο πολλαπλασιάζεται {terms(second).length} {terms(second).length === 1 ? 'φορά' : 'φορές'}:</p>
                <ol className="mt-3 list-decimal space-y-2 pl-5 text-base leading-relaxed">
                  {rows[0].products.map((item, i) => (
                    <li key={item[1]}><MathText text={`$${factorLatex(first)}\\cdot ${wrapNegative(terms(second)[i])}=${termLatex(item[0], item[1])}$`} /></li>
                  ))}
                </ol>
                <div className="mt-3">{resultLine}</div>
                <p className="mt-2 text-base leading-relaxed">Οι συντελεστές πολλαπλασιάζονται με τα πρόσημά τους και οι εκθέτες του x προστίθενται.</p>
              </>}
            </div>
            {checkBlock}
          </>}
        </>}

        {mode === 1 && <>
          <div className="grid gap-5 sm:grid-cols-2">
            <CoefficientInputs name="Α" values={a} powers={[1, 0]} onChange={changing(setA)} />
            <CoefficientInputs name="Β" values={b} powers={[2, 1, 0]} onChange={changing(setB)} />
          </div>
          {reveal('πόσα γινόμενα προκύπτουν πριν από την αναγωγή και ποιοι όροι θα είναι όμοιοι;')}
          {shown && <>
            <div className={`${cardClass} overflow-x-auto`} role="status" aria-live="polite">
              {zero ? <p className="text-base leading-relaxed">Ένας παράγοντας είναι 0, άρα το γινόμενο είναι 0.</p> : <>
                <table className="w-full border-separate border-spacing-1 text-center text-base">
                  <caption className="sr-only">Πίνακας γινομένων: κάθε όρος του Α με κάθε όρο του Β</caption>
                  <thead><tr><th scope="col" className="p-2 text-muted-foreground">×</th>{terms(second).map(([coefficient, power]) => <th key={power} scope="col" className="p-2"><MathText text={`$${termLatex(coefficient, power)}$`} /></th>)}</tr></thead>
                  <tbody>
                    {rows.map(row => (
                      <tr key={row.term[1]}>
                        <th scope="row" className="p-2"><MathText text={`$${termLatex(row.term[0], row.term[1])}$`} /></th>
                        {row.products.map(([coefficient, power]) => <td key={power} className={`rounded-lg p-2 ${POWER_TINT[power]}`}><MathText text={`$${termLatex(coefficient, power)}$`} /></td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-3 text-base leading-relaxed">Κάθε όρος του Α πολλαπλασιάζεται με κάθε όρο του Β: {terms(first).length}·{terms(second).length}={count} γινόμενα. Τα κελιά με το ίδιο χρώμα περιέχουν όμοιους όρους.</p>
                <ol className="mt-3 list-decimal space-y-2 pl-5 text-base leading-relaxed">
                  <li>Γράφω όλα τα γινόμενα:<div className="overflow-x-auto"><MathText text={`$$${distributedLatex(first, second)}$$`} /></div></li>
                  <li>Κάνω αναγωγή ομοίων όρων:<div className="overflow-x-auto"><MathText text={`$$${coefficientSumsLatex(allProducts)}$$`} /></div></li>
                </ol>
                {resultLine}
                <p className="mt-2 text-base leading-relaxed">Ο βαθμός του γινομένου είναι το άθροισμα των βαθμών: {productDegree(first, second)}. Ο σταθερός όρος είναι το γινόμενο των σταθερών όρων: {minus((first[0] || 0) * (second[0] || 0) + 0)}.</p>
              </>}
            </div>
            {checkBlock}
          </>}
          <div className="flex flex-wrap gap-2">
            {TABLE_PRESETS.map(([label, one, two]) => <button key={label} type="button" className={buttonClass(false)} onClick={() => { setA(one); setB(two); setShown(false); }}>{label}</button>)}
          </div>
        </>}

        {mode === 2 && <>
          <div className="grid gap-5 sm:grid-cols-3">
            <div className={cardClass}><Slider label="Μήκος x" value={side} onChange={setSide} min={1} max={6} /></div>
            <div className={cardClass}><Slider label="Αριθμός α" value={alpha} onChange={setAlpha} min={1} max={5} /></div>
            <div className={cardClass}><Slider label="Αριθμός β" value={beta} onChange={setBeta} min={1} max={5} /></div>
          </div>
          <p className={`${cardClass} text-base leading-relaxed`}><strong>Πρόβλεψε πρώτα:</strong> όταν μεγαλώνει το x, ποια από τα τέσσερα μέρη μεγαλώνουν και ποιο μένει ίδιο;</p>
          <div className={cardClass}><AreaModel x={side} a={alpha} b={beta} /></div>
          <div className={cardClass} role="status" aria-live="polite">
            <p className="text-base leading-relaxed">Το ορθογώνιο έχει πλευρές x+{alpha} και x+{beta}. Το εμβαδόν του είναι το άθροισμα των τεσσάρων μερών:</p>
            <div className="mt-2 overflow-x-auto"><MathText className="text-lg font-bold" text={`$$(x+${alpha})(x+${beta})=x^{2}+${times(beta)}+${times(alpha)}+${alpha * beta}=${polynomialLatex(multiply(polynomial([alpha, 1]), polynomial([beta, 1])))}$$`} /></div>
            <p className="mt-2 text-base leading-relaxed">Για x={side}: {side + alpha}·{side + beta}={parts.total} και {parts.square}+{parts.top}+{parts.side}+{parts.corner}={parts.total}.</p>
            <p className="mt-2 text-base leading-relaxed">Αν κρατήσεις μόνο το x² και το {alpha * beta}, λείπουν τα δύο ορθογώνια {times(beta)} και {times(alpha)}.</p>
            <p className="mt-2 text-sm text-muted-foreground">Το σχήμα δείχνει θετικά μήκη. Ο κανόνας ισχύει για όλους τους αριθμούς, επειδή στηρίζεται στην επιμεριστική ιδιότητα.</p>
          </div>
        </>}
      </div>
    </section>
  );
}
