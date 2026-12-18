// acasa-carusel.e2e.js: caruselul cu cele 3 jocuri de pe pagina principală (sesiunea 3C), cu Playwright.
// Nu face parte din `node --test` (are nevoie de Playwright, de placa video și de internet: Three.js vine de pe jsDelivr).
// Rulare (PowerShell): $env:PLAYWRIGHT="<cale spre node_modules\playwright>"; node js/teste/acasa-carusel.e2e.js
// Ca la intro: testele automate n-au carusel (navigator.webdriver); aici îl pornim cu ?viu în adresă.
// Ce verifică:
//  - clipurile: webm + mp4 + poster pentru fiecare joc, sub 6 MB toate;
//  - 1440×900: caruselul pornește după intro; lista numerotată 01–03 cu un singur rând curent (aria-current);
//    doar clipul din față merge; roata, săgețile, tragerea, click pe rândul din listă, click pe ecranul din lateral
//    rotesc caruselul (pagina nu derulează); Tab pe alt joc îl aduce în față; săgețile din listă mută focusul;
//    click pe ecranul din față și Enter pe „Intră” deschid jocul; contrast AA, fără erori, fără scroll orizontal;
//  - tab ascuns: desenarea și clipul se opresc, apoi pornesc la loc;
//  - 390×844 și 360×800 (telefon): pixelRatio cel mult 1,5, panoul de jos încape, ținte de 44 px, tragerea cu degetul;
//  - fps pe telefon (390×844, procesor încetinit de 4 ori), cât caruselul se rotește: peste 50;
//  - „reduce motion” și fără ?viu: fără carusel, cardurile cu posterul din clip.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const verificaContrast = require('./contrast.js');

const RADACINA = path.resolve(__dirname, '../..');
const TIP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png',
  '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webm': 'video/webm', '.mp4': 'video/mp4' };
const POZE = process.env.POZE || path.join(require('node:os').tmpdir(), 'equi5-carusel');
fs.mkdirSync(POZE, { recursive: true });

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

const FORME = ['bursa', 'familia', 'labirintul'];
const stare = (p) => p.evaluate(() => ({
  ...window.equi5Carusel.stare(),
  randCurent: [...document.querySelectorAll('.jocuri > .joc')].findIndex((li) => li.getAttribute('aria-current') === 'true'),
  curente: document.querySelectorAll('.jocuri > .joc[aria-current="true"]').length,
  scrollY, scrollX,
  scrollOrizontal: document.documentElement.scrollWidth > innerWidth,
  focus: document.activeElement && document.activeElement.closest('.joc') && document.activeElement.closest('.joc').dataset.forma
}));
const asteaptaCurent = (p, forma) => p.waitForFunction((f) => {
  const s = window.equi5Carusel.stare();
  return s.curent === f && Math.abs(s.pozitie - s.tinta) < 0.01;
}, forma, { timeout: 4000 });

async function deschide(browser, optiuni, erori) {
  const ctx = await browser.newContext(optiuni);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => erori.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') erori.push(m.text()); });
  await p.goto(URL_ + 'index.html?viu');
  await p.waitForFunction(() => document.documentElement.classList.contains('carusel') && window.equi5Carusel
    && !document.documentElement.classList.contains('intro'), null, { timeout: 8000 });
  await p.waitForFunction(() => window.equi5Carusel.stare().clipuri.some((c) => c.merge), null, { timeout: 5000 });
  return { ctx, p };
}

let URL_;
(async () => {
  const s = await server();
  URL_ = `http://localhost:${s.address().port}/`;
  const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu',
    '--use-angle=' + (process.platform === 'win32' ? 'd3d11' : 'default'), '--autoplay-policy=no-user-gesture-required'] });
  const erori = [];
  let pasi = 0;
  const pas = (t) => { pasi++; console.log('  ✓ ' + t); };

  try {
    // ---------- 0. Clipurile ----------
    {
      let total = 0;
      for (const f of FORME) for (const ext of ['webm', 'mp4', 'jpg']) {
        const fis = path.join(RADACINA, 'assets/clipuri', `${f}.${ext}`);
        assert.ok(fs.existsSync(fis), 'lipsește ' + fis);
        total += fs.statSync(fis).size;
      }
      assert.ok(total < 6 * 1024 * 1024, 'clipurile au ' + (total / 1048576).toFixed(2) + ' MB');
      pas(`clipurile: webm + mp4 + jpg pentru toate trei, ${(total / 1048576).toFixed(2)} MB în total (sub 6 MB)`);
    }

    // ---------- 1. Calculator, 1440×900 ----------
    {
      const { ctx, p } = await deschide(browser, { viewport: { width: 1440, height: 900 } }, erori);
      let st = await stare(p);
      assert.equal(st.curent, 'bursa');
      assert.equal(st.curente, 1, 'un singur rând curent');
      assert.equal(st.randCurent, 0);
      const lista = await p.$$eval('.jocuri > .joc', (lis) => lis.map((li) => [li.querySelector('.joc-nr').textContent, li.querySelector('h2').textContent,
        getComputedStyle(li.querySelector('.joc-nr')).display !== 'none']));
      assert.deepEqual(lista, [['01', 'Banking', true], ['02', 'The Breadwinner', true], ['03', 'The Maze', true]]);
      assert.deepEqual(st.clipuri.map((c) => c.merge), [true, false, false], 'doar clipul din față merge');
      assert.ok(!st.clipuri[1].src && !st.clipuri[2].src, 'celelalte clipuri nici nu s-au descărcat încă');
      assert.ok(await p.$('.carusel-scena canvas[aria-hidden="true"]'), 'canvasul e decor');
      await p.screenshot({ path: path.join(POZE, '1440-banking.png') });
      pas('1440: pornește după intro, lista 01 Banking / 02 The Breadwinner / 03 The Maze, Banking în față, doar clipul lui merge');

      // Roata
      await p.mouse.move(720, 420);
      for (let i = 0; i < 3; i++) { await p.mouse.wheel(0, 160); await p.waitForTimeout(30); }
      await asteaptaCurent(p, 'familia');
      st = await stare(p);
      assert.equal(st.scrollY, 0, 'pagina nu derulează');
      assert.deepEqual(st.clipuri.map((c) => c.merge), [false, true, false], 'clipul nou pornește, cel vechi se oprește');
      pas('roata: The Breadwinner în față, pagina nu derulează, merge doar clipul lui');

      // Săgețile
      await p.keyboard.press('ArrowRight');
      await asteaptaCurent(p, 'labirintul');
      await p.keyboard.press('ArrowLeft');
      await p.keyboard.press('ArrowLeft');
      await asteaptaCurent(p, 'bursa');
      pas('săgețile: înainte și înapoi');

      // Tragerea cu mouse-ul: spre stânga = următorul, un singur ecran
      await p.mouse.move(900, 420);
      await p.mouse.down();
      for (let x = 900; x >= 400; x -= 50) { await p.mouse.move(x, 425); await p.waitForTimeout(16); }
      await p.mouse.up();
      await asteaptaCurent(p, 'familia');
      pas('tragerea: un ecran mai departe');

      // Click pe rândul 03 din listă: îl aduce în față, nu deschide jocul
      await p.click('.joc[data-forma="labirintul"] .joc-titlu', { force: true });   // ca un om: clic acolo unde e rândul (linkul îl acoperă)
      await asteaptaCurent(p, 'labirintul');
      assert.ok(p.url().endsWith('index.html?viu'), 'n-a deschis jocul');
      pas('click pe „03 The Maze” în listă: vine în față, fără să deschidă jocul');

      // Click pe ecranul din dreapta (Banking, după The Maze)
      await p.mouse.click(1380, 380);
      await asteaptaCurent(p, 'bursa');
      pas('click pe ecranul din dreapta: vine în față');

      // Tastatura: Tab până la al doilea joc îl aduce în față; săgețile mută focusul
      await p.evaluate(() => document.activeElement && document.activeElement.blur());
      await p.focus('.joc[data-forma="bursa"] .buton-intra');
      await p.keyboard.press('Tab');
      await asteaptaCurent(p, 'familia');
      st = await stare(p);
      assert.equal(st.focus, 'familia');
      const focusVizibil = await p.evaluate(() => { const li = document.activeElement.closest('.joc'); const c = getComputedStyle(document.activeElement); return { li: getComputedStyle(li).outlineStyle, a: c.outlineStyle, w: c.outlineWidth }; });
      assert.ok(focusVizibil.a !== 'none' && parseFloat(focusVizibil.w) >= 3, 'focusul pe „Intră” e gros: ' + JSON.stringify(focusVizibil));
      await p.keyboard.press('ArrowDown');
      await asteaptaCurent(p, 'labirintul');
      assert.equal((await stare(p)).focus, 'labirintul', 'focusul merge pe „Intră” al jocului din față');
      await p.screenshot({ path: path.join(POZE, '1440-focus-maze.png') });
      pas('Tab pe „Intră în The Breadwinner” îl aduce în față; săgeata mută și focusul; focusul are 3 px');

      // Contrast și erori
      await p.waitForTimeout(400);
      const probleme = await verificaContrast(p);
      assert.deepEqual(probleme, [], 'contrast sub AA');
      assert.equal((await stare(p)).scrollOrizontal, false);
      pas('contrast AA peste carusel, fără scroll orizontal');

      // Tab ascuns: totul stă
      const inainte = (await stare(p)).desenate;
      await p.evaluate(() => {
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await p.waitForTimeout(500);
      st = await stare(p);
      assert.ok(st.desenate - inainte <= 2, 'nu mai desenează: ' + (st.desenate - inainte));
      assert.ok(st.clipuri.every((c) => !c.merge), 'clipurile stau');
      await p.evaluate(() => {
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' });
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await p.waitForTimeout(400);
      st = await stare(p);
      assert.ok(st.desenate > inainte + 5 && st.clipuri[2].merge, 'pornește la loc');
      pas('tab ascuns: desenarea și clipul se opresc, apoi pornesc la loc');

      // Click pe ecranul din față: deschide jocul (The Maze)
      await Promise.all([p.waitForURL(/jocuri\/labirintul\/index\.html/), p.mouse.click(720, 400)]);
      pas('click pe ecranul din față: deschide The Maze');
      await p.goBack();
      await p.waitForFunction(() => document.documentElement.classList.contains('carusel') && !document.documentElement.classList.contains('intro'), null, { timeout: 8000 });
      // Enter pe „Intră” al jocului din față
      await p.focus('.joc[data-forma="bursa"] .buton-intra');
      await asteaptaCurent(p, 'bursa');
      await Promise.all([p.waitForURL(/jocuri\/bursa\/index\.html/), p.keyboard.press('Enter')]);
      pas('Enter pe „Intră în Banking”: deschide Banking');
      await ctx.close();
    }

    // ---------- 2. Telefon: 390×844 și 360×800 ----------
    for (const [w, h] of [[390, 844], [360, 800]]) {
      const { ctx, p } = await deschide(browser, { viewport: { width: w, height: h }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, erori);
      const pr = await p.evaluate(() => window.equi5Carusel.pixelRatio());
      assert.ok(pr <= 1.5, 'pixelRatio ' + pr);
      const asezare = await p.evaluate(() => {
        const m = document.querySelector('.acasa-main').getBoundingClientRect();
        const tinte = [...document.querySelectorAll('.marca, .joc.curent .buton-intra, .joc:not(.curent)')].map((e) => e.getBoundingClientRect().height);
        return { jos: m.bottom, sus: m.top, stanga: m.left, dreapta: m.right, tinte, scroll: document.documentElement.scrollWidth > innerWidth };
      });
      assert.ok(asezare.jos <= h && asezare.stanga >= 0 && asezare.dreapta <= w, `${w}: panoul de jos iese din ecran ` + JSON.stringify(asezare));
      assert.ok(asezare.sus > h * 0.5, `${w}: panoul urcă prea sus (${asezare.sus})`);
      assert.ok(asezare.tinte.every((x) => x >= 44), `${w}: ținte sub 44 px ` + asezare.tinte);
      assert.equal(asezare.scroll, false);
      // Degetul: tragere în sus pe canvas (pointer de tip touch) = următorul joc
      const cdp = await ctx.newCDPSession(p);
      const atinge = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
      await atinge('touchStart', w / 2, 330);
      for (let y = 330; y >= 130; y -= 25) { await atinge('touchMove', w / 2 - 4, y); await p.waitForTimeout(16); }
      await atinge('touchEnd');
      await asteaptaCurent(p, 'familia');
      await p.screenshot({ path: path.join(POZE, `${w}-familia.png`) });
      pas(`${w}×${h}: pixelRatio ${pr}, panoul de jos încape, ținte de 44 px, swipe-ul aduce următorul joc`);
      await ctx.close();
    }

    // ---------- 3. Fps pe telefon (390×844, procesor încetinit de 4 ori), cât se rotește ----------
    {
      const { ctx, p } = await deschide(browser, { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, erori);
      const cdp = await ctx.newCDPSession(p);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await p.waitForTimeout(500);
      const masurare = p.evaluate(() => new Promise((ok) => {
        const t = [];
        const t0 = performance.now();
        (function f(x) { t.push(x); if (x - t0 < 4000) requestAnimationFrame(f); else ok(t); })(t0);
      }));
      for (let i = 0; i < 9; i++) { await p.keyboard.press(i % 3 === 2 ? 'ArrowLeft' : 'ArrowRight'); await p.waitForTimeout(420); }
      const t = await masurare;
      const d = t.slice(1).map((x, i) => x - t[i]).sort((a, b) => a - b);
      const fps = (d.length) / ((t[t.length - 1] - t[0]) / 1000);
      const p95 = d[Math.floor(d.length * 0.95)];
      console.log(`    fps ${fps.toFixed(1)}, p95 ${p95.toFixed(1)} ms, cel mai lung ${d[d.length - 1].toFixed(1)} ms`);
      assert.ok(fps > 50, 'fps pe telefon: ' + fps.toFixed(1));
      pas(`fps pe telefon, CPU 4×, în rotire: ${fps.toFixed(1)}`);
      await ctx.close();
    }

    // ---------- 4. Fără carusel: „reduce motion” și testele obișnuite (fără ?viu) ----------
    for (const [nume, optiuni, adresa] of [['„reduce motion”', { reducedMotion: 'reduce' }, '?viu'], ['fără ?viu', {}, '']]) {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, ...optiuni });
      const p = await ctx.newPage();
      p.on('pageerror', (e) => erori.push(e.message));
      await p.goto(URL_ + 'index.html' + adresa);
      await p.waitForLoadState('load');
      await p.evaluate(() => Promise.all([...document.querySelectorAll('.joc-poster img')].map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}); })));
      const r = await p.evaluate(() => ({
        carusel: document.documentElement.classList.contains('carusel'), scena: !!document.querySelector('.carusel-scena canvas'),
        postere: [...document.querySelectorAll('.joc-poster img')].map((i) => i.naturalWidth),
        numere: [...document.querySelectorAll('.joc-nr')].map((n) => getComputedStyle(n).display)
      }));
      assert.equal(r.carusel, false);
      assert.equal(r.scena, false);
      assert.deepEqual(r.postere, [600, 600, 600], 'posterele din clipuri');
      assert.deepEqual(r.numere, ['none', 'none', 'none'], 'numerele doar în carusel');
      pas(`${nume}: fără carusel, cardurile au posterul din clip, fără numere`);
      await ctx.close();
    }

    assert.deepEqual(erori, [], 'erori în pagină');
    console.log(`\nacasa-carusel: ${pasi} verificări, toate trec. Capturi: ${POZE}`);
  } catch (e) {
    console.error('\n✗ ' + e.message);
    if (erori.length) console.error('erori în pagină:', erori);
    process.exitCode = 1;
  } finally {
    await browser.close();
    s.close();
  }
})();
