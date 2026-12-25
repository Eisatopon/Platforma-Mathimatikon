/*
 * Post-build step: makes MathTopon readable by search engines.
 *
 * For the home page, every grade and every lesson it writes a static HTML file
 * into build/ with its own <title>, description and canonical URL, and with the
 * page's text (theory, solved example, practice questions, key points) inside
 * <div id="root">. The React app replaces that markup when it starts, so users
 * see the same interactive app; crawlers and visitors without JavaScript get
 * the content directly in the HTML.
 *
 * It also writes build/sitemap.xml (served at /platforma/sitemap.xml).
 *
 * SITE_URL can override the public address of the app.
 */
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const katex = require("katex");
const greekTrigMacros = require("../src/lib/greekTrigMacros.json");

const SITE_URL = (process.env.SITE_URL || "https://platforma.eisatopon.gr/platforma").replace(/\/+$/, "");
const ROOT = path.resolve(__dirname, "..");
const BUILD = path.join(ROOT, "build");
const content = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "data", "content.json"), "utf8"));
// Keep the untouched app shell so the script can be re-run on the same build.
const SHELL = path.join(BUILD, "app-shell.html");
if (!fs.existsSync(SHELL)) fs.copyFileSync(path.join(BUILD, "index.html"), SHELL);
const template = fs.readFileSync(SHELL, "utf8");

const SITE_NAME = "MathTopon";
// the static page shows only the logo while the app loads (the text stays in the HTML for search engines; after 10 s it is shown if the app did not start)
const BASE_PATH = new URL(SITE_URL).pathname.replace(/\/+$/, "");
const MAX_QUESTIONS = 6;

function lastModified() {
  try {
    const out = execSync("git log -1 --format=%cI -- backend/seed_content.py", {
      cwd: path.resolve(ROOT, ".."),
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim();
    if (out) return out.slice(0, 10);
  } catch {
    /* not a git checkout */
  }
  return new Date().toISOString().slice(0, 10);
}

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function plain(s) {
  return esc(s).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}

function math(expr, display) {
  try {
    return katex.renderToString(expr, { throwOnError: false, displayMode: display, output: "mathml", strict: "ignore", macros: { ...greekTrigMacros } });
  } catch {
    return esc(expr);
  }
}

// Same input syntax as src/components/MathText.jsx, rendered as MathML so it
// needs no stylesheet or script to display.
function rich(input) {
  if (input == null) return "";
  const s = String(input);
  if (s.includes("$")) {
    return s
      .split(/(\$\$[\s\S]+?\$\$|\$[^$]+\$)/g)
      .map((p) => {
        if (p.startsWith("$$") && p.endsWith("$$") && p.length > 4) return math(p.slice(2, -2), true);
        if (p.startsWith("$") && p.endsWith("$") && p.length > 2) return math(p.slice(1, -1), false);
        return plain(p);
      })
      .join("");
  }
  if (/[\\^_{}~]/.test(s)) return math(s, false);
  return plain(s);
}

// Text for <title>/<meta>: strip markup and LaTeX commands.
function text(input, max = 0) {
  let s = String(input ?? "")
    .replace(/\*\*/g, "")
    .replace(/\$+([^$]*)\$+/g, "$1")
    .replace(/\\(?:dfrac|frac)\{([^}]*)\}\{([^}]*)\}/g, "$1/$2")
    .replace(/\\cdot/g, "·")
    .replace(/\\(?:dots|ldots)/g, "…")
    .replace(/\\[a-zA-Z]+/g, "")
    .replace(/[{}]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (max && s.length > max) s = s.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
  return s;
}

const url = (route) => `${SITE_URL}/${route}`;
const href = (route) => `/platforma/${route}`;

const STYLE = `<style>
.seo-static{max-width:860px;margin:0 auto;padding:24px 16px 48px;font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#1c2733}
.seo-static a{color:#1F4E7B}
.seo-static h1{font-size:1.8rem;line-height:1.25;margin:.4em 0}
.seo-static h2{font-size:1.25rem;margin:1.6em 0 .5em}
.seo-static nav.crumbs{font-size:.9rem}
.seo-static ul,.seo-static ol{padding-left:1.4em;margin:.5em 0}
.seo-static ul{list-style:disc}
.seo-static ol{list-style:decimal}
.seo-static h3{font-size:1.05rem;margin:1.2em 0 .3em}
.seo-static li{margin:.3em 0}
.seo-static .meta{color:#5b6875;font-size:.95rem}
.boot{display:none}
.js .seo-static{display:none}
.js .boot{display:flex;min-height:80vh;align-items:center;justify-content:center;animation:bootin .25s .25s both}
.boot img{width:220px;max-width:60vw;height:auto}
@keyframes bootin{from{opacity:0}to{opacity:1}}
</style><script>(function(){var d=document.documentElement;d.classList.add('js');try{if(localStorage.getItem('theme')==='dark')d.classList.add('dark')}catch(e){}setTimeout(function(){d.classList.remove('js')},10000)})();</script>`;

function page({ route, title, description, body, jsonLd }) {
  const canonical = route ? url(route) : `${SITE_URL}/`;
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}"/>`,
    `<link rel="canonical" href="${esc(canonical)}"/>`,
    `<meta property="og:type" content="website"/>`,
    `<meta property="og:site_name" content="${SITE_NAME}"/>`,
    `<meta property="og:title" content="${esc(title)}"/>`,
    `<meta property="og:description" content="${esc(description)}"/>`,
    `<meta property="og:url" content="${esc(canonical)}"/>`,
    `<meta property="og:locale" content="el_GR"/>`,
    jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>` : "",
    STYLE,
  ].join("");

  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, "")
    .replace(/<meta name="description"[^>]*>/, "")
    .replace("</head>", `${head}</head>`)
    .replace(/<noscript>[\s\S]*?<\/noscript>/, "")
    .replace('<div id="root"></div>', `<div id="root"><div class="boot" aria-hidden="true"><img src="${BASE_PATH}/mathtopon-logo.svg" alt="" width="220" height="60"/></div><main class="seo-static">${body}</main></div>`);
  if (template.includes('class="seo-static"') || !html.includes('class="seo-static"')) throw new Error("index.html template has no empty #root");
  return html;
}

function write(route, html) {
  const dir = route ? path.join(BUILD, route) : BUILD;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html);
}

const grades = [...content.grades].sort((a, b) => a.order - b.order);
const gradeById = Object.fromEntries(grades.map((g) => [g.id, g]));
const lessonsOf = (gid) =>
  content.lessons.filter((l) => l.gradeId === gid).sort((a, b) => a.order - b.order);

function lessonList(lessons) {
  let out = "";
  let chapter = null;
  for (const l of lessons) {
    if (l.chapter !== chapter) {
      if (chapter !== null) out += "</ul>";
      chapter = l.chapter;
      out += `<h3>${esc(chapter)}</h3><ul>`;
    }
    out += `<li><a href="${href(`lesson/${l.id}/`)}">${esc(l.title)}</a></li>`;
  }
  return out + (chapter !== null ? "</ul>" : "");
}

const pages = [];

// Home
{
  const description =
    "MathTopon: δωρεάν πλατφόρμα Μαθηματικών Γυμνασίου με θεωρία, λυμένα παραδείγματα, διαδραστικές ασκήσεις, φύλλα εργασίας και τεστ για Α΄, Β΄ και Γ΄ Γυμνασίου.";
  let body = `<h1>MathTopon — Μαθηματικά Γυμνασίου</h1><p>${esc(description)}</p>`;
  for (const g of grades) {
    body += `<h2><a href="${href(`grade/${g.id}/`)}">${esc(g.title)}</a></h2><p class="meta">${esc(g.subtitle)} · ${lessonsOf(g.id).length} μαθήματα</p>`;
  }
  pages.push({
    route: "",
    title: "MathTopon — Μαθηματικά Γυμνασίου: θεωρία, ασκήσεις και τεστ",
    description,
    body,
    jsonLd: { "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: `${SITE_URL}/`, inLanguage: "el" },
  });
}

// Grades
for (const g of grades) {
  const lessons = lessonsOf(g.id);
  const description = `Μαθηματικά ${g.title}: ${g.subtitle}. ${lessons.length} μαθήματα με θεωρία, λυμένα παραδείγματα, ασκήσεις και τεστ.`;
  const body =
    `<nav class="crumbs"><a href="${href("")}">MathTopon</a> › ${esc(g.title)}</nav>` +
    `<h1>Μαθηματικά ${esc(g.title)}</h1><p>${esc(g.subtitle)}.</p>` +
    lessonList(lessons);
  pages.push({
    route: `grade/${g.id}/`,
    title: `Μαθηματικά ${g.title} — όλα τα μαθήματα | ${SITE_NAME}`,
    description,
    body,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: g.title, item: url(`grade/${g.id}/`) },
      ],
    },
  });
}

// Lessons
for (const summary of content.lessons) {
  const l = content.lessonDetails[summary.id] || summary;
  const g = gradeById[l.gradeId] || { id: l.gradeId, title: "" };
  const siblings = lessonsOf(g.id);
  const idx = siblings.findIndex((s) => s.id === l.id);
  const prev = siblings[idx - 1];
  const next = siblings[idx + 1];
  const theory = l.theory || [];
  const overview = l.plan?.overview || theory[0] || "";
  const description = text(`${g.title} · ${l.title}. ${overview}`, 158);

  let body =
    `<nav class="crumbs"><a href="${href("")}">MathTopon</a> › <a href="${href(`grade/${g.id}/`)}">${esc(g.title)}</a> › ${esc(l.chapter)}</nav>` +
    `<h1>${esc(l.title)}</h1>` +
    `<p class="meta">${esc(g.title)} · ${esc(l.category)} · περίπου ${esc(l.minutes)} λεπτά</p>`;
  if (l.plan?.overview) body += `<p>${rich(l.plan.overview)}</p>`;
  if (l.plan?.objectives?.length)
    body += `<h2>Στόχοι</h2><ul>${l.plan.objectives.map((o) => `<li>${rich(o)}</li>`).join("")}</ul>`;
  if (theory.length) body += `<h2>Θεωρία</h2>${theory.map((t) => `<p>${rich(t)}</p>`).join("")}`;
  if (l.example?.text)
    body += `<h2>${esc(l.example.title || "Λυμένο παράδειγμα")}</h2><p>${rich(l.example.text)}</p>`;
  if (l.attention?.length)
    body += `<h2>Προσοχή στα συνηθισμένα λάθη</h2><ul>${l.attention.map((a) => `<li>${rich(a)}</li>`).join("")}</ul>`;
  const questions = (l.practiceQuestions || l.questions || []).slice(0, MAX_QUESTIONS);
  if (questions.length) {
    body += `<h2>Ασκήσεις εξάσκησης</h2><ol>`;
    for (const q of questions) {
      body += `<li><p>${rich(q.prompt)}</p>`;
      if (q.options?.length) body += `<ul>${q.options.map((o) => `<li>${rich(o)}</li>`).join("")}</ul>`;
      body += `</li>`;
    }
    body += `</ol><p>Λύσε τις ασκήσεις διαδραστικά, με υποδείξεις και άμεση διόρθωση, στην εφαρμογή.</p>`;
  }
  if (l.recap?.keyPoints?.length)
    body += `<h2>Ανακεφαλαίωση</h2><ul>${l.recap.keyPoints.map((k) => `<li>${rich(k)}</li>`).join("")}</ul>`;
  body += `<nav><p>`;
  if (prev) body += `← <a href="${href(`lesson/${prev.id}/`)}">${esc(prev.title)}</a> `;
  if (next) body += `· <a href="${href(`lesson/${next.id}/`)}">${esc(next.title)}</a> →`;
  body += `</p><p><a href="${href(`grade/${g.id}/`)}">Όλα τα μαθήματα ${esc(g.title)}</a></p></nav>`;

  pages.push({
    route: `lesson/${l.id}/`,
    title: `${l.title} — ${g.title} | ${SITE_NAME}`,
    description,
    body,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "LearningResource",
      name: l.title,
      description,
      inLanguage: "el",
      url: url(`lesson/${l.id}/`),
      educationalLevel: g.title,
      learningResourceType: "Μάθημα",
      about: l.category,
      isPartOf: { "@type": "WebSite", name: SITE_NAME, url: `${SITE_URL}/` },
    },
  });
}

for (const p of pages) write(p.route, page(p));

// App-only routes: plain app shell, kept out of search results.
for (const route of ["achievements/", "admin/"]) {
  write(route, template.replace("</head>", '<meta name="robots" content="noindex"/></head>'));
}

const lastmod = lastModified();
const sitemap =
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  pages
    .map((p) => `  <url><loc>${esc(p.route ? url(p.route) : `${SITE_URL}/`)}</loc><lastmod>${lastmod}</lastmod></url>`)
    .join("\n") +
  `\n</urlset>\n`;
fs.writeFileSync(path.join(BUILD, "sitemap.xml"), sitemap);

console.log(`Prerendered ${pages.length} pages and sitemap.xml (${SITE_URL}).`);
