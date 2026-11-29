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
    target: { closest: (sel) => (potriviri.indexOf(sel) >= 0 ? {} : null) },
    preventDefault() { this.oprit = true; },
    stopPropagation() {}
  }, extra || {});
  return {
    api, dialog, adrese, win,
    apasaInapoi: (extra) => { const e = eveniment(['[data-inapoi]'], extra); ascultatori.doc.click(e); return e; },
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
