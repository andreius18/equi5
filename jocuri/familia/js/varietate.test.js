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
  assert.equal(n.lactate.textBara, 'Lactate: doar lapte. Adaugă iaurt sau ouă.');
});

test('sub 7 zile în categorie: fără notă, ca să nu apară la primul +', () => {
  assert.ok(14 * PRODUS('lapte').tine < 7);
  assert.deepEqual(note({ lapte: 14 }), {});
  assert.ok(15 * PRODUS('lapte').tine >= 7);
  assert.ok(note({ lapte: 15 }).lactate);
});

test('peste 60% din zile: „Mai ales …”, iar sugestiile sar peste ce e deja pe listă', () => {
  const n = note({ lapte: 20, iaurt: 8 });
  assert.ok(n.lactate.cota >= 0.6 && n.lactate.cota < 1);
  assert.equal(n.lactate.text, 'Mai ales lapte. Adaugă și ouă sau telemea.');
  assert.equal(n.lactate.textBara, 'Lactate: mai ales lapte. Adaugă ouă sau telemea.');
});

test('între 45% și 60% din zile: „Cel mai mult …”', () => {
  const n = note({ lapte: 20, telemea: 3 });
  assert.ok(n.lactate.cota >= 0.45 && n.lactate.cota < 0.6, String(n.lactate.cota));
  assert.equal(n.lactate.text, 'Cel mai mult lapte. Adaugă și iaurt sau ouă.');
  assert.equal(n.lactate.textBara, 'Lactate: cel mai mult lapte. Adaugă iaurt sau ouă.');
});

test('nota dispare când alt produs trece de 55% din zile', () => {
  const n = note({ lapte: 20, telemea: 6 });
  assert.ok(6 * PRODUS('telemea').tine / (20 * PRODUS('lapte').tine + 6 * PRODUS('telemea').tine) > 0.55);
  assert.equal(n.lactate.produs, 'telemea'); // acum telemeaua e cea mai mare
  assert.equal(note({ lapte: 20, telemea: 4, iaurt: 8, oua: 6 }).lactate, undefined);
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

// La 45%, lista normală e la limită în două categorii (vezi și testul de mai jos):
// pâinea albă dă 53% din zile, dar pâinea integrală și cornurile sunt deja pe listă, deci nu e nimic de sugerat;
// detergentul de rufe dă 44,7% din zile la curățenie, chiar sub prag.
test('lista normală din VERIFICARE.md: nicio notă', () => {
  const normala = { lapte: 20, iaurt: 8, telemea: 3, cascaval: 4, unt: 4, oua: 6, 'paine-alba': 36, 'paine-integrala': 12, cornuri: 8,
    'piept-pui': 5, 'pulpe-pui': 5, 'carne-tocata': 8, carnati: 4, peste: 2, cartofi: 6, ceapa: 6, morcovi: 4, rosii: 10, castraveti: 8,
    mere: 6, banane: 5, portocale: 4, ulei: 4, faina: 2, zahar: 3, orez: 2, paste: 8, malai: 2, fasole: 4, cafea: 2, apa: 4,
    'detergent-rufe': 1, 'detergent-vase': 2, 'solutie-pardoseala': 1, 'saci-menajeri': 2, 'hartie-bucatarie': 2, 'hartie-igienica': 3,
    'pasta-dinti': 2, sapun: 1, sampon: 1, 'gel-dus': 2, caiete: 1, pixuri: 1, 'caiete-mate': 1, 'bloc-desen': 1, lipici: 1 };
  assert.deepEqual(note(normala), {});
  // cazurile la limită, ca să se vadă dacă se schimbă prețurile sau zilele
  const cota = (rez, id) => {
    const ids = Object.keys(normala).filter((x) => PRODUS(x).rezerva === rez);
    return normala[id] * PRODUS(id).tine / ids.reduce((a, x) => a + normala[x] * PRODUS(x).tine, 0);
  };
  assert.ok(cota('paine', 'paine-alba') >= D.varietate.prag, 'pâine: ' + cota('paine', 'paine-alba'));
  assert.ok(cota('curatenie', 'detergent-rufe') < D.varietate.prag, 'curățenie: ' + cota('curatenie', 'detergent-rufe'));
});

test('nota nu schimbă lista primită', () => {
  const lista = { lapte: 20, 'detergent-rufe-2plus1': 1 };
  note(lista);
  assert.deepEqual(lista, { lapte: 20, 'detergent-rufe-2plus1': 1 });
});

test('pragurile: fix 45% → „Cel mai mult”, sub 45% → fără notă, fix 60% → „Mai ales”', () => {
  const date = {
    produse: [
      { id: 'a', nevoie: true, rezerva: 'r', tine: 4.5 },
      { id: 'b', nevoie: true, rezerva: 'r', tine: 5.5 },
      { id: 'c', nevoie: true, rezerva: 'r', tine: 1 },
      { id: 'd', nevoie: true, rezerva: 'r', tine: 4 }
    ],
    varietate: { prag: 0.45, maiAles: 0.6, minZile: 7, eticheta: { r: 'R' }, sugestii: { r: ['c'] }, scurt: { a: 'a', b: 'b', c: 'c', d: 'd' } }
  };
  // a = 4,5 din 10 zile = 45%, dar b (55%) e cel mai mare
  assert.equal(Varietate.note(date, { a: 1, b: 1 }).r.text, 'Cel mai mult b. Adaugă și c sau d.'); // c din sugestii, d din restul categoriei
  // a + d: 4,5 + 4 = 8,5 zile; a = 52,9% → „Cel mai mult”
  assert.equal(Varietate.note(date, { a: 1, d: 1 }).r.text, 'Cel mai mult a. Adaugă și c sau b.');
  // fix 45%: a 4,5 din 10 (cu d 4 + c 1,5)
  assert.equal(Varietate.note(date, { a: 1, d: 1, c: 1.5 }).r.text, 'Cel mai mult a. Adaugă și b.');
  // sub 45%: a 4,5 din 10,01
  assert.equal(Varietate.note(date, { a: 1, d: 1, c: 1.51 }).r, undefined);
  // fix 60%: x 6 din 10 zile
  const fix60 = { produse: [{ id: 'x', nevoie: true, rezerva: 'r', tine: 6 }, { id: 'y', nevoie: true, rezerva: 'r', tine: 4 }, { id: 'z', nevoie: true, rezerva: 'r', tine: 1 }],
    varietate: { prag: 0.45, maiAles: 0.6, minZile: 7, sugestii: { r: ['z'] }, scurt: { x: 'x', y: 'y', z: 'z' } } };
  assert.equal(Varietate.note(fix60, { x: 1, y: 1 }).r.text, 'Mai ales x. Adaugă și z.');
  assert.equal(Varietate.note(fix60, { x: 1, y: 1 }).r.textBara, 'r: mai ales x. Adaugă z.'); // fără etichetă: id-ul categoriei
  // nimic de sugerat: fără notă
  assert.equal(Varietate.note(date, { a: 10, b: 1, c: 1, d: 1 }).r, undefined);
});

test('date.js: fiecare categorie are sugestii, toate din categoria ei, și fiecare produs necesar are nume scurt', () => {
  const v = D.varietate;
  assert.equal(v.prag, 0.45);
  assert.ok(v.maiAles > v.prag && v.maiAles < 1);
  assert.ok(v.minZile > 0);
  const oferte = D.tentatiiMagazin.oferte2plus1;
  D.rezerve.forEach((r) => {
    assert.ok(typeof v.eticheta[r.id] === 'string' && v.eticheta[r.id].length > 0 && v.eticheta[r.id].length <= 10, r.id);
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
