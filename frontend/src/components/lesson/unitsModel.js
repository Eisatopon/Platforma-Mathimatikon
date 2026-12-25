// Exact unit conversions. A value is a BigInt of thousandths; every unit is a whole number of the smallest unit of its quantity.
const dotted = text => text.replace(/\B(?=(\d{3})+$)/g, '.');

// `edge` is the size of the matching length unit, for squares and cubes.
export const QUANTITIES = [
  { name: 'Μήκος', from: 'm', to: 'cm', units: [['km', 1000000n], ['m', 1000n], ['dm', 100n], ['cm', 10n], ['mm', 1n]] },
  { name: 'Εμβαδόν', from: 'm²', to: 'dm²', units: [['km²', 10n ** 12n, 1000000n], ['στρέμμα', 10n ** 9n], ['m²', 1000000n, 1000n], ['dm²', 10000n, 100n], ['cm²', 100n, 10n], ['mm²', 1n, 1n]] },
  { name: 'Όγκος και χωρητικότητα', from: 'm³', to: 'L', units: [['m³', 10n ** 9n, 1000n], ['dm³', 1000000n, 100n], ['L', 1000000n], ['cm³', 1000n, 10n], ['mL', 1000n], ['mm³', 1n, 1n]] },
  { name: 'Μάζα', from: 'g', to: 'kg', units: [['t', 10n ** 9n], ['kg', 1000000n], ['g', 1000n], ['mg', 1n]] },
  { name: 'Χρόνος', from: 'h', to: 'min', units: [['ημέρα', 86400n], ['h', 3600n], ['min', 60n], ['s', 1n]] },
].map(item => ({ ...item, units: item.units.map(([name, size, edge]) => ({ name, size, edge })) }));

// "2,5", "2.5", "1.250" (one thousand two hundred fifty), "12.500,75" -> thousandths. Null when it is not such a number.
export function parseAmount(text) {
  const t = text.trim(), dot = t.match(/^(\d{1,7})\.(\d{1,3})$/);
  let whole, part = '';
  if (dot && (dot[2].length < 3 || dot[1] === '0' || dot[1].length > 3)) [, whole, part] = dot; // a decimal point from a phone keypad
  else {
    const match = t.match(/^(\d{1,7}|[1-9]\d{0,2}(?:\.\d{3})+)(?:,(\d{1,3}))?$/);
    if (!match) return null;
    whole = match[1].replace(/\./g, ''); part = match[2] || '';
  }
  return whole.length <= 7 ? BigInt(whole) * 1000n + BigInt(part.padEnd(3, '0')) : null;
}

// numerator / denominator with all its digits when they end, otherwise with three decimal digits.
export function show(numerator, denominator = 1000n) {
  let g = numerator, h = denominator;
  while (h) [g, h] = [h, g % h];
  let d = denominator / g, twos = 0, fives = 0;
  while (d % 2n === 0n) { d /= 2n; twos += 1; }
  while (d % 5n === 0n) { d /= 5n; fives += 1; }
  const exact = d === 1n, digits = exact ? Math.max(twos, fives) : 3;
  const scale = 10n ** BigInt(digits), scaled = exact ? numerator * scale / denominator : (2n * numerator * scale + denominator) / (2n * denominator);
  const all = String(scaled).padStart(digits + 1, '0'), part = digits ? all.slice(-digits).replace(/0+$/, '') : '';
  return { text: dotted(digits ? all.slice(0, -digits) : all) + (part ? `,${part}` : ''), exact };
}

export function convert(thousandths, quantity, fromName, toName) {
  const { units } = quantity, i = units.findIndex(u => u.name === fromName), j = units.findIndex(u => u.name === toName), from = units[i], to = units[j];
  const smaller = from.size > to.size, same = from.size === to.size, factor = smaller ? from.size / to.size : to.size / from.size;
  const path = units.slice(Math.min(i, j), Math.max(i, j) + 1), chain = i < j ? path : [...path].reverse();
  // Units of equal size (dm³ and L, cm³ and mL) count once; the two ends always stay.
  const route = chain.filter((unit, k) => k === 0 || k === chain.length - 1 || (unit.size !== to.size && unit.size !== chain[k - 1].size));
  const steps = same ? [] : route.slice(1).map((unit, k) => { const before = route[k]; return { from: before.name, to: unit.name, factor: before.size > unit.size ? before.size / unit.size : unit.size / before.size }; });
  const answer = f => (smaller ? show(thousandths * f, 1000n) : show(thousandths, 1000n * f));
  // Mistakes: the factor of the lengths used for squares or cubes; otherwise the opposite operation.
  const edge = !same && from.edge && to.edge ? (smaller ? from.edge / to.edge : to.edge / from.edge) : null;
  const mistake = same || thousandths === 0n ? null : edge ? { kind: 'edge', factor: edge, result: answer(edge) } : { kind: 'opposite', result: smaller ? show(thousandths, 1000n * factor) : show(thousandths * factor, 1000n) };
  return { smaller, same, factor, steps, result: answer(factor), mistake };
}

// Decimal hours with at most two decimal digits: every hundredth of an hour is 36 seconds.
export function hours(thousandths) {
  if (thousandths % 10n) return null;
  const whole = Number(thousandths / 1000n), hundredths = Number(thousandths % 1000n) / 10, seconds = hundredths * 36;
  return { whole, hundredths, minutes: Math.floor(seconds / 60), seconds: seconds % 60, total: whole * 3600 + seconds };
}
export const whole = n => dotted(String(n));
