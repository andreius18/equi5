// varietate.test.js: testele notei de varietate de pe Listă. Rulează cu: node --test
// Cele mai multe sunt pe datele reale (date.js), ca textele să fie cele de pe ecran.
const test = require('node:test');
const assert = require('node:assert/strict');
const Varietate = require('./varietate.js');
const D = require('./date.js');

const note = (lista) => Varietate.note(D, lista);

test('lista goală: nicio notă', () => {
  assert.deepEqual(note({}), {});
  assert.deepEqual(Varietate.note(D, undefined), {});
});

test('un singur produs, peste 7 zile: „Doar lapte. Adaugă și iaurt sau ouă.”', () => {
  const n = note({ lapte: 20 });
  assert.deepEqual(Object.keys(n), ['lactate']);
  assert.equal(n.lactate.text, 'Doar lapte. Adaugă și iaurt sau ouă.');
  assert.equal(n.lactate.singur, true);
  assert.equal(n.lactate.produs, 'lapte');
  assert.deepEqual(n.lactate.sugestii, ['iaurt', 'oua']);
});

test('sub 7 zile în categorie: fără notă, ca să nu apară la primul +', () => {
  assert.ok(14 * PRODUS('lapte').tine < 7);
  assert.deepEqual(note({ lapte: 14 }), {});
  assert.ok(15 * PRODUS('lapte').tine >= 7);
  assert.ok(note({ lapte: 15 }).lactate);
});

test('alt produs mic pe listă: „Mai ales …”, iar sugestiile sar peste ce e deja pe listă', () => {
  const n = note({ lapte: 20, iaurt: 8 });
  assert.ok(n.lactate.cota >= 0.7 && n.lactate.cota < 1);
  assert.equal(n.lactate.text, 'Mai ales lapte. Adaugă și ouă sau telemea.');
});

test('nota dispare când alt produs trece de 30% din zile', () => {
  const n = note({ lapte: 20, telemea: 3 });
  assert.equal(n.lactate, undefined);
});

test('oferta 2+1 se socotește cu produsul ei: tot „Doar detergent de rufe”', () => {
  const n = note({ 'detergent-rufe': 1, 'detergent-rufe-2plus1': 1 });
  assert.equal(n.curatenie.text, 'Doar detergent de rufe. Adaugă și detergent de vase sau saci menajeri.');
  assert.equal(n.curatenie.singur, true);
});

test('Școala, ca orice categorie: 3 caiete → „Doar caiete. Adaugă și pixuri sau bloc de desen.”', () => {
  const n = note({ caiete: 3 });
  assert.equal(n.scoala.text, 'Doar caiete. Adaugă și pixuri sau bloc de desen.');
});

test('sugestiile se termină: se ia restul categoriei din catalog („Adaugă și cornuri.”)', () => {
  const n = note({ 'paine-alba': 70, 'paine-integrala': 1 });
  assert.equal(n.paine.text, 'Mai ales pâine albă. Adaugă și cornuri.');
});

test('tentațiile nu contează și nu primesc notă', () => {
  assert.deepEqual(note({ chipsuri: 10, ciocolata: 10 }), {});
  assert.deepEqual(Object.keys(note({ lapte: 20, chipsuri: 10 })), ['lactate']);
});

test('mai multe categorii odată: fiecare cu nota ei', () => {
  const n = note({ lapte: 20, 'hartie-igienica': 3, caiete: 3 });
  assert.deepEqual(Object.keys(n).sort(), ['igiena', 'lactate', 'scoala']);
  assert.equal(n.igiena.text, 'Doar hârtie igienică. Adaugă și pastă de dinți sau săpun.');
});

test('lista normală din VERIFICARE.md: nicio notă', () => {
  const normala = { lapte: 20, iaurt: 8, telemea: 3, cascaval: 4, unt: 4, oua: 6, 'paine-alba': 36, 'paine-integrala': 12, cornuri: 8,
    'piept-pui': 5, 'pulpe-pui': 5, 'carne-tocata': 8, carnati: 4, peste: 2, cartofi: 6, ceapa: 6, morcovi: 4, rosii: 10, castraveti: 8,
    mere: 6, banane: 5, portocale: 4, ulei: 4, faina: 2, zahar: 3, orez: 2, paste: 8, malai: 2, fasole: 4, cafea: 2, apa: 4,
    'detergent-rufe': 1, 'detergent-vase': 2, 'solutie-pardoseala': 1, 'saci-menajeri': 2, 'hartie-bucatarie': 2, 'hartie-igienica': 3,
    'pasta-dinti': 2, sapun: 1, sampon: 1, 'gel-dus': 2, caiete: 1, pixuri: 1, 'caiete-mate': 1, 'bloc-desen': 1, lipici: 1 };
  assert.deepEqual(note(normala), {});
});

test('nota nu schimbă lista primită', () => {
  const lista = { lapte: 20, 'detergent-rufe-2plus1': 1 };
  note(lista);
  assert.deepEqual(lista, { lapte: 20, 'detergent-rufe-2plus1': 1 });
});

test('pragul: fix 70% din zile → notă; sub 70% → fără', () => {
  const date = {
    produse: [
      { id: 'a', nevoie: true, rezerva: 'r', tine: 7 },
      { id: 'b', nevoie: true, rezerva: 'r', tine: 3 },
      { id: 'c', nevoie: true, rezerva: 'r', tine: 1 }
    ],
    varietate: { prag: 0.7, minZile: 7, sugestii: { r: ['c'] }, scurt: { a: 'a', b: 'b', c: 'c' } }
  };
  assert.equal(Varietate.note(date, { a: 1, b: 1 }).r.text, 'Mai ales a. Adaugă și c.');
  assert.equal(Varietate.note(date, { a: 1, b: 1.01 }).r, undefined);
  // nimic de sugerat: fără notă
  assert.equal(Varietate.note(date, { a: 10, b: 1, c: 1 }).r, undefined);
});

test('date.js: fiecare categorie are sugestii, toate din categoria ei, și fiecare produs necesar are nume scurt', () => {
  const v = D.varietate;
  assert.ok(v.prag > 0 && v.prag < 1);
  assert.ok(v.minZile > 0);
  const oferte = D.tentatiiMagazin.oferte2plus1;
  D.rezerve.forEach((r) => {
    const s = v.sugestii[r.id];
    assert.ok(Array.isArray(s) && s.length >= 2, r.id);
    s.forEach((id) => {
      const p = PRODUS(id);
      assert.ok(p && p.nevoie && p.rezerva === r.id, r.id + ': ' + id);
      assert.ok(!oferte.includes(id), id + ' e ofertă');
    });
  });
  D.produse.filter((p) => p.nevoie && !oferte.includes(p.id)).forEach((p) => {
    assert.ok(typeof v.scurt[p.id] === 'string' && v.scurt[p.id].length > 0, p.id);
    assert.equal(v.scurt[p.id], v.scurt[p.id].toLowerCase(), p.id);
    assert.ok(!/colț/i.test(v.scurt[p.id]), p.id);
  });
  Object.keys(v.scurt).forEach((id) => assert.ok(PRODUS(id), 'nume scurt pentru un produs care nu există: ' + id));
});

function PRODUS(id) { return D.produse.find((p) => p.id === id); }
