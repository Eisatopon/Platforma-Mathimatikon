import { useState } from 'react';
import { TextInput } from './DecimalExplorer';
import { Eq, Slider, blockClass, buttonClass, cardClass, mistakeClass } from './FractionExplorer';
import { MEANINGS, STORIES, meaning, parts, tellStory } from './problemsModel';
import { parseAmount, whole } from './unitsModel';

const MODES = ['Ιστορίες', 'Ίσα μέρη', 'Έχει νόημα;'];
const AMOUNT = 'Γράψε αριθμό μεγαλύτερο από το 0, έως 9.999, με το πολύ δύο δεκαδικά ψηφία.';
const COUNT = 'Γράψε φυσικό αριθμό από το 2 έως το 9.999.';
const SMALL = 'Γράψε φυσικό αριθμό από το 2 έως το 100.';
const TIMES = { 2: 'διπλάσιες', 3: 'τριπλάσιες', 4: 'τετραπλάσιες', 5: 'πενταπλάσιες' };
const validAmount = v => v !== null && v > 0n && v <= 9999000n && v % 10n === 0n, validCount = v => v !== null && v >= 2000n && v <= 9999000n && v % 1000n === 0n, validSmall = v => validCount(v) && v <= 100000n;
const beads = n => (n === 1 ? '1 χάντρα' : `${whole(n)} χάντρες`), boxes = n => (n === 1 ? '1 κουτί' : `${whole(n)} κουτιά`), buses = n => (n === 1 ? '1 λεωφορείο' : `${whole(n)} λεωφορεία`);

function StoryResult({ story, a, b }) {
  const { texts, x, wrong, fault } = tellStory(story, a, b);
  if (fault) return <div className={blockClass}><p><strong>Τα δεδομένα δεν ταιριάζουν.</strong> {fault} Άλλαξε έναν αριθμό.</p></div>;
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p><strong>Άγνωστος:</strong> x είναι {story.unknown}.</p>
        <p className="text-xl font-black"><Eq>{story.equation(...texts)}</Eq></p>
        <p><strong>Λύση:</strong> ο x είναι {story.part}, άρα <Eq>x = {story.work(...texts)} {x.exact ? '=' : '≈'} {x.text}</Eq>.</p>
        <p><strong>Απάντηση:</strong> {x.exact ? '' : 'περίπου '}{x.text} {story.unit}.</p>
        {x.exact ? <p><strong>Έλεγχος στην ιστορία:</strong> {story.check(...texts, x.text)}</p> : <p>Η διαίρεση δεν τελειώνει. Στρογγυλοποίησα στο χιλιοστό.</p>}
      </div>
      {wrong && <p className={mistakeClass}><strong>Συχνό λάθος:</strong> {wrong.exact ? '' : 'περίπου '}{wrong.text} {story.unit}. {story.trap}</p>}
    </div>
  );
}

function PartsResult({ times, total }) {
  const item = parts(times, total);
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <div className="flex gap-1" role="img" aria-label={`Ένα μέρος για τη Χαρά και ${times} ίδια μέρη για τη Νίκη, μαζί ${item.all} ίσα μέρη`}>
          {Array.from({ length: item.all }, (_, i) => <div key={i} className={`flex-1 rounded-lg py-3 text-center font-black text-white ${i ? 'bg-teal-700' : 'bg-orange-700'}`}>x</div>)}
        </div>
        <p className="text-sm text-muted-foreground">Πρώτο μέρος: η Χαρά. Τα υπόλοιπα {times} ίδια μέρη: η Νίκη. Όλα μαζί: {whole(total)}.</p>
        <p><strong>Άγνωστος:</strong> x είναι οι χάντρες της Χαράς. Η Νίκη έχει {times}x.</p>
        <p className="text-xl font-black"><Eq>x + {times}x = {whole(total)}</Eq></p>
        <p><strong>Μετρώ τα μέρη:</strong> <Eq>{item.all}x = {whole(total)}</Eq>, άρα <Eq>x = {whole(total)} : {item.all} {item.x.exact ? '=' : '≈'} {item.x.text}</Eq>.{!item.x.exact && ' Στρογγυλοποίησα στο χιλιοστό.'}</p>
        {item.exact
          ? <p><strong>Απάντηση και έλεγχος:</strong> η Χαρά έχει {beads(item.small)} και η Νίκη {beads(item.large)}. Είναι <Eq>{whole(item.small)} + {whole(item.large)} = {whole(total)}</Eq> και <Eq>{times} · {whole(item.small)} = {whole(item.large)}</Eq>.</p>
          : <p><strong>Έχει νόημα;</strong> Όχι. Οι χάντρες είναι ολόκληρες, άρα το πρόβλημα δεν έχει λύση με αυτά τα δεδομένα. Δοκίμασε σύνολο {item.near[1] > 9999 ? whole(item.near[0]) : item.near[0] > 0 ? `${whole(item.near[0])} ή ${whole(item.near[1])}` : whole(item.near[1])}.</p>}
      </div>
      <p className={mistakeClass}><strong>Συχνό λάθος:</strong> <Eq>{times}x = {whole(total)}</Eq>. Έτσι ξεχνάς το μέρος της Χαράς, που ανήκει κι αυτό στο σύνολο.</p>
    </div>
  );
}

function MeaningResult({ context, size, total }) {
  const { x, full, rest, answer } = meaning(context.id, size, total), t = whole(total), s = whole(size);
  return (
    <div className="space-y-5">
      <div className={blockClass}>
        <p className="text-xl font-black"><Eq>{s}x = {t}</Eq></p>
        <p><strong>Λύση της εξίσωσης:</strong> <Eq>x = {t} : {s} {x.exact ? '=' : '≈'} {x.text}</Eq>.{!x.exact && ' Στρογγυλοποίησα στο χιλιοστό.'}</p>
        {context.id === 'keep' && <><p><strong>Έχει νόημα;</strong> Ναι. Ένα μήκος μπορεί να είναι και δεκαδικός ή κλάσμα.</p><p><strong>Απάντηση:</strong> κάθε κομμάτι είναι {x.exact ? '' : 'περίπου '}{x.text} cm.</p></>}
        {context.id !== 'keep' && rest === 0 && <><p><strong>Έχει νόημα;</strong> Ναι, είναι φυσικός αριθμός.</p><p><strong>Απάντηση:</strong> {context.id === 'up' ? buses(answer) : boxes(answer)}.</p></>}
        {context.id === 'up' && rest > 0 && <><p><strong>Έχει νόημα;</strong> Όχι έτσι όπως είναι, γιατί δεν υπάρχει κομμάτι από λεωφορείο.</p><p>{full > 0 ? <>Σε {buses(full)} χωρούν <Eq>{whole(full)} · {s} = {whole(full * size)}</Eq> μαθητές και {rest === 1 ? 'μένει 1' : `μένουν ${whole(rest)}`} χωρίς θέση.</> : 'Οι μαθητές δεν γεμίζουν ούτε ένα λεωφορείο, αλλά κάπου πρέπει να μπουν.'}</p><p><strong>Απάντηση:</strong> {answer === 1 ? 'χρειάζεται' : 'χρειάζονται'} {buses(answer)}.</p></>}
        {context.id === 'down' && rest > 0 && <><p><strong>Έχει νόημα;</strong> Όχι έτσι όπως είναι, γιατί μετράμε μόνο τα γεμάτα κουτιά.</p><p>{full > 0 ? <>{full === 1 ? 'Στο 1 γεμάτο κουτί μπαίνουν' : `Στα ${whole(full)} γεμάτα κουτιά μπαίνουν`} <Eq>{whole(full)} · {s} = {whole(full * size)}</Eq> μολύβια και {rest === 1 ? 'περισσεύει 1' : `περισσεύουν ${whole(rest)}`}.</> : 'Τα μολύβια δεν φτάνουν ούτε για ένα κουτί.'}</p><p><strong>Απάντηση:</strong> {full === 0 ? 'δεν θα γεμίσει κανένα κουτί' : full === 1 ? 'θα γεμίσει 1 κουτί' : `θα γεμίσουν ${boxes(full)}`}.</p></>}
      </div>
      <p className={cardClass}>Κράτησε τους ίδιους αριθμούς και άλλαξε πρόβλημα. Η εξίσωση μένει ίδια. Η απάντηση;</p>
    </div>
  );
}

const START = STORIES.map(story => story.start);

export function ProblemsExplorer() {
  const [mode, setMode] = useState(0), [shown, setShown] = useState(false), [index, setIndex] = useState(0), [values, setValues] = useState(START[0]);
  const [times, setTimes] = useState(3), [total, setTotal] = useState('56'), [context, setContext] = useState(0), [counts, setCounts] = useState(['48', '130']);

  // Any change of the data hides the result, so the prediction always comes first.
  const changing = setter => value => { setter(value); setShown(false); };
  const story = STORIES[index], [a, b] = values.map(parseAmount), okA = story.people ? validSmall(a) : validAmount(a), okB = validAmount(b);
  const sum = parseAmount(total), numbers = counts.map(parseAmount), okNumbers = [validSmall(numbers[0]), validCount(numbers[1])];
  const pickStory = changing(i => { setIndex(i); setValues(START[i]); });
  const ready = [okA && okB, validCount(sum), okNumbers.every(Boolean)][mode], number = v => Number(v / 1000n);
  const task = ready && [
    () => [story.tell(...tellStory(story, a, b).texts), 'Τι θα ονομάσεις x; Ποια εξίσωση ταιριάζει;'],
    () => [`Η Χαρά και η Νίκη έχουν μαζί ${whole(number(sum))} χάντρες. Η Νίκη έχει ${TIMES[times]} χάντρες από τη Χαρά. Πόσες έχει η καθεμία;`, 'Πόσα ίσα μέρη είναι όλα μαζί;'],
    () => [MEANINGS[context].tell(...numbers.map(v => whole(number(v)))), 'Ποια είναι η λύση της εξίσωσης; Είναι αυτή και η απάντηση;'],
  ][mode]();
  const pair = (state, setter, i) => changing(value => setter(state.map((old, k) => (k === i ? value : old))));

  return (
    <section className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-orange-50 dark:border-teal-500/30 dark:from-teal-500/10 dark:via-card dark:to-orange-500/10">
      <header className="border-b border-teal-200 p-4 sm:p-5 dark:border-teal-500/30">
        <div className="text-xs font-extrabold uppercase tracking-widest text-teal-800 dark:text-teal-300">Δυναμική διερεύνηση</div>
        <h3 className="mt-1 text-xl font-black">Εργαστήριο προβλημάτων</h3>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Άλλαξε τους αριθμούς μιας ιστορίας. Γράψε στο χαρτί σου την εξίσωση, λύσε την και έλεγξε αν η απάντηση έχει νόημα.</p>
      </header>
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Επιλογή διερεύνησης">
          {MODES.map((label, i) => <button type="button" key={label} aria-pressed={mode === i} onClick={() => changing(setMode)(i)} className={buttonClass(mode === i)}>{label}</button>)}
        </div>
        {mode === 0 && <>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Ιστορία">{STORIES.map(({ id, name }, i) => <button type="button" key={id} aria-pressed={index === i} onClick={() => pickStory(i)} className={buttonClass(index === i)}>{name}</button>)}</div>
          <div className="grid gap-5 sm:grid-cols-2">
            <TextInput label={story.labels[0]} value={values[0]} onChange={pair(values, setValues, 0)} valid={okA} rule={story.people ? SMALL : AMOUNT} mode="decimal" />
            <TextInput label={story.labels[1]} value={values[1]} onChange={pair(values, setValues, 1)} valid={okB} rule={AMOUNT} mode="decimal" />
          </div>
        </>}
        {mode === 1 && <div className="grid gap-5 sm:grid-cols-2">
          <Slider label="Πόσες φορές τις χάντρες της Χαράς έχει η Νίκη" value={times} onChange={changing(setTimes)} min={2} max={5} />
          <TextInput label="Χάντρες μαζί" value={total} onChange={changing(setTotal)} valid={validCount(sum)} rule={COUNT} mode="numeric" />
        </div>}
        {mode === 2 && <>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Πρόβλημα">{MEANINGS.map(({ id, name }, i) => <button type="button" key={id} aria-pressed={context === i} onClick={() => changing(setContext)(i)} className={buttonClass(context === i)}>{name}</button>)}</div>
          <div className="grid gap-5 sm:grid-cols-2">{MEANINGS[context].labels.map((label, i) => <TextInput key={label} label={label} value={counts[i]} onChange={pair(counts, setCounts, i)} valid={okNumbers[i]} rule={i ? COUNT : SMALL} mode="numeric" />)}</div>
        </>}
        {ready && <div className={cardClass}>
          <p className="text-base leading-loose">{task[0]}</p>
          <p className="mt-2 text-base leading-loose"><strong>Πρόβλεψε πρώτα:</strong> {task[1]}</p>
          <button type="button" aria-expanded={shown} className={`${buttonClass(shown)} mt-3`} onClick={() => setShown(current => !current)}>{shown ? 'Κρύψε το αποτέλεσμα' : 'Δείξε το αποτέλεσμα'}</button>
        </div>}
        <div role="status" aria-live="polite">
          {shown && ready && mode === 0 && <StoryResult story={story} a={a} b={b} />}
          {shown && ready && mode === 1 && <PartsResult times={times} total={number(sum)} />}
          {shown && ready && mode === 2 && <MeaningResult context={MEANINGS[context]} size={number(numbers[0])} total={number(numbers[1])} />}
        </div>
      </div>
    </section>
  );
}
