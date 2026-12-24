import { useState } from 'react';
import { formatNumber } from './naturalNumberModel';
import {
  OPERATION_NAMES, operate, propertyCheck, distributive, mentalProduct, TEMPLATES, expressionText,
  evaluateSteps, leftToRight, describeStep,
} from './naturalOperationsModel';

const MODES = ['Ιδιότητες των πράξεων', 'Επιμεριστική ιδιότητα', 'Σειρά πράξεων'];
const PROPERTIES = [['commutative', 'Αντιμεταθετική'], ['associative', 'Προσεταιριστική']];
const ROUND_NUMBERS = [20, 50, 100];
const OFFSETS = [-3, -2, -1, 1, 2, 3];
const LETTERS = ['α', 'β', 'γ', 'δ'];
const OPERATION_IN = { '+': 'στην πρόσθεση', '*': 'στον πολλαπλασιασμό', '-': 'στην αφαίρεση' };
const SUBJECT = { '+': 'Η πρόσθεση', '*': 'Ο πολλαπλασιασμός' };
// Feminine form (πρόσθεση, αφαίρεση) and masculine form (πολλαπλασιασμός) of each property's name.
const ADJECTIVE = { commutative: ['αντιμεταθετική', 'αντιμεταθετικός'], associative: ['προσεταιριστική', 'προσεταιριστικός'] };
const GENERAL = {
  '+': { commutative: 'α + β = β + α', associative: '(α + β) + γ = α + (β + γ)' },
  '*': { commutative: 'α·β = β·α', associative: '(α·β)·γ = α·(β·γ)' },
};

const buttonClass = active => `rounded-xl border px-3 py-2 text-sm font-bold transition ${active ? 'border-violet-700 bg-violet-700 text-white' : 'border-border bg-background hover:border-violet-500'}`;
const cardClass = 'rounded-xl border border-border bg-card p-4';
const show = value => (value === null ? 'δεν γίνεται' : formatNumber(value));

function Slider({ label, value, onChange, min, max, display }) {
  return (
    <label className="block text-sm font-bold">
      {label}: <strong>{display ?? value}</strong>
      <input className="mt-2 block w-full accent-violet-700" type="range" aria-label={label} min={min} max={max} value={value} onChange={event => onChange(Number(event.target.value))} />
    </label>
  );
}

function ArrayModel({ a, b, c }) {
  const unit = Math.min(22, 440 / (b + c)), top = 8;
  // Centre the drawing inside its fixed-width canvas.
  const left = 8 + (462 - ((b + c) * unit + 6)) / 2;
  return (
    <div className="mx-auto max-w-lg">
      <svg viewBox={`0 0 ${21 * 22 + 16} ${a * unit + 16}`} className="w-full" role="img" aria-label={`Ορθογώνιο με ${a} σειρές και ${b + c} στήλες, χωρισμένο σε δύο μέρη με ${b} και ${c} στήλες`}>
        {Array.from({ length: a }).flatMap((_, row) => Array.from({ length: b + c }).map((__, column) => (
          <rect key={`${row}-${column}`} x={left + column * unit + (column >= b ? 6 : 0)} y={top + row * unit} width={unit - 2} height={unit - 2} rx="3" fill={column < b ? '#bae6fd' : '#bbf7d0'} stroke={column < b ? '#0369a1' : '#15803d'} strokeWidth="1" />
        )))}
      </svg>
    </div>
  );
}

export function NaturalOperationsExplorer() {
  const [mode, setMode] = useState(0);
  const [op, setOp] = useState('+'), [property, setProperty] = useState('commutative');
  const [numbers, setNumbers] = useState([9, 5, 3]);
  const [grid, setGrid] = useState([3, 5, 2]);
  const [factor, setFactor] = useState(7), [round, setRound] = useState(100), [offsetIndex, setOffsetIndex] = useState(4);
  const [templateId, setTemplateId] = useState('plain'), [values, setValues] = useState([10, 2, 5, 4]);
  const [shown, setShown] = useState(false), [mentalShown, setMentalShown] = useState(false);

  // Any change of the data hides the result, so the prediction always comes first.
  const changing = setter => value => { setter(value); setShown(false); };
  const setAt = (list, setter, index) => value => { setter(list.map((old, i) => (i === index ? value : old))); setShown(false); };

  const [a, b, c] = numbers;
  const check = propertyCheck(op, property, a, b, c);
  const propertyName = ADJECTIVE[property][op === '*' ? 1 : 0];
  const used = property === 'commutative' ? [a, b] : [a, b, c];

  const parts = distributive(...grid);
  const mental = mentalProduct(factor, round, OFFSETS[offsetIndex]);
  const mentalWrong = mental.sign === '+' ? mental.big + Math.abs(OFFSETS[offsetIndex]) : mental.big - Math.abs(OFFSETS[offsetIndex]);

  const template = TEMPLATES.find(item => item.id === templateId);
  const count = template.build(LETTERS).filter(token => LETTERS.includes(token)).length;
  const tokens = template.build(values);
  const evaluation = evaluateSteps(tokens);
  const mistake = leftToRight(tokens);
  const chainWrong = templateId === 'chain' ? operate(values[0], operate(values[1], values[2], '+'), '-') : null;

  const reveal = question => (
    <div className={cardClass}>
      <p className="text-base leading-relaxed"><strong>Πρόβλεψε πρώτα:</strong> {question}</p>
      <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={() => setShown(current => !current)}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
    </div>
  );
  const side = (title, item) => (
    <div className={cardClass}>
      <div className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">{title}</div>
      <p className="mt-2 text-xl font-black tabular-nums">{[item.text, ...item.steps, show(item.value)].join(' = ')}</p>
    </div>
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-fuchsia-50 dark:border-violet-500/30 dark:from-violet-500/10 dark:via-card dark:to-fuchsia-500/10">
      <header className="border-b border-violet-200 p-4 sm:p-5 dark:border-violet-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-violet-800 dark:text-violet-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο πράξεων</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Δοκίμασε τις ιδιότητες των πράξεων με δικούς σου αριθμούς, δες την επιμεριστική ιδιότητα σε σχήμα και μάθε με ποια σειρά γίνονται οι πράξεις.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((name, i) => <button type="button" key={name} aria-pressed={mode === i} onClick={() => { setMode(i); setShown(false); }} className={buttonClass(mode === i)}>{name}</button>)}
        </div>

        {mode === 0 && <>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Πράξη">
            {Object.entries(OPERATION_NAMES).map(([symbol, name]) => <button key={symbol} type="button" aria-pressed={op === symbol} className={buttonClass(op === symbol)} onClick={() => changing(setOp)(symbol)}>{name}</button>)}
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Ιδιότητα">
            {PROPERTIES.map(([id, name]) => <button key={id} type="button" aria-pressed={property === id} className={buttonClass(property === id)} onClick={() => changing(setProperty)(id)}>{name}</button>)}
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            {(property === 'commutative' ? [0, 1] : [0, 1, 2]).map(i => <div key={i} className={cardClass}><Slider label={`Αριθμός ${LETTERS[i]}`} value={numbers[i]} onChange={setAt(numbers, setNumbers, i)} min={0} max={12} /></div>)}
          </div>
          {reveal(property === 'commutative' ? `αν αλλάξεις τη σειρά των δύο αριθμών, θα βγει το ίδιο αποτέλεσμα ${OPERATION_IN[op]};` : 'αν αλλάξεις τη θέση της παρένθεσης, θα βγει το ίδιο αποτέλεσμα;')}
          {shown && <>
            <div className="grid gap-5 sm:grid-cols-2" role="status" aria-live="polite">
              {side(property === 'commutative' ? 'Με τη σειρά α, β' : 'Παρένθεση στους δύο πρώτους', check.left)}
              {side(property === 'commutative' ? 'Με τη σειρά β, α' : 'Παρένθεση στους δύο τελευταίους', check.right)}
            </div>
            <div className={`${cardClass} space-y-2 text-base leading-relaxed`}>
              {op !== '-' && <p>Τα δύο αποτελέσματα είναι ίσα. Αυτό ισχύει για όλους τους φυσικούς αριθμούς: <strong>{GENERAL[op][property]}</strong>. {SUBJECT[op]} είναι {propertyName}.</p>}
              {op === '-' && !check.holds && <p>Τα δύο αποτελέσματα δεν είναι ίσα. Η αφαίρεση <strong>δεν</strong> είναι {propertyName}.{(check.left.value === null || check.right.value === null) && ' Μια αφαίρεση γίνεται στους φυσικούς αριθμούς μόνο όταν ο πρώτος αριθμός είναι μεγαλύτερος ή ίσος με τον δεύτερο.'}</p>}
              {op === '-' && check.holds && <p>Εδώ τα δύο αποτελέσματα συμπίπτουν, αλλά αυτό δεν ισχύει πάντα. Η αφαίρεση δεν είναι {propertyName}. Δοκίμασε άλλους αριθμούς.</p>}
              {op === '+' && used.includes(0) && <p>Το 0 δεν αλλάζει το άθροισμα: α + 0 = α.</p>}
              {op === '*' && used.includes(0) && <p>Όταν ένας παράγοντας είναι 0, το γινόμενο είναι 0.</p>}
              {op === '*' && !used.includes(0) && used.includes(1) && <p>Το 1 δεν αλλάζει το γινόμενο: α·1 = α.</p>}
            </div>
          </>}
        </>}

        {mode === 1 && <>
          <div className="grid gap-5 sm:grid-cols-3">
            <div className={cardClass}><Slider label="Σειρές α" value={grid[0]} onChange={v => setGrid([v, grid[1], grid[2]])} min={1} max={9} /></div>
            <div className={cardClass}><Slider label="Μπλε στήλες β" value={grid[1]} onChange={v => setGrid([grid[0], v, grid[2]])} min={1} max={12} /></div>
            <div className={cardClass}><Slider label="Πράσινες στήλες γ" value={grid[2]} onChange={v => setGrid([grid[0], grid[1], v])} min={1} max={9} /></div>
          </div>
          <p className={`${cardClass} text-base leading-relaxed`}><strong>Πρόβλεψε πρώτα:</strong> πόσα τετραγωνάκια έχει όλο το σχήμα; Μπορείς να τα μετρήσεις με δύο τρόπους;</p>
          <div className={cardClass}><ArrayModel a={grid[0]} b={grid[1]} c={grid[2]} /></div>
          <div className={`${cardClass} space-y-2 text-base leading-relaxed`} role="status" aria-live="polite">
            <p>Όλο μαζί: {grid[0]} σειρές με {grid[1]} + {grid[2]} τετραγωνάκια η καθεμία. <strong className="tabular-nums">{grid[0]}·({grid[1]} + {grid[2]}) = {grid[0]}·{parts.sum} = {parts.whole}</strong></p>
            <p>Σε δύο κομμάτια: το μπλε και το πράσινο. <strong className="tabular-nums">{grid[0]}·{grid[1]} + {grid[0]}·{grid[2]} = {parts.first} + {parts.second} = {parts.whole}</strong></p>
            <p>Οι δύο τρόποι μετρούν τα ίδια τετραγωνάκια. Αυτή είναι η επιμεριστική ιδιότητα: <strong>α·(β + γ) = α·β + α·γ</strong>.</p>
          </div>
          <div className={`${cardClass} space-y-3`}>
            <h4 className="font-bold">Νοερός υπολογισμός με την επιμεριστική</h4>
            <div className="grid gap-4 sm:grid-cols-2">
              <Slider label="Παράγοντας" value={factor} onChange={v => { setFactor(v); setMentalShown(false); }} min={2} max={9} />
              <Slider label="Απόσταση από τον στρογγυλό αριθμό" value={offsetIndex} onChange={v => { setOffsetIndex(v); setMentalShown(false); }} min={0} max={5} display={String(OFFSETS[offsetIndex]).replace('-', '−')} />
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Στρογγυλός αριθμός">
              {ROUND_NUMBERS.map(item => <button key={item} type="button" aria-pressed={round === item} className={buttonClass(round === item)} onClick={() => { setRound(item); setMentalShown(false); }}>{item}</button>)}
            </div>
            <p className="text-2xl font-black tabular-nums">{factor}·{mental.number}</p>
            <p className="text-base leading-relaxed"><strong>Πρόβλεψε πρώτα:</strong> πώς θα γράψεις το {mental.number} με τη βοήθεια του {round}, για να το υπολογίσεις με το μυαλό;</p>
            <button type="button" aria-expanded={mentalShown} className={buttonClass(mentalShown)} onClick={() => setMentalShown(current => !current)}>{mentalShown ? 'Κρύψε τον υπολογισμό' : 'Δείξε τον υπολογισμό'}</button>
            {mentalShown && <div className="space-y-2" role="status" aria-live="polite">
              <p className="overflow-x-auto text-lg font-bold tabular-nums">{mental.line}</p>
              <p className="rounded-lg bg-rose-50 p-3 text-base leading-relaxed text-rose-900 dark:bg-rose-500/10 dark:text-rose-200"><strong>Συχνό λάθος:</strong> {factor}·{round} {mental.sign} {Math.abs(OFFSETS[offsetIndex])} = {formatNumber(mentalWrong)}. Ο παράγοντας {factor} πολλαπλασιάζεται και με τους δύο όρους της παρένθεσης.</p>
            </div>}
          </div>
        </>}

        {mode === 2 && <>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Μορφή παράστασης">
            {TEMPLATES.map(item => <button key={item.id} type="button" aria-pressed={templateId === item.id} className={buttonClass(templateId === item.id)} onClick={() => changing(setTemplateId)(item.id)}>{item.label}</button>)}
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {LETTERS.slice(0, count).map((letter, i) => <div key={letter} className={cardClass}><Slider label={`Αριθμός ${letter}`} value={values[i]} onChange={setAt(values, setValues, i)} min={1} max={10} /></div>)}
          </div>
          <div className="rounded-xl bg-card p-4 text-center text-3xl font-black tabular-nums">{expressionText(tokens)}</div>
          {reveal('ποια πράξη θα κάνεις πρώτη και ποιο θα είναι το αποτέλεσμα;')}
          {shown && (
            <div className={cardClass} role="status" aria-live="polite">
              <ol className="list-decimal space-y-2 pl-5 text-base leading-relaxed">
                {evaluation.steps.map((item, i) => <li key={i}>{describeStep(item)}{item.tokens && item.tokens.length > 1 && <span className="tabular-nums"> → {expressionText(item.tokens)}</span>}</li>)}
              </ol>
              {evaluation.value === null
                ? <p className="mt-3 rounded-lg bg-rose-50 p-3 text-base leading-relaxed text-rose-900 dark:bg-rose-500/10 dark:text-rose-200">Η αφαίρεση αυτή δεν γίνεται στους φυσικούς αριθμούς, επειδή ο πρώτος αριθμός είναι μικρότερος από τον δεύτερο. Άλλαξε τους αριθμούς.</p>
                : <p className="mt-3 text-center text-2xl font-black tabular-nums">{expressionText(tokens)} = {formatNumber(evaluation.value)}</p>}
              <p className="mt-2 text-base leading-relaxed">
                {templateId === 'chain' ? 'Η πρόσθεση και η αφαίρεση έχουν την ίδια προτεραιότητα. Γίνονται με τη σειρά που γράφονται, από αριστερά προς τα δεξιά.'
                  : 'Πρώτα οι παρενθέσεις, μετά οι πολλαπλασιασμοί και στο τέλος οι προσθέσεις και οι αφαιρέσεις.'}
              </p>
              {mistake && <p className="mt-3 rounded-lg bg-rose-50 p-3 text-base leading-relaxed text-rose-900 dark:bg-rose-500/10 dark:text-rose-200"><strong>Συχνό λάθος:</strong> αν κάνεις τις πράξεις με τη σειρά που γράφονται, χωρίς να δώσεις προτεραιότητα στον πολλαπλασιασμό, βγαίνει {formatNumber(mistake.value)}.</p>}
              {templateId === 'chain' && evaluation.value !== null && chainWrong !== null && chainWrong !== evaluation.value && (
                <p className="mt-3 rounded-lg bg-rose-50 p-3 text-base leading-relaxed text-rose-900 dark:bg-rose-500/10 dark:text-rose-200"><strong>Συχνό λάθος:</strong> {values[0]} − ({values[1]} + {values[2]}) = {chainWrong}. Δεν υπάρχει παρένθεση, άρα η αφαίρεση γίνεται πρώτη.</p>
              )}
            </div>
          )}
        </>}
      </div>
    </section>
  );
}
