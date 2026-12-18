// clipuri.js: înregistrează clipurile din carusel (Promptul 3, sesiunea 3C). Unealtă pentru echipă, nu face parte din site.
//
// Ce face, pentru fiecare joc:
//  1. îl joacă singur, cu Playwright, la 720×576, și păstrează cadrele ecranului (jpg, într-un folder temporar);
//  2. păstrează doar „momentele bune” (între două repere puse în timpul jocului);
//  3. le recodează în Chrome (MediaRecorder): webm VP9 și mp4 H.264 (rezerva pentru Safari), 600×480, fără sunet;
//  4. face posterul jpg (un cadru din mijlocul clipului).
// Rezultatul: assets/clipuri/<joc>.webm, .mp4, .jpg. La final scrie mărimile.
//
// De ce așa: ffmpeg nu e instalat, iar cel din Playwright știe doar VP9 (nu citește VP8, nu scrie mp4),
// așa că tăierea și recodarea le face Chrome-ul instalat (channel „chrome”, are H.264).
//
// Rulare (PowerShell), din equi5-site, cu Playwright instalat într-un folder separat și Google Chrome pe calculator:
//   $env:PLAYWRIGHT="C:\cale\spre\node_modules\playwright"; node unelte/clipuri.js
// Doar un joc: node unelte/clipuri.js labirintul
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');

const RADACINA = path.resolve(__dirname, '..');
const IESIRE = path.join(RADACINA, 'assets', 'clipuri');
const BRUT = fs.mkdtempSync(path.join(os.tmpdir(), 'equi5-clipuri-'));
const LAT = 720, INALT = 576;          // cât de mare e jocul când îl înregistrăm (5:4)
const OUT_LAT = 600, OUT_INALT = 480;  // cât de mare e clipul final
const BITI_WEBM = 650000, BITI_MP4 = 900000;   // biți pe secundă
fs.mkdirSync(IESIRE, { recursive: true });

const TIP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png',
  '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json', '.webm': 'video/webm', '.jpg': 'image/jpeg' };
function server() {
  return new Promise((ok) => {
    const s = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      // /brut/… = înregistrările brute din folderul temporar
      const f = p.startsWith('/brut/') ? path.join(BRUT, p.slice(6)) : path.join(RADACINA, p);
      if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'content-type': TIP[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    }).listen(0, '127.0.0.1', () => ok(s));
  });
}

// ---------- Ce se joacă în fiecare clip (între inceput() și sfarsit() e clipul) ----------
const pauza = (page, ms) => page.waitForTimeout(ms);
const SCENARII = {
  // Banking: pui bani în Depozit, deschizi graficul, treci prin câteva luni (cifrele din antet se schimbă)
  async bursa(page, baza, inceput, sfarsit) {
    await page.goto(baza + '/jocuri/bursa/index.html?prezentare');
    await page.click('#raspunsuri-start [data-raspuns] >> nth=1');
    await page.click('#scopuri [data-scop]');
    await pauza(page, 900);
    inceput();
    await pauza(page, 500);
    await page.click('#suma-depozit');
    await page.keyboard.type('300', { delay: 140 });
    await pauza(page, 250);
    await page.click('[data-act="pune"][data-id="depozit"]');
    await pauza(page, 900);
    for (let i = 0; i < 4; i++) {
      if (await page.isVisible('#breaking')) { await pauza(page, 1200); await page.click('#breaking-ok'); }
      await page.click('#luna-urmatoare');
      await pauza(page, 1100);
    }
    sfarsit();
  },
  // The Breadwinner: lista, apoi magazinul: pui în coș (coșul se umple), Matei strecoară ceva, mergi la raft
  async familia(page, baza, inceput, sfarsit) {
    await page.goto(baza + '/jocuri/familia/index.html');
    await pauza(page, 800);
    inceput();
    await pauza(page, 300);
    await page.click('#raft-lista [data-act="plus"]');
    await pauza(page, 350);
    await page.click('#raft-lista [data-act="plus"] >> nth=3');
    await pauza(page, 600);
    await page.click('#intra-magazin');
    await pauza(page, 1300);
    for (const k of [0, 0, 1]) { await page.click(`#raft-magazin [data-act="plus"] >> nth=${k}`); await pauza(page, 450); }
    await page.mouse.move(360, 400);
    for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 120); await pauza(page, 90); }
    await pauza(page, 400);
    const plus = page.locator('#raft-magazin [data-act="plus"]:visible');
    for (const k of [6, 7]) { try { await plus.nth(k).click({ timeout: 1500 }); } catch {} await pauza(page, 450); }
    await pauza(page, 700);
    sfarsit();
  },
  // The Maze: întrebarea, alegi o ușă, drumul se desenează pe hartă, următoarea răscruce
  async labirintul(page, baza, inceput, sfarsit) {
    await page.goto(baza + '/jocuri/labirintul/index.html');
    await page.click('#buton-start');
    await page.waitForSelector('.usa:enabled');
    await pauza(page, 600);
    inceput();
    for (const k of [1, 3]) {
      await page.waitForSelector('.usa:enabled', { timeout: 10000 });
      await pauza(page, 900);
      await page.hover(`.usa:enabled >> nth=${k}`);
      await pauza(page, 500);
      await page.click(`.usa:enabled >> nth=${k}`);
      await pauza(page, 900);
    }
    await pauza(page, 500);
    sfarsit();
  }
};

// ---------- 1. Înregistrarea brută: cadrele ecranului (CDP screencast), fiecare cu ora lui ----------
// (Înregistrarea video a Playwright n-are timpul exact al fiecărui cadru, deci tăierea ar nimeri alături.)
async function inregistreaza(browser, baza, joc) {
  const context = await browser.newContext({ viewport: { width: LAT, height: INALT } });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  const dir = path.join(BRUT, joc);
  fs.mkdirSync(dir, { recursive: true });
  const cadre = [];   // [ora în s, fișier]
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    const f = String(cadre.length).padStart(4, '0') + '.jpg';
    fs.writeFileSync(path.join(dir, f), Buffer.from(data, 'base64'));
    cadre.push([metadata.timestamp, f]);
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: LAT, maxHeight: INALT, everyNthFrame: 1 });
  const repere = {};
  await SCENARII[joc](page, baza, () => { repere.inceput = Date.now() / 1000; }, () => { repere.sfarsit = Date.now() / 1000; });
  await cdp.send('Page.stopScreencast');
  await context.close();
  // Păstrăm doar cadrele dintre repere (plus ultimul de dinainte, ca primul cadru să nu fie gol), cu ora de la 0
  const k0 = Math.max(0, cadre.findIndex(([t]) => t >= repere.inceput) - 1);
  const alese = cadre.slice(k0).filter(([t]) => t <= repere.sfarsit)
    .map(([t, f]) => [Math.max(0, t - repere.inceput), joc + '/' + f]);
  return { cadre: alese, durata: repere.sfarsit - repere.inceput };
}

// ---------- 2–4. Recodarea, în Chrome: cadrele redate în timp real pe un canvas, înregistrat cu MediaRecorder ----------
async function recodeaza(pagina, baza, { cadre, durata }) {
  return pagina.evaluate(async ({ cadre, durata, baza, W, H, BW, BM }) => {
    const imagini = await Promise.all(cadre.map(([, f]) => fetch(baza + '/brut/' + f).then((r) => r.blob()).then(createImageBitmap)));
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    const cadruLa = (t) => { let k = 0; while (k + 1 < cadre.length && cadre[k + 1][0] <= t) k++; return k; };
    const deseneaza = (t) => g.drawImage(imagini[cadruLa(t)], 0, 0, W, H);

    deseneaza(durata * 0.45);
    const poster = c.toDataURL('image/jpeg', 0.8);
    deseneaza(0);

    const flux = c.captureStream(30);
    const fa = (tip, biti) => {
      const r = new MediaRecorder(flux, { mimeType: tip, videoBitsPerSecond: biti });
      const bucati = [];
      r.ondataavailable = (e) => e.data.size && bucati.push(e.data);
      const gata = new Promise((ok) => { r.onstop = () => ok(new Blob(bucati, { type: tip.split(';')[0] })); });
      return { r, gata };
    };
    const tipMp4 = ['video/mp4;codecs=avc1.4d002a', 'video/mp4;codecs=avc1.42E01F', 'video/mp4']
      .find((t) => MediaRecorder.isTypeSupported(t));
    const rec = [fa('video/webm;codecs=vp9', BW)];
    if (tipMp4) rec.push(fa(tipMp4, BM));
    rec.forEach((x) => x.r.start());
    const t0 = performance.now();
    await new Promise((ok) => {
      (function bucla() {
        const t = (performance.now() - t0) / 1000;
        deseneaza(Math.min(t, durata));
        if (t >= durata) return ok();
        requestAnimationFrame(bucla);
      })();
    });
    rec.forEach((x) => x.r.stop());
    const bloburi = await Promise.all(rec.map((x) => x.gata));
    const b64 = async (b) => { const s = new Uint8Array(await b.arrayBuffer()); let x = ''; for (let i = 0; i < s.length; i += 32768) x += String.fromCharCode.apply(null, s.subarray(i, i + 32768)); return btoa(x); };
    return { webm: await b64(bloburi[0]), mp4: bloburi[1] ? await b64(bloburi[1]) : null, tipMp4, poster: poster.split(',')[1], durata, cadre: cadre.length };
  }, { cadre, durata, baza, W: OUT_LAT, H: OUT_INALT, BW: BITI_WEBM, BM: BITI_MP4 });
}

(async () => {
  const doar = process.argv[2];
  const jocuri = Object.keys(SCENARII).filter((j) => !doar || j === doar);
  const s = await server();
  const baza = 'http://127.0.0.1:' + s.address().port;
  const browser = await chromium.launch();
  const brute = {};
  try {
    for (const joc of jocuri) { brute[joc] = await inregistreaza(browser, baza, joc); console.log(joc, 'înregistrat:', brute[joc].cadre.length, 'cadre,', brute[joc].durata.toFixed(1), 's'); }
  } finally { await browser.close(); }

  const chrome = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    const pagina = await chrome.newPage();
    await pagina.goto(baza + '/index.html');
    for (const joc of jocuri) {
      const r = await recodeaza(pagina, baza, brute[joc]);
      fs.writeFileSync(path.join(IESIRE, joc + '.webm'), Buffer.from(r.webm, 'base64'));
      if (r.mp4) fs.writeFileSync(path.join(IESIRE, joc + '.mp4'), Buffer.from(r.mp4, 'base64'));
      else console.warn(joc + ': Chrome-ul nu poate scrie mp4, rămâne doar webm');
      fs.writeFileSync(path.join(IESIRE, joc + '.jpg'), Buffer.from(r.poster, 'base64'));
      console.log(joc, r.durata.toFixed(1) + ' s,', r.cadre, 'cadre', r.tipMp4 || '');
    }
  } finally { await chrome.close(); s.close(); }

  let total = 0;
  for (const f of fs.readdirSync(IESIRE).sort()) {
    const m = fs.statSync(path.join(IESIRE, f)).size; total += m;
    console.log(f.padEnd(18), (m / 1024).toFixed(0).padStart(6) + ' KB');
  }
  console.log('Total'.padEnd(18), (total / 1024 / 1024).toFixed(2) + ' MB');
  fs.rmSync(BRUT, { recursive: true, force: true });
})();
