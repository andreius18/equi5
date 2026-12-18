// acasa-schelet.e2e.js: prima pagină nouă (Promptul 3, sesiunea 3A), cu Playwright.
// Nu face parte din `node --test` (are nevoie de Playwright, care nu e în site).
// Rulare (PowerShell): $env:PLAYWRIGHT="<cale spre node_modules\playwright>"; node js/teste/acasa-schelet.e2e.js
// Ce verifică, la 1440×900, 390×844 și 360×800:
//  - lista reală cu cele 3 jocuri: <ul> cu 3 <li>, fiecare cu titlu (h2), propoziție și un singur link „Intră” spre joc;
//  - numele accesibil al linkului spune jocul („Intră în Banking”), iar propoziția e descrierea lui;
//  - doar cu tastatura: Tab ajunge pe cele 3 linkuri, în ordine, cu focus vizibil; Enter deschide jocul;
//  - fără scroll orizontal, fără erori în consolă, fără fișiere lipsă (404), fără cereri spre pagina arhivată;
//  - tot ce se atinge are cel puțin 44 px; contrast AA (js/teste/contrast.js), și peste sticlă;
//  - fără JavaScript, cu „reduce motion”, cu „reduce transparency” și fără backdrop-filter: lista rămâne întreagă.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const verificaContrast = require('./contrast.js');

const RADACINA = path.resolve(__dirname, '../..');
const POZE = process.env.POZE || path.join(require('node:os').tmpdir(), 'equi5-acasa');
fs.mkdirSync(POZE, { recursive: true });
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

const JOCURI = [
  { titlu: 'Banking', href: 'jocuri/bursa/index.html' },
  { titlu: 'The Breadwinner', href: 'jocuri/familia/index.html' },
  { titlu: 'The Maze', href: 'jocuri/labirintul/index.html' }
];
const MARIMI = [[1440, 900], [390, 844], [360, 800]];
const ARHIVA = /home\.css|intro\.js|panels\.js|_arhiva/;

// Conținutul blocului „@supports not (backdrop-filter)” din css/sticla.css (rezerva), ca să-l putem forța
function blocRezerva() {
  const css = fs.readFileSync(path.join(RADACINA, 'css/sticla.css'), 'utf8');
  const start = css.indexOf('{', css.indexOf('@supports not ((backdrop-filter'));
  let adancime = 0, i = start;
  for (; i < css.length; i++) {
    if (css[i] === '{') adancime++;
    if (css[i] === '}' && --adancime === 0) break;
  }
  return css.slice(start + 1, i);
}

// Ce se vede în pagină: structura listei și numele accesibile
async function citesteLista(page) {
  return page.evaluate(() => {
    const ul = document.querySelector('main ul.jocuri');
    if (!ul) return null;
    return [...ul.children].map((li) => {
      const linkuri = [...li.querySelectorAll('a[href]')];
      const a = linkuri[0];
      const desc = a && a.getAttribute('aria-describedby');
      return {
        tag: li.tagName,
        titlu: (li.querySelector('h2') || {}).textContent,
        linkuri: linkuri.length,
        href: a && a.getAttribute('href'),
        nume: a && a.textContent.replace(/\s+/g, ' ').trim(),
        descriere: desc && document.getElementById(desc) && document.getElementById(desc).textContent.trim()
      };
    });
  });
}

function verificaLista(lista, unde) {
  assert.ok(lista, `${unde}: lipsește lista main ul.jocuri`);
  assert.equal(lista.length, 3, `${unde}: 3 jocuri`);
  lista.forEach((j, i) => {
    assert.equal(j.tag, 'LI', `${unde}: jocul ${i + 1} e <li>`);
    assert.equal(j.titlu, JOCURI[i].titlu, `${unde}: titlul jocului ${i + 1}`);
    assert.equal(j.linkuri, 1, `${unde}: un singur link în cardul ${JOCURI[i].titlu}`);
    assert.equal(j.href, JOCURI[i].href, `${unde}: linkul ${JOCURI[i].titlu}`);
    assert.equal(j.nume, 'Intră în ' + JOCURI[i].titlu, `${unde}: numele accesibil al linkului`);
    assert.ok(j.descriere && j.descriere.length > 30, `${unde}: propoziția despre ${JOCURI[i].titlu}`);
  });
}

(async () => {
  const s = await server();
  const baza = 'http://127.0.0.1:' + s.address().port;
  const browser = await chromium.launch();
  const rezultate = [];

  try {
    for (const [w, h] of MARIMI) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 500, isMobile: w < 500 });
      const page = await ctx.newPage();
      const erori = [], lipsa = [], arhiva = [];
      page.on('console', (m) => { if (m.type() === 'error') erori.push(m.text()); });
      page.on('pageerror', (e) => erori.push(String(e)));
      page.on('response', (r) => { if (r.status() >= 400) lipsa.push(r.url()); });
      page.on('request', (r) => { if (ARHIVA.test(r.url())) arhiva.push(r.url()); });

      await page.goto(baza + '/index.html');
      await page.waitForLoadState('networkidle');
      const unde = `${w}×${h}`;

      verificaLista(await citesteLista(page), unde);

      // Fără scroll orizontal
      const lat = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
      assert.ok(lat[0] <= lat[1], `${unde}: scroll orizontal (${lat[0]} > ${lat[1]})`);

      // Ora din colț: apare doar cu JavaScript, în format HH:MM
      const ora = await page.evaluate(() => { const t = document.querySelector('[data-ora]'); return t && !t.hidden ? t.textContent : null; });
      assert.match(ora || '', /^\d{2}:\d{2}$/, `${unde}: ora din colț`);

      // Ținte de cel puțin 44 px (linkurile „Intră” și logo-ul)
      const mici = await page.evaluate(() => [...document.querySelectorAll('a[href], button')].filter((e) => e.offsetParent !== null)
        .map((e) => { const b = e.getBoundingClientRect(); return { t: e.textContent.trim() || e.getAttribute('aria-label'), w: b.width, h: b.height }; })
        .filter((b) => b.w < 44 || b.h < 44));
      assert.deepEqual(mici, [], `${unde}: ținte sub 44 px`);

      // Contrast AA, cu tranzițiile oprite și mouse-ul în colț (altfel hover-ul și tranzițiile dau măsurători false)
      await page.addStyleTag({ content: '*{transition:none!important}' });
      await page.mouse.move(0, 0);
      const probleme = [];
      const inalt = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < inalt; y += h - 80) {
        await page.evaluate((yy) => scrollTo(0, yy), y);
        await page.waitForTimeout(60);
        probleme.push(...(await verificaContrast(page)));
      }
      await page.evaluate(() => scrollTo(0, 0));
      assert.deepEqual(probleme, [], `${unde}: contrast sub AA`);

      // Doar cu tastatura: primul Tab pe logo, apoi cele 3 „Intră”, în ordine, cu contur vizibil
      await page.keyboard.press('Tab');
      const ordine = [];
      for (let i = 0; i < 3; i++) {
        await page.keyboard.press('Tab');
        ordine.push(await page.evaluate(() => {
          const e = document.activeElement; const cs = getComputedStyle(e);
          return { href: e.getAttribute('href'), contur: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2, vizibil: e.getBoundingClientRect().top < innerHeight && e.getBoundingClientRect().bottom > 0 };
        }));
      }
      assert.deepEqual(ordine.map((o) => o.href), JOCURI.map((j) => j.href), `${unde}: ordinea Tab`);
      assert.ok(ordine.every((o) => o.contur && o.vizibil), `${unde}: focus vizibil ${JSON.stringify(ordine)}`);
      await page.screenshot({ path: path.join(POZE, `${w}-focus.png`) });

      // Enter pe linkul cu focus deschide jocul (ultimul: The Maze)
      await page.keyboard.press('Enter');
      await page.waitForURL(baza + '/' + JOCURI[2].href);

      // „Înapoi” din joc duce înapoi pe prima pagină (provizoriu, la schelet; din 3D, direct la carusel)
      await page.click('a.inapoi');
      await page.waitForURL(baza + '/index.html');
      verificaLista(await citesteLista(page), unde + ' după Înapoi');

      assert.deepEqual(erori, [], `${unde}: erori în consolă`);
      assert.deepEqual(lipsa, [], `${unde}: fișiere lipsă`);
      assert.deepEqual(arhiva, [], `${unde}: cereri spre pagina arhivată`);
      rezultate.push(`${unde}: listă, Tab, Enter, Înapoi, 44 px, contrast, fără scroll orizontal`);
      await ctx.close();
    }

    // Fallback-uri, la 390×844: lista rămâne întreagă și cardurile au fundal
    const variante = [
      ['fără JavaScript', { javaScriptEnabled: false }, null],
      ['reduce motion', { reducedMotion: 'reduce' }, null],
      ['reduce transparency', {}, 'reduce-transparency'],
      ['fără backdrop-filter', {}, 'fara-backdrop']
    ];
    for (const [nume, opt, extra] of variante) {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, ...opt });
      const page = await ctx.newPage();
      if (extra === 'reduce-transparency') {
        const cdp = await ctx.newCDPSession(page);
        await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] });
      }
      await page.goto(baza + '/index.html');
      if (extra === 'fara-backdrop') {
        // Simulăm un browser fără backdrop-filter: blur-ul oprit peste tot + blocul de rezervă din sticla.css forțat
        await page.addStyleTag({ content: '*{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}' + blocRezerva() });
      }
      verificaLista(await citesteLista(page), nume);
      const fundal = await page.evaluate(() => getComputedStyle(document.querySelector('.joc')).backgroundColor);
      assert.notEqual(fundal, 'rgba(0, 0, 0, 0)', `${nume}: cardul are fundal`);
      const lat = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
      assert.ok(lat[0] <= lat[1], `${nume}: scroll orizontal`);
      if (extra === 'reduce-transparency') {
        const blur = await page.evaluate(() => getComputedStyle(document.querySelector('.joc')).backdropFilter);
        assert.equal(blur, 'none', 'reduce transparency: fără blur');
      }
      await page.screenshot({ path: path.join(POZE, `390-${nume.replace(/\s+/g, '-')}.png`), fullPage: true });
      rezultate.push(`${nume}: lista întreagă, carduri cu fundal`);
      await ctx.close();
    }

    console.log(rezultate.map((r) => 'ok  ' + r).join('\n'));
    console.log(`\nToate verificările trec. Capturi: ${POZE}`);
  } finally {
    await browser.close();
    s.close();
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });
