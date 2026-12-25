import { toHtml } from "./MathText";
import content from "../data/content.json";

// Greek letters have no metrics in the KaTeX fonts; the browser falls back to a system font.
beforeAll(() => jest.spyOn(console, "warn").mockImplementation(() => {}));
afterAll(() => jest.restoreAllMocks());

const visible = html => html.replace(/<annotation.*?<\/annotation>/g, "").replace(/<[^>]*>/g, "");

test("οι τριγωνομετρικοί αριθμοί γράφονται ημ, συν, εφ", () => {
  const text = visible(toHtml("$\\tan\\omega=\\frac{\\sin\\omega}{\\cos\\omega}$ και $\\sin^2\\omega+\\cos^2 60^\\circ$"));
  for (const name of ["ημ", "συν", "εφ"]) expect(text).toContain(name);
  expect(text).not.toMatch(/sin|cos|tan/);
});

test("σε κανένα μάθημα δεν φαίνεται sin, cos, tan εκτός από τα πλήκτρα του υπολογιστή", () => {
  const collect = value => (typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(collect) : []);
  const found = collect(content.lessonDetails).filter(text => /(^|[^a-z])(sin|cos|tan)(?![a-z])/i.test(visible(toHtml(text))));
  expect(found.length).toBeGreaterThan(0);
  found.forEach(text => expect(text).toMatch(/πλήκτρ/));
});

test("όλοι οι τύποι όλων των μαθημάτων εμφανίζονται", () => {
  const collect = value => (typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(collect) : []);
  // A control character means that a backslash was lost in the source, e.g. \t from \times.
  // eslint-disable-next-line no-control-regex
  expect(collect(content.lessonDetails).filter(text => /katex-error/.test(toHtml(text)) || /[\u0000-\u0009\u000b-\u001f]/.test(text))).toEqual([]);
});
