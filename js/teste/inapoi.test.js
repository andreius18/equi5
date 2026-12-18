// inapoi.test.js: testele butonului „Înapoi” (js/inapoi.js). Rulează cu: node --test js/teste/
// Folosim o pagină falsă, foarte mică: doar ce atinge inapoi.js (clicuri, dialogul, adresa).
const test = require('node:test');
const assert = require('node:assert/strict');
const { creeaza } = require('../inapoi.js');

// localStorage fals, cu măsurătorile echipei deja salvate
function stocare(initial) {
  const date = Object.assign({}, initial);
  return {
    getItem: (k) => (k in date ? date[k] : null),
    setItem: (k, v) => { date[k] = String(v); },
    removeItem: (k) => { delete date[k]; },
    clear: () => { Object.keys(date).forEach((k) => delete date[k]); },
    date
  };
}

function pagina(href) {
  const ascultatori = { doc: {}, win: {} };
  const butoane = {};
  const dialog = {
    open: false, innerHTML: '', className: '', atribute: {}, ascultatori: {},
    setAttribute(k, v) { this.atribute[k] = v; },
    addEventListener(t, f) { this.ascultatori[t] = f; },
    showModal() { this.open = true; },
    close() { this.open = false; },
    querySelector(sel) { return butoane[sel] || (butoane[sel] = { focusat: false, focus() { this.focusat = true; } }); }
  };
  const link = { getAttribute: () => href };
  const doc = {
    documentElement: { getAttribute: (k) => (k === 'data-joc' ? 'bursa' : null) },
    body: { appendChild() {} },
    createElement: () => dialog,
    querySelector: (sel) => (sel === '[data-inapoi]' ? link : null),
    addEventListener: (t, f) => { ascultatori.doc[t] = f; }
  };
  const win = {
    reincarcat: 0,
    location: { href: 'http://x/jocuri/bursa/index.html?prezentare', reload() { win.reincarcat++; } },
    addEventListener: (t, f) => { ascultatori.win[t] = f; }
  };
  const api = creeaza(doc, win);
  const adrese = [];
  api.navigheaza = (a) => adrese.push(a);
  const eveniment = (potriviri, extra) => Object.assign({
    oprit: false,
    // closest('[data-inapoi], [data-acasa]'): primul selector din listă pe care îl „are” elementul apăsat
    target: { closest: (sel) => {
      const gasit = sel.split(',').map((x) => x.trim()).filter((x) => potriviri.indexOf(x) >= 0)[0];
      return gasit ? { hasAttribute: (atr) => gasit === '[' + atr + ']' } : null;
    } },
    preventDefault() { this.oprit = true; },
    stopPropagation() {}
  }, extra || {});
  return {
    api, dialog, adrese, win,
    apasaInapoi: (extra) => { const e = eveniment(['[data-inapoi]'], extra); ascultatori.doc.click(e); return e; },
    apasaLogo: (extra) => { const e = eveniment(['[data-acasa]'], extra); ascultatori.doc.click(e); return e; },
    apasaIesi: () => dialog.ascultatori.click(eveniment(['[data-inapoi-iesi]'])),
    apasaRaman: () => dialog.ascultatori.click(eveniment(['[data-inapoi-raman]'])),
    revineDinCache: () => ascultatori.win.pageshow({ persisted: true })
  };
}

test('pe primul ecran, fără progres: iese direct, fără confirmare', () => {
  const p = pagina('../../index.html');
  p.api.porneste({ areProgres: () => false });
  const e = p.apasaInapoi();
  assert.equal(e.oprit, true);
  assert.equal(p.dialog.open, false);
  assert.deepEqual(p.adrese, ['../../index.html']);
});

test('cu progres: întâi întreabă; „Rămân” nu iese, „Ieși” iese', () => {
  const p = pagina('../../index.html');
  let oprit = 0;
  p.api.porneste({ areProgres: () => true, laIesire: () => { oprit++; } });
  p.apasaInapoi();
  assert.equal(p.dialog.open, true);
  assert.match(p.dialog.innerHTML, /Ieși din joc\?/);
  assert.match(p.dialog.innerHTML, /Pierzi tot progresul\./);
  assert.equal(p.dialog.querySelector('[data-inapoi-raman]').focusat, true, 'focusul începe pe „Rămân”');
  p.apasaRaman();
  assert.equal(p.dialog.open, false);
  assert.deepEqual(p.adrese, []);
  assert.equal(oprit, 0);
  p.apasaInapoi();
  p.apasaIesi();
  assert.equal(p.dialog.open, false);
  assert.equal(oprit, 1, 'laIesire oprește timerele jocului');
  assert.deepEqual(p.adrese, ['../../index.html']);
});

test('timerul jocului se oprește la ieșire (ca în Familia)', () => {
  const p = pagina('../../index.html');
  const id = setInterval(() => {}, 250);
  let ticaie = id;
  p.api.porneste({ areProgres: () => true, laIesire: () => { clearInterval(ticaie); ticaie = null; } });
  p.apasaInapoi();
  p.apasaIesi();
  assert.equal(ticaie, null);
  clearInterval(id); // ca testul să se termine chiar dacă ceva a mers prost
});

test('ieșirea duce la pagina principală fără ?prezentare, ?echipa sau #', () => {
  const p = pagina('../../index.html?prezentare#x');
  p.apasaInapoi();
  assert.deepEqual(p.adrese, ['../../index.html']);
});

test('măsurătorile anonime din localStorage rămân după ieșire', () => {
  const ls = stocare({
    'equi5-banking-masurare': '{"start":{"a":2},"final":{}}',
    'equi5-labirint-numere': '{"inceput":3,"terminat":1}'
  });
  globalThis.localStorage = ls;
  const inainte = JSON.stringify(ls.date);
  const p = pagina('../../index.html');
  p.api.porneste({ areProgres: () => true });
  p.apasaInapoi();
  p.apasaIesi();
  assert.equal(JSON.stringify(ls.date), inainte);
  delete globalThis.localStorage;
});

test('dacă jocul revine din cache după ieșire, se reîncarcă de la zero', () => {
  const p = pagina('../../index.html');
  p.revineDinCache();
  assert.equal(p.win.reincarcat, 0, 'fără ieșire nu reîncărcăm');
  p.apasaInapoi();
  p.revineDinCache();
  assert.equal(p.win.reincarcat, 1);
});

test('Ctrl+clic sau clic de mijloc: lăsăm browserul să deschidă tab nou', () => {
  const p = pagina('../../index.html');
  p.api.porneste({ areProgres: () => true });
  assert.equal(p.apasaInapoi({ ctrlKey: true }).oprit, false);
  assert.equal(p.apasaInapoi({ button: 1 }).oprit, false);
  assert.equal(p.dialog.open, false);
});

test('dacă laIesire aruncă o eroare, tot ieșim', () => {
  const p = pagina('../../index.html');
  p.api.porneste({ areProgres: () => false, laIesire: () => { throw new Error('x'); } });
  p.apasaInapoi();
  assert.deepEqual(p.adrese, ['../../index.html']);
});

// ---------- Pasul înapoi (inapoiPas) ----------
test('inapoiPas întoarce true: jocul a dat singur un pas înapoi, nu ieșim și nu întrebăm', () => {
  const p = pagina('../../index.html');
  let pasi = 0;
  p.api.porneste({ areProgres: () => true, inapoiPas: () => { pasi++; return true; } });
  const e = p.apasaInapoi();
  assert.equal(e.oprit, true, 'linkul nu mai duce acasă');
  assert.equal(pasi, 1);
  assert.equal(p.dialog.open, false);
  assert.deepEqual(p.adrese, []);
});

test('inapoiPas întoarce false: ca înainte (cu progres → confirmare, fără → acasă)', () => {
  const p = pagina('../../index.html');
  let progres = true;
  p.api.porneste({ areProgres: () => progres, inapoiPas: () => false });
  p.apasaInapoi();
  assert.equal(p.dialog.open, true);
  assert.match(p.dialog.innerHTML, /Ieși din joc\?/);
  p.apasaRaman();
  progres = false;
  p.apasaInapoi();
  assert.deepEqual(p.adrese, ['../../index.html']);
});

test('pași înapoi până pe primul ecran, apoi acasă', () => {
  const p = pagina('../../index.html');
  let ecran = 3; // 3 → 2 → 1 → 0 (primul ecran)
  p.api.porneste({ areProgres: () => ecran > 0, inapoiPas: () => (ecran > 0 ? (ecran--, true) : false) });
  p.apasaInapoi(); p.apasaInapoi(); p.apasaInapoi();
  assert.equal(ecran, 0);
  assert.deepEqual(p.adrese, []);
  p.apasaInapoi();
  assert.equal(p.dialog.open, false, 'pe primul ecran nu întrebăm');
  assert.deepEqual(p.adrese, ['../../index.html']);
});

test('dacă inapoiPas aruncă o eroare, rămâne ieșirea obișnuită', () => {
  const p = pagina('../../index.html');
  p.api.porneste({ areProgres: () => false, inapoiPas: () => { throw new Error('x'); } });
  p.apasaInapoi();
  assert.deepEqual(p.adrese, ['../../index.html']);
});

test('inapoiPas întoarce ceva care nu e true (undefined): tratăm ca false', () => {
  const p = pagina('../../index.html');
  p.api.porneste({ areProgres: () => false, inapoiPas: () => undefined });
  p.apasaInapoi();
  assert.deepEqual(p.adrese, ['../../index.html']);
});

test('confirma(): alte texte (ca „Pierzi coșul”); „da” face pasul, „Rămân” nu face nimic', () => {
  const p = pagina('../../index.html');
  let facut = 0;
  p.api.confirma({ titlu: 'Te întorci la listă?', text: 'Pierzi coșul.', da: 'Mă întorc' }, () => { facut++; });
  assert.equal(p.dialog.open, true);
  assert.match(p.dialog.innerHTML, /Pierzi coșul\./);
  assert.match(p.dialog.innerHTML, /Mă întorc/);
  p.apasaRaman();
  assert.equal(facut, 0);
  p.api.confirma({ text: 'Pierzi coșul.' }, () => { facut++; });
  p.apasaIesi();
  assert.equal(facut, 1);
  assert.equal(p.dialog.open, false);
  assert.deepEqual(p.adrese, [], 'confirmarea de pas nu iese din joc');
});

test('cât e deschisă o confirmare, „Înapoi” nu mai face încă un pas', () => {
  const p = pagina('../../index.html');
  let pasi = 0;
  p.api.porneste({ inapoiPas: () => { pasi++; return true; } });
  p.api.confirma({ text: 'Pierzi coșul.' }, () => {});
  p.apasaInapoi();
  assert.equal(pasi, 0);
});

// ---------- Logo-ul Equi5 ([data-acasa]): mereu spre pagina principală ----------
test('logo pe primul ecran (fără progres): direct acasă, fără confirmare', () => {
  const p = pagina('../../index.html');
  let pasi = 0;
  p.api.porneste({ areProgres: () => false, inapoiPas: () => { pasi++; return true; } });
  const e = p.apasaLogo();
  assert.equal(e.oprit, true);
  assert.equal(p.dialog.open, false);
  assert.equal(pasi, 0, 'logo-ul nu face pas înapoi');
  assert.deepEqual(p.adrese, ['../../index.html']);
});

test('logo cu progres: „Ieși din joc?”; „Rămân” nu schimbă nimic, „Ieși” oprește timerele și iese', () => {
  const p = pagina('../../index.html?prezentare');
  let pasi = 0, oprit = 0;
  p.api.porneste({ areProgres: () => true, inapoiPas: () => { pasi++; return true; }, laIesire: () => { oprit++; } });
  p.apasaLogo();
  assert.equal(p.dialog.open, true);
  assert.match(p.dialog.innerHTML, /Ieși din joc?/);
  assert.match(p.dialog.innerHTML, /Pierzi tot progresul./);
  assert.match(p.dialog.innerHTML, />Ieși</);
  assert.match(p.dialog.innerHTML, />Rămân</);
  assert.equal(p.dialog.querySelector('[data-inapoi-raman]').focusat, true);
  p.apasaRaman();
  assert.deepEqual([p.dialog.open, pasi, oprit, p.adrese.length], [false, 0, 0, 0], '„Rămân”: jocul rămâne neatins');
  p.apasaLogo();
  p.apasaIesi();
  assert.deepEqual([pasi, oprit], [0, 1]);
  assert.deepEqual(p.adrese, ['../../index.html'], 'fără ?prezentare');
});

test('logo + „Înapoi” apăsate repede: o singură confirmare, niciun pas înapoi', () => {
  const p = pagina('../../index.html');
  let deschideri = 0, pasi = 0;
  const show = p.dialog.showModal;
  p.dialog.showModal = function () { deschideri++; show.call(this); };
  p.api.porneste({ areProgres: () => true, inapoiPas: () => { pasi++; return true; } });
  p.apasaLogo();
  p.apasaInapoi();
  p.apasaLogo();
  assert.deepEqual([deschideri, pasi, p.dialog.open], [1, 0, true]);
  // și invers: confirmarea de la „Înapoi” (ex. „Pierzi coșul”) e deschisă, logo-ul nu deschide alta
  p.apasaRaman();
  p.api.confirma({ text: 'Pierzi coșul.' }, () => {});
  p.apasaLogo();
  assert.equal(deschideri, 2);
  assert.match(p.dialog.innerHTML, /Pierzi coșul/);
});

test('Ctrl / Cmd / Shift-clic și clic de mijloc pe logo: lăsăm browserul', () => {
  const p = pagina('../../index.html');
  p.api.porneste({ areProgres: () => true });
  for (const x of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { button: 1 }]) assert.equal(p.apasaLogo(x).oprit, false);
  assert.equal(p.dialog.open, false);
  assert.deepEqual(p.adrese, []);
});

test('Escape în confirmarea logo-ului închide doar confirmarea (nu ajunge la joc)', () => {
  const p = pagina('../../index.html');
  p.api.porneste({ areProgres: () => true });
  p.apasaLogo();
  let oprita = false;
  p.dialog.ascultatori.keydown({ key: 'Escape', stopPropagation() { oprita = true; } });
  assert.equal(oprita, true);
});

test('logo: măsurătorile din localStorage rămân după ieșire', () => {
  const ls = stocare({ 'equi5-banking-masurare': '{"start":{"a":2},"final":{}}', 'equi5-labirint-numere': '{"inceput":3}' });
  globalThis.localStorage = ls;
  const inainte = JSON.stringify(ls.date);
  const p = pagina('../../index.html');
  p.api.porneste({ areProgres: () => true });
  p.apasaLogo();
  p.apasaIesi();
  assert.equal(JSON.stringify(ls.date), inainte);
  delete globalThis.localStorage;
});

test('3D: la ieșire, jocul rămâne în sessionStorage, ca pagina principală să pornească pe el', () => {
  const p = pagina('../../index.html');
  p.win.sessionStorage = stocare();
  p.api.porneste({ areProgres: () => false });
  p.apasaInapoi({ detail: 1 });
  assert.equal(p.win.sessionStorage.getItem('equi5-revenire'), 'bursa');
  assert.equal(p.win.sessionStorage.getItem('equi5-revenire-focus'), null, 'cu mouse-ul, focusul nu se mută');
});

test('3D: „Înapoi” cu tastatura (click cu detail 0): pagina principală pune focusul pe „Intră” al jocului', () => {
  const p = pagina('../../index.html');
  p.win.sessionStorage = stocare();
  p.api.porneste({ areProgres: () => false });
  p.apasaInapoi({ detail: 0 });
  assert.equal(p.win.sessionStorage.getItem('equi5-revenire-focus'), '1');
});

test('3D: „Ieși din joc?” → „Ieși” cu tastatura: și atunci focusul revine pe „Intră”', () => {
  const p = pagina('../../index.html');
  p.win.sessionStorage = stocare();
  p.api.porneste({ areProgres: () => true });
  p.apasaInapoi({ detail: 1 });
  p.dialog.ascultatori.click(Object.assign({ detail: 0 }, { target: { closest: (sel) => (sel === '[data-inapoi-iesi]' ? {} : null) }, preventDefault() {}, stopPropagation() {} }));
  assert.equal(p.win.sessionStorage.getItem('equi5-revenire-focus'), '1');
});
