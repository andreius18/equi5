// acasa-intro.e2e.js: intro-ul paginii principale (logo-ul din sticlă 3D, sesiunea 3B), cu Playwright.
// Nu face parte din `node --test` (are nevoie de Playwright și de internet: Three.js și GSAP vin de pe jsDelivr).
// Rulare (PowerShell): $env:PLAYWRIGHT="<cale spre node_modules\playwright>"; node js/teste/acasa-intro.e2e.js
// Testele automate n-au intro (navigator.webdriver); aici îl pornim cu ?viu în adresă, ca un om.
// Ce verifică:
//  - 1440×900, prima vizită: intro „lung”, scena apare, totul se termină în cel mult 4 s de la începutul încărcării,
//    scena dispare (canvas scos), pagina e vizibilă și se poate folosi; fără erori, fără scroll orizontal;
//  - a doua vizită în aceeași sesiune: intro „scurt”, cel mult 1,8 s;
//  - sărit cu o tastă: se termină repede; sărit cu click: click-ul nu deschide un joc de sub scenă;
//  - 390×844 (telefon): intro-ul merge, pixelRatio cel mult 1,5;
//  - rețea lentă (librăriile întârzie 3 s): fără intro, pagina vizibilă sub 2,5 s;
//  - fallback (testul cerut după bugul din 3B): fără intro, logo-ul static din antet se vede imediat (încărcat, opac,
//    în ecran), conținutul la fel, iar ecranul nu e gol nicio clipă; cât se încarcă intro-ul, logo-ul static stă în mijloc;
//  - deschisă din fișier (file://, dublu-click): fără intro, motivul „fisier-local”;
//  - „reduce motion”, „reduce transparency” și fără WebGL: fără intro, fără scenă, fără Three.js descărcat; pagina e vizibilă imediat;
//  - fără ?viu (testele obișnuite): fără intro.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');

const RADACINA = path.resolve(__dirname, '../..');
const TIP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };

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

// Ține minte, în pagină, când s-a terminat intro-ul (ms de la începutul încărcării)
const PANDA = () => {
  document.addEventListener('equi5:intro-gata', (e) => { window.__introGata = { la: performance.now(), ...e.detail }; });
};

// Paznicul de „ecran gol”: de la prima afișare (după ce s-a citit HTML-ul), la fiecare cadru verifică dacă se vede
// ceva: logo-ul static din mijloc (ecranul de încărcare), scena 3D sau pagina cu logo-ul din antet.
// window.__gol = câte ms (în total) n-a fost nimic pe ecran.
const PAZNIC = () => {
  window.__gol = 0;
  let inainte = 0;
  const opac = (el) => { let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o; };
  (function f(t) {
    if (document.readyState !== 'loading' && document.querySelector('.acasa-main')) {
      const h = document.documentElement, sc = document.querySelector('.scena'), cv = document.querySelector('.scena canvas');
      const inainte_ = getComputedStyle(sc, '::before');
      const scenaArata = getComputedStyle(sc).display !== 'none' && /equi5-logo/.test(inainte_.backgroundImage) && +inainte_.opacity > 0.05;
      const canvasArata = cv && +getComputedStyle(cv).opacity > 0.05;
      const paginaArata = opac(document.querySelector('.acasa-main')) > 0.5 && opac(document.querySelector('.marca img')) > 0.5;
      if (inainte && !scenaArata && !canvasArata && !paginaArata) window.__gol += t - inainte;
      inainte = t;
    }
    if (performance.now() < 6000) requestAnimationFrame(f);
  })(0);
};

// Logo-ul static din antet: încărcat, vizibil (opacitatea lui și a părinților), în ecran, cu mărime normală
async function logoAntet(p) {
  return p.evaluate(() => {
    const i = document.querySelector('.marca img');
    let o = 1; for (let e = i; e && e.nodeType === 1; e = e.parentElement) o *= +getComputedStyle(e).opacity;
    const r = i.getBoundingClientRect();
    return { incarcat: i.complete && i.naturalWidth > 0, opacitate: o, latime: r.width, inEcran: r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth, afisat: getComputedStyle(i).display !== 'none' && getComputedStyle(i).visibility !== 'hidden' };
  });
}
function verificaLogo(l, nume) {
  assert.ok(l.incarcat, `${nume}: logo-ul din antet nu s-a încărcat`);
  assert.ok(l.afisat && l.opacitate > 0.99, `${nume}: logo-ul din antet nu se vede (opacitate ${l.opacitate})`);
  assert.ok(l.latime >= 80 && l.inEcran, `${nume}: logo-ul din antet e prea mic sau în afara ecranului (${l.latime} px)`);
}

async function pagina(browser, optiuni, erori) {
  const ctx = await browser.newContext(optiuni);
  await ctx.addInitScript(PANDA);
  await ctx.addInitScript(PAZNIC);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => erori.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') erori.push(m.text()); });
  return { ctx, p };
}

// Așteaptă până când intro-ul a terminat de tot (scena scoasă, clasele scoase)
async function asteaptaFinal(p, ms) {
  await p.waitForFunction(() => {
    const h = document.documentElement;
    return !h.classList.contains('intro') && !h.classList.contains('intro-iese') && !document.querySelector('.scena canvas');
  }, null, { timeout: ms });
}

async function stare(p) {
  return p.evaluate(() => {
    const h = document.documentElement;
    return {
      mod: h.dataset.intro, motiv: h.dataset.introMotiv || '', clase: h.className,
      sfarsit: Number(h.dataset.introSfarsit || 0),
      gata: window.__introGata || null,
      canvas: !!document.querySelector('.scena canvas'),
      scenaVizibila: getComputedStyle(document.querySelector('.scena')).display !== 'none',
      opacitateMain: getComputedStyle(document.querySelector('.acasa-main')).opacity,
      scrollOrizontal: document.documentElement.scrollWidth > innerWidth
    };
  });
}

(async () => {
  const s = await server();
  const URL_ = `http://localhost:${s.address().port}/`;
  // Pe placa video, ca un browser obișnuit. Fără ea, Chromium desenează pe procesor (SwiftShader), iar pagina
  // tratează asta ca „fără WebGL” (js/intro-plan.js, eSoftware), deci n-ar fi intro de testat.
  const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=' + (process.platform === 'win32' ? 'd3d11' : 'default')] });
  const erori = [];
  let pasi = 0;
  const pas = (t) => { pasi++; console.log('  ✓ ' + t); };

  try {
    // ---------- 1. Prima vizită, 1440×900 ----------
    {
      const { ctx, p } = await pagina(browser, { viewport: { width: 1440, height: 900 } }, erori);
      await p.goto(URL_ + '?viu');
      const inceput = await stare(p);
      assert.equal(inceput.mod, 'lung', 'prima vizită: intro lung');
      assert.ok(inceput.clase.includes('intro'));
      await p.waitForSelector('.scena canvas', { timeout: 4000 }).catch(() => {});
      await asteaptaFinal(p, 6000);
      const final = await stare(p);
      if (final.mod === 'renuntat') {
        // Se poate întâmpla doar dacă CDN-ul e foarte lent; pagina trebuie să fie totuși bună
        console.log(`  ! intro-ul a renunțat (${final.motiv}); verific doar că pagina e bună`);
      } else {
        assert.equal(final.mod, 'gata');
        assert.ok(final.sfarsit > 0 && final.sfarsit <= 4000, `intro-ul a durat ${final.sfarsit} ms (limita 4000)`);
        pas(`1440×900: intro lung; pagina intră la ${Math.round(final.gata.la)} ms, scena dispare la ${final.sfarsit} ms`);
      }
      await p.waitForTimeout(1700);   // intrarea paginii
      const dupa = await stare(p);
      assert.equal(dupa.opacitateMain, '1', 'conținutul e vizibil după intro');
      assert.equal(dupa.scenaVizibila, false, 'scena e ascunsă după intro');
      assert.equal(dupa.scrollOrizontal, false);
      assert.ok(!dupa.clase.includes('intro'), dupa.clase);
      // Pagina se folosește normal: Enter pe primul joc îl deschide
      await p.keyboard.press('Tab'); await p.keyboard.press('Tab');
      const focus = await p.evaluate(() => document.activeElement.getAttribute('href'));
      assert.equal(focus, 'jocuri/bursa/index.html');
      pas('după intro: conținutul vizibil, scena scoasă, fără scroll orizontal, Tab ajunge pe primul joc');

      // ---------- 2. A doua vizită în aceeași sesiune (același tab) ----------
      await p.goto(URL_ + '?viu');
      const doi = await stare(p);
      assert.equal(doi.mod, 'scurt', 'a doua vizită: intro scurt');
      await asteaptaFinal(p, 4000);
      const doiFinal = await stare(p);
      if (doiFinal.mod !== 'renuntat') {
        assert.ok(doiFinal.sfarsit > 0 && doiFinal.sfarsit <= 1800, `intro scurt: ${doiFinal.sfarsit} ms (limita 1800)`);
        pas(`a doua vizită: intro scurt; pagina intră la ${Math.round(doiFinal.gata.la)} ms, scena dispare la ${doiFinal.sfarsit} ms`);
      } else {
        console.log(`  ! intro-ul scurt a renunțat (${doiFinal.motiv})`);
      }
      await ctx.close();
    }

    // ---------- 3. Sărit cu o tastă ----------
    {
      const { ctx, p } = await pagina(browser, { viewport: { width: 1440, height: 900 } }, erori);
      await p.goto(URL_ + '?viu');
      await p.waitForSelector('.scena canvas', { timeout: 4000 });
      await p.waitForTimeout(150);
      const apasat = await p.evaluate(() => performance.now());
      await p.keyboard.press('Space');
      await asteaptaFinal(p, 2000);
      const st = await stare(p);
      const durata = st.gata.la - apasat;
      assert.ok(st.gata.sarit === true, 'evenimentul spune că a fost sărit');
      assert.ok(durata < 700, `după tastă, pagina a început să intre în ${Math.round(durata)} ms`);
      pas(`sărit cu o tastă: pagina intră după ${Math.round(durata)} ms`);
      await ctx.close();
    }

    // ---------- 4. Sărit cu click: click-ul nu deschide jocul de dedesubt ----------
    {
      const { ctx, p } = await pagina(browser, { viewport: { width: 1440, height: 900 } }, erori);
      await p.goto(URL_ + '?viu');
      await p.waitForSelector('.scena canvas', { timeout: 4000 });
      const card = await p.locator('#joc-familia').boundingBox();
      await p.mouse.click(card.x + card.width / 2, card.y + card.height / 2);
      await asteaptaFinal(p, 2000);
      assert.equal(new URL(p.url()).pathname, '/', 'click-ul de sărire nu deschide un joc');
      pas('sărit cu click peste un card: rămâne pe pagină');
      await ctx.close();
    }

    // ---------- 5. Telefon 390×844: merge, pixelRatio ≤ 1,5 ----------
    {
      const { ctx, p } = await pagina(browser, { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, erori);
      await p.goto(URL_ + '?viu');
      await p.waitForSelector('.scena canvas', { timeout: 4000 });
      const raport = await p.evaluate(() => { const c = document.querySelector('.scena canvas'); return c.width / c.clientWidth; });
      assert.ok(raport <= 1.5 + 1e-6, `pixelRatio pe telefon: ${raport}`);
      await asteaptaFinal(p, 6000);
      const st = await stare(p);
      assert.equal(st.scrollOrizontal, false);
      pas(`390×844: intro ${st.mod}, pixelRatio ${raport}`);
      await ctx.close();
    }

    // ---------- 5b. Rețea lentă: librăriile întârzie 3 s; pagina trebuie să fie vizibilă sub 2,5 s, fără intro ----------
    {
      const { ctx, p } = await pagina(browser, { viewport: { width: 390, height: 844 } }, erori);
      await ctx.addInitScript(() => {
        (function f() {
          const m = document.querySelector('.acasa-main');
          if (m && !window.__vizibil && !document.documentElement.classList.contains('intro') && +getComputedStyle(m).opacity > 0.5) {
            window.__vizibil = performance.now();
          }
          if (!window.__vizibil) requestAnimationFrame(f);
        })();
      });
      await p.route(/cdn\.jsdelivr\.net/, async (r) => { await new Promise((ok) => setTimeout(ok, 3000)); r.continue().catch(() => {}); });
      await p.goto(URL_ + '?viu');
      await p.waitForTimeout(3800);
      const st = await stare(p);
      const vizibil = await p.evaluate(() => window.__vizibil);
      assert.equal(st.mod, 'renuntat');
      assert.ok(/prea-tarziu/.test(st.motiv), st.motiv);
      assert.ok(vizibil && vizibil < 2500, `pagina vizibilă la ${Math.round(vizibil)} ms (limita 2500)`);
      assert.equal(st.canvas, false);
      const gol = await p.evaluate(() => window.__gol);
      assert.ok(gol < 50, `rețea lentă: ecranul a fost gol ${Math.round(gol)} ms (cât se aștepta, trebuia să se vadă logo-ul din mijloc)`);
      verificaLogo(await logoAntet(p), 'rețea lentă');
      pas(`rețea lentă: fără intro, logo-ul static în mijloc cât se așteaptă (ecran gol: ${Math.round(gol)} ms), pagina vizibilă la ${Math.round(vizibil)} ms, logo-ul în antet`);
      await ctx.close();
    }

    // ---------- 6. „Reduce motion”, fără WebGL, fără ?viu: fără intro ----------
    const cazuri = [
      { nume: '„reduce motion”', adresa: '?viu', optiuni: { reducedMotion: 'reduce' } },
      { nume: '„reduce transparency”', adresa: '?viu', optiuni: {}, init: () => {
        const vechi = window.matchMedia;
        window.matchMedia = (q) => /reduced-transparency/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} } : vechi.call(window, q);
      } },
      { nume: 'fără WebGL', adresa: '?viu', optiuni: {}, init: () => {
        const vechi = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (tip, ...rest) { return /webgl/.test(tip) ? null : vechi.call(this, tip, ...rest); };
      } },
      { nume: 'test automat fără ?viu', adresa: '', optiuni: {} }
    ];
    const MOTIVE = { '„reduce motion”': 'reduce-motion', '„reduce transparency”': 'reduce-transparency', 'fără WebGL': 'fara-webgl', 'test automat fără ?viu': 'test-automat' };
    for (const c of cazuri) {
      const { ctx, p } = await pagina(browser, { viewport: { width: 390, height: 844 }, ...c.optiuni }, erori);
      if (c.init) await ctx.addInitScript(c.init);
      const cereri = [];
      p.on('request', (r) => cereri.push(r.url()));
      await p.goto(URL_ + c.adresa, { waitUntil: 'domcontentloaded' });
      // Imediat după ce s-a citit pagina: logo-ul din antet și conținutul se văd deja (fără nicio așteptare)
      await p.waitForLoadState('load');
      verificaLogo(await logoAntet(p), c.nume);
      const st0 = await stare(p);
      assert.equal(st0.opacitateMain, '1', `${c.nume}: conținutul se vede imediat`);
      await p.waitForTimeout(600);
      const st = await stare(p);
      assert.equal(st.mod, 'fara', `${c.nume}: fără intro`);
      assert.equal(st.motiv, MOTIVE[c.nume], `${c.nume}: motivul scris pe <html>`);
      assert.equal(st.canvas, false);
      assert.ok(!cereri.some((u) => /three|gsap/.test(u)), `${c.nume}: nu descarcă Three.js / GSAP`);
      assert.ok((await p.evaluate(() => window.__gol)) < 1, `${c.nume}: ecran gol`);
      verificaLogo(await logoAntet(p), c.nume);
      pas(`${c.nume}: fără intro (motiv „${st.motiv}”), logo-ul static în antet și conținutul vizibile imediat`);
      await ctx.close();
    }

    // ---------- 7. Deschisă cu dublu-click (file://): fără intro, pagina și logo-ul imediat ----------
    {
      const eroriFisier = [];   // pe file://, browserul blochează fontul și modulul (CORS): erori așteptate, separate
      const { ctx, p } = await pagina(browser, { viewport: { width: 1440, height: 900 } }, eroriFisier);
      await p.goto('file:///' + path.join(RADACINA, 'index.html').replace(/\\/g, '/') + '?viu');
      verificaLogo(await logoAntet(p), 'file://');
      await p.waitForTimeout(600);
      const st = await stare(p);
      assert.equal(st.mod, 'fara');
      assert.equal(st.motiv, 'fisier-local');
      assert.equal(st.opacitateMain, '1');
      assert.ok((await p.evaluate(() => window.__gol)) < 1, 'file://: ecran gol');
      pas('file:// (dublu-click): fără intro (motiv „fisier-local”), logo-ul și pagina vizibile imediat');
      await ctx.close();
    }

    assert.deepEqual(erori, [], 'erori în consolă');
    pas('fără erori în consolă');
    console.log(`\nacasa-intro: ${pasi} verificări trecute`);
  } catch (e) {
    console.error('\n✗ ' + e.message);
    process.exitCode = 1;
  } finally {
    await browser.close();
    s.close();
  }
})();
