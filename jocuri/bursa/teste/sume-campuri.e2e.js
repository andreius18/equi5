// sume-campuri.e2e.js: ce scrii în câmpurile de sumă rămâne acolo când se redesenează cardurile.
// Nu face parte din `node --test` (are nevoie de Playwright, care nu e în site).
// Rulare (PowerShell):
//   $env:PLAYWRIGHT="C:\cale\spre\node_modules\playwright"; node jocuri/bursa/teste/sume-campuri.e2e.js
// Verifică, la 1440×900 și 390×844: Pune / Scoate / Pune tot pe alt card, „Grafic”, intervalul graficului,
// „Vezi firmele” și Zona de risc. Câmpul cardului cu mutarea reușită rămâne gol; la eroare nu se schimbă nimic.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');

const RADACINA = path.resolve(__dirname, '../../..');
const TIP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
function server() {
  return new Promise((ok) => {
    const s = http.createServer((req, res) => {
      const f = path.join(RADACINA, decodeURIComponent(new URL(req.url, 'http://x').pathname));
      if (!f.startsWith(RADACINA) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'content-type': TIP[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    }).listen(0, () => ok(s));
  });
}

const verificari = [];
async function campuri(page, asteptat, ce) {
  const ids = Object.keys(asteptat);
  const acum = await page.evaluate((ids) => Object.fromEntries(ids.map((id) => [id, (document.getElementById('suma-' + id) || {}).value])), ids);
  assert.deepEqual(acum, asteptat, ce);
  verificari.push(ce);
}
const focus = (page) => page.evaluate(() => { const a = document.activeElement; return [a.dataset.act || a.tagName, a.dataset.id || a.id].join(':'); });

// Mergi la luna dată (închizând BREAKING-urile)
async function panaLaLuna(page, luna) {
  for (let i = 0; i < 12; i++) {
    if (await page.isVisible('#breaking')) await page.click('#breaking-ok');
    if ((await page.textContent('#antet-luna')).startsWith(luna + ' ')) return;
    await page.click('#luna-urmatoare');
  }
  throw new Error('n-am ajuns la luna ' + luna);
}

async function joc(page, baza, latime) {
  await page.goto(baza + '/jocuri/bursa/index.html?prezentare');
  await page.click('#raspunsuri-start [data-raspuns]');
  await page.click('#scopuri [data-scop]');
  await panaLaLuna(page, 3); // apar Titlurile de stat
  const L = latime + ': ';

  // Cazul din cerință: 234 în Depozit, 352 în Titluri, Pune la Titluri
  await page.fill('#suma-depozit', '234');
  await page.fill('#suma-titluri', '352');
  await page.click('[data-act="pune"][data-id="titluri"]');
  await campuri(page, { depozit: '234', titluri: '' }, L + 'Pune la Titluri: Depozit păstrează 234, Titluri e gol');
  assert.equal(await focus(page), 'pune:titluri', 'focusul rămâne pe „Pune” de la Titluri');

  // „Grafic” pe Depozit
  await page.fill('#suma-titluri', '352');
  await page.click('[data-act="grafic"][data-id="depozit"]');
  await campuri(page, { depozit: '234', titluri: '352' }, L + 'după „Grafic”, ambele câmpuri rămân');
  assert.equal(await focus(page), 'grafic:depozit');

  // Intervalul graficului: butoanele și listele „de la luna” / „la luna”
  await page.click('[data-act="interval"][data-id="depozit"][data-luni="3"]');
  await campuri(page, { depozit: '234', titluri: '352' }, L + 'după „Ultimele 3 luni”, ambele câmpuri rămân');
  assert.equal(await focus(page), 'interval:depozit');
  await page.selectOption('select[data-id="depozit"][data-cheie="de"]', '2');
  await campuri(page, { depozit: '234', titluri: '352' }, L + 'după „de la luna 2”, ambele câmpuri rămân');
  assert.equal(await focus(page), 'interval-luna:depozit');

  // Eroare: nimic nu se schimbă (nici câmpurile, nici focusul)
  await page.fill('#suma-titluri', '999999');
  await page.click('[data-act="pune"][data-id="titluri"]');
  assert.match(await page.textContent('#eroare-titluri'), /Nu ai atâția lei/);
  await campuri(page, { depozit: '234', titluri: '999999' }, L + 'la eroare, câmpurile rămân cum erau');

  // Scoate / Pune tot / Scoate tot pe alt card nu golesc Titlurile
  await page.fill('#suma-titluri', '352');
  await page.fill('#suma-depozit', '100');
  await page.click('[data-act="pune"][data-id="depozit"]');
  await campuri(page, { depozit: '', titluri: '352' }, L + 'Pune în Depozit: Titlurile rămân');
  await page.fill('#suma-depozit', '10');
  await page.click('[data-act="scoate"][data-id="depozit"]');
  await campuri(page, { depozit: '', titluri: '352' }, L + 'Scoate din Depozit: doar Depozitul se golește');
  await page.fill('#suma-depozit', '77');
  await page.click('[data-act="scoate-tot"][data-id="titluri"]');
  await campuri(page, { depozit: '77', titluri: '' }, L + 'Scoate tot din Titluri: doar Titlurile se golesc');
  await page.fill('#suma-titluri', '5');
  await page.click('[data-act="pune-tot"][data-id="depozit"]');
  await campuri(page, { depozit: '', titluri: '5' }, L + 'Pune tot în Depozit: doar Depozitul se golește');
  assert.equal(await focus(page), 'pune-tot:depozit');

  // Lună nouă: câmpurile pornesc goale, ca până acum
  await page.click('#luna-urmatoare');
  if (await page.isVisible('#breaking')) await page.click('#breaking-ok');
  await campuri(page, { depozit: '', titluri: '' }, L + 'lună nouă: câmpurile pornesc goale');

  // Acțiunile: „Vezi firmele” / „Ascunde firmele” păstrează ce ai scris, chiar și la firmele ascunse o vreme
  await panaLaLuna(page, 5);
  await page.click('[data-act="deschide"][data-id="actiuni"]');
  const firma = await page.getAttribute('#tipuri .firma [data-act="pune"]', 'data-id');
  await page.fill('#suma-' + firma, '41');
  await page.fill('#suma-depozit', '12');
  await page.click('[data-act="deschide"][data-id="actiuni"]'); // ascunde
  assert.equal(await page.$('#suma-' + firma), null);
  await campuri(page, { depozit: '12' }, L + 'după „Ascunde firmele”, Depozitul rămâne');
  await page.click('[data-act="deschide"][data-id="actiuni"]'); // arată iar
  await campuri(page, { depozit: '12', [firma]: '41' }, L + 'după „Vezi firmele”, firma are iar 41');
  assert.equal(await focus(page), 'deschide:actiuni');

  // Zona de risc: o mutare pe o monedă nu golește Depozitul; o mutare pe Depozit nu golește moneda
  await panaLaLuna(page, 9);
  await page.click('#zona-deschide');
  await page.click('#avertizare-intru');
  const moneda = await page.getAttribute('#zona [data-act="pune"]', 'data-id');
  await page.fill('#suma-depozit', '234');
  await page.fill('#suma-' + moneda, '20');
  await page.click(`[data-act="pune"][data-id="${moneda}"]`);
  await campuri(page, { depozit: '234', [moneda]: '' }, L + 'Pune pe o monedă: Depozitul rămâne, moneda e goală');
  assert.equal(await focus(page), 'pune:' + moneda);
  await page.fill('#suma-' + moneda, '15');
  await page.click('[data-act="pune"][data-id="depozit"]');
  await campuri(page, { depozit: '', [moneda]: '15' }, L + 'Pune în Depozit: moneda rămâne');
  await page.click('[data-act="grafic"][data-id="' + moneda + '"]');
  await campuri(page, { [moneda]: '15' }, L + 'după „Grafic” pe monedă, moneda rămâne');
  await page.click('#zona-deschide'); // ascunde monedele
  await page.click('#zona-deschide'); // le arată iar
  await campuri(page, { [moneda]: '15' }, L + 'după „Ascunde / Vezi monedele”, moneda rămâne');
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
      await joc(page, baza, w);
      assert.deepEqual(erori, [], 'fără erori JavaScript');
      await ctx.close();
    }
  } catch (e) { esec = e; }
  await browser.close();
  s.close();
  for (const v of verificari) console.log('ok  ' + v);
  if (esec) { console.error(esec.stack || esec.message); process.exit(1); }
  console.log('Toate verificările au trecut.');
})();
