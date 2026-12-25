import { fraction, less, same, text } from './equationModel';

/** `a` pieces need `b` (BigInt thousandths); how much do `c` pieces need? Three ways, and the one that suits the numbers. */
export function threeWays(a, b, c) {
  const unit = text(fraction(b, 1000n * BigInt(a))), times = text(fraction(BigInt(c), BigInt(a))), product = text(fraction(b * BigInt(c), 1000n));
  return { unit, times, product, x: text(fraction(b * BigInt(c), 1000n * BigInt(a))), back: c < a && a % c === 0 && a / c, best: a === c ? 'same' : c === 1 ? 'one' : c % a === 0 || a % c === 0 ? 'times' : unit.exact ? 'unit' : 'three', shrinks: c < a };
}

/** Price for 1.000 grams of two packages. Everything is in BigInt thousandths. */
export function cheaper([gramsA, priceA], [gramsB, priceB]) {
  const a = fraction(priceA * 1000n, gramsA), b = fraction(priceB * 1000n, gramsB);
  return { a: text(a), b: text(b), best: same(a, b) ? null : less(a, b) ? 'A' : 'B', lookAlike: !same(a, b) && text(a).text === text(b).text };
}

export const SITUATIONS = [
  { ask: 'Τα 3 ίδια παγωτά κοστίζουν 4,50 €. Πόσο κοστίζουν τα 7;', yes: true, why: 'Κάθε παγωτό έχει την ίδια τιμή.', answer: 'Το 1 κοστίζει 1,50 € και τα 7 κοστίζουν 10,50 €.' },
  { ask: 'Μια ορχήστρα με 20 μουσικούς παίζει ένα κομμάτι σε 12 λεπτά. Σε πόσα λεπτά το παίζουν 40 μουσικοί;', yes: false, why: 'Το κομμάτι διαρκεί το ίδιο, όσοι κι αν παίζουν.', answer: 'Πάλι σε 12 λεπτά.' },
  { ask: 'Δύο δρομείς τρέχουν με την ίδια ταχύτητα, αλλά ο δεύτερος ξεκίνησε νωρίτερα. Όταν ο πρώτος είχε κάνει 3 γύρους, ο δεύτερος είχε κάνει 6. Πόσους θα έχει κάνει ο δεύτερος, όταν ο πρώτος θα έχει κάνει 9;', yes: false, why: 'Με ίδια ταχύτητα μένει σταθερή η διαφορά, οι 3 γύροι, όχι ο λόγος.', answer: 'Θα έχει κάνει 9 + 3 = 12 γύρους, όχι 18.' },
  { ask: 'Ένα ρολόι πάει μπροστά 4 λεπτά κάθε 6 ώρες, με σταθερό ρυθμό. Πόσο πάει μπροστά σε 1 ημέρα;', yes: true, why: 'Ο ρυθμός είναι σταθερός. Σε διπλάσιο χρόνο το λάθος διπλασιάζεται.', answer: 'Οι 24 ώρες είναι 4 φορές οι 6, άρα πάει μπροστά 16 λεπτά.' },
  { ask: 'Οι 3 πετσέτες, απλωμένες μαζί στον ήλιο, στεγνώνουν σε 2 ώρες. Σε πόσες ώρες στεγνώνουν 6 ίδιες πετσέτες, αν χωρούν όλες απλωμένες μαζί;', yes: false, why: 'Στεγνώνουν όλες ταυτόχρονα. Ο χρόνος δεν εξαρτάται από το πλήθος τους.', answer: 'Πάλι σε 2 ώρες.' },
  { ask: 'Από 20 L γάλα βγαίνουν 5 kg φέτα. Πόση φέτα βγαίνει από 70 L ίδιο γάλα;', yes: true, why: 'Κάθε λίτρο δίνει την ίδια ποσότητα φέτα.', answer: 'Το 1 L δίνει 0,25 kg και τα 70 L δίνουν 17,5 kg.' },
  { ask: 'Σε ένα τετράγωνο ταμπλό με πλευρά 10 cm χρειάζονται 5 g χρώμα. Πόσο χρειάζεται σε τετράγωνο ταμπλό με πλευρά 20 cm;', yes: false, why: 'Η πλευρά διπλασιάζεται, αλλά το εμβαδόν από 100 cm² γίνεται 400 cm², δηλαδή τετραπλάσιο.', answer: 'Χρειάζονται 4 · 5 = 20 g, όχι 10 g.' },
  { ask: 'Μοιράζω εξίσου 24 καραμέλες σε 4 παιδιά και παίρνουν από 6. Πόσες παίρνει το καθένα, αν τα παιδιά είναι 8;', yes: false, why: 'Με περισσότερα παιδιά κάθε μερίδιο μικραίνει.', answer: 'Παίρνει 24 : 8 = 3 καραμέλες, όχι 12.' },
];
