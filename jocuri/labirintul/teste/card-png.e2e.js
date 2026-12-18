// card-png.e2e.js: cardul „Scopul meu de economisire” din The Maze, verificat pe PNG-ul DESCĂRCAT (nu pe ecran).
// Ce verifică (sesiunea 2E):
//   - imaginea are 1080×1920;
//   - logo-ul e desenat jos, în stânga (până în 2E lipsea: card.js citea r[4] dintr-o listă cu 4 elemente);
//   - „sticla” desenată: fundalul are lumini difuze (nu e o singură culoare), panoul din mijloc e mai deschis
//     decât fundalul de lângă el, iar muchia lui de sus e luminoasă;
//   - cerneala și lavanda închisă (culorile textului) au cel puțin 4,5:1 pe cel mai închis pixel al panoului.
// Nu face parte din `node --test` (are nevoie de Playwright, care nu e în site).
// Rulare (PowerShell):
//   $env:PLAYWRIGHT="C:\cale\spre\node_modules\playwright"; node jocuri/labirintul/teste/card-png.e2e.js
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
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

(async () => {
  const s = await server();
  const baza = 'http://localhost:' + s.address().port;
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce', acceptDownloads: true });
    await page.goto(baza + '/jocuri/labirintul/index.html');
    await page.click('#buton-start');
    const N = await page.evaluate(() => INTREBARI.length);
    for (let k = 1; k <= N; k++) {
      await page.waitForFunction((k) => {
        const t = document.getElementById('intrebare-text');
        return t && INTREBARI[k - 1].text === t.innerHTML && document.querySelector('.usa:enabled');
      }, k, { timeout: 15000 });
      await page.click('.usa:enabled >> nth=0');
    }
    await page.waitForSelector('#rezultat:not([hidden])');
    await page.click('#scopuri-1 .scop >> nth=0');
    await page.fill('#cost', '900');
    await page.fill('#pe-saptamana', '45');

    // Descarcă și salvează PNG-ul, apoi îl citim înapoi pixel cu pixel
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#descarca')]);
    const fisier = path.join(os.tmpdir(), 'equi5-card-test.png');
    await dl.saveAs(fisier);
    const dataUrl = 'data:image/png;base64,' + fs.readFileSync(fisier).toString('base64');

    const r = await page.evaluate((src) => new Promise((ok) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
        const x = c.getContext('2d'); x.drawImage(img, 0, 0);
        const px = (a, b) => Array.from(x.getImageData(a, b, 1, 1).data.slice(0, 3));
        const lum = (p) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(p[0]) + 0.7152 * f(p[1]) + 0.0722 * f(p[2]); };
        // logo: pixeli de cerneală în colțul din stânga jos
        let logo = 0;
        const d = x.getImageData(130, img.height - 260, 240, 110).data;
        for (let i = 0; i < d.length; i += 4) if (d[i] < 90 && d[i + 1] < 90 && d[i + 2] < 110) logo++;
        // fundalul: o fâșie de 24 px pe marginea din stânga, de sus până jos
        const fundal = []; for (let y = 10; y < img.height; y += 40) fundal.push(lum(px(12, y)));
        // panoul: cel mai închis pixel „de fundal” pe o grilă. Peste 0,7 luminozitate: așa rămân doar pixelii de sticlă,
        // nu și marginile literelor sau liniile ramei (amestecate cu textul). Estimarea rămâne prudentă.
        let minPanou = 1; const panou = [];
        for (let y = 140; y < img.height - 140; y += 7) for (let a = 120; a < img.width - 120; a += 7) {
          const l = lum(px(a, y)); if (l > 0.7) { minPanou = Math.min(minPanou, l); panou.push(l); }
        }
        const medie = (v) => v.reduce((s, z) => s + z, 0) / v.length;
        // muchia de sus a panoului: cel mai luminos pixel de pe verticala din mijloc, între 40 și 140 px
        let muchie = 0; for (let y = 40; y < 140; y++) muchie = Math.max(muchie, lum(px(img.width / 2, y)));
        ok({ w: img.width, h: img.height, logo, fundalMin: Math.min(...fundal), fundalMax: Math.max(...fundal), fundalMedie: medie(fundal), panouMedie: medie(panou), minPanou, muchie });
      };
      img.src = src;
    }), dataUrl);

    const contrast = (l1, l2) => (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const lumHex = (h) => { const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };

    assert.equal(r.w, 1080); assert.equal(r.h, 1920);
    assert.ok(r.logo > 300, 'logo-ul trebuie să fie pe card (pixeli de cerneală găsiți: ' + r.logo + ')');
    assert.ok(r.fundalMax - r.fundalMin > 0.03, 'fundalul are lumini difuze, nu o singură culoare (' + r.fundalMin.toFixed(3) + '–' + r.fundalMax.toFixed(3) + ')');
    assert.ok(r.panouMedie > r.fundalMedie, 'panoul de sticlă e mai deschis decât fundalul');
    assert.ok(r.muchie > r.panouMedie, 'muchia de sus a panoului e luminoasă');
    const culori = await page.evaluate(() => ({ cerneala: Card._culori.CERNEALA, accent: Card._culori.LAVANDA }));
    for (const [nume, hex] of Object.entries(culori)) {
      const k = contrast(lumHex(hex), r.minPanou);
      assert.ok(k >= 4.5, `${nume} ${hex} pe panou: ${k.toFixed(2)}:1, sub 4,5:1`);
    }
    console.log('card-png: OK (logo ' + r.logo + ' px; cerneală ' + contrast(lumHex(culori.cerneala), r.minPanou).toFixed(1) + ':1, accent ' + contrast(lumHex(culori.accent), r.minPanou).toFixed(1) + ':1 pe panou)');
  } finally {
    await browser.close();
    s.close();
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
