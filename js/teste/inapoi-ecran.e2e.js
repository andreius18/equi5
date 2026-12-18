// inapoi-ecran.e2e.js: simularea pe ecran a butonului „Înapoi” în cele 3 jocuri, cu Playwright.
// Nu face parte din `node --test` (are nevoie de Playwright, care nu e în site).
// Rulare (PowerShell), cu Playwright instalat într-un folder separat:
//   $env:PLAYWRIGHT="C:\cale\spre\node_modules\playwright"; node js/teste/inapoi-ecran.e2e.js
// Pe fiecare ecran verifică: butonul se vede, are cel puțin 44 px, nu e acoperit și nu acoperă nimic din antet.
// Pe fiecare joc: un traseu înainte 2–3 pași, înapoi pas cu pas până pe primul ecran, apoi acasă.
// Plus: numărătoarea anonimă din localStorage nu crește a doua oară când te întorci și răspunzi iar.
// Logo-ul Equi5 (linkul [data-acasa]): pe primul ecran direct acasă; în joc „Ieși din joc?” → Rămân / Ieși.
// La fiecare ieșire cu „Înapoi” (3D): pagina principală știe din ce joc vii (data-revenire) și cardul lui e în ecran.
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

const raport = []; // [latime, joc, ecran, ok, poziție]
const traseu = []; // ce s-a întâmplat la fiecare „Înapoi”, pentru raport

async function verificaButon(page, joc, ecran, latime) {
  const r = await page.evaluate(() => {
    const a = document.querySelector('a.inapoi');
    const b = a.getBoundingClientRect();
    const sus = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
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
      deasupra: sus === a || a.contains(sus), suprapuse, iesite
    };
  });
  const ok = r.text === 'Înapoi' && r.h >= 44 && r.vizibil && r.deasupra && !r.suprapuse.length && !r.iesite.length;
  raport.push([latime, joc, ecran, ok, Math.round(r.left) + ',' + Math.round(r.top) + ' ' + Math.round(r.w) + '×' + Math.round(r.h)]);
  await page.screenshot({ path: path.join(POZE, `${latime}-${joc}-${ecran}.png`.replace(/[^\w.-]+/g, '_')) });
  assert.ok(ok, `${latime} ${joc} / ${ecran}: ${JSON.stringify(r)}`);
}

const dialogDeschis = (page) => page.evaluate(() => !!document.querySelector('dialog.inapoi-dialog[open]'));
const textDialog = (page) => page.evaluate(() => document.querySelector('dialog.inapoi-dialog[open]').textContent);
const focusPe = (page) => page.evaluate(() => document.activeElement.id || document.activeElement.textContent.trim());
const citesteLS = (page, cheie) => page.evaluate((k) => localStorage.getItem(k), cheie);

// Un „Înapoi” care trebuie să fie pas în joc: fără confirmare, rămânem pe pagină
async function pasInapoi(page, joc, latime, eticheta) {
  const url = page.url();
  await page.click('a.inapoi');
  assert.equal(await dialogDeschis(page), false, `${joc}: „Înapoi” spre ${eticheta} nu cere confirmare`);
  assert.equal(page.url(), url, `${joc}: „Înapoi” spre ${eticheta} rămâne în joc`);
  traseu.push(`${latime} ${joc}: Înapoi → ${eticheta}`);
}
// Revenirea (3D): pagina principală știe din ce joc vii (sessionStorage, citit și șters în <head>) și îl aduce în față.
// Aici, fără placă video, sunt cardurile: cardul jocului e în ecran. Caruselul și trecerea inversă: acasa-carusel.e2e.js.
async function verificaRevenire(page, forma, joc) {
  await page.waitForLoadState('load');
  const r = await page.evaluate(() => {
    const h = document.documentElement;
    const c = document.getElementById('joc-' + h.dataset.revenire);
    const b = c && c.getBoundingClientRect();
    return { revenire: h.dataset.revenire, intro: h.dataset.intro, inEcran: !!b && b.top < innerHeight && b.bottom > 0,
      ramas: sessionStorage.getItem('equi5-revenire') };
  });
  assert.equal(r.revenire, forma, `${joc}: pagina principală știe din ce joc vii`);
  assert.equal(r.intro, 'fara', `${joc}: fără intro la revenire (aici fără placă video)`);
  assert.ok(r.inEcran, `${joc}: cardul jocului din care vii e în ecran`);
  assert.equal(r.ramas, null, `${joc}: cheia se șterge după citire (o reîncărcare arată pagina obișnuită)`);
}
const formaJoc = (page) => page.evaluate(() => document.documentElement.dataset.joc);

async function iesiDirect(page, baza, joc, latime) {
  const forma = await formaJoc(page);
  await page.click('a.inapoi');
  await page.waitForURL(baza + '/index.html');
  assert.equal(new URL(page.url()).search, '');
  await verificaRevenire(page, forma, joc);
  if (joc) traseu.push(`${latime} ${joc}: Înapoi → acasă (fără confirmare)`);
}
async function iesiCuConfirmare(page, baza, joc, latime) {
  await page.click('a.inapoi');
  assert.equal(await dialogDeschis(page), true, 'confirmarea apare');
  assert.match(await textDialog(page), /Ieși din joc\?/);
  await page.screenshot({ path: path.join(POZE, `${latime}-${joc}-confirmare.png`) });
  assert.equal(await focusPe(page), 'Rămân');
  await page.click('[data-inapoi-raman]');
  assert.equal(await dialogDeschis(page), false, '„Rămân” închide confirmarea');
  assert.match(page.url(), /jocuri/);
  const forma = await formaJoc(page);
  await page.click('a.inapoi');
  await page.click('[data-inapoi-iesi]');
  await page.waitForURL(baza + '/index.html');
  assert.equal(new URL(page.url()).search, '', 'fără parametri');
  await verificaRevenire(page, forma, joc);
  traseu.push(`${latime} ${joc}: Înapoi → „Ieși din joc?” → acasă`);
}

// ---------- Banking ----------
async function banking(page, baza, latime) {
  const J = 'banking';
  const CHEIE = 'equi5-banking-masurare';
  const stare = () => page.evaluate(() => ({
    ecran: ['ecran-intrebare', 'ecran-scop', 'ecran-luna', 'ecran-final'].filter((id) => !document.getElementById(id).hidden)[0],
    luna: document.getElementById('antet-luna').textContent,
    pusculita: document.getElementById('antet-pusculita').textContent,
    total: document.getElementById('antet-total').textContent,
    breaking: !document.getElementById('breaking').hidden
  }));
  await page.goto(baza + '/jocuri/bursa/index.html');
  const zero = await stare();
  await page.goto(baza + '/jocuri/bursa/index.html?prezentare');
  await verificaButon(page, J, 'intrebare', latime);
  await iesiDirect(page, baza, J, latime);

  // Traseu scurt: întrebare → scop → luna 1 → luna 2, apoi înapoi până pe întrebare, apoi acasă
  await page.goto(baza + '/jocuri/bursa/index.html?prezentare');
  const ls0 = JSON.parse(await citesteLS(page, CHEIE) || '{"start":{},"final":{}}');
  await page.click('#raspunsuri-start [data-raspuns] >> nth=0');
  const raspuns0 = await page.getAttribute('#raspunsuri-start [data-raspuns] >> nth=0', 'data-raspuns');
  await verificaButon(page, J, 'scop', latime);
  const ls1 = await citesteLS(page, CHEIE);
  assert.equal(JSON.parse(ls1).start[raspuns0], (ls0.start[raspuns0] || 0) + 1, 'primul răspuns se numără');
  await pasInapoi(page, J, latime, 'întrebarea de start');
  assert.equal((await stare()).ecran, 'ecran-intrebare');
  assert.equal(await focusPe(page), 'titlu-intrebare', 'focusul pe titlu');
  await page.click('#raspunsuri-start [data-raspuns] >> nth=1');
  assert.equal(await citesteLS(page, CHEIE), ls1, 'al doilea răspuns (după „Înapoi”) nu se mai numără');
  await page.click('#scopuri [data-scop]');
  await verificaButon(page, J, 'luna-1', latime);
  const luna1 = await stare();
  await page.fill('#suma-depozit', '100');
  await page.click('[data-act="pune"][data-id="depozit"]');
  const luna1Pus = await stare();
  assert.notEqual(luna1Pus.pusculita, luna1.pusculita);
  await page.click('#luna-urmatoare');
  assert.equal((await stare()).luna, '2 din 12');
  // tastatura: Enter pe „Înapoi” = pas înapoi
  await page.focus('a.inapoi');
  await page.keyboard.press('Enter');
  assert.deepEqual(await stare(), luna1Pus, 'luna 1, cum ai lăsat-o (cu cei 100 de lei în Depozit)');
  assert.equal(await focusPe(page), 'titlu-luna');
  traseu.push(`${latime} ${J}: Înapoi (Enter) → luna 1, cu ce pusesei în ea`);
  await pasInapoi(page, J, latime, 'scopul');
  assert.equal((await stare()).ecran, 'ecran-scop');
  assert.equal(await focusPe(page), 'titlu-scop');
  await pasInapoi(page, J, latime, 'întrebarea de start');
  assert.deepEqual(await stare(), zero);
  await iesiDirect(page, baza, J, latime);
  assert.equal(await citesteLS(page, CHEIE), ls1, 'măsurătorile rămân');

  // Un an întreg, apoi înapoi de la final până la întrebare
  await page.goto(baza + '/jocuri/bursa/index.html?prezentare');
  await page.click('#raspunsuri-start [data-raspuns]');
  await page.click('#scopuri [data-scop]');
  await page.fill('#suma-depozit', '100');
  await page.click('[data-act="pune"][data-id="depozit"]');
  const luni = {}; // luna → ce arăta antetul când ai apăsat „Luna următoare”
  let vazutBreaking = false, vazutAvertizare = false;
  for (let i = 0; i < 13 && await page.isVisible('#ecran-luna'); i++) {
    if (await page.isVisible('#breaking')) {
      if (!vazutBreaking) {
        await verificaButon(page, J, 'breaking', latime);
        // logo peste BREAKING: confirmarea apare deasupra; Escape o închide doar pe ea
        await page.click('a.marca');
        assert.equal(await dialogDeschis(page), true, 'logo peste BREAKING: confirmare');
        await page.keyboard.press('Escape');
        assert.equal(await dialogDeschis(page), false);
        assert.equal(await page.isVisible('#breaking'), true, 'Escape nu închide și BREAKING-ul');
        const inainte = await page.textContent('#titlu-luna');
        await pasInapoi(page, J, latime, 'închide BREAKING');
        assert.equal(await page.isVisible('#breaking'), false, '„Înapoi” închide BREAKING-ul');
        assert.equal(await page.textContent('#titlu-luna'), inainte, 'și rămâne în aceeași lună');
        vazutBreaking = true;
      } else await page.click('#breaking-ok');
    }
    if (!vazutAvertizare && await page.isVisible('#zona-deschide')) {
      await page.click('#zona-deschide');
      await verificaButon(page, J, 'avertizare-zona-de-risc', latime);
      await pasInapoi(page, J, latime, 'închide avertizarea Zonei de risc');
      assert.equal(await page.isVisible('#avertizare'), false);
      vazutAvertizare = true;
    }
    const st = await stare();
    luni[st.luna] = st;
    await page.click('#luna-urmatoare');
  }
  assert.ok(vazutBreaking && vazutAvertizare, 'BREAKING și avertizarea au apărut');
  await page.waitForSelector('#ecran-final:not([hidden])');
  await verificaButon(page, J, 'final', latime);
  await page.click('#raspunsuri-final [data-raspuns] >> nth=0');
  const lsFinal = await citesteLS(page, CHEIE);
  // final → luna 12 → din nou finalul: răspunsul rămâne, nu se numără iar
  await pasInapoi(page, J, latime, 'luna 12');
  assert.deepEqual(await stare(), luni['12 din 12']);
  await page.click('#luna-urmatoare');
  assert.equal((await stare()).ecran, 'ecran-final');
  assert.deepEqual(await page.$$eval('#raspunsuri-final button', (bs) => bs.map((b) => [b.disabled, b.getAttribute('aria-pressed')])).then((x) => x[0]), [true, 'true']);
  assert.equal(await page.isVisible('#multumim'), true);
  assert.equal(await citesteLS(page, CHEIE), lsFinal, 'răspunsul final nu se numără a doua oară');
  // înapoi lună cu lună: fiecare lună arată exact ce aveai când ai plecat din ea, fără BREAKING
  for (let l = 12; l >= 1; l--) {
    await page.click('a.inapoi');
    assert.equal(await dialogDeschis(page), false);
    assert.deepEqual(await stare(), luni[l + ' din 12'], 'luna ' + l);
  }
  traseu.push(`${latime} ${J}: Înapoi × 12 → final, luna 12 … luna 1 (fiecare cum o lăsaseși, BREAKING nu mai apare)`);
  await pasInapoi(page, J, latime, 'scopul');
  await pasInapoi(page, J, latime, 'întrebarea de start');
  await iesiDirect(page, baza, J, latime);
  assert.equal(await citesteLS(page, CHEIE), lsFinal, 'măsurătorile rămân după ieșire');
  // reintrare: de la zero
  await page.goto(baza + '/jocuri/bursa/index.html');
  assert.deepEqual(await stare(), zero);
  await iesiDirect(page, baza);
}

// ---------- Familia ----------
async function familia(page, baza, latime) {
  const J = 'familia';
  const faza = () => page.evaluate(() => (document.body.className.match(/faza-(\S+)/) || [])[1]);
  await page.goto(baza + '/jocuri/familia/index.html');
  await verificaButon(page, J, 'lista', latime);
  await iesiDirect(page, baza, J, latime);

  // Traseu: listă → magazin → casă, apoi înapoi: rafturi → listă → acasă
  await page.goto(baza + '/jocuri/familia/index.html');
  await page.click('#raft-lista [data-act="plus"]');
  await page.click('#raft-lista [data-act="plus"] >> nth=3');
  await page.click('#intra-magazin');
  await verificaButon(page, J, 'magazin', latime);
  assert.equal(await page.evaluate(() => Cos.ceasPornit()), true, 'timerul merge în magazin');
  if (latime < 700) {
    await page.click('#cos-comutator');
    await verificaButon(page, J, 'magazin-cos-deschis', latime);
    await pasInapoi(page, J, latime, 'închide foaia coșului');
    assert.equal(await page.evaluate(() => document.body.classList.contains('cos-deschis')), false);
    assert.equal(await faza(), 'magazin');
  }
  // doar produsul lui Matei în coș: înapoi la listă fără întrebare; ceasul se oprește, lista rămâne
  await pasInapoi(page, J, latime, 'lista (coș fără produsele tale)');
  assert.deepEqual(await page.evaluate(() => [document.body.className.includes('faza-lista'), Cos.ceasPornit(), Cos.stare(), Object.keys(Cos.lista()).length]),
    [true, false, null, 2]);
  assert.equal(await focusPe(page), 'titlu-lista');
  // reintrare: ceas nou, de la 3 minute
  await page.click('#intra-magazin');
  assert.match(await page.textContent('#ceas'), /(3:00|2:59)/, 'ceasul pornește curat');
  assert.equal(await page.evaluate(() => Cos.ceasPornit()), true);
  await page.click('#raft-magazin [data-act="plus"]');
  await page.click('a.inapoi');
  assert.equal(await dialogDeschis(page), true, 'cu produse în coș: întâi întreabă');
  assert.match(await textDialog(page), /Pierzi coșul/);
  assert.equal(await focusPe(page), 'Rămân în magazin');
  await page.click('[data-inapoi-raman]');
  assert.equal(await faza(), 'magazin');
  await page.click('[data-rol="actiune-faza"]:visible');
  await verificaButon(page, J, 'casa', latime);
  await pasInapoi(page, J, latime, 'rafturi (de la casă)');
  assert.equal(await faza(), 'magazin');
  assert.equal(await page.evaluate(() => Cos.ceasPornit()), true, 'pe raft ceasul merge iar');
  await page.click('a.inapoi');
  assert.match(await textDialog(page), /Pierzi coșul/);
  await page.click('[data-inapoi-iesi]');
  assert.deepEqual(await page.evaluate(() => [document.body.className.includes('faza-lista'), Cos.ceasPornit(), Cos.stare()]), [true, false, null]);
  traseu.push(`${latime} ${J}: Înapoi → „Pierzi coșul” → lista`);
  await iesiCuConfirmare(page, baza, J, latime); // lista are produse: „Ieși din joc?”

  // ieșirea din magazin (cu navigarea oprită o clipă) oprește ceasul
  await page.goto(baza + '/jocuri/familia/index.html');
  await page.click('#intra-magazin');
  await page.evaluate(() => { window.__adresa = null; Equi5Inapoi.navigheaza = (a) => { window.__adresa = a; }; Equi5Inapoi.iesi(); });
  assert.deepEqual(await page.evaluate(() => [Cos.ceasPornit(), window.__adresa]), [false, '../../index.html']);
  await page.goto(baza + '/index.html');

  // un joc întreg, fără timer: după plată, în săptămâni și la final rămâne „Ieși din joc?”
  await page.goto(baza + '/jocuri/familia/index.html');
  await page.click('#fara-timer');
  await page.click('#raft-lista [data-act="plus"]');
  await page.click('#intra-magazin');
  await page.click('[data-rol="actiune-faza"]:visible');
  await page.click('[data-rol="actiune-faza"]:visible');
  await page.waitForSelector('#platit:not([hidden])');
  await verificaButon(page, J, 'platit', latime);
  await page.click('a.inapoi');
  assert.match(await textDialog(page), /Ieși din joc\?/, 'după plată nu mai e pas înapoi');
  await page.click('[data-inapoi-raman]');
  await page.click('#porneste-luna');
  for (let s = 1; s <= 4; s++) {
    if (await page.isVisible('#cont-mai-departe')) await page.click('#cont-mai-departe');
    else await page.click('[data-pune="nimic"]');
    await verificaButon(page, J, 'saptamana-' + s, latime);
    if (s === 1) {
      await page.click('a.inapoi');
      assert.match(await textDialog(page), /Ieși din joc\?/, 'în săptămâni nu e pas înapoi');
      await page.click('[data-inapoi-raman]');
    }
    for (const b of await page.$$('[data-act="revine"][data-vrea="nu"]')) if (await b.isVisible()) await b.click();
    const sit = await page.$$eval('[data-act="alege"]:not(:disabled)', (bs) => [...new Set(bs.map((b) => b.dataset.sit))]);
    for (const id of sit) await page.click(`[data-act="alege"][data-sit="${id}"]:not([data-var="amana"])`);
    await page.click('#saptamana-urmatoare');
  }
  await page.waitForSelector('#pas-final:not([hidden])');
  await verificaButon(page, J, 'final', latime);
  await iesiCuConfirmare(page, baza, J, latime);
  await page.goto(baza + '/jocuri/familia/index.html');
  const z = await page.evaluate(() => ({
    lista: !document.getElementById('pas-lista').hidden,
    faraTimer: document.getElementById('fara-timer').getAttribute('aria-pressed'),
    ceas: Cos.ceasPornit(), stare: Cos.stare(), lista0: Object.keys(Cos.lista()).length
  }));
  assert.deepEqual(z, { lista: true, faraTimer: 'false', ceas: false, stare: null, lista0: 0 });
}

// ---------- Labirintul ----------
async function labirintul(page, baza, latime) {
  const J = 'labirintul';
  const CHEIE = 'equi5-labirint-numere';
  const numere = async () => JSON.parse(await citesteLS(page, CHEIE) || '{"inceput":0,"terminat":0,"scopDa":0,"scopNu":0}');
  const pe = () => page.evaluate(() => {
    const t = document.getElementById('intrebare-text');
    return {
      start: !!document.getElementById('buton-start'),
      rezultat: !document.getElementById('rezultat').hidden,
      intrebare: t ? INTREBARI.findIndex((q) => q.text === t.innerHTML) + 1 : 0,
      facute: document.querySelectorAll('#progres li.facut').length,
      zona: document.getElementById('zona-nume').textContent
    };
  });
  const usa = async (k) => { await page.waitForSelector('.usa:enabled'); await page.click(`.usa:enabled >> nth=${k}`); };
  const asteaptaIntrebarea = (n) => page.waitForFunction((n) => {
    const t = document.getElementById('intrebare-text');
    return t && INTREBARI[n - 1].text === t.innerHTML && document.querySelector('.usa:enabled');
  }, n, { timeout: 15000 });

  await page.goto(baza + '/jocuri/labirintul/index.html');
  await verificaButon(page, J, 'start', latime);
  await iesiDirect(page, baza, J, latime);

  // Traseu: start → întrebarea 1 → 2 → 3, apoi înapoi: 2 → 1 → start → acasă
  await page.goto(baza + '/jocuri/labirintul/index.html');
  const n0 = await numere();
  await page.click('#buton-start');
  await page.waitForSelector('.replica, .usa');
  await verificaButon(page, J, 'replica', latime);
  await asteaptaIntrebarea(1);
  await verificaButon(page, J, 'intrebare', latime);
  assert.equal((await numere()).inceput, n0.inceput + 1);
  await pasInapoi(page, J, latime, 'ecranul de start (de pe întrebarea 1)');
  assert.equal((await pe()).start, true);
  assert.equal(await focusPe(page), 'buton-start');
  await page.click('#buton-start');
  assert.equal((await numere()).inceput, n0.inceput + 1, '„Începe” a doua oară (după „Înapoi”) nu se mai numără');
  await asteaptaIntrebarea(1); await usa(0);
  await asteaptaIntrebarea(2); await usa(1);
  await asteaptaIntrebarea(3);
  await pasInapoi(page, J, latime, 'întrebarea 2');
  assert.deepEqual(await pe(), await page.evaluate(() => ({ start: false, rezultat: false, intrebare: 2, facute: 1, zona: ZONE[1].nume })));
  assert.equal(await focusPe(page), 'intrebare-text');
  await pasInapoi(page, J, latime, 'întrebarea 1');
  assert.deepEqual(await pe(), await page.evaluate(() => ({ start: false, rezultat: false, intrebare: 1, facute: 0, zona: ZONE[0].nume })));
  await verificaButon(page, J, 'intrebare-1-dupa-inapoi', latime);
  await pasInapoi(page, J, latime, 'ecranul de start');
  await iesiDirect(page, baza, J, latime);

  // Ușa în mers (cu animații): „Înapoi” oprește mersul și te lasă pe aceeași întrebare
  await page.goto(baza + '/jocuri/labirintul/index.html');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.click('#buton-start');
  await asteaptaIntrebarea(1);
  await page.click('.usa >> nth=2');
  assert.equal(await page.evaluate(() => !!document.querySelector('.usa.aleasa')), true, 'ușa e în mers');
  await pasInapoi(page, J, latime, 'aceeași întrebare (ușa era în mers)');
  await page.waitForTimeout(3500); // cât ar fi durat mersul + gravarea + replica
  assert.deepEqual(await pe(), await page.evaluate(() => ({ start: false, rezultat: false, intrebare: 1, facute: 0, zona: ZONE[0].nume })));
  assert.equal(await page.locator('.usa:enabled').count(), 4, 'ușile se pot alege din nou');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await pasInapoi(page, J, latime, 'ecranul de start');
  await iesiDirect(page, baza);

  // Un joc întreg: rezultat → ultima întrebare → iar rezultat (fără să numărăm de două ori)
  await page.goto(baza + '/jocuri/labirintul/index.html');
  await page.click('#buton-start');
  const N = await page.evaluate(() => INTREBARI.length);
  for (let k = 1; k <= N; k++) { await asteaptaIntrebarea(k); await usa(0); }
  await page.waitForSelector('#rezultat:not([hidden])');
  await verificaButon(page, J, 'rezultat', latime);
  await page.fill('#scop-liber', 'Bicicletă');
  await page.fill('#cost', '900');
  await page.fill('#pe-saptamana', '45');
  await page.click('#scop-da');
  const n1 = await numere();
  await pasInapoi(page, J, latime, 'ultima întrebare (de pe rezultat)');
  assert.deepEqual(await pe(), await page.evaluate((N) => ({ start: false, rezultat: false, intrebare: N, facute: N - 1, zona: ZONE[N - 1].nume }), N));
  await usa(3); // altă ușă
  await page.waitForSelector('#rezultat:not([hidden])');
  assert.deepEqual(await numere(), n1, 'terminat, profilul și „Da” nu se numără a doua oară');
  assert.equal(await page.isDisabled('#scop-da'), true, 'răspunsul de la „Ți-ai ales un scop?” rămâne');
  assert.deepEqual([await page.inputValue('#scop-liber'), await page.inputValue('#cost'), await page.inputValue('#pe-saptamana')],
    ['Bicicletă', '900', '45'], 'ce ai scris pe card rămâne după „Înapoi”');
  assert.equal(await page.isVisible('#card-plin'), true, 'cardul e completat');
  for (let k = N; k >= 1; k--) {
    await page.click('a.inapoi');
    assert.equal((await pe()).intrebare, k, 'întrebarea ' + k);
  }
  traseu.push(`${latime} ${J}: Înapoi × ${N} → rezultat, întrebarea ${N} … întrebarea 1`);
  await pasInapoi(page, J, latime, 'ecranul de start');
  await iesiDirect(page, baza, J, latime);
  assert.deepEqual(await numere(), n1, 'numerele rămân');
  await page.goto(baza + '/jocuri/labirintul/index.html');
  const z = await pe();
  assert.deepEqual(z, { start: true, rezultat: false, intrebare: 0, facute: 0, zona: 'The Maze' });
  await iesiDirect(page, baza);
}

// ---------- Logo-ul Equi5, în toate cele 3 jocuri ----------
// stare(): o poză a jocului (ecran, sume, ce e scris) care trebuie să rămână identică după „Rămân”
const JOCURI_LOGO = {
  banking: {
    adresa: '/jocuri/bursa/index.html?prezentare',
    primulEcran: () => document.getElementById('ecran-intrebare').hidden === false,
    inJoc: async (page) => {
      await page.click('#raspunsuri-start [data-raspuns]');
      await page.click('#scopuri [data-scop]');
      await page.fill('#suma-depozit', '100');
      await page.click('[data-act="pune"][data-id="depozit"]');
      await page.click('#luna-urmatoare');
      if (await page.isVisible('#breaking')) await page.click('#breaking-ok');
      await page.fill('#suma-depozit', '234'); // ceva scris, netrimis
    },
    stare: () => ({
      ecran: [...document.querySelectorAll('main.ecran')].filter((m) => !m.hidden).map((m) => m.id).join(),
      antet: document.querySelector('.sume-antet').textContent, camp: document.getElementById('suma-depozit').value,
      depozit: document.getElementById('tip-depozit').textContent
    })
  },
  familia: {
    adresa: '/jocuri/familia/index.html',
    primulEcran: () => document.body.classList.contains('faza-lista') && !Object.values(Cos.lista()).some((n) => n > 0),
    inJoc: async (page) => {
      await page.click('#raft-lista [data-act="plus"]');
      await page.click('#intra-magazin');
      await page.click('#raft-magazin [data-act="plus"] >> nth=2');
    },
    stare: () => ({ faza: document.body.className, cos: JSON.stringify(Cos.stare().cos), lista: JSON.stringify(Cos.lista()), ceas: Cos.ceasPornit() })
  },
  labirintul: {
    adresa: '/jocuri/labirintul/index.html',
    primulEcran: () => !!document.getElementById('buton-start'),
    inJoc: async (page) => {
      await page.click('#buton-start');
      for (let k = 0; k < 2; k++) { await page.waitForSelector('.usa:enabled'); await page.click('.usa:enabled >> nth=' + k); }
      await page.waitForSelector('.usa:enabled');
    },
    stare: () => ({
      intrebare: document.getElementById('intrebare-text').innerHTML, facute: document.querySelectorAll('#progres li.facut').length,
      zona: document.getElementById('zona-nume').textContent, dara: document.querySelector('.dara').getAttribute('points')
    })
  }
};

async function logo(page, baza, latime) {
  for (const [J, g] of Object.entries(JOCURI_LOGO)) {
    // iconița din tab se încarcă (calea corectă)
    await page.goto(baza + g.adresa);
    const icon = await page.evaluate(() => document.querySelector('link[rel="icon"]').href);
    assert.equal((await page.request.get(icon)).status(), 200, J + ': iconița din tab există');
    // logo: link real, aceeași imagine, etichetă pentru cititoare de ecran
    assert.deepEqual(await page.evaluate(() => { const a = document.querySelector('a.marca'); return [a.getAttribute('href'), a.hasAttribute('data-acasa'), a.getAttribute('aria-label'), a.querySelector('img').alt]; }),
      ['../../index.html', true, 'Equi5, pagina principală', 'Equi5']);
    // focus la tastatură: din „Înapoi”, Tab ajunge pe logo, care are contur vizibil
    await page.focus('a.inapoi');
    await page.keyboard.press('Tab');
    assert.deepEqual(await page.evaluate(() => { const a = document.activeElement; const c = getComputedStyle(a); return [a.className, a.matches(':focus-visible'), c.outlineStyle, c.outlineWidth, c.cursor]; }),
      ['marca', true, 'solid', '2px', 'pointer'], J + ': focus vizibil pe logo');
    await page.screenshot({ path: path.join(POZE, `${latime}-${J}-logo-focus.png`), clip: { x: 0, y: 0, width: Math.min(latime, 480), height: 80 } });

    // primul ecran: direct acasă
    assert.equal(await page.evaluate(g.primulEcran), true);
    await page.click('a.marca');
    await page.waitForURL(baza + '/index.html');
    traseu.push(`${latime} ${J}: logo pe primul ecran → acasă (fără confirmare)`);

    // în mijlocul jocului: confirmare; „Rămân” lasă jocul neatins
    await page.goto(baza + g.adresa);
    await g.inJoc(page);
    const inainte = await page.evaluate(g.stare);
    await page.click('a.marca');
    assert.equal(await dialogDeschis(page), true, J + ': logo în joc → confirmare');
    assert.match(await textDialog(page), /Ieși din joc\?\s*Pierzi tot progresul\./);
    assert.equal(await focusPe(page), 'Rămân');
    await page.screenshot({ path: path.join(POZE, `${latime}-${J}-logo-confirmare.png`) });
    await page.click('[data-inapoi-raman]');
    assert.equal(await dialogDeschis(page), false);
    assert.deepEqual(await page.evaluate(g.stare), inainte, J + ': „Rămân” → același ecran, jocul intact');
    // Escape: închide doar confirmarea
    await page.click('a.marca');
    await page.keyboard.press('Escape');
    assert.equal(await dialogDeschis(page), false);
    assert.deepEqual(await page.evaluate(g.stare), inainte, J + ': Escape → jocul intact');
    // logo + „Înapoi” apăsate repede (în același moment): un singur dialog, niciun pas înapoi
    await page.evaluate(() => { document.querySelector('a.marca').click(); document.querySelector('a.inapoi').click(); document.querySelector('a.marca').click(); });
    assert.equal(await page.evaluate(() => document.querySelectorAll('dialog[open]').length), 1, J + ': un singur dialog');
    await page.click('[data-inapoi-raman]');
    assert.deepEqual(await page.evaluate(g.stare), inainte, J + ': logo + Înapoi repede → niciun pas înapoi');
    // Ctrl+clic: browserul (tab nou), jocul nu cere nimic
    const [tabNou] = await Promise.all([page.context().waitForEvent('page'), page.click('a.marca', { modifiers: [process.platform === 'darwin' ? 'Meta' : 'Control'] })]);
    await tabNou.close();
    assert.equal(await dialogDeschis(page), false, J + ': Ctrl+clic nu deschide confirmarea');
    // „Ieși”: acasă, iar la reintrare jocul e de la zero
    await page.click('a.marca');
    await page.click('[data-inapoi-iesi]');
    await page.waitForURL(baza + '/index.html');
    await page.goto(baza + g.adresa);
    assert.equal(await page.evaluate(g.primulEcran), true, J + ': reintrare de la zero');
    traseu.push(`${latime} ${J}: logo în joc → „Ieși din joc?” → Rămân (intact) / Escape / Ieși → acasă → reintrare de la zero`);
  }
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
      for (const joc of [banking, familia, labirintul, logo]) await joc(page, baza, w);
      assert.deepEqual(erori, [], 'fără erori JavaScript');
      await ctx.close();
    }
  } catch (e) { esec = e; }
  await browser.close();
  s.close();
  for (const r of raport) console.log(`${r[3] ? 'ok ' : 'NU '} ${r[0]}  ${r[1].padEnd(10)} ${r[2].padEnd(26)} ${r[4]}`);
  console.log('\nTraseele:');
  for (const t of traseu) console.log('  ' + t);
  console.log('Poze: ' + POZE);
  if (esec) { console.error(esec.stack || esec.message); process.exit(1); }
  console.log('Toate verificările au trecut.');
})();
