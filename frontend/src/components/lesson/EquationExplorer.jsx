import { useState } from 'react';
import { TextInput } from './DecimalExplorer';
import { TYPES, fromThousandths, mistake, solve, text, tryValue } from './equationModel';
import { Eq, Frac, blockClass, buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { parseAmount, show } from './unitsModel';

const MODES = ['Δοκίμασε μια τιμή', 'Βρες τη λύση', 'Από λόγια σε εξίσωση'];
const RULE = 'Γράψε αριθμό με το πολύ 7 ψηφία πριν από την υποδιαστολή και 3 μετά, όπως 8,5 ή 1.250.';
// Every form starts with numbers that give a solution which can be typed.
const START = { add: ['8,5', '21', '10'], sub: ['8,5', '21', '10'], subx: ['21', '8,5', '10'], mul: ['4', '18', '10'], div: ['4', '18', '10'], divx: ['18', '4', '10'] };
const write = (type, a, b, x = 'x') => ({ add: `${x} + ${a} = ${b}`, sub: `${x} − ${a} = ${b}`, subx: `${a} − ${x} = ${b}`, mul: x === 'x' ? `${a}x = ${b}` : `${a} · ${x} = ${b}`, div: `${x} : ${a} = ${b}`, divx: `${a} : ${x} = ${b}` })[type.id];
const leftSide = (...args) => write(...args).split(' = ')[0];
const SENTENCES = {
  add: (a, b) => `Σκέφτομαι έναν αριθμό. Του προσθέτω ${a} και βρίσκω ${b}.`,
  sub: (a, b) => `Σκέφτομαι έναν αριθμό. Του αφαιρώ ${a} και βρίσκω ${b}.`,
  subx: (a, b) => `Σκέφτομαι έναν αριθμό. Τον αφαιρώ από το ${a} και βρίσκω ${b}.`,
  mul: (a, b) => `Σκέφτομαι έναν αριθμό. Τον πολλαπλασιάζω με το ${a} και βρίσκω ${b}.`,
  div: (a, b) => `Σκέφτομαι έναν αριθμό. Τον διαιρώ με το ${a} και βρίσκω ${b}.`,
  divx: (a, b) => `Σκέφτομαι έναν αριθμό. Διαιρώ το ${a} με αυτόν και βρίσκω ${b}.`,
};
const REVERSED = { sub: 'subx', subx: 'sub', div: 'divx', divx: 'div' };

function Special({ kind, type, a, b }) {
  if (kind === 'zero') return <p>Η διαίρεση με το 0 δεν γίνεται, άρα αυτή η εξίσωση δεν έχει νόημα. Άλλαξε τον αριθμό α.</p>;
  if (kind === 'later') return <p>Κανένας από τους αριθμούς που έχουμε μάθει ως τώρα δεν είναι λύση, γιατί {type.id === 'add' ? `το ${b} είναι μικρότερο από το ${a}` : `το ${b} είναι μεγαλύτερο από το ${a}`}. Τέτοιες εξισώσεις θα λύσουμε σε επόμενο κεφάλαιο.</p>;
  if (kind === 'none') return <p>Η εξίσωση δεν έχει λύση. {type.id === 'mul' ? `Όποιον αριθμό κι αν βάλω στη θέση του x, το γινόμενο με το 0 είναι 0, ποτέ ${b}.` : a === '0' ? `Το 0 διά οποιονδήποτε αριθμό εκτός από το 0 κάνει 0, ποτέ ${b}.` : `Το πηλίκο γίνεται 0 μόνο όταν ο διαιρετέος είναι 0. Εδώ είναι ${a}.`} Τη λέμε αδύνατη.</p>;
  return <p>Λύση είναι {type.id === 'mul' ? 'κάθε αριθμός, γιατί κάθε αριθμός επί 0 κάνει 0' : 'κάθε αριθμός εκτός από το 0, γιατί το 0 διά οποιονδήποτε τέτοιον αριθμό κάνει 0'}. Η εξίσωση έχει άπειρες λύσεις.{type.id === 'mul' && ' Τη λέμε ταυτότητα.'}</p>;
}

function TryResult({ type, a, b, x, words }) {
  const [A, B, X] = words, item = tryValue(type, a, b, x), left = item.left && text(item.left);
  return (
    <div className={blockClass}>
      <p>Βάζω {X} στη θέση του x στην εξίσωση <Eq>{write(type, A, B)}</Eq>.</p>
      {!item.left ? <p>{type.id.startsWith('div') ? 'Η διαίρεση με το 0 δεν γίνεται.' : `Η αφαίρεση ${leftSide(type, A, B, X)} δεν γίνεται με τους αριθμούς που έχουμε μάθει ως τώρα, γιατί δεν αφαιρούμε μεγαλύτερο αριθμό από μικρότερο.`} Άρα το {X} δεν είναι λύση.{!type.id.startsWith('div') && solve(type, a, b).kind === 'one' && ` Δοκίμασε αριθμό ${type.id === 'sub' ? 'τουλάχιστον' : 'το πολύ'} ίσο με ${A}.`}</p> : <>
        <p><strong>Πρώτο μέλος:</strong> <Eq>{leftSide(type, A, B, X)} {left.sign} {left.text}</Eq>. <strong>Δεύτερο μέλος:</strong> <Eq>{B}</Eq>.</p>
        <p className={item.right ? 'rounded-lg bg-teal-100 p-3 font-bold dark:bg-teal-500/20' : 'rounded-lg bg-amber-100 p-3 font-bold dark:bg-amber-500/20'}>{item.right ? `Τα δύο μέλη είναι ίσα. Το ${X} είναι λύση της εξίσωσης.` : `Τα δύο μέλη δεν είναι ίσα. Το ${X} δεν είναι λύση.`}</p>
        {!left.exact && <p>Το πρώτο μέλος έχει άπειρα δεκαδικά ψηφία. Εδώ γράφεται στρογγυλοποιημένο στο χιλιοστό.{left.text === B && ' Γι’ αυτό οι δύο αριθμοί μοιάζουν ίδιοι, χωρίς να είναι.'}</p>}
        {solve(type, a, b).kind !== 'one' && <Special kind={solve(type, a, b).kind} type={type} a={A} b={B} />}
        {!item.right && solve(type, a, b).kind === 'one' && <p>Για να πλησιάσεις, δοκίμασε {item.more ? 'μεγαλύτερο' : 'μικρότερο'} αριθμό στη θέση του x.</p>}
      </>}
    </div>
  );
}

function SolveResult({ type, a, b, words }) {
  const [A, B] = words, answer = solve(type, a, b), wrong = mistake(type, a, b);
  if (answer.kind !== 'one') return <div className={blockClass}><p className="text-xl font-black"><Eq>{write(type, A, B)}</Eq></p><Special kind={answer.kind} type={type} a={A} b={B} /></div>;
  const { x } = answer, shown = text(x), work = type.order === 'ba' ? `${B} ${type.sign} ${A}` : `${A} ${type.sign} ${B}`, wrongText = wrong && text(wrong.x), wrongLeft = wrong?.left && text(wrong.left);
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black"><Eq>{write(type, A, B)}</Eq></p>
        <p><strong>Τι ψάχνω:</strong> ο x είναι {type.part}.</p>
        <p><strong>Πώς τον βρίσκω:</strong> {type.rule[0].toLowerCase() + type.rule.slice(1)}.</p>
        <p className="text-xl font-black"><Eq>x = {work} {shown.exact && <>= {shown.text}</>}</Eq>{!shown.exact && <> <Eq>= <Frac n={String(x.n)} d={String(x.d)} /> ≈ {shown.text}</Eq></>}</p>
        {shown.exact
          ? <p><strong>Έλεγχος:</strong> <Eq>{leftSide(type, A, B, shown.text)} = {B}</Eq>. Τα δύο μέλη είναι ίσα.</p>
          : <p>Ακριβής λύση είναι το κλάσμα. Με αυτό κάνω και τον έλεγχο, γιατί ο δεκαδικός είναι στρογγυλοποιημένος στο χιλιοστό.</p>}
      </div>
      {wrong && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> x {wrongText.sign} {wrongText.text}. Αυτό βγαίνει, αν {wrong.why}. {wrongLeft ? <>Ο έλεγχος το δείχνει: το πρώτο μέλος γίνεται {wrongLeft.exact ? '' : 'περίπου '}{wrongLeft.text}, όχι {B}.</> : 'Ο έλεγχος το δείχνει: η πράξη στο πρώτο μέλος δεν γίνεται.'}</p>}
    </div>
  );
}

function WordsResult({ type, a, b, words }) {
  const [A, B] = words, { kind } = solve(type, a, b), other = REVERSED[type.id] && TYPES.find(item => item.id === REVERSED[type.id]);
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p>Τον αριθμό που δεν ξέρω τον ονομάζω x.</p>
        <p className="text-xl font-black"><Eq>{write(type, A, B)}</Eq></p>
        <p><strong>Πρώτο μέλος:</strong> <Eq>{leftSide(type, A, B)}</Eq>, η πράξη που περιγράφουν τα λόγια. <strong>Δεύτερο μέλος:</strong> <Eq>{B}</Eq>, το αποτέλεσμα.</p>
        {kind !== 'one' && <Special kind={kind} type={type} a={A} b={B} />}
        {type.id === 'mul' && <p>Το {A}x σημαίνει {A} επί x.</p>}
      </div>
      {other && kind === 'one' && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> {write(other, A, B)}. {type.id.startsWith('sub') ? 'Στην αφαίρεση' : 'Στη διαίρεση'} η σειρά των αριθμών έχει σημασία. Διάβασε ξανά ποιος αριθμός {type.id.startsWith('sub') ? 'αφαιρείται από ποιον' : 'διαιρείται με ποιον'}.</p>}
    </div>
  );
}

export function EquationExplorer() {
  const [mode, setMode] = useState(0), [shown, setShown] = useState(false), [index, setIndex] = useState(0), [values, setValues] = useState(START.add);

  // Any change of the data hides the result, so the prediction always comes first.
  const changing = setter => value => { setter(value); setShown(false); };
  const pickType = changing(i => { setIndex(i); setValues(START[TYPES[i].id]); });
  const type = TYPES[index], parsed = values.map(parseAmount), used = mode === 0 ? 3 : 2, ready = parsed.slice(0, used).every(item => item !== null);
  const words = parsed.map(item => (item === null ? '' : show(item).text)), [a, b, x] = parsed.map(item => item !== null && fromThousandths(item));
  const question = ready && [
    () => <>είναι το <Eq>{words[2]}</Eq> λύση της εξίσωσης <Eq>{write(type, words[0], words[1])}</Eq>;</>,
    () => <>με ποια πράξη θα βρεις τον x στην εξίσωση <Eq>{write(type, words[0], words[1])}</Eq>;</>,
    () => <>«{SENTENCES[type.id](words[0], words[1])}» Ποια εξίσωση λέει το ίδιο;</>,
  ][mode]();

  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο εξισώσεων</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Φτιάξε δικές σου εξισώσεις. Δοκίμασε τιμές, βρες τη λύση και κάνε τον έλεγχο.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((label, i) => <button type="button" key={label} aria-pressed={mode === i} onClick={() => changing(setMode)(i)} className={buttonClass(mode === i)}>{label}</button>)}
        </div>
        <div>
          <p className="mb-2 text-sm font-bold">Μορφή της εξίσωσης</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Μορφή της εξίσωσης">
            {TYPES.map(({ id, label }, i) => <button type="button" key={id} aria-pressed={index === i} onClick={() => pickType(i)} className={buttonClass(index === i)}>{label}</button>)}
          </div>
        </div>
        <div className={`grid gap-5 ${used === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
          {['Αριθμός α', 'Αριθμός β', 'Τιμή για το x'].slice(0, used).map((label, k) => <TextInput key={label} label={label} value={values[k]} onChange={changing(value => setValues(values.map((old, i) => (i === k ? value : old))))} valid={parsed[k] !== null} rule={RULE} mode="decimal" />)}
        </div>
        {ready && <div className={cardClass}>
          <p className="text-base leading-loose"><strong>Πρόβλεψε πρώτα:</strong> {question}</p>
          <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={() => setShown(current => !current)}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
        </div>}
        <div role="status" aria-live="polite">
          {shown && ready && mode === 0 && <TryResult type={type} a={a} b={b} x={x} words={words} />}
          {shown && ready && mode === 1 && <SolveResult type={type} a={a} b={b} words={words} />}
          {shown && ready && mode === 2 && <WordsResult type={type} a={a} b={b} words={words} />}
        </div>
      </div>
    </section>
  );
}
