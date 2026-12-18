// tentatie-focus.e2e.js: în „Săptămâna tentațiilor” (The Maze), cititorul de ecran aude și „Tentația 2 din 3”.
// Focusul trece pe titlul tentației după fiecare alegere; numele lui accesibil trebuie să conțină numărul tentației,
// nu doar textul ei (punctul P3 din audit, reparat în sesiunea 2C).
// Nu face parte din `node --test` (are nevoie de Playwright). Rulare (PowerShell):
//   $env:PLAYWRIGHT="C:\cale\spre\node_modules\playwright"; node jocuri/labirintul/teste/tentatie-focus.e2e.js
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');

const RADACINA = path.resolve(__dirname, '../../..');
const TIP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = () => new Promise((ok) => {
  const s = http.createServer((req, res) => {
    const f = path.join(RADACINA, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!f.startsWith(RADACINA) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': TIP[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  }).listen(0, () => ok(s));
});

// Numele accesibil al elementului cu focus trebuie să conțină textul dat
async function numeleFocusului(page, asteptat, ce) {
  const titlu = page.getByRole('heading', { name: asteptat });
  assert.equal(await titlu.count(), 1, ce + ': există un titlu cu numele ' + asteptat);
  assert.equal(await titlu.evaluate((el) => el === document.activeElement), true, ce + ': titlul are focusul');
}

(async () => {
  const s = await server();
  const baza = 'http://localhost:' + s.address().port;
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    await page.goto(baza + '/jocuri/labirintul/index.html');
    await page.click('#buton-start');
    const N = await page.evaluate(() => INTREBARI.length);
    for (let k = 1; k <= N; k++) {
      await page.waitForFunction((k) => {
        const t = document.getElementById('intrebare-text');
        return t && INTREBARI[k - 1].text === t.innerHTML && document.querySelector('.usa:enabled');
      }, k, { timeout: 15000 });
      await page.click('.usa:enabled >> nth=0');
    }
    await page.waitForSelector('#rezultat:not([hidden])');
    await page.fill('#scop-liber', 'Bicicletă');
    await page.fill('#cost', '900');
    await page.fill('#pe-saptamana', '45');
    // la tastatură: Enter pe „O iau”, apoi pe „Trec peste”
    await page.focus('[data-prov="ia"]');
    await page.keyboard.press('Enter');
    await numeleFocusului(page, /Tentația 2 din 3/, 'după prima alegere');
    await page.focus('[data-prov="refuz"]');
    await page.keyboard.press('Enter');
    await numeleFocusului(page, /Tentația 3 din 3/, 'după a doua alegere');
    console.log('tentatie-focus: OK');
  } finally {
    await browser.close();
    s.close();
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
