import { useState } from 'react';
import { TextInput } from './DecimalExplorer';
import { fromThousandths } from './equationModel';
import { Eq, Frac, Slider, blockClass, buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { FORMS, KINDS, consecutive, solveTwo, text, unequal } from './twoStepModel';
import { parseAmount, show, whole } from './unitsModel';

const MODES = ['Μηχανή', 'Κατά τόσο περισσότερα', 'Διαδοχικοί'];
const NUMBER = 'Γράψε αριθμό έως 9.999, με το πολύ δύο δεκαδικά ψηφία.', POSITIVE = 'Γράψε αριθμό μεγαλύτερο από το 0, έως 9.999, με το πολύ δύο δεκαδικά ψηφία.', NATURAL = 'Γράψε φυσικό αριθμό από το 1 έως το 9.999.';
const valid = v => v !== null && v <= 9999000n && v % 10n === 0n, positive = v => valid(v) && v > 0n;
const firstPart = (form, a, x = 'x') => (form.mul ? (x === 'x' ? `${a === '1' ? '' : a}x` : `${a} · ${x}`) : `${x} : ${a}`);
const equation = (form, [a, b, c], x) => `${firstPart(form, a, x)} ${form.plus ? '+' : '−'} ${b} = ${c}`;
const Box = ({ children }) => <span className="inline-block min-w-12 rounded-lg bg-teal-700 px-2 py-2 text-center font-black text-white">{children}</span>;
const Move = ({ children }) => <span className="font-black">{children}</span>;

function MachineResult({ form, words, numbers }) {
  const item = solveTwo(form, ...numbers), [a, b, c] = words;
  if (!item) return <div className={blockClass}><p className="text-xl font-black"><Eq>{equation(form, words)}</Eq></p><p>Κανένας από τους αριθμούς που έχουμε μάθει ως τώρα δεν είναι λύση, γιατί το άθροισμα {c} είναι μικρότερο από τον προσθετέο {b}. Άλλαξε έναν αριθμό.</p></div>;
  const middle = text(item.middle), x = text(item.x), wrong = item.wrong && text(item.wrong), wrongBack = item.wrongBack && text(item.wrongBack);
  const back1 = `${c} ${form.plus ? '−' : '+'} ${b}`, back2 = form.mul ? `${middle.text} : ${a}` : `${middle.text} · ${a}`;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="font-bold">Τι έγινε στον x</p>
        <div className="flex flex-wrap items-center gap-1 sm:gap-2"><Box>x</Box><Move>{form.mul ? '·' : ':'} {a} →</Move><Box>{firstPart(form, a)}</Box><Move>{form.plus ? '+' : '−'} {b} →</Move><Box>{c}</Box></div>
        <p className="font-bold">Γυρίζω πίσω</p>
        <div className="flex flex-wrap items-center gap-1 sm:gap-2"><Box>{c}</Box><Move>{form.plus ? '−' : '+'} {b} →</Move><Box>{middle.text}</Box><Move>{form.mul ? ':' : '·'} {a} →</Move><Box>{x.exact ? x.text : `≈ ${x.text}`}</Box></div>
        <p><strong>Πρώτο βήμα:</strong> <Eq>{firstPart(form, a)} = {back1} = {middle.text}</Eq>, γιατί αναιρώ την πράξη που έγινε τελευταία.</p>
        <p><strong>Δεύτερο βήμα:</strong> <Eq>x = {back2}{x.exact && <> = {x.text}</>}</Eq>{!x.exact && <> <Eq>= <Frac n={String(item.x.n)} d={String(item.x.d)} /> ≈ {x.text}</Eq></>}.</p>
        {x.exact ? <p><strong>Επαλήθευση:</strong> <Eq>{equation(form, words, x.text)}</Eq>.</p> : <p>Ακριβής λύση είναι το κλάσμα. Ο δεκαδικός είναι στρογγυλοποιημένος στο χιλιοστό.</p>}
      </div>
      {wrong && !(wrongBack && wrongBack.text === c) && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> x {wrong.sign} {wrong.text}. Αυτό βγαίνει, αν αναιρέσεις τις πράξεις με λάθος σειρά, πρώτα {form.mul ? 'τον πολλαπλασιασμό' : 'τη διαίρεση'}. {wrongBack ? <>Η επαλήθευση το δείχνει: το πρώτο μέλος γίνεται {wrongBack.exact ? '' : 'περίπου '}{wrongBack.text}, όχι {c}.</> : 'Η επαλήθευση το δείχνει: η αφαίρεση στο πρώτο μέλος δεν γίνεται.'}</p>}
    </div>
  );
}

function UnequalResult({ total, difference }) {
  const item = unequal(total, difference), t = show(total).text, d = show(difference).text;
  if (!item) return <div className={blockClass}><p><strong>Τα δεδομένα δεν ταιριάζουν.</strong> Μόνο τα παραπάνω της Ίριδας είναι {d} €. Δεν γίνεται να έχουν μαζί {t} €. Άλλαξε έναν αριθμό.</p></div>;
  if (total === difference) return <div className={blockClass}><p className="text-xl font-black"><Eq>2x + {d} = {t}</Eq></p><p>Βγαίνει <Eq>2x = 0</Eq>, άρα <Eq>x = 0</Eq>. Ο Ερμής δεν έχει καθόλου χρήματα και η Ίριδα έχει όλο το ποσό, {t} €.</p></div>;
  const small = text(item.small).text, large = text(item.large).text, share = Math.max(8, Number(item.small.n) * 1000 / Number(item.small.d) / Number(total) * 100);
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <div className="space-y-2" role="img" aria-label={`Η μπάρα του Ερμή είναι ένα μέρος x. Η μπάρα της Ίριδας είναι ένα ίσο μέρος x και άλλα ${d}.`}>
          <div className="flex items-center gap-2"><span className="w-16 shrink-0 text-sm font-bold">Ερμής</span><div className="flex flex-1"><div className="rounded-lg bg-teal-700 py-3 text-center font-black text-white" style={{ width: `${share}%` }}>x</div></div></div>
          <div className="flex items-center gap-2"><span className="w-16 shrink-0 text-sm font-bold">Ίριδα</span><div className="flex flex-1"><div className="rounded-l-lg bg-teal-700 py-3 text-center font-black text-white" style={{ width: `${share}%` }}>x</div><div className="overflow-hidden rounded-r-lg bg-orange-700 py-3 text-center font-black text-white" style={{ width: `${Math.max(12, Math.min(100 - share, Number(difference) / Number(total) * 100))}%` }}>{d}</div></div></div>
        </div>
        <p><strong>Άγνωστος:</strong> x είναι τα ευρώ του Ερμή. Η Ίριδα έχει x + {d}.</p>
        <p className="text-xl font-black"><Eq>x + (x + {d}) = {t}</Eq></p>
        <p><strong>Μαζεύω τα ίσα μέρη:</strong> <Eq>2x + {d} = {t}</Eq>.</p>
        <p><strong>Πρώτο βήμα:</strong> <Eq>2x = {t} − {d} = {text(item.rest).text}</Eq>.</p>
        <p><strong>Δεύτερο βήμα:</strong> <Eq>x = {text(item.rest).text} : 2 = {small}</Eq>.</p>
        {item.whole
          ? <p><strong>Απάντηση και έλεγχος:</strong> ο Ερμής έχει {small} € και η Ίριδα {large} €. Είναι <Eq>{small} + {large} = {t}</Eq> και <Eq>{large} − {small} = {d}</Eq>.</p>
          : <p><strong>Έχει νόημα;</strong> Όχι. Μικρότερο κέρμα είναι το 1 λεπτό, δηλαδή 0,01 €, και δεν υπάρχει μισό λεπτό. Άλλαξε έναν αριθμό.</p>}
      </div>
      <p className={mistakeClass}><strong>Συχνό λάθος:</strong> {text(item.half).text} € ο καθένας. Αυτό βγαίνει, αν μοιράσεις το σύνολο στη μέση. Τότε όμως θα είχαν ίσα χρήματα.</p>
    </div>
  );
}

const TERMS = { natural: 'διαδοχικοί φυσικοί', even: 'διαδοχικοί άρτιοι', odd: 'διαδοχικοί περιττοί' }, COUNTS = { 2: 'Δύο', 3: 'Τρεις', 4: 'Τέσσερις', 5: 'Πέντε' };

function ConsecutiveResult({ kind, count, sum }) {
  const { extra, terms, rest, x, possible, numbers, near } = consecutive(kind, count, sum), s = whole(sum), found = x && text(x);
  const natural = x && x.d === 1n;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p><strong>Άγνωστος:</strong> x είναι ο μικρότερος. Κάθε επόμενος είναι κατά {kind.step} μεγαλύτερος: <Eq>{terms.map(t => (t ? `x + ${t}` : 'x')).join(', ')}</Eq>.</p>
        <p className="text-xl font-black"><Eq>{count}x + {extra} = {s}</Eq></p>
        {rest < 0
          ? <p>Το {s} είναι μικρότερο από το {extra}, άρα δεν υπάρχουν τέτοιοι αριθμοί.</p>
          : <>
            <p><strong>Πρώτο βήμα:</strong> <Eq>{count}x = {s} − {extra} = {whole(rest)}</Eq>.</p>
            <p><strong>Δεύτερο βήμα:</strong> <Eq>x = {whole(rest)} : {count} {found.sign} {found.text}</Eq>.</p>
            {possible ? <p><strong>Απάντηση και έλεγχος:</strong> <Eq>{numbers.map(whole).join(' + ')} = {s}</Eq>.</p>
              : <p><strong>Έχει νόημα;</strong> Όχι. {natural ? `Το ${found.text} δεν είναι ${kind.id === 'even' ? 'άρτιος' : 'περιττός'} αριθμός` : 'Η λύση δεν είναι φυσικός αριθμός'}, άρα δεν υπάρχουν {COUNTS[count].toLowerCase()} {TERMS[kind.id]} με άθροισμα {s}.</p>}
          </>}
        {!possible && <p>{near[0] === null ? `Το μικρότερο άθροισμα που γίνεται είναι ${whole(near[1])}.` : near[1] > 9999 ? `Δοκίμασε άθροισμα ${whole(near[0])}.` : `Δοκίμασε άθροισμα ${whole(near[0])} ή ${whole(near[1])}.`}</p>}
      </div>
      {possible && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> <Eq>{s} : {count}</Eq> για τον μικρότερο. Έτσι βρίσκεις πόσο θα ήταν ο κάθε αριθμός, αν οι αριθμοί ήταν ίσοι.</p>}
    </div>
  );
}

export function TwoStepExplorer() {
  const [mode, setMode] = useState(0), [shown, setShown] = useState(false), [index, setIndex] = useState(0), [values, setValues] = useState(FORMS[0].start);
  const [money, setMoney] = useState(['50', '12']), [kindIndex, setKindIndex] = useState(1), [count, setCount] = useState(4), [sum, setSum] = useState('52');

  // Any change of the data hides the result, so the prediction always comes first.
  const changing = setter => value => { setter(value); setShown(false); };
  const pick = changing(i => { setIndex(i); setValues(FORMS[i].start); }), edit = (state, setter, i) => changing(value => setter(state.map((old, k) => (k === i ? value : old))));
  const form = FORMS[index], kind = KINDS[kindIndex], parsed = values.map(parseAmount), ok = [positive(parsed[0]), positive(parsed[1]), valid(parsed[2])];
  const amounts = money.map(parseAmount), okMoney = amounts.map(positive), total = parseAmount(sum), okSum = positive(total) && total % 1000n === 0n;
  const ready = [ok.every(Boolean), okMoney.every(Boolean), okSum][mode], words = ready && mode === 0 ? parsed.map(v => show(v).text) : [];
  const question = ready && [
    () => <>στην <Eq>{equation(form, words)}</Eq> ποια πράξη θα αναιρέσεις πρώτη και ποια δεύτερη;</>,
    () => <>ο Ερμής και η Ίριδα έχουν μαζί {show(amounts[0]).text} €. Η Ίριδα έχει {show(amounts[1]).text} € περισσότερα από τον Ερμή. Πόσα έχει ο καθένας;</>,
    () => <>{COUNTS[count].toLowerCase()} {TERMS[kind.id]} έχουν άθροισμα {whole(Number(total / 1000n))}. Υπάρχουν τέτοιοι αριθμοί; Ποιοι είναι;</>,
  ][mode]();

  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο δύο βημάτων</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Άλλαξε τους αριθμούς, βρες στο χαρτί σου τα δύο βήματα και μετά σύγκρινε.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((label, i) => <button type="button" key={label} aria-pressed={mode === i} onClick={() => changing(setMode)(i)} className={buttonClass(mode === i)}>{label}</button>)}
        </div>
        {mode === 0 && <>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Μορφή της εξίσωσης">{FORMS.map(({ id, label }, i) => <button type="button" key={id} aria-pressed={index === i} onClick={() => pick(i)} className={buttonClass(index === i)}>{label}</button>)}</div>
          <div className="grid gap-5 sm:grid-cols-3">{['Αριθμός α', 'Αριθμός β', 'Αριθμός γ'].map((label, i) => <TextInput key={label} label={label} value={values[i]} onChange={edit(values, setValues, i)} valid={ok[i]} rule={i === 2 ? NUMBER : POSITIVE} mode="decimal" />)}</div>
        </>}
        {mode === 1 && <div className="grid gap-5 sm:grid-cols-2">{['Μαζί (€)', 'Η Ίριδα έχει παραπάνω (€)'].map((label, i) => <TextInput key={label} label={label} value={money[i]} onChange={edit(money, setMoney, i)} valid={okMoney[i]} rule={POSITIVE} mode="decimal" />)}</div>}
        {mode === 2 && <>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Είδος αριθμών">{KINDS.map(({ id, name }, i) => <button type="button" key={id} aria-pressed={kindIndex === i} onClick={() => changing(setKindIndex)(i)} className={buttonClass(kindIndex === i)}>{name}</button>)}</div>
          <div className="grid gap-5 sm:grid-cols-2"><Slider label="Πόσοι αριθμοί" value={count} onChange={changing(setCount)} min={2} max={5} /><TextInput label="Άθροισμα" value={sum} onChange={changing(setSum)} valid={okSum} rule={NATURAL} mode="numeric" /></div>
        </>}
        {ready && <div className={cardClass}>
          <p className="text-base leading-loose"><strong>Πρόβλεψε πρώτα:</strong> {question}</p>
          <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={() => setShown(current => !current)}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
        </div>}
        <div role="status" aria-live="polite">
          {shown && ready && mode === 0 && <MachineResult form={form} words={words} numbers={parsed.map(fromThousandths)} />}
          {shown && ready && mode === 1 && <UnequalResult total={amounts[0]} difference={amounts[1]} />}
          {shown && ready && mode === 2 && <ConsecutiveResult kind={kind} count={count} sum={Number(total / 1000n)} />}
        </div>
      </div>
    </section>
  );
}
