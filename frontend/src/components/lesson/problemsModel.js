import { show } from './unitsModel';

// Stories with two given numbers and one unknown. Amounts are BigInt thousandths; `people` marks a number that counts and must be a whole one.
const left = b => (b === '1' ? 'έμεινε' : 'έμειναν');
export const STORIES = [
  { id: 'spent', name: 'Ξόδεψα χρήματα', labels: ['Ξόδεψα (€)', 'Μου έμειναν (€)'], start: ['12', '31'], unit: '€',
    tell: (a, b) => `Είχα κάποια χρήματα. Ξόδεψα ${a} € και μου ${left(b)} ${b} €. Πόσα είχα στην αρχή;`, unknown: 'τα ευρώ που είχα στην αρχή', equation: (a, b) => `x − ${a} = ${b}`, part: 'μειωτέος',
    work: (a, b) => `${b} + ${a}`, solve: (a, b) => [a + b, 1000n], check: (a, b, x) => `Είχα ${x} €, ξόδεψα ${a} € και ${left(b)} ${x} − ${a} = ${b} €.`,
    wrong: (a, b) => (b > a ? [b - a, 1000n] : null), trap: 'Η λέξη «ξόδεψα» σε παρασύρει σε αφαίρεση. Όμως στην αρχή είχα περισσότερα απ’ όσα μου έμειναν.' },
  { id: 'gift', name: 'Πήρα δώρο', labels: ['Δώρο (€)', 'Τώρα έχω (€)'], start: ['15', '52'], unit: '€',
    tell: (a, b) => `Είχα κάποια χρήματα. Μου χάρισαν ${a} € και τώρα έχω ${b} €. Πόσα είχα στην αρχή;`, unknown: 'τα ευρώ που είχα στην αρχή', equation: (a, b) => `x + ${a} = ${b}`, part: 'προσθετέος',
    work: (a, b) => `${b} − ${a}`, solve: (a, b) => (b <= a ? null : [b - a, 1000n]), check: (a, b, x) => `Είχα ${x} €, πήρα ${a} € και έχω ${x} + ${a} = ${b} €.`, fault: (a, b) => a === b ? `Το δώρο είναι ${a} € και τώρα έχω ${b} €. Τότε στην αρχή δεν είχα καθόλου χρήματα.` : `Μόνο το δώρο είναι ${a} €. Δεν γίνεται να έχω τώρα ${b} €, δηλαδή λιγότερα.`,
    wrong: (a, b) => [a + b, 1000n], trap: 'Η λέξη «χάρισαν» σε παρασύρει σε πρόσθεση. Όμως στην αρχή είχα λιγότερα απ’ όσα έχω τώρα.' },
  { id: 'barrel', name: 'Άδειασε ένα μέρος', labels: ['Είχε (L)', 'Έμειναν (L)'], start: ['60', '22,5'], unit: 'L',
    tell: (a, b) => `Ένα βαρέλι είχε ${a} L νερό. Χρησιμοποιήσαμε ένα μέρος και ${left(b)} ${b} L. Πόσα λίτρα χρησιμοποιήσαμε;`, unknown: 'τα λίτρα που χρησιμοποιήσαμε', equation: (a, b) => `${a} − x = ${b}`, part: 'αφαιρετέος',
    work: (a, b) => `${a} − ${b}`, solve: (a, b) => (a <= b ? null : [a - b, 1000n]), check: (a, b, x) => `Είχε ${a} L, χρησιμοποιήσαμε ${x} L και ${left(b)} ${a} − ${x} = ${b} L.`, fault: (a, b) => a === b ? `Το βαρέλι είχε ${a} L και τώρα έχει ${b} L. Τότε δεν χρησιμοποιήσαμε καθόλου νερό.` : `Το βαρέλι είχε ${a} L. Δεν γίνεται να έμειναν ${b} L, δηλαδή περισσότερα.`,
    wrong: (a, b) => [a + b, 1000n], trap: 'Αυτό βγαίνει, αν προσθέσεις. Όμως δεν γίνεται να χρησιμοποιήσαμε περισσότερο νερό απ’ όσο είχε το βαρέλι.' },
  { id: 'share', name: 'Μοιράσαμε τα έξοδα', labels: ['Άτομα', 'Πλήρωσε ο καθένας (€)'], start: ['4', '13,5'], unit: '€', people: true,
    tell: (a, b) => `Μοιράσαμε έναν λογαριασμό εξίσου σε ${a} άτομα και ο καθένας πλήρωσε ${b} €. Πόσα ευρώ ήταν ο λογαριασμός;`, unknown: 'τα ευρώ του λογαριασμού', equation: (a, b) => `x : ${a} = ${b}`, part: 'διαιρετέος',
    work: (a, b) => `${b} · ${a}`, solve: (a, b) => [a * b, 1000000n], check: (a, b, x) => `Ο λογαριασμός ήταν ${x} €. Τον μοιράσαμε σε ${a} άτομα και ο καθένας πλήρωσε ${x} : ${a} = ${b} €.`,
    wrong: (a, b) => [b, a], trap: 'Η λέξη «μοιράσαμε» σε παρασύρει σε διαίρεση. Όμως ο λογαριασμός είναι μεγαλύτερος από το μέρος του καθενός.' },
  { id: 'pieces', name: 'Ίδια κομμάτια', labels: ['Κομμάτια', 'Όλα μαζί (m)'], start: ['8', '14'], unit: 'm', people: true,
    tell: (a, b) => `Ενώσαμε ${a} ίδια κομμάτια σύρμα. Όλα μαζί έχουν μήκος ${b} m. Πόσα μέτρα είναι το κάθε κομμάτι;`, unknown: 'τα μέτρα του κάθε κομματιού', equation: (a, b) => `${a}x = ${b}`, part: 'παράγοντας',
    work: (a, b) => `${b} : ${a}`, solve: (a, b) => [b, a], check: (a, b, x) => `Τα ${a} κομμάτια ${x === '1' ? 'του' : 'των'} ${x} m έχουν μαζί μήκος ${a} · ${x} = ${b} m.`,
    wrong: (a, b) => [a * b, 1000000n], trap: 'Αυτό βγαίνει, αν πολλαπλασιάσεις. Όμως το ένα κομμάτι δεν γίνεται να είναι μακρύτερο από όλα μαζί.' },
];
// { fault } for impossible data, otherwise the solution and the usual mistake (null when it gives the same number).
export function tellStory(story, a, b) {
  const texts = [show(a).text, show(b).text], solution = story.solve(a, b);
  if (!solution) return { texts, fault: story.fault(...texts) };
  const x = show(...solution), slip = story.wrong(a, b), wrong = slip && slip[0] * solution[1] !== solution[0] * slip[1] ? show(...slip) : null;
  return { texts, x, wrong };
}

// x and its multiple make together `total` whole things.
export function parts(times, total) {
  const all = times + 1, exact = total % all === 0;
  return { all, exact, x: show(BigInt(total), BigInt(all)), small: total / all, large: total / all * times, wrong: show(BigInt(total), BigInt(times)), near: [Math.floor(total / all) * all, (Math.floor(total / all) + 1) * all] };
}

// The same equation in three problems: round up, round down, or keep the number.
export const MEANINGS = [
  { id: 'up', name: 'Λεωφορεία', labels: ['Θέσεις σε κάθε λεωφορείο', 'Μαθητές'], tell: (a, b) => `${b} μαθητές πάνε εκδρομή. Κάθε λεωφορείο έχει ${a} θέσεις για μαθητές. Πόσα λεωφορεία χρειάζονται το λιγότερο;` },
  { id: 'down', name: 'Κουτιά', labels: ['Μολύβια σε κάθε κουτί', 'Μολύβια'], tell: (a, b) => `Έχουμε ${b} μολύβια και τα βάζουμε σε κουτιά των ${a}. Πόσα κουτιά θα γεμίσουν;` },
  { id: 'keep', name: 'Κορδέλα', labels: ['Ίσα κομμάτια', 'Μήκος κορδέλας (cm)'], tell: (a, b) => `Κόβουμε μια κορδέλα ${b} cm σε ${a} ίσα κομμάτια. Πόσα εκατοστά είναι το κάθε κομμάτι;` },
];
export function meaning(id, size, total) {
  const full = Math.floor(total / size), rest = total % size;
  return { x: show(BigInt(total), BigInt(size)), full, rest, answer: id === 'up' ? full + (rest ? 1 : 0) : id === 'down' ? full : null };
}
