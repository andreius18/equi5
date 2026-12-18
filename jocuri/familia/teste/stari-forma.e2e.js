// stari-forma.e2e.js: în The Breadwinner, stările se deosebesc și prin formă, nu doar prin culoare (sesiunea 2D).
// Verifică, la 1440 și la 390 px:
//   - produsul ales de pe raft are contur (umbră interioară), cel neales nu;
//   - pasul curent din antet e plin și îngroșat, ceilalți nu;
//   - în cămară: „ajunge” fără chenar, „se termină” cu chenar întrerupt, „gol” cu chenar plin; fiecare are și cuvântul lui;
//   - varianta aleasă dintr-o carte are contur gros, celelalte nu.
// Nu face parte din `node --test` (are nevoie de Playwright, care nu e în site).
// Rulare (PowerShell):
//   $env:PLAYWRIGHT="C:\cale\spre\node_modules\playwright"; node jocuri/familia/teste/stari-forma.e2e.js
// Ca să vezi că prinde o greșeală: rulează cu $env:STRICA="1" (scoate contururile); testul trebuie să pice.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');

const RADACINA = path.resolve(__dirname, '../../..');
const TIP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
function server() {
  return new Promise((ok) => {
    const s = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(RADACINA, p);
      if (!f.startsWith(RADACINA) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'content-type': TIP[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    }).listen(0, () => ok(s));
  });
}

// Forma unui element: chenarul, umbra interioară (conturul), grosimea textului, fundalul
const forma = (page, sel) => page.$eval(sel, (el) => {
  const c = getComputedStyle(el);
  return { chenar: c.borderTopStyle, grosime: parseFloat(c.borderTopWidth), umbra: c.boxShadow, bold: +c.fontWeight, fundal: c.backgroundColor, text: el.textContent.trim() };
});
const areContur = (f) => /inset/.test(f.umbra);

(async () => {
  const s = await server();
  const baza = 'http://localhost:' + s.address().port;
  const browser = await chromium.launch();
  let verificari = 0;
  try {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 900, isMobile: w < 900 });
      const page = await ctx.newPage();
      await page.goto(baza + '/jocuri/familia/index.html');
      if (process.env.STRICA) await page.addStyleTag({ content: '.produs.ales,.varianta.aleasa{box-shadow:none!important}.rezerva{border:0!important}.pasi li{font-weight:300!important}' });
      const L = w + ' px: ';

      // Raftul: un produs ales, unul neales
      await page.click('#raft-lista .produs:nth-child(2) [data-act="plus"]');
      const ales = await forma(page, '#raft-lista .produs.ales');
      const neales = await forma(page, '#raft-lista .produs:not(.ales)');
      assert.ok(areContur(ales), L + 'produsul ales trebuie să aibă contur: ' + ales.umbra);
      assert.ok(!areContur(neales), L + 'produsul neales nu are contur: ' + neales.umbra);
      verificari += 2;

      // Pașii din antet: cel curent e plin și îngroșat
      const acum = await forma(page, '.pasi li[aria-current]');
      const altul = await forma(page, '.pasi li:not([aria-current])');
      assert.ok(acum.bold > altul.bold, L + 'pasul curent e îngroșat');
      assert.notEqual(acum.fundal, altul.fundal, L + 'pasul curent e plin');
      verificari += 2;

      // Magazinul gol, casa, luna: fără cumpărături, cămara are toate trei stările în săptămâna 2
      await page.click('#fara-timer');
      await page.click('#intra-magazin');
      // în coș: multe produse din prima categorie (ajunge), unul singur din a doua (se termină), nimic din rest (gol)
      await page.evaluate(() => {
        const cat = document.querySelectorAll('#raft-magazin .categorie');
        for (let i = 0; i < 4; i++) cat[0].querySelectorAll('[data-act="plus"]').forEach((b) => b.click());
        cat[1].querySelector('[data-act="plus"]').click();
      });
      if (await page.isVisible('#matei-lasa')) await page.click('#matei-lasa');
      await page.click('[data-rol="actiune-faza"]:visible');
      await page.click('[data-rol="actiune-faza"]:visible');
      await page.waitForSelector('#platit:not([hidden])');
      await page.click('#porneste-luna');
      await page.click('[data-pune="nimic"]');

      // O carte: alegi prima variantă
      const sit = await page.$eval('[data-act="alege"]:not(:disabled)', (b) => b.dataset.sit);
      await page.click(`[data-act="alege"][data-sit="${sit}"]:not([data-var="amana"])`);
      const aleasa = await forma(page, `.varianta.aleasa[data-sit="${sit}"]`);
      const alta = await forma(page, `.varianta[data-sit="${sit}"]:not(.aleasa)`);
      assert.ok(areContur(aleasa), L + 'varianta aleasă are contur gros: ' + aleasa.umbra);
      assert.ok(!areContur(alta), L + 'celelalte variante nu au contur: ' + alta.umbra);
      verificari += 2;

      // Cămara: caută fiecare stare în săptămânile 1–4
      const vazute = {};
      for (let sp = 1; sp <= 4 && Object.keys(vazute).length < 3; sp++) {
        for (const st of ['ajunge', 'putin', 'gol']) {
          if (vazute[st] || !(await page.$('.rezerva.stare-' + st))) continue;
          vazute[st] = await forma(page, '.rezerva.stare-' + st);
        }
        if (sp === 4) break;
        if (await page.isVisible('#cont-mai-departe')) await page.click('#cont-mai-departe');
        else if (await page.isVisible('[data-pune="nimic"]')) await page.click('[data-pune="nimic"]');
        for (const b of await page.$$('[data-act="revine"][data-vrea="nu"]')) if (await b.isVisible()) await b.click();
        const sits = await page.$$eval('[data-act="alege"]:not(:disabled)', (bs) => [...new Set(bs.map((b) => b.dataset.sit))]);
        for (const id of sits) await page.click(`[data-act="alege"][data-sit="${id}"]:not([data-var="amana"])`);
        await page.click('#saptamana-urmatoare');
        if (await page.isVisible('[data-pune="nimic"]')) await page.click('[data-pune="nimic"]');
      }
      assert.deepEqual(Object.keys(vazute).sort(), ['ajunge', 'gol', 'putin'], L + 'cămara are toate trei stările');
      assert.equal(vazute.ajunge.chenar, 'none', L + '„ajunge” fără chenar');
      assert.equal(vazute.putin.chenar, 'dashed', L + '„se termină” cu chenar întrerupt');
      assert.equal(vazute.gol.chenar, 'solid', L + '„gol” cu chenar plin');
      assert.ok(vazute.gol.grosime > 1, L + '„gol” are chenarul mai gros');
      assert.match(vazute.ajunge.text, /ajunge/);
      assert.match(vazute.putin.text, /se termină/);
      assert.match(vazute.gol.text, /gol/);
      verificari += 8;
      await ctx.close();
    }
    console.log('stari-forma: ' + verificari + ' verificări, toate trec.');
  } finally {
    await browser.close();
    s.close();
  }
})().catch((e) => { console.error(e.message); process.exitCode = 1; });
