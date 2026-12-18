// clipuri.js: înregistrează clipurile din carusel (Promptul 3; refăcut în sesiunea 3D). Unealtă pentru echipă, nu face parte din site.
//
// Ce face, pentru fiecare joc:
//  1. îl joacă singur, cu Playwright, la 720×576, cu animațiile jocului PORNITE (?viu) și cu ceasul paginii ținut de noi:
//     la fiecare cadru, ceasul (JavaScript, GSAP, temporizatoare) avansează exact 1/30 s, animațiile CSS sunt mutate
//     la aceeași oră, apoi se face o captură. Deci 30 de cadre reale pe secundă, la distanțe egale, oricât de încet
//     ar merge calculatorul. Cursorul se mișcă lin spre fiecare buton, apoi apasă (nu sare);
//  2. bucla nu se vede: se filmează cu 0,5 s mai mult, iar începutul clipului e o trecere (cross-fade) din cadrele
//     de după final în cadrele de început, deci ultimul cadru se leagă de primul;
//  3. codează în Chrome (WebCodecs, prin librăria Mediabunny de pe jsDelivr, doar aici, nu pe site), cu ora exactă
//     a fiecărui cadru: webm VP9 și mp4 H.264 (rezerva pentru Safari), 600×480, fără sunet;
//  4. face posterul jpg (un cadru din mijlocul clipului).
// Rezultatul: assets/clipuri/<joc>.webm, .mp4, .jpg. La final scrie mărimile (limita: 6 MB toate).
//
// De ce așa (sesiunea 3D): clipurile din 3C nu erau fluide. Măsurat: din 200 de cadre ale clipului Banking, 175 erau
// identice cu cel dinainte (adică ~4 cadre noi pe secundă), pentru că (a) captura de ecran a Chrome-ului trimite cadre
// doar când vrea el, la distanțe inegale, (b) animațiile jocurilor erau oprite (Playwright = navigator.webdriver) și
// (c) MediaRecorder înregistra în timp real. Plus: finalul nu semăna cu începutul, deci bucla sărea.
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
const FPS = 30;
const TRECERE = 15;                     // cadre de cross-fade la buclă (0,5 s)
const BITI_WEBM = 700000, BITI_MP4 = 800000;   // biți pe secundă (ținta: sub 6 MB toate trei, cu posterele)
const MEDIABUNNY = 'https://cdn.jsdelivr.net/npm/mediabunny@1.66.8/+esm';
fs.mkdirSync(IESIRE, { recursive: true });

const TIP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png',
  '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json', '.webm': 'video/webm', '.jpg': 'image/jpeg', '.mp4': 'video/mp4' };
function server() {
  return new Promise((ok) => {
    const s = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      // /brut/… = cadrele brute din folderul temporar
      const f = p.startsWith('/brut/') ? path.join(BRUT, p.slice(6)) : path.join(RADACINA, p);
      if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'content-type': TIP[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    }).listen(0, '127.0.0.1', () => ok(s));
  });
}

// ---------- Filmarea cadru cu cadru ----------
// Animațiile CSS nu ascultă de ceasul fals al Playwright, deci le oprim și le mutăm noi la ora paginii.
// O animație apărută între două cadre a pornit, logic, la cadrul de dinainte.
function sincronizareAnimatii() {
  const start = new WeakMap();
  let ultim = performance.now();
  window.__equi5Anim = () => {
    const acum = performance.now();
    for (const a of document.getAnimations()) {
      if (!start.has(a)) start.set(a, ultim - (a.currentTime > 0 && a.currentTime < 40 ? 0 : 0));
      try { a.pause(); a.currentTime = Math.max(0, acum - start.get(a)); } catch { /* animație terminată sau scoasă */ }
    }
    ultim = acum;
  };
}

class Filmare {
  constructor(page, dir) { this.page = page; this.dir = dir; this.n = 0; this.cadre = []; this.mouse = { x: LAT / 2, y: INALT * 0.9 }; this.film = false; }
  // un cadru: ceasul avansează până la următorul multiplu de 1/30 s, animațiile CSS după el, apoi captura
  async cadru() {
    const a = Math.round(this.n * 1000 / FPS), b = Math.round((this.n + 1) * 1000 / FPS);
    this.n++;
    await this.page.clock.runFor(b - a);
    await this.page.evaluate(() => window.__equi5Anim && window.__equi5Anim());
    if (!this.film) return;
    const f = path.join(this.dir, String(this.cadre.length).padStart(4, '0') + '.jpg');
    fs.writeFileSync(f, await this.page.screenshot({ type: 'jpeg', quality: 92 }));
    this.cadre.push(f);
  }
  async cadre_(k) { for (let i = 0; i < k; i++) await this.cadru(); }
  async secunde(s) { await this.cadre_(Math.round(s * FPS)); }
  async centru(sel, nth = 0) {
    const r = await this.page.evaluate(([s, k]) => {
      const e = [...document.querySelectorAll(s)].filter((x) => x.offsetParent !== null && !x.disabled)[k];
      if (!e) return null;
      e.scrollIntoView({ block: 'nearest' });
      const b = e.getBoundingClientRect();
      return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
    }, [sel, nth]);
    if (!r) throw new Error('nu găsesc ' + sel + ' #' + nth);
    return r;
  }
  // cursorul merge lin (ease-in-out) spre element, în „durata” secunde
  async mergi(sel, nth = 0, durata = 0.6) {
    const t = await this.centru(sel, nth);
    const { x: x0, y: y0 } = this.mouse;
    const k = Math.max(2, Math.round(durata * FPS));
    for (let i = 1; i <= k; i++) {
      const u = i / k, e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      this.mouse = { x: x0 + (t.x - x0) * e, y: y0 + (t.y - y0) * e };
      await this.page.mouse.move(this.mouse.x, this.mouse.y);
      await this.cadru();
    }
  }
  async apasa(dupa = 0.5) {
    await this.page.mouse.down();
    await this.cadre_(3);
    await this.page.mouse.up();
    await this.secunde(dupa);
  }
  async click(sel, nth = 0, { drum = 0.6, dupa = 0.6 } = {}) { await this.mergi(sel, nth, drum); await this.apasa(dupa); }
  async scrie(text, cadrePeLitera = 4) {
    for (const ch of text) { await this.page.keyboard.type(ch); await this.cadre_(cadrePeLitera); }
  }
  async roata(dy, pasi, cadrePePas = 3) {
    for (let i = 0; i < pasi; i++) { await this.page.mouse.wheel(0, dy); await this.cadre_(cadrePePas); }
  }
  pornesteFilmul() { this.film = true; }
}

// ---------- Ce se joacă în fiecare clip (după pornesteFilmul(); la final, încă TRECERE cadre pentru buclă) ----------
const SCENARII = {
  // Banking: pui 300 de lei în Depozit, apoi treci prin câteva luni (cifrele din antet se rostogolesc, vin știri)
  async bursa(f, baza) {
    await f.page.goto(baza + '/jocuri/bursa/index.html?viu');
    await f.secunde(2.2);                                   // cortina și intrarea
    await f.click('#raspunsuri-start [data-raspuns]', 1, { drum: 0.2, dupa: 0.8 });
    await f.click('#scopuri [data-scop]', 0, { drum: 0.2, dupa: 1.4 });
    f.pornesteFilmul();
    await f.secunde(0.4);
    await f.click('#suma-depozit', 0, { drum: 0.7, dupa: 0.2 });
    await f.scrie('300', 5);
    await f.secunde(0.2);
    await f.click('[data-act="pune"][data-id="depozit"]', 0, { drum: 0.5, dupa: 1.0 });
    for (let i = 0; i < 3; i++) {
      if (await f.page.isVisible('#breaking')) { await f.secunde(0.8); await f.click('#breaking-ok', 0, { drum: 0.5, dupa: 0.8 }); }
      await f.click('#luna-urmatoare', 0, { drum: 0.6, dupa: 1.1 });
    }
  },
  // The Breadwinner: lista, apoi magazinul: pui în coș (coșul se umple), derulezi raftul
  async familia(f, baza) {
    await f.page.goto(baza + '/jocuri/familia/index.html?viu');
    await f.secunde(2.2);
    f.pornesteFilmul();
    await f.secunde(0.3);
    await f.click('#raft-lista [data-act="plus"]', 0, { drum: 0.6, dupa: 0.4 });
    await f.click('#raft-lista [data-act="plus"]', 3, { drum: 0.5, dupa: 0.5 });
    await f.click('#intra-magazin', 0, { drum: 0.7, dupa: 1.3 });
    for (const k of [0, 0, 1]) await f.click('#raft-magazin [data-act="plus"]', k, { drum: 0.4, dupa: 0.35 });
    await f.roata(60, 10, 3);
    await f.secunde(0.5);
    await f.click('#raft-magazin [data-act="plus"]', 6, { drum: 0.5, dupa: 0.8 });
  },
  // The Maze: întrebarea, alegi o ușă, drumul se desenează pe hartă, următoarea răscruce
  async labirintul(f, baza) {
    await f.page.goto(baza + '/jocuri/labirintul/index.html?viu');
    await f.secunde(2.2);
    await f.click('#buton-start', 0, { drum: 0.2, dupa: 1.6 });
    f.pornesteFilmul();
    for (const k of [1, 3]) {
      await f.secunde(0.6);
      // răscrucea următoare intră animat: filmăm cadru cu cadru până se pot apăsa ușile (cel mult 3 s)
      for (let i = 0; i < 90 && (await f.page.locator('.usa:enabled').count()) <= k; i++) await f.cadru();
      await f.mergi('.usa:enabled', k, 0.7);
      await f.secunde(0.4);
      await f.apasa(1.6);
    }
    // clipul se termină pe un ecran liniștit (răscrucea nouă a intrat de tot), ca bucla să nu sară
    await f.secunde(1.2);
  }
};

// ---------- 1. Filmarea: cadre la 1/30 s, cu ceasul paginii ținut de noi ----------
async function inregistreaza(browser, baza, joc) {
  const context = await browser.newContext({ viewport: { width: LAT, height: INALT } });
  await context.addInitScript(sincronizareAnimatii);
  // „Înapoi” din antet nu apare în clip: în carusel părea un buton adevărat (testul „elevului”, 3D)
  await context.addInitScript(() => document.addEventListener('DOMContentLoaded', () => {
    const st = document.createElement('style');
    st.textContent = '[data-inapoi] { visibility: hidden !important; }';
    document.head.appendChild(st);
  }));
  const page = await context.newPage();
  await page.clock.install();
  // Ceasul curge normal cât se încarcă pagina, apoi îl oprim: de aici, fiecare cadru îl mută cu 1/30 s
  const dir = path.join(BRUT, joc);
  fs.mkdirSync(dir, { recursive: true });
  const f = new Filmare(page, dir);
  const goto = page.goto.bind(page);
  page.goto = async (u) => { await goto(u); await page.waitForLoadState('load'); await page.clock.pauseAt(Date.now() + 50); };
  await SCENARII[joc](f, baza);
  await f.cadre_(TRECERE);   // cadrele de după final, pentru trecerea de la buclă
  await context.close();
  return { cadre: f.cadre.map((x) => joc + '/' + path.basename(x)) };
}

// ---------- 2–4. Bucla, codarea (WebCodecs, ora exactă a fiecărui cadru) și posterul, în Chrome ----------
async function codeaza(pagina, baza, cadre) {
  return pagina.evaluate(async ({ cadre, baza, W, H, FPS, TRECERE, BW, BM, LIB }) => {
    const mb = await import(LIB);
    const imagini = await Promise.all(cadre.map((f) => fetch(baza + '/brut/' + f).then((r) => r.blob()).then(createImageBitmap)));
    const N = imagini.length - TRECERE;   // cadrele clipului; ultimele TRECERE intră în trecerea de la început
    const c = new OffscreenCanvas(W, H);
    const g = c.getContext('2d', { alpha: false });
    g.imageSmoothingQuality = 'high';
    // cadrul k al clipului: la început, o trecere din cadrele de după final (N + k) spre cadrele de început (k)
    const deseneaza = (k) => {
      g.globalAlpha = 1;
      if (k < TRECERE) {
        g.drawImage(imagini[N + k], 0, 0, W, H);
        const u = (k + 1) / (TRECERE + 1);
        g.globalAlpha = u * u * (3 - 2 * u);
      }
      g.drawImage(imagini[k], 0, 0, W, H);
      g.globalAlpha = 1;
    };
    async function fa(format, codec, biti, codSir) {
      const out = new mb.Output({ format, target: new mb.BufferTarget() });
      const sursa = new mb.CanvasSource(c, { codec, quality: new mb.Quality({ bitrate: biti }), keyFrameInterval: 2, fullCodecString: codSir });
      out.addVideoTrack(sursa, { frameRate: FPS });
      await out.start();
      for (let k = 0; k < N; k++) { deseneaza(k); await sursa.add(k / FPS, 1 / FPS); }
      await out.finalize();
      return new Uint8Array(out.target.buffer);
    }
    const webm = await fa(new mb.WebMOutputFormat(), 'vp9', BW);
    let mp4 = null;
    try { mp4 = await fa(new mb.Mp4OutputFormat({ fastStart: 'in-memory' }), 'avc', BM, 'avc1.4d001f'); } catch (e) { console.warn('mp4: ' + e.message); }
    deseneaza(Math.round(N * 0.45));
    const poster = new Uint8Array(await (await c.convertToBlob({ type: 'image/jpeg', quality: 0.8 })).arrayBuffer());
    const b64 = (s) => { let x = ''; for (let i = 0; i < s.length; i += 32768) x += String.fromCharCode.apply(null, s.subarray(i, i + 32768)); return btoa(x); };
    return { webm: b64(webm), mp4: mp4 && b64(mp4), poster: b64(poster), cadre: N, durata: N / FPS };
  }, { cadre, baza, W: OUT_LAT, H: OUT_INALT, FPS, TRECERE, BW: BITI_WEBM, BM: BITI_MP4, LIB: MEDIABUNNY });
}

(async () => {
  const doar = process.argv[2];
  const jocuri = Object.keys(SCENARII).filter((j) => !doar || j === doar);
  const s = await server();
  const baza = 'http://127.0.0.1:' + s.address().port;
  const browser = await chromium.launch();
  const brute = {};
  try {
    for (const joc of jocuri) {
      const t0 = Date.now();
      brute[joc] = await inregistreaza(browser, baza, joc);
      console.log(joc, 'filmat:', brute[joc].cadre.length, 'cadre în', ((Date.now() - t0) / 1000).toFixed(0), 's');
    }
  } finally { await browser.close(); }

  // Chrome-ul instalat (are H.264); Chromium-ul din Playwright n-are
  const chrome = await chromium.launch({ channel: 'chrome' });
  try {
    const pagina = await chrome.newPage();
    pagina.on('console', (m) => { if (m.type() === 'warning' || m.type() === 'error') console.warn('  chrome:', m.text()); });
    await pagina.goto(baza + '/index.html');
    for (const joc of jocuri) {
      const r = await codeaza(pagina, baza, brute[joc].cadre);
      fs.writeFileSync(path.join(IESIRE, joc + '.webm'), Buffer.from(r.webm, 'base64'));
      if (r.mp4) fs.writeFileSync(path.join(IESIRE, joc + '.mp4'), Buffer.from(r.mp4, 'base64'));
      else console.warn(joc + ': Chrome-ul nu poate scrie mp4, rămâne cel vechi');
      fs.writeFileSync(path.join(IESIRE, joc + '.jpg'), Buffer.from(r.poster, 'base64'));
      console.log(joc, r.durata.toFixed(2) + ' s,', r.cadre, 'cadre la', FPS, 'fps');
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
