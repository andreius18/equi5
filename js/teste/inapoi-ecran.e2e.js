// inapoi-ecran.e2e.js: simularea pe ecran a butonului „Înapoi” în cele 3 jocuri, cu Playwright.
// Nu face parte din `node --test` (are nevoie de Playwright, care nu e în site).
// Rulare (PowerShell), cu Playwright instalat într-un folder separat:
//   $env:PLAYWRIGHT="C:\cale\spre\node_modules\playwright"; node js/teste/inapoi-ecran.e2e.js
// Pe fiecare ecran verifică: butonul se vede, are cel puțin 44 px, nu e acoperit și nu acoperă nimic din antet.
// Apoi: Înapoi → confirmare → Rămân / Ieși → pagina principală → reintrare cu starea de la zero.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');

const RADACINA = path.resolve(__dirname, '../..');
const POZE = process.env.POZE || path.join(require('node:os').tmpdir(), 'equi5-inapoi');
fs.mkdirSync(POZE, { recursive: true });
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

const raport = []; // [latime, joc, ecran, ok]

async function verificaButon(page, joc, ecran, latime) {
  const r = await page.evaluate(() => {
    const a = document.querySelector('a.inapoi');
    const b = a.getBoundingClientRect();
    const sus = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
    // nu se suprapune cu nimic din antet
    const antet = a.closest('.antet');
    const suprapuse = [...antet.children].filter((c) => c !== a && c.offsetParent !== null).filter((c) => {
      const d = c.getBoundingClientRect();
      return d.width && d.height && d.left < b.right - 0.5 && d.right > b.left + 0.5 && d.top < b.bottom - 0.5 && d.bottom > b.top + 0.5;
    }).map((c) => c.className || c.tagName);
    const iesite = [...antet.querySelectorAll('*')].filter((c) => {
      const d = c.getBoundingClientRect();
      return d.width && (d.right > innerWidth + 0.5 || d.left < -0.5);
    }).map((c) => c.className || c.tagName);
    return {
      text: a.textContent.trim(), h: b.height, w: b.width, top: b.top, left: b.left,
      vizibil: b.width > 0 && b.top >= 0 && b.bottom <= innerHeight && b.right <= innerWidth,
      deasupra: sus === a || a.contains(sus), suprapuse, iesite,
      scrollOrizontal: document.documentElement.scrollWidth > innerWidth
    };
  });
  const ok = r.text === 'Înapoi' && r.h >= 44 && r.vizibil && r.deasupra && !r.suprapuse.length && !r.iesite.length;
  raport.push([latime, joc, ecran, ok, Math.round(r.left) + ',' + Math.round(r.top) + ' ' + Math.round(r.w) + '×' + Math.round(r.h)]);
  await page.screenshot({ path: path.join(POZE, `${latime}-${joc}-${ecran}.png`.replace(/[^\w.-]+/g, '_')) });
  assert.ok(ok, `${latime} ${joc} / ${ecran}: ${JSON.stringify(r)}`);
}

const dialogDeschis = (page) => page.evaluate(() => !!document.querySelector('dialog.inapoi-dialog[open]'));
async function iesiDirect(page, baza) {
  await page.click('a.inapoi');
  await page.waitForURL(baza + '/index.html');
  assert.equal(new URL(page.url()).search, '');
}
async function iesiCuConfirmare(page, baza, joc, latime) {
  await page.click('a.inapoi');
  assert.equal(await dialogDeschis(page), true, 'confirmarea apare');
  await page.screenshot({ path: path.join(POZE, `${latime}-${joc}-confirmare.png`) });
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Rămân');
  await page.click('[data-inapoi-raman]');
  assert.equal(await dialogDeschis(page), false, '„Rămân” închide confirmarea');
  assert.match(page.url(), /jocuri/);
  await page.click('a.inapoi');
  await page.click('[data-inapoi-iesi]');
  await page.waitForURL(baza + '/index.html');
  assert.equal(new URL(page.url()).search, '', 'fără parametri');
}

// ---------- Banking ----------
async function banking(page, baza, latime) {
  const J = 'banking';
  const stareBanking = () => page.evaluate(() => ({
    intrebare: !document.getElementById('ecran-intrebare').hidden,
    luna: document.getElementById('antet-luna').textContent,
    pusculita: document.getElementById('antet-pusculita').textContent,
    total: document.getElementById('antet-total').textContent,
    dialog: !!document.querySelector('dialog.inapoi-dialog')
  }));
  // starea de la o primă vizită, ca să o comparăm la reintrare
  await page.goto(baza + '/jocuri/bursa/index.html');
  const zero = await stareBanking();
  await page.goto(baza + '/jocuri/bursa/index.html?prezentare');
  await verificaButon(page, J, 'intrebare', latime);
  await iesiDirect(page, baza); // primul ecran: fără confirmare
  await page.goto(baza + '/jocuri/bursa/index.html?prezentare');
  await page.click('#raspunsuri-start [data-raspuns]');
  await verificaButon(page, J, 'scop', latime);
  await page.click('#scopuri [data-scop]');
  await verificaButon(page, J, 'luna-1', latime);
  await page.fill('#suma-depozit', '100');
  await page.click('[data-act="pune"][data-id="depozit"]');
  // tastatura: Tab până la buton, Enter deschide confirmarea, Escape o închide
  await page.focus('a.inapoi');
  await page.keyboard.press('Enter');
  assert.equal(await dialogDeschis(page), true, 'Enter pe „Înapoi” deschide confirmarea');
  await page.keyboard.press('Escape');
  assert.equal(await dialogDeschis(page), false);
  let vazutBreaking = false, vazutAvertizare = false;
  for (let i = 0; i < 13 && await page.isVisible('#ecran-luna'); i++) {
    if (await page.isVisible('#breaking')) {
      if (!vazutBreaking) {
        await verificaButon(page, J, 'breaking', latime);
        // Escape în confirmare nu închide și BREAKING-ul de sub ea
        await page.click('a.inapoi');
        await page.keyboard.press('Escape');
        assert.equal(await dialogDeschis(page), false);
        assert.equal(await page.isVisible('#breaking'), true);
        vazutBreaking = true;
      }
      await page.click('#breaking-ok');
    }
    if (!vazutAvertizare && await page.isVisible('#zona-deschide')) {
      await page.click('#zona-deschide');
      await verificaButon(page, J, 'avertizare-zona-de-risc', latime);
      await page.click('#avertizare-nu');
      vazutAvertizare = true;
    }
    await page.click('#luna-urmatoare');
  }
  assert.ok(vazutBreaking && vazutAvertizare, 'BREAKING și avertizarea au apărut');
  await page.waitForSelector('#ecran-final:not([hidden])');
  await verificaButon(page, J, 'final', latime);
  await page.click('#raspunsuri-final [data-raspuns]');
  const masurare = await page.evaluate(() => localStorage.getItem('equi5-banking-masurare'));
  await iesiCuConfirmare(page, baza, J, latime);
  assert.equal(await page.evaluate(() => localStorage.getItem('equi5-banking-masurare')), masurare, 'măsurătorile rămân');
  // reintrare: de la zero
  await page.goto(baza + '/jocuri/bursa/index.html');
  const z = await stareBanking();
  assert.deepEqual(z, zero);
  assert.equal(z.intrebare, true);
  assert.equal(z.dialog, false);
  // ?echipa: numărătoarea e tot acolo
  await page.goto(baza + '/jocuri/bursa/index.html?echipa');
  assert.ok(await page.isVisible('#echipa'));
  await verificaButon(page, J, 'echipa', latime);
  await iesiDirect(page, baza);
}

// ---------- Familia ----------
async function familia(page, baza, latime) {
  const J = 'familia';
  await page.goto(baza + '/jocuri/familia/index.html');
  await verificaButon(page, J, 'lista', latime);
  await iesiDirect(page, baza);
  await page.goto(baza + '/jocuri/familia/index.html');
  await page.click('#raft-lista [data-act="plus"]');
  await page.click('#raft-lista [data-act="plus"] >> nth=3');
  await page.click('a.inapoi');
  assert.equal(await dialogDeschis(page), true, 'o listă începută e progres');
  await page.click('[data-inapoi-raman]');
  await page.click('#intra-magazin');
  await verificaButon(page, J, 'magazin', latime);
  assert.equal(await page.evaluate(() => Cos.ceasPornit()), true, 'timerul merge în magazin');
  if (latime < 700) {
    await page.click('#cos-comutator');
    await verificaButon(page, J, 'magazin-cos-deschis', latime);
    await page.click('#cos-inchide');
  }
  // timerul se oprește la ieșire (navigarea e oprită o clipă, ca să verificăm)
  await page.evaluate(() => { window.__adresa = null; Equi5Inapoi.navigheaza = (a) => { window.__adresa = a; }; });
  await page.click('a.inapoi');
  await page.click('[data-inapoi-iesi]');
  assert.deepEqual(await page.evaluate(() => [Cos.ceasPornit(), window.__adresa]), [false, '../../index.html']);
  await page.goto(baza + '/index.html');
  await page.goto(baza + '/jocuri/familia/index.html');
  assert.equal(await page.evaluate(() => [...document.querySelectorAll('#raft-lista .cant-val, #raft-lista output')].every((e) => /^0?$/.test(e.textContent.trim()))), true);
  // un joc întreg, fără timer
  await page.click('#fara-timer');
  await page.click('#raft-lista [data-act="plus"]');
  await page.click('#intra-magazin');
  await page.click('[data-rol="actiune-faza"]:visible');
  await verificaButon(page, J, 'casa', latime);
  await page.click('[data-rol="actiune-faza"]:visible');
  await page.waitForSelector('#platit:not([hidden])');
  await verificaButon(page, J, 'platit', latime);
  await page.click('#porneste-luna');
  for (let s = 1; s <= 4; s++) {
    if (await page.isVisible('#cont-mai-departe')) await page.click('#cont-mai-departe');
    else await page.click('[data-pune="nimic"]');
    await verificaButon(page, J, 'saptamana-' + s, latime);
    for (const b of await page.$$('[data-act="revine"][data-vrea="nu"]')) if (await b.isVisible()) await b.click();
    const sit = await page.$$eval('[data-act="alege"]:not(:disabled)', (bs) => [...new Set(bs.map((b) => b.dataset.sit))]);
    for (const id of sit) await page.click(`[data-act="alege"][data-sit="${id}"]:not([data-var="amana"])`);
    await page.click('#saptamana-urmatoare');
  }
  await page.waitForSelector('#pas-final:not([hidden])');
  await verificaButon(page, J, 'final', latime);
  assert.equal(await page.locator('#pas-final a[href="../../index.html"]').count(), 0, 'fără al doilea link spre pagina principală');
  await iesiCuConfirmare(page, baza, J, latime);
  await page.goto(baza + '/jocuri/familia/index.html');
  const z = await page.evaluate(() => ({
    lista: !document.getElementById('pas-lista').hidden,
    faza: document.body.classList.contains('faza-lista'),
    faraTimer: document.getElementById('fara-timer').getAttribute('aria-pressed'),
    ceas: Cos.ceasPornit(), stare: Cos.stare(), lista0: Object.keys(Cos.lista()).length
  }));
  assert.deepEqual(z, { lista: true, faza: true, faraTimer: 'false', ceas: false, stare: null, lista0: 0 });
}

// ---------- Labirintul ----------
async function labirintul(page, baza, latime) {
  const J = 'labirintul';
  await page.goto(baza + '/jocuri/labirintul/index.html');
  await verificaButon(page, J, 'start', latime);
  await iesiDirect(page, baza);
  await page.goto(baza + '/jocuri/labirintul/index.html');
  await page.click('#buton-start');
  await page.waitForSelector('.replica, .usa');
  await verificaButon(page, J, 'replica', latime);
  await page.waitForSelector('.usa:enabled');
  await verificaButon(page, J, 'intrebare', latime);
  await page.click('a.inapoi');
  await page.click('[data-inapoi-raman]');
  for (let i = 0; i < 12 && !(await page.isVisible('#rezultat')); i++) {
    await page.waitForSelector('.usa:enabled, #rezultat:not([hidden])', { timeout: 15000 });
    if (await page.isVisible('#rezultat')) break;
    await page.click('.usa:enabled >> nth=0');
  }
  await page.waitForSelector('#rezultat:not([hidden])');
  await verificaButon(page, J, 'rezultat', latime);
  await page.click('#scop-da');
  const numere = await page.evaluate(() => localStorage.getItem('equi5-labirint-numere'));
  assert.match(numere, /"terminat":\d/);
  await iesiCuConfirmare(page, baza, J, latime);
  assert.equal(await page.evaluate(() => localStorage.getItem('equi5-labirint-numere')), numere, 'numerele rămân');
  await page.goto(baza + '/jocuri/labirintul/index.html');
  const z = await page.evaluate(() => ({
    start: !!document.getElementById('buton-start'), rezultat: document.getElementById('rezultat').hidden,
    facute: document.querySelectorAll('#progres li.facut').length, nume: document.getElementById('zona-nume').textContent
  }));
  assert.deepEqual(z, { start: true, rezultat: true, facute: 0, nume: 'The Maze' });
  await page.goto(baza + '/jocuri/labirintul/index.html?echipa');
  await verificaButon(page, J, 'echipa', latime);
  await iesiDirect(page, baza);
}

(async () => {
  const s = await server();
  const baza = 'http://localhost:' + s.address().port;
  const browser = await chromium.launch();
  let esec = null;
  try {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 700, reducedMotion: 'reduce' });
      const page = await ctx.newPage();
      const erori = [];
      page.on('pageerror', (e) => erori.push(e.message));
      for (const joc of [banking, familia, labirintul]) await joc(page, baza, w);
      assert.deepEqual(erori, [], 'fără erori JavaScript');
      await ctx.close();
    }
  } catch (e) { esec = e; }
  await browser.close();
  s.close();
  for (const r of raport) console.log(`${r[3] ? 'ok ' : 'NU '} ${r[0]}  ${r[1].padEnd(10)} ${r[2].padEnd(24)} ${r[4]}`);
  console.log('Poze: ' + POZE);
  if (esec) { console.error(esec.message); process.exit(1); }
  console.log('Toate verificările au trecut.');
})();
