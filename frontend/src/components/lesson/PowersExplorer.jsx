import { useState } from 'react';
import { formatNumber, PLACES } from './naturalNumberModel';
import { describePower, powerOfTen, expansion, TEMPLATES, expressionText, evaluateSteps, mistakesOf, describeStep, factorsText } from './powersModel';

const MODES = ['Τι σημαίνει ο εκθέτης', 'Δυνάμεις του 10', 'Σειρά πράξεων'];
const LETTERS = ['α', 'β', 'γ'];

const buttonClass = active => `rounded-xl border px-3 py-2 text-sm font-bold transition ${active ? 'border-violet-700 bg-violet-700 text-white' : 'border-border bg-background hover:border-violet-500'}`;
const cardClass = 'rounded-xl border border-border bg-card p-4';
const mistakeClass = 'rounded-lg bg-rose-50 p-3 text-base leading-relaxed text-rose-900 dark:bg-rose-500/10 dark:text-rose-200';

// Shows '3^4' with a real superscript, and reads it aloud as «3 στη δύναμη 4».
function Powers({ text }) {
  return text.split(/(\^(?:\d+|ν))/).map((part, i) => (part.startsWith('^')
    ? <span key={i}><span className="sr-only"> στη δύναμη </span><sup>{part.slice(1)}</sup></span>
    : part));
}

function Slider({ label, value, onChange, min, max }) {
  return (
    <label className="block text-sm font-bold">
      {label}: <strong>{value}</strong>
      <input className="mt-2 block w-full accent-violet-700" type="range" aria-label={label} min={min} max={max} value={value} onChange={event => onChange(Number(event.target.value))} />
    </label>
  );
}

// α rows with α small squares.
function SquareModel({ side }) {
  const unit = 240 / side;
  return (
    <svg viewBox="0 0 244 244" className="w-full" role="img" aria-label={`Τετράγωνο με ${side} σειρές και ${side} στήλες από τετραγωνάκια`}>
      {Array.from({ length: side * side }, (_, i) => (
        <rect key={i} x={2 + (i % side) * unit} y={2 + Math.floor(i / side) * unit} width={unit - 1.5} height={unit - 1.5} rx="2" fill="#bae6fd" stroke="#0369a1" strokeWidth="1" />
      ))}
    </svg>
  );
}

// The three visible faces of a cube made of α·α·α small cubes.
function CubeModel({ side }) {
  const u = 110 / side, dx = u * 0.866, dy = u * 0.5;
  const project = (x, y, z) => `${(122 + (x - y) * dx).toFixed(2)},${(114 + (x + y) * dy - z * u).toFixed(2)}`;
  const cells = Array.from({ length: side * side }, (_, i) => [i % side, Math.floor(i / side)]);
  const face = (name, fill, corners) => cells.map(([i, j]) => (
    <polygon key={`${name}-${i}-${j}`} points={corners(i, j).map(point => project(...point)).join(' ')} fill={fill} stroke="#0369a1" strokeWidth="1" strokeLinejoin="round" />
  ));
  return (
    <svg viewBox="0 0 244 228" className="w-full" role="img" aria-label={`Κύβος με ${side} κυβάκια σε κάθε ακμή`}>
      {face('top', '#e0f2fe', (i, j) => [[i, j, side], [i + 1, j, side], [i + 1, j + 1, side], [i, j + 1, side]])}
      {face('left', '#7dd3fc', (i, j) => [[i, side, j], [i + 1, side, j], [i + 1, side, j + 1], [i, side, j + 1]])}
      {face('right', '#bae6fd', (i, j) => [[side, i, j], [side, i + 1, j], [side, i + 1, j + 1], [side, i, j + 1]])}
    </svg>
  );
}

export function PowersExplorer() {
  const [mode, setMode] = useState(0);
  const [base, setBase] = useState(2), [exponent, setExponent] = useState(5);
  const [digits, setDigits] = useState([3, 6, 0, 5, 2]);
  const [tenExponent, setTenExponent] = useState(4), [tenShown, setTenShown] = useState(false);
  const [templateId, setTemplateId] = useState('product'), [values, setValues] = useState([2, 3, 4]), [common, setCommon] = useState(2);
  const [shown, setShown] = useState(false);

  // Any change of the data hides the result, so the prediction always comes first.
  const changing = setter => value => { setter(value); setShown(false); };
  const setAt = (list, setter, index) => value => { setter(list.map((old, i) => (i === index ? value : old))); setShown(false); };

  const item = describePower(base, exponent), name = `${base}^${exponent}`;
  const number = Number(digits.join('')), parts = expansion(number);
  const ten = powerOfTen(tenExponent);
  const template = TEMPLATES.find(entry => entry.id === templateId);
  const tokens = template.build(values, common), evaluation = evaluateSteps(tokens);
  const mistakes = mistakesOf(template, values, common);

  const reveal = question => (
    <div className={cardClass}>
      <p className="text-base leading-relaxed"><strong>Πρόβλεψε πρώτα:</strong> {question}</p>
      <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={() => setShown(current => !current)}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
    </div>
  );
  const big = text => <div className="rounded-xl bg-card p-4 text-center text-4xl font-black tabular-nums"><Powers text={text} /></div>;

  return (
    <section className="overflow-hidden rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-fuchsia-50 dark:border-violet-500/30 dark:from-violet-500/10 dark:via-card dark:to-fuchsia-500/10">
      <header className="border-b border-violet-200 p-4 sm:p-5 dark:border-violet-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-violet-800 dark:text-violet-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο δυνάμεων</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Δες τι δείχνει ο εκθέτης, γράψε αριθμούς με δυνάμεις του 10 και μάθε πότε υπολογίζεται μια δύναμη μέσα σε μια παράσταση.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((label, i) => <button type="button" key={label} aria-pressed={mode === i} onClick={() => { setMode(i); setShown(false); setTenShown(false); }} className={buttonClass(mode === i)}>{label}</button>)}
        </div>

        {mode === 0 && <>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className={cardClass}><Slider label="Βάση α" value={base} onChange={changing(setBase)} min={0} max={12} /></div>
            <div className={cardClass}><Slider label="Εκθέτης ν" value={exponent} onChange={changing(setExponent)} min={1} max={6} /></div>
          </div>
          {big(name)}
          {reveal('ποιους αριθμούς θα πολλαπλασιάσεις και τι θα βρεις;')}
          {shown && (
            <div className="space-y-5" role="status" aria-live="polite">
              <div className={`${cardClass} space-y-2 text-base leading-relaxed`}>
                <p className="break-words text-xl font-black tabular-nums"><Powers text={item.line} /></p>
                <p>{exponent === 1 ? `Ο εκθέτης 1 δείχνει έναν μόνο παράγοντα, το ${base}.` : `Ο εκθέτης ${exponent} δείχνει ότι το ${base} γράφεται ${exponent} φορές ως παράγοντας.`}</p>
                {exponent > 2 && base > 1 && <p>Βήμα βήμα, κάθε φορά επί {base}: <strong className="tabular-nums">{item.running.map(formatNumber).join(' → ')}</strong></p>}
                {base === 0 && <p>Όλοι οι παράγοντες είναι 0, άρα και το γινόμενο είναι 0.</p>}
                {base === 1 && <p>Όσες φορές κι αν πολλαπλασιάσεις το 1 με τον εαυτό του, βγαίνει 1.</p>}
                {base === 10 && <p>Στις δυνάμεις του 10 ο εκθέτης δείχνει πόσα μηδενικά γράφουμε μετά το 1.</p>}
              </div>
              {base > 0 && (exponent === 2 || exponent === 3) && (
                <div className={`${cardClass} grid items-center gap-4 sm:grid-cols-2`}>
                  <div className="mx-auto w-full max-w-[240px]">{exponent === 2 ? <SquareModel side={base} /> : <CubeModel side={base} />}</div>
                  <p className="text-base leading-relaxed">
                    {exponent === 2
                      ? <>Το <Powers text={name} /> λέγεται <strong>τετράγωνο του {base}</strong>. Είναι τα τετραγωνάκια ενός τετραγώνου με πλευρά {base}.</>
                      : <>Το <Powers text={name} /> λέγεται <strong>κύβος του {base}</strong>. Είναι τα κυβάκια ενός κύβου με ακμή {base}. {base > 1 && `Κάθε στρώση έχει ${base}·${base} = ${base * base} κυβάκια και οι στρώσεις είναι ${base}.`}</>}
                  </p>
                </div>
              )}
              {item.mistake !== null && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> {base}·{exponent} = {item.mistake}. Ο εκθέτης δεν είναι παράγοντας. Δείχνει πόσοι είναι οι παράγοντες.</p>}
              {base === 2 && exponent === 2 && <p className={`${cardClass} text-base leading-relaxed`}>Εδώ το γινόμενο βάσης και εκθέτη δίνει το ίδιο αποτέλεσμα, αλλά αυτό είναι σύμπτωση. Δοκίμασε άλλους αριθμούς.</p>}
              {item.swapped !== null && (
                <p className={`${cardClass} text-base leading-relaxed`}>
                  <strong>Αν αλλάξουν θέση η βάση και ο εκθέτης:</strong> <Powers text={`${exponent}^${base}`} /> = {formatNumber(item.swapped)}.{' '}
                  {item.swapped === item.value ? 'Εδώ βγαίνει το ίδιο, αλλά αυτό είναι σύμπτωση. Δοκίμασε άλλους αριθμούς.' : 'Το αποτέλεσμα αλλάζει, άρα προσέχουμε ποιος αριθμός είναι η βάση.'}
                </p>
              )}
            </div>
          )}
        </>}

        {mode === 1 && <>
          <div className={`${cardClass} space-y-3`}>
            <h4 className="font-bold">Πόσα μηδενικά;</h4>
            <Slider label="Εκθέτης του 10" value={tenExponent} onChange={value => { setTenExponent(value); setTenShown(false); }} min={1} max={9} />
            <p className="text-3xl font-black tabular-nums"><Powers text={`10^${tenExponent}`} /></p>
            <p className="text-base leading-relaxed"><strong>Πρόβλεψε πρώτα:</strong> πώς γράφεται και πώς διαβάζεται αυτός ο αριθμός;</p>
            <button type="button" aria-expanded={tenShown} className={buttonClass(tenShown)} onClick={() => setTenShown(current => !current)}>{tenShown ? 'Κρύψε τον αριθμό' : 'Δείξε τον αριθμό'}</button>
            {tenShown && <div className="space-y-2 text-base leading-relaxed" role="status" aria-live="polite">
              {tenExponent > 1 && <p className="break-words tabular-nums">{factorsText(10, tenExponent).split('·').map((factor, i) => <span key={i}>{i > 0 && '·'}<wbr />{factor}</span>)}</p>}
              <p className="text-xl font-black tabular-nums"><Powers text={`10^${tenExponent}`} /> = {formatNumber(ten.value)}</p>
              <p>Γράφουμε 1 και μετά {ten.zeros} {ten.zeros === 1 ? 'μηδενικό' : 'μηδενικά'}. Διαβάζεται «{ten.name}».</p>
              {ten.mistake !== null && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> 10·{tenExponent} = {ten.mistake}. Ο εκθέτης μετράει παράγοντες, δεν πολλαπλασιάζεται με το 10.</p>}
            </div>}
          </div>
          <div className={`${cardClass} space-y-4`}>
            <h4 className="font-bold">Γράψε έναν αριθμό με δυνάμεις του 10</h4>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {PLACES.map((place, i) => <Slider key={place.name} label={place.name} value={digits[i]} onChange={setAt(digits, setDigits, i)} min={0} max={9} />)}
            </div>
            <p className="text-center text-4xl font-black tabular-nums">{formatNumber(number)}</p>
          </div>
          {reveal(`πώς γράφεται ο αριθμός ${formatNumber(number)} με δυνάμεις του 10;`)}
          {shown && (
            <div className={`${cardClass} space-y-3 text-base leading-relaxed`} role="status" aria-live="polite">
              <table className="w-full text-left text-sm sm:text-base">
                <thead><tr className="border-b border-border"><th className="py-1 pr-2">Θέση</th><th className="py-1 pr-2">Ψηφίο · αξία θέσης</th><th className="py-1 text-right">Τιμή</th></tr></thead>
                <tbody>{parts.rows.map(row => <tr key={row.place} className="border-b border-border/60 tabular-nums"><td className="py-1 pr-2">{row.place}</td><td className="whitespace-nowrap py-1 pr-2 font-bold"><Powers text={`${row.digit}·${row.power}`} /></td><td className="whitespace-nowrap py-1 text-right">{formatNumber(row.value)}</td></tr>)}</tbody>
              </table>
              <p className="text-xl font-black tabular-nums"><Powers text={`${formatNumber(number)} = ${parts.text}`} /></p>
              {number === 0 && <p>Όλα τα ψηφία είναι 0. Άλλαξε κάποιο ψηφίο.</p>}
              {parts.innerZeros.length > 0 && <p>Όταν το ψηφίο είναι 0, ο όρος κάνει 0 και δεν τον γράφουμε στο άθροισμα. Το 0 όμως μένει στον αριθμό, για να κρατά τη θέση ({parts.innerZeros.join(', ').toLocaleLowerCase('el-GR')}).</p>}
              {parts.mistake && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> να ξεκινήσεις από <Powers text={parts.mistake.term} />, επειδή ο αριθμός έχει {parts.mistake.digits} ψηφία. Αυτό κάνει {formatNumber(parts.mistake.value)}. Μετά το πρώτο ψηφίο υπάρχουν {parts.mistake.exponent === 1 ? 'μόνο 1 ψηφίο' : `${parts.mistake.exponent} ψηφία`}, άρα ο εκθέτης είναι {parts.mistake.exponent}.</p>}
            </div>
          )}
        </>}

        {mode === 2 && <>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Μορφή παράστασης">
            {TEMPLATES.map(entry => <button key={entry.id} type="button" aria-pressed={templateId === entry.id} className={buttonClass(templateId === entry.id)} onClick={() => changing(setTemplateId)(entry.id)}><Powers text={entry.label} /></button>)}
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {LETTERS.slice(0, template.letters).map((letter, i) => <div key={letter} className={cardClass}><Slider label={`Αριθμός ${letter}`} value={values[i]} onChange={setAt(values, setValues, i)} min={1} max={10} /></div>)}
            <div className={cardClass}><Slider label="Εκθέτης ν" value={common} onChange={changing(setCommon)} min={1} max={3} /></div>
          </div>
          {big(expressionText(tokens))}
          {reveal('ποια πράξη θα κάνεις πρώτη και ποιο θα είναι το αποτέλεσμα;')}
          {shown && (
            <div className={`${cardClass} space-y-3`} role="status" aria-live="polite">
              <ol className="list-decimal space-y-2 pl-5 text-base leading-relaxed">
                {evaluation.steps.map((entry, i) => <li key={i}><Powers text={describeStep(entry)} />{entry.tokens && entry.tokens.length > 1 && <> <span className="inline-block whitespace-nowrap tabular-nums">→ <Powers text={expressionText(entry.tokens)} /></span></>}</li>)}
              </ol>
              {evaluation.value === null
                ? <p className={mistakeClass}>Η αφαίρεση αυτή δεν γίνεται στους φυσικούς αριθμούς, επειδή ο πρώτος αριθμός είναι μικρότερος από τον δεύτερο. Άλλαξε τους αριθμούς.</p>
                : <p className="text-center text-2xl font-black tabular-nums"><Powers text={`${expressionText(tokens)} = ${formatNumber(evaluation.value)}`} /></p>}
              <p className="text-base leading-relaxed">Πρώτα οι παρενθέσεις, μετά οι δυνάμεις, μετά οι πολλαπλασιασμοί και στο τέλος οι προσθέσεις και οι αφαιρέσεις.</p>
              {mistakes.map(entry => <p key={entry.text} className={mistakeClass}><strong>Συχνό λάθος:</strong> <Powers text={`${entry.text} = ${formatNumber(entry.value)}`} />. {entry.why}</p>)}
            </div>
          )}
        </>}
      </div>
    </section>
  );
}
