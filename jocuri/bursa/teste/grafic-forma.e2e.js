// grafic-forma.e2e.js: pe graficele din Banking, liniile se deosebesc prin formă, nu doar prin culoare (sesiunea 2C).
// - linia de start (punctată) are alt model decât linia care scade (întreruptă), iar linia care urcă e plină;
// - sub grafic e o legendă desenată, cu aceleași forme;
// - după animația de la „Luna următoare”, pe linie nu rămâne stil scris de JS (altfel linia care scade devenea plină).
// Nu face parte din `node --test` (are nevoie de Playwright). Rulare (PowerShell):
//   $env:PLAYWRIGHT="C:\cale\spre\node_modules\playwright"; node jocuri/bursa/teste/grafic-forma.e2e.js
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

// Modelul liniilor din primul grafic deschis, citit din stilul calculat
const forme = (page) => page.evaluate(() => {
  const z = document.querySelector('.grafic-zona');
  const st = (sel) => { const e = z.querySelector(sel); return e ? getComputedStyle(e).strokeDasharray : null; };
  return {
    start: st('.grafic-start'),
    linie: st('.grafic-linie'),
    directie: z.querySelector('.grafic-linie').classList.contains('scade') ? 'scade' : 'urca',
    inline: [...document.querySelectorAll('.grafic-linie')].map((l) => l.style.strokeDasharray).filter(Boolean),
    legenda: [...document.querySelectorAll('.grafic-legenda li')].map((li) => li.textContent.trim())
  };
});

(async () => {
  const s = await server();
  const baza = 'http://localhost:' + s.address().port;
  const browser = await chromium.launch();
  const verificate = [];
  try {
    // mișcarea pornită: „Luna următoare” trasează linia treptat
    const page = await browser.newPage({ reducedMotion: 'no-preference' });
    await page.goto(baza + '/jocuri/bursa/index.html?prezentare');
    await page.click('#raspunsuri-start [data-raspuns]');
    await page.click('#scopuri [data-scop]');
    await page.click('#luna-urmatoare');
    if (await page.isVisible('#breaking')) await page.click('#breaking-ok');
    // Titlurile apar în luna 3; până la luna 12, cel puțin un grafic (Titluri sau Aur) are și luni cu scădere
    const vazute = new Set();
    for (let l = 2; l <= 12; l++) {
      for (const id of ['depozit', 'titluri', 'aur']) {
        const b = page.locator(`[data-act="grafic"][data-id="${id}"]`);
        if (await b.count() && (await b.getAttribute('aria-expanded')) === 'false') await b.click();
      }
      await page.waitForTimeout(1200); // cât ține trasarea (0,9 s)
      for (const g of await page.$$('.grafic-zona')) {
        const f = await g.evaluate((z) => {
          const st = (sel) => { const e = z.querySelector(sel); return e ? getComputedStyle(e).strokeDasharray : null; };
          const l = z.querySelector('.grafic-linie');
          return { start: st('.grafic-start'), linie: st('.grafic-linie'), directie: l.classList.contains('scade') ? 'scade' : 'urca', inline: l.style.strokeDasharray };
        });
        assert.equal(f.inline, '', `luna ${l}: după trasare, pe linie nu rămâne stroke-dasharray scris de JS`);
        assert.notEqual(f.start, 'none', 'linia de start are model (punctată)');
        if (f.directie === 'urca') assert.equal(f.linie, 'none', 'linia care urcă e plină');
        else assert.ok(f.linie !== 'none' && f.linie !== f.start, `linia care scade e întreruptă și diferă de start (${f.linie} / ${f.start})`);
        vazute.add(f.directie);
      }
      const leg = (await forme(page)).legenda;
      assert.ok(leg.some((t) => /start/i.test(t)), 'legenda explică linia de start: ' + JSON.stringify(leg));
      assert.ok(leg.some((t) => /peste start|sub start/i.test(t)), 'legenda explică linia graficului');
      if (await page.isVisible('#breaking')) await page.click('#breaking-ok');
      if (l < 12) {
        await page.click('#luna-urmatoare');
        if (await page.isVisible('#breaking')) await page.click('#breaking-ok');
      }
    }
    verificate.push('linii văzute: ' + [...vazute].join(', '));
    assert.ok(vazute.has('urca'), 'a apărut cel puțin o linie care urcă');
    console.log(verificate.join('\n'));
    console.log('grafic-forma: OK');
  } finally {
    await browser.close();
    s.close();
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
