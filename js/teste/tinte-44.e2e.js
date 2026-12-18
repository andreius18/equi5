// tinte-44.e2e.js: tot ce se atinge în cele 3 jocuri are cel puțin 44 px înălțime (și lățime), la 1440, 390 și 360 px.
// Nu face parte din `node --test` (are nevoie de Playwright, care nu e în site).
// Rulare (PowerShell):
//   $env:PLAYWRIGHT="C:\cale\spre\node_modules\playwright"; node js/teste/tinte-44.e2e.js
// Ce se măsoară, pe fiecare ecran: butoanele, câmpurile, linkurile (în afară de cele din mijlocul unui text),
// <summary> și etichetele care conțin o bifă sau un radio (acolo eticheta e ținta, nu bifa mică).
// Sesiunea 2B: a pornit cu „Pune / Scoate” din Banking, care aveau 40 px.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');

const RADACINA = path.resolve(__dirname, '../..');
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

const MIN = 44;
const probleme = [];
let ecrane = 0, masurate = 0;

// Toate țintele vizibile de pe ecran, cu mărimea lor
async function masoara(page, unde) {
  const r = await page.evaluate((MIN) => {
    const vizibil = (el) => {
      const b = el.getBoundingClientRect();
      if (!b.width || !b.height) return false;
      const s = getComputedStyle(el);
      return s.visibility !== 'hidden' && s.display !== 'none' && !el.closest('[hidden], [aria-hidden="true"]');
    };
    const tinte = [...document.querySelectorAll('button, a[href], input:not([type="hidden"]), select, textarea, summary, label')]
      .filter((el) => {
        if (el.tagName === 'LABEL') return !!el.querySelector('input[type="checkbox"], input[type="radio"]');
        if (el.matches('input[type="checkbox"], input[type="radio"]')) return !el.closest('label'); // ținta e eticheta
        if (el.tagName === 'A' && el.closest('p, li') && !el.matches('.buton, .inapoi')) return false; // link în text
        return true;
      })
      .filter(vizibil);
    const mici = tinte.map((el) => {
      const b = el.getBoundingClientRect();
      return { el, h: b.height, w: b.width };
    }).filter((t) => t.h < MIN - 0.5 || t.w < MIN - 0.5).map((t) => {
      const e = t.el;
      const nume = e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : '');
      return `${nume} „${(e.textContent || e.value || e.placeholder || '').trim().slice(0, 24)}” ${Math.round(t.w)}×${Math.round(t.h)}`;
    });
    return { n: tinte.length, mici };
  }, MIN);
  ecrane++;
  masurate += r.n;
  for (const m of r.mici) probleme.push(`${unde}: ${m}`);
}

async function banking(page, baza, L) {
  const J = L + ' banking';
  await page.goto(baza + '/jocuri/bursa/index.html?prezentare');
  await masoara(page, J + ' / întrebarea');
  await page.click('#raspunsuri-start [data-raspuns]');
  await masoara(page, J + ' / scopul');
  await page.click('#scopuri [data-scop]');
  await masoara(page, J + ' / luna 1');
  let zona = false, tentatie = false, grafic = false, firme = false;
  for (let i = 0; i < 13 && await page.isVisible('#ecran-luna'); i++) {
    if (await page.isVisible('#breaking')) { await masoara(page, J + ' / BREAKING'); await page.click('#breaking-ok'); }
    // graficul (cu intervalul și lunile) și lista firmelor, deschise o dată
    if (!grafic && i >= 2) { await page.click('[data-act="grafic"][data-id="depozit"]'); await masoara(page, J + ' / graficul Depozitului'); grafic = true; }
    if (!firme && await page.isVisible('[data-act="deschide"][data-id="actiuni"]')) {
      await page.click('[data-act="deschide"][data-id="actiuni"]'); await masoara(page, J + ' / firmele'); firme = true;
    }
    if (!tentatie && await page.isVisible('.tentatie-butoane')) { await masoara(page, J + ' / tentația'); tentatie = true; }
    if (!zona && await page.isVisible('#zona-deschide')) {
      await masoara(page, J + ' / luna cu Zona de risc');
      await page.click('#zona-deschide');
      await masoara(page, J + ' / avertizarea Zonei de risc');
      await page.click('a.inapoi');
      zona = true;
    }
    await page.click('#luna-urmatoare');
  }
  await page.waitForSelector('#ecran-final:not([hidden])');
  await masoara(page, J + ' / finalul');
  // confirmarea „Ieși din joc?”
  await page.click('a.marca');
  await masoara(page, J + ' / „Ieși din joc?”');
  await page.click('[data-inapoi-raman]');
}

async function familia(page, baza, L) {
  const J = L + ' familia';
  await page.goto(baza + '/jocuri/familia/index.html');
  await masoara(page, J + ' / lista');
  await page.click('#fara-timer');
  await page.click('#raft-lista [data-act="plus"]');
  await masoara(page, J + ' / lista cu produse');
  await page.click('#intra-magazin');
  await masoara(page, J + ' / magazinul');
  if (await page.isVisible('#cos-comutator')) {
    await page.click('#cos-comutator');
    await masoara(page, J + ' / foaia coșului');
    await page.click('a.inapoi');
  }
  await page.click('[data-rol="actiune-faza"]:visible');
  await masoara(page, J + ' / casa');
  await page.click('[data-rol="actiune-faza"]:visible');
  await page.waitForSelector('#platit:not([hidden])');
  await masoara(page, J + ' / plătit');
  await page.click('#porneste-luna');
  for (let s = 1; s <= 4; s++) {
    await masoara(page, J + ' / săptămâna ' + s);
    if (await page.isVisible('#cont-mai-departe')) await page.click('#cont-mai-departe');
    else await page.click('[data-pune="nimic"]');
    for (const b of await page.$$('[data-act="revine"][data-vrea="nu"]')) if (await b.isVisible()) await b.click();
    const sit = await page.$$eval('[data-act="alege"]:not(:disabled)', (bs) => [...new Set(bs.map((b) => b.dataset.sit))]);
    for (const id of sit) await page.click(`[data-act="alege"][data-sit="${id}"]:not([data-var="amana"])`);
    if (s === 1) await masoara(page, J + ' / săptămâna 1, cărțile');
    await page.click('#saptamana-urmatoare');
  }
  await page.waitForSelector('#pas-final:not([hidden])');
  await masoara(page, J + ' / finalul');
  await page.click('a.inapoi');
  await masoara(page, J + ' / „Ieși din joc?”');
  await page.click('[data-inapoi-raman]');
}

async function labirintul(page, baza, L) {
  const J = L + ' labirintul';
  await page.goto(baza + '/jocuri/labirintul/index.html');
  await masoara(page, J + ' / start');
  await page.click('#buton-start');
  const N = await page.evaluate(() => INTREBARI.length);
  for (let k = 1; k <= N; k++) {
    await page.waitForFunction((k) => {
      const t = document.getElementById('intrebare-text');
      return t && INTREBARI[k - 1].text === t.innerHTML && document.querySelector('.usa:enabled');
    }, k, { timeout: 15000 });
    if (k === 1) await masoara(page, J + ' / ușile');
    await page.click('.usa:enabled >> nth=0');
  }
  await page.waitForSelector('#rezultat:not([hidden])');
  await masoara(page, J + ' / rezultatul');
  await page.fill('#scop-liber', 'Bicicletă');
  await page.fill('#cost', '900');
  await page.fill('#pe-saptamana', '45');
  await page.click('#scop-da');
  await masoara(page, J + ' / cardul completat');
  await page.click('a.marca');
  await masoara(page, J + ' / „Ieși din joc?”');
  await page.click('[data-inapoi-raman]');
}

(async () => {
  const s = await server();
  const baza = 'http://localhost:' + s.address().port;
  const browser = await chromium.launch();
  try {
    for (const [w, h] of [[1440, 900], [390, 844], [360, 800]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', hasTouch: w < 700 });
      const page = await ctx.newPage();
      page.on('pageerror', (e) => probleme.push(`${w}: eroare în pagină: ${e.message}`));
      await banking(page, baza, w);
      await familia(page, baza, w);
      await labirintul(page, baza, w);
      await ctx.close();
    }
  } finally {
    await browser.close();
    s.close();
  }
  console.log(`${ecrane} ecrane, ${masurate} ținte măsurate.`);
  if (probleme.length) console.log(probleme.join('\n'));
  assert.equal(probleme.length, 0, probleme.length + ' ținte sub 44 px');
  console.log('tinte-44: OK');
})().catch((e) => { console.error(e.message); process.exit(1); });
