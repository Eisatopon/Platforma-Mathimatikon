const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const B = '/home/user/Platforma-Mathimatikon/frontend/build', OUT = process.argv[2];
fs.mkdirSync(OUT, { recursive: true });
const T = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/platforma/, ''); let f = path.join(B, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(B, 'index.html'); r.setHeader('Content-Type', T[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise(k => srv.listen(0, k)); const url = `http://localhost:${srv.address().port}/platforma/lesson/g7-b2-2`;
  const b = await chromium.launch();
  const run = async (name, opts, dark) => {
    const c = await b.newContext({ deviceScaleFactor: 2, ...opts, colorScheme: dark ? 'dark' : 'light' });
    if (dark) await c.addInitScript(() => { localStorage.setItem('theme', 'dark'); });
    const p = await c.newPage(), errors = []; p.on('pageerror', e => errors.push(String(e)));
    await p.route(u => !u.href.startsWith('http://localhost'), r => r.abort());
    await p.goto(url, { waitUntil: 'load' }); await p.waitForSelector('main, h1'); await p.waitForTimeout(800);
    if (dark) await p.evaluate(() => document.documentElement.classList.add('dark'));
    const probe = async tag => { const r = await p.evaluate(() => { let k = []; const w = document.createTreeWalker(document.body, 4); while (w.nextNode()) { const e = w.currentNode.parentElement; if (w.currentNode.data.includes('$') && !e.closest('script,style,noscript,annotation')) k.push(w.currentNode.data.slice(0, 60)); } return { title: document.querySelector('main h2, h2')?.textContent, katex: document.querySelectorAll('.katex-error').length, over: document.documentElement.scrollWidth - innerWidth, dollar: k }; }); console.log(name, tag, JSON.stringify(r)); };
    for (let i = 1; i <= 7; i++) {
      if (i === 6) for (const x of await p.locator('main button[aria-expanded="false"], button[data-testid^="solution"]').all()) await x.click().catch(() => {});
      if (i === 4) { await p.locator('[data-testid=start-interactive-btn]').click(); await p.waitForTimeout(400); }
      await p.waitForTimeout(300); await probe(i); await p.screenshot({ path: `${OUT}/${name}-${i}.png`, fullPage: true });
      if (i === 2) {
        const lab = p.locator('section', { hasText: 'Εργαστήριο αξόνων συμμετρίας' }).last();
        for (const [k, m] of ['Βρες έναν άξονα','Πόσους άξονες έχει;','Συμπλήρωσε το σχέδιο'].entries()) {
          const B = n => lab.getByRole('button', { name: n, exact: true }).click(), R = (i, v) => lab.locator('input[type=range]').nth(i).fill(String(v)); await B(m);
          if (k === 0) await R(0, 2); else if (k === 1) await B('Έναν'); else for (const c of ['1,4','2,5','3,5','3,6','5,4']) await lab.locator(`[data-cell="${c}"]`).click();
          await B('Έλεγξε'); await p.waitForTimeout(200); await probe('lab' + k); await lab.screenshot({ path: `${OUT}/${name}-lab${k}.png` });
        }
      }
      if (i < 7) await p.getByRole('button', { name: /^Επόμενο/ }).last().click();
    }
    console.log(name, 'errors', JSON.stringify(errors)); await c.close();
  };
  await Promise.all([run('desk', { viewport: { width: 1100, height: 900 } }), run('phone', { viewport: { width: 390, height: 844 } }), run('dark', { viewport: { width: 390, height: 844 } }, true)]);
  await b.close(); srv.close();
})();

