import { useState } from 'react';
import { MathText } from '@/components/MathText';
import { evaluate, polynomialLatex } from './polynomialModel';
import {
  IDENTITIES, factors, expressionLatex, expand, fullExpansionLatex, identitySteps, identityMistake,
  mentalCalculation, mentalLatex, sumSquareParts, differenceSquareParts, differenceOfSquaresParts, CHECK_VALUES,
} from './identityModel';

const MODES = ['Γεωμετρικό μοντέλο', 'Ανάπτυξη βήμα προς βήμα', 'Γρήγοροι υπολογισμοί'];
const FILL = { main: '#e0f2fe', strip: '#dcfce7', corner: '#fef3c7' };
const STROKE = '#7c2d12';

const buttonClass = active => `rounded-xl border px-3 py-2 text-sm font-bold transition ${active ? 'border-orange-700 bg-orange-700 text-white' : 'border-border bg-background hover:border-orange-500'}`;
const cardClass = 'rounded-xl border border-border bg-card p-4';
const minus = value => String(value).replace('-', '−');

function Slider({ label, value, onChange, min, max, step = 1 }) {
  return (
    <label className="block text-sm font-bold">
      {label}: <strong>{value}</strong>
      <input className="mt-2 block w-full accent-orange-700" type="range" aria-label={label} min={min} max={max} step={step} value={value} onChange={event => onChange(Number(event.target.value))} />
    </label>
  );
}

function Piece({ x, y, w, h, fill, label, dashed }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={fill} stroke={STROKE} strokeWidth="1.5" strokeDasharray={dashed ? '5 4' : undefined} />
      {label && <text x={x + w / 2} y={y + h / 2 + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill="#431407">{label}</text>}
    </g>
  );
}
const Edge = ({ x, y, children }) => <text x={x} y={y} textAnchor="middle" fontSize="14" fill="currentColor">{children}</text>;

function SumSquare({ a, b }) {
  const u = 24, top = 30, left = 34 + ((12 - a - b) * u) / 2;
  return (
    <svg viewBox={`0 0 ${12 * u + 46} ${(a + b) * u + top + 12}`} className="w-full" role="img" aria-label={`Τετράγωνο με πλευρά α+β, χωρισμένο σε α², δύο ορθογώνια αβ και β², για α=${a} και β=${b}`}>
      <Piece x={left} y={top} w={a * u} h={a * u} fill={FILL.main} label="α²" />
      <Piece x={left + a * u} y={top} w={b * u} h={a * u} fill={FILL.strip} label="αβ" />
      <Piece x={left} y={top + a * u} w={a * u} h={b * u} fill={FILL.strip} label="αβ" />
      <Piece x={left + a * u} y={top + a * u} w={b * u} h={b * u} fill={FILL.corner} label="β²" />
      <Edge x={left + (a * u) / 2} y={top - 9}>α</Edge><Edge x={left + (a + b / 2) * u} y={top - 9}>β</Edge>
      <Edge x={left - 14} y={top + (a * u) / 2 + 5}>α</Edge><Edge x={left - 14} y={top + (a + b / 2) * u + 5}>β</Edge>
    </svg>
  );
}

function DifferenceSquare({ a, b }) {
  const u = 34, top = 30, left = 44 + ((7 - a) * u) / 2, inner = (a - b) * u;
  return (
    <svg viewBox={`0 0 ${7 * u + 56} ${a * u + top + 12}`} className="w-full" role="img" aria-label={`Τετράγωνο με πλευρά α, με εσωτερικό τετράγωνο πλευράς α−β, δύο λωρίδες και το τετράγωνο β², για α=${a} και β=${b}`}>
      <Piece x={left} y={top} w={inner} h={inner} fill={FILL.main} label={a - b >= 2 ? '(α−β)²' : ''} />
      <Piece x={left + inner} y={top} w={b * u} h={inner} fill={FILL.strip} />
      <Piece x={left} y={top + inner} w={inner} h={b * u} fill={FILL.strip} />
      <Piece x={left + inner} y={top + inner} w={b * u} h={b * u} fill={FILL.corner} label="β²" />
      <Edge x={left + inner / 2} y={top - 9}>α−β</Edge><Edge x={left + inner + (b * u) / 2} y={top - 9}>β</Edge>
      <Edge x={left - 20} y={top + inner / 2 + 5}>α−β</Edge><Edge x={left - 20} y={top + inner + (b * u) / 2 + 5}>β</Edge>
    </svg>
  );
}

function DifferenceOfSquares({ a, b }) {
  const u = 18, gap = 3.5, top = 30, left = 34 + ((22.5 - (2 * a + b + gap)) * u) / 2, offset = left + (a + gap) * u;
  return (
    <svg viewBox={`0 0 ${22.5 * u + 46} ${a * u + top + 12}`} className="w-full" role="img" aria-label={`Αριστερά τετράγωνο πλευράς α χωρίς το τετράγωνο β². Δεξιά τα δύο κομμάτια του σχηματίζουν ορθογώνιο με πλευρές α+β και α−β, για α=${a} και β=${b}`}>
      <Piece x={left} y={top} w={a * u} h={(a - b) * u} fill={FILL.main} label="1" />
      <Piece x={left} y={top + (a - b) * u} w={(a - b) * u} h={b * u} fill={FILL.strip} label="2" />
      <Piece x={left + (a - b) * u} y={top + (a - b) * u} w={b * u} h={b * u} fill="none" label={b >= 2 ? 'β²' : ''} dashed />
      <Edge x={left + (a * u) / 2} y={top - 9}>α</Edge><Edge x={left - 14} y={top + (a * u) / 2 + 5}>α</Edge>
      <Piece x={offset} y={top} w={a * u} h={(a - b) * u} fill={FILL.main} label="1" />
      <Piece x={offset + a * u} y={top} w={b * u} h={(a - b) * u} fill={FILL.strip} label="2" />
      <Edge x={offset + ((a + b) * u) / 2} y={top - 9}>α+β</Edge><Edge x={offset - 24} y={top + ((a - b) * u) / 2 + 5}>α−β</Edge>
    </svg>
  );
}

export function IdentityExplorer() {
  const [mode, setMode] = useState(0);
  const [type, setType] = useState('sum');
  const [alpha, setAlpha] = useState(3), [beta, setBeta] = useState(4);
  const [p, setP] = useState(2), [q, setQ] = useState(3);
  const [n, setN] = useState(100), [k, setK] = useState(2);
  const [shown, setShown] = useState(false);
  const [checkIndex, setCheckIndex] = useState(0);

  // Any change of the data hides the result, so the prediction always comes first.
  const changing = setter => value => { setter(value); setShown(false); };
  const identity = IDENTITIES.find(item => item.id === type);

  // The pictures for a difference need beta shorter than alpha.
  const b = type === 'sum' ? beta : Math.min(beta, alpha - 1);
  const sum = sumSquareParts(alpha, b), difference = differenceSquareParts(alpha, b), squares = differenceOfSquaresParts(alpha, b);

  const [first, second] = factors(type, p, q);
  const result = expand(type, p, q);
  const mistake = identityMistake(type, p, q);
  const check = CHECK_VALUES[checkIndex];
  const valueFirst = evaluate(first, check), valueSecond = evaluate(second, check), valueResult = evaluate(result, check);
  const mistakeValue = evaluate(mistake.value, check);
  const mental = mentalCalculation(type, n, k);

  const reveal = question => (
    <div className={cardClass}>
      <p className="text-base leading-relaxed"><strong>Πρόβλεψε πρώτα:</strong> {question}</p>
      <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={() => setShown(current => !current)}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
    </div>
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-50 via-white to-amber-50 dark:border-orange-500/30 dark:from-orange-500/10 dark:via-card dark:to-amber-500/10">
      <header className="border-b border-orange-200 p-4 sm:p-5 dark:border-orange-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-orange-800 dark:text-orange-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο ταυτοτήτων</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Δες από πού προκύπτει κάθε όρος μιας ταυτότητας, ανάπτυξε παραστάσεις βήμα προς βήμα και χρησιμοποίησε τις ταυτότητες για γρήγορους υπολογισμούς.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((name, i) => <button type="button" key={name} aria-pressed={mode === i} onClick={() => { setMode(i); setShown(false); }} className={buttonClass(mode === i)}>{name}</button>)}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Ταυτότητα">
          {IDENTITIES.map(item => <button type="button" key={item.id} aria-pressed={type === item.id} onClick={() => changing(setType)(item.id)} className={buttonClass(type === item.id)}>{item.label}</button>)}
        </div>
        <div className="rounded-xl bg-card p-3 text-center"><MathText className="text-lg font-bold" text={`$$${identity.general}$$`} /></div>

        {mode === 0 && <>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className={cardClass}><Slider label="Μήκος α" value={alpha} onChange={setAlpha} min={2} max={7} /></div>
            <div className={cardClass}><Slider label="Μήκος β" value={b} onChange={setBeta} min={1} max={type === 'sum' ? 5 : Math.min(5, alpha - 1)} /></div>
          </div>
          <p className={`${cardClass} text-base leading-relaxed`}>
            <strong>Πρόβλεψε πρώτα:</strong> {type === 'sum' ? 'αν κρατήσεις μόνο τα δύο τετράγωνα α² και β², ποια μέρη του μεγάλου τετραγώνου λείπουν;'
              : type === 'difference' ? 'αν από το α² αφαιρέσεις δύο λωρίδες α επί β, ποιο κομμάτι αφαιρέθηκε δύο φορές;'
                : 'μπορούν τα δύο κομμάτια του αριστερού σχήματος να σχηματίσουν ένα ορθογώνιο; Με ποιες πλευρές;'}
          </p>
          <div className={cardClass}>
            <div className="mx-auto max-w-md">
              {type === 'sum' && <SumSquare a={alpha} b={b} />}
              {type === 'difference' && <DifferenceSquare a={alpha} b={b} />}
              {type === 'product' && <DifferenceOfSquares a={alpha} b={b} />}
            </div>
          </div>
          <div className={`${cardClass} space-y-2 text-base leading-relaxed`} role="status" aria-live="polite">
            {type === 'sum' && <>
              <p>Το τετράγωνο με πλευρά α+β={alpha + b} έχει εμβαδόν {sum.total}. Τα μέρη του: α²={sum.square}, δύο ορθογώνια αβ={sum.rectangle} και β²={sum.small}.</p>
              <p>{sum.square}+2·{sum.rectangle}+{sum.small}={sum.total}. Αν κρατήσεις μόνο α²+β²={sum.withoutMiddle}, λείπουν τα δύο ορθογώνια: 2αβ={2 * sum.rectangle}.</p>
            </>}
            {type === 'difference' && <>
              <p>Το εσωτερικό τετράγωνο έχει πλευρά α−β={alpha - b} και εμβαδόν {difference.total}.</p>
              <p>Από το α²={difference.square} αφαιρούμε δύο λωρίδες α επί β, δεξιά και κάτω, με εμβαδόν {difference.strip} η καθεμία. Το μικρό τετράγωνο β²={difference.small} ανήκει και στις δύο, άρα αφαιρέθηκε δύο φορές και το προσθέτουμε μία: {difference.square}−2·{difference.strip}+{difference.small}={difference.total}.</p>
            </>}
            {type === 'product' && <>
              <p>Αριστερά: από το τετράγωνο α²={squares.square} λείπει το β²={squares.small}. Μένουν τα κομμάτια 1 και 2, με συνολικό εμβαδόν {squares.square}−{squares.small}={squares.total}.</p>
              <p>Δεξιά: το κομμάτι 2 μπήκε δίπλα στο 1. Το ορθογώνιο έχει πλευρές α+β={alpha + b} και α−β={alpha - b}, άρα εμβαδόν {alpha + b}·{alpha - b}={squares.total}.</p>
            </>}
            <p className="text-sm text-muted-foreground">Το σχήμα δείχνει θετικά μήκη. Η ταυτότητα ισχύει για όλους τους αριθμούς, επειδή προκύπτει από την επιμεριστική ιδιότητα.</p>
          </div>
        </>}

        {mode === 1 && <>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className={cardClass}><Slider label="Συντελεστής του x" value={p} onChange={changing(setP)} min={1} max={5} /></div>
            <div className={cardClass}><Slider label="Δεύτερος όρος" value={q} onChange={changing(setQ)} min={1} max={9} /></div>
          </div>
          <div className="rounded-xl bg-card p-4 text-center"><MathText className="text-2xl font-bold" text={`$$${expressionLatex(type, p, q)}$$`} /></div>
          {reveal(type === 'product' ? 'πόσους όρους θα έχει το ανάπτυγμα και ποιο πρόσημο θα έχει ο τελευταίος;' : 'ποιος θα είναι ο μεσαίος όρος και ποιο πρόσημο θα έχει ο τελευταίος;')}
          {shown && <>
            <div className={cardClass} role="status" aria-live="polite">
              <ol className="list-decimal space-y-2 pl-5 text-base leading-relaxed">
                {identitySteps(type, p, q).map(([text, latex]) => <li key={latex}>{text} <MathText text={`$${latex}$`} /></li>)}
              </ol>
              <div className="mt-3 overflow-x-auto"><MathText className="text-lg font-bold" text={`$$${expressionLatex(type, p, q)}=${polynomialLatex(result)}$$`} /></div>
              <p className="mt-2 text-base leading-relaxed">
                <MathText text={`Με πλήρη ανάπτυξη: $${fullExpansionLatex(type, p, q)}$. ${type === 'product' ? 'Τα δύο μεσαία γινόμενα είναι αντίθετα και απαλείφονται.' : 'Τα δύο μεσαία γινόμενα είναι ίσα, γι’ αυτό εμφανίζεται το διπλάσιο γινόμενο.'}`} />
              </p>
            </div>
            <div className={cardClass}>
              <h4 className="font-bold">Έλεγχος με αριθμητική τιμή</h4>
              <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Τιμή για τον έλεγχο">
                {CHECK_VALUES.map((item, i) => <button key={item} type="button" aria-pressed={checkIndex === i} className={buttonClass(checkIndex === i)} onClick={() => setCheckIndex(i)}>{`x=${minus(item)}`}</button>)}
              </div>
              <p className="mt-3 text-base leading-relaxed">
                Για x={minus(check)} οι παράγοντες δίνουν {minus(valueFirst)} και {minus(valueSecond)}, άρα το γινόμενό τους είναι {minus(valueFirst * valueSecond + 0)}. Το ανάπτυγμα δίνει {minus(valueResult)}: οι δύο τιμές συμφωνούν.
              </p>
              <p className="mt-3 rounded-lg bg-rose-50 p-3 text-base leading-relaxed text-rose-900 dark:bg-rose-500/10 dark:text-rose-200">
                <MathText text={`**Συχνό λάθος:** $${polynomialLatex(mistake.value)}$. ${mistake.reason} ${mistakeValue === valueResult
                  ? `Για αυτή την τιμή δίνει τυχαία το ίδιο αποτέλεσμα, ${minus(valueResult)}. Δοκίμασε άλλη τιμή.`
                  : `Εδώ δίνει ${minus(mistakeValue)} αντί για ${minus(valueResult)}.`}`} />
              </p>
              <p className="mt-3 text-sm text-muted-foreground">Ένα αριθμητικό παράδειγμα μπορεί να αποκαλύψει λάθος, αλλά δεν αποδεικνύει την ταυτότητα. Την αποδεικνύει η πλήρης ανάπτυξη.</p>
            </div>
          </>}
        </>}

        {mode === 2 && <>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className={cardClass}><Slider label="Στρογγυλός αριθμός" value={n} onChange={changing(setN)} min={10} max={100} step={10} /></div>
            <div className={cardClass}><Slider label="Απόσταση από τον στρογγυλό αριθμό" value={k} onChange={changing(setK)} min={1} max={5} /></div>
          </div>
          <div className="rounded-xl bg-card p-4 text-center"><MathText className="text-2xl font-bold" text={`$$${mental.left}$$`} /></div>
          {reveal('πώς γράφεται η πράξη με τον στρογγυλό αριθμό, ώστε να υπολογιστεί χωρίς πολλαπλασιασμό μεγάλων αριθμών;')}
          {shown && (
            <div className={cardClass} role="status" aria-live="polite">
              <div className="overflow-x-auto"><MathText className="text-lg font-bold" text={`$$${mentalLatex(type, n, k)}$$`} /></div>
              <p className="mt-2 text-base leading-relaxed">
                {type === 'product' ? 'Οι δύο αριθμοί απέχουν το ίδιο από τον στρογγυλό αριθμό, ο ένας προς τα πάνω και ο άλλος προς τα κάτω. Αρκεί μια αφαίρεση τετραγώνων.'
                  : 'Χρειάζονται μόνο το τετράγωνο του στρογγυλού αριθμού, ένα διπλάσιο γινόμενο και το τετράγωνο ενός μικρού αριθμού.'}
              </p>
            </div>
          )}
        </>}
      </div>
    </section>
  );
}
