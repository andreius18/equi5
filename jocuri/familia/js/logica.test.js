// logica.test.js: testele logicii Familiei. Rulează cu: node --test
// Datele de aici sunt FICTIVE (prețuri rotunde), doar pentru teste. Nu sunt cele din date.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const Familia = require('./logica.js');

function dateTest() {
  return {
    venit: 10000,
    fixe: [
      { id: 'chirie', suma: 3000 },
      { id: 'curent', suma: 500 }
    ],
    pusDeoparte: 1000,
    rezerve: [{ id: 'lactate' }, { id: 'paine' }],
    produse: [
      { id: 'lapte', pret: 10, nevoie: true, rezerva: 'lactate', tine: 2 },
      { id: 'paine', pret: 5, nevoie: true, rezerva: 'paine', tine: 1 },
      { id: 'chipsuri', pret: 20, nevoie: false },
      { id: 'misterios', pret: null, nevoie: false }
    ],
    colt: { lapte: 15 },
    coltPerRezerva: { lactate: 'lapte', paine: null },
    situatii: [
      { id: 'mall', tip: 'tentatie', variante: [{ id: 'da', cost: 100 }, { id: 'nu', cost: 0 }], seAmana: 'da' },
      { id: 'doctor', tip: 'neprevazut', variante: [{ id: 'stat', cost: 200 }, { id: 'privat', cost: 400 }] }
    ]
  };
}

// Cele patru părți + banii rămași trebuie să dea mereu venitul.
function verificaSuma(t, venit) {
  assert.equal(t.fixe + t.nevoi + t.neplanificate + t.neprevazute + t.ramasi, venit);
}

test('o lună fără cumpărături: fixe + rămași = venit', () => {
  const s = Familia.stareNoua(dateTest(), {});
  const t = Familia.totaluri(s);
  assert.equal(t.fixe, 3500);
  assert.equal(t.ramasi, 6500);
  verificaSuma(t, 10000);
});

test('un produs de pe listă intră la nevoi, nu la neplanificate', () => {
  const s = Familia.stareNoua(dateTest(), { lapte: 4 });
  Familia.adaugaInCos(s, 'lapte', 4);
  assert.deepEqual(Familia.neplanificate(s), []);
  Familia.platesteCosul(s);
  const t = Familia.totaluri(s);
  assert.equal(t.nevoi, 40);
  assert.equal(t.neplanificate, 0);
  verificaSuma(t, 10000);
});

test('ce nu e pe listă sau e peste cantitatea de pe listă intră la neplanificate', () => {
  const s = Familia.stareNoua(dateTest(), { lapte: 4 });
  Familia.adaugaInCos(s, 'lapte', 6);
  Familia.adaugaInCos(s, 'chipsuri', 2);
  Familia.scoateDinCos(s, 'chipsuri', 1);
  assert.deepEqual(Familia.neplanificate(s), [{ id: 'lapte', cant: 2 }, { id: 'chipsuri', cant: 1 }]);
  Familia.platesteCosul(s);
  const t = Familia.totaluri(s);
  assert.equal(t.nevoi, 40);
  assert.equal(t.neplanificate, 40); // 2 lapte × 10 + 1 chipsuri × 20
  verificaSuma(t, 10000);
});

test('un produs cu preț null nu strică totalul și e raportat ca preț lipsă', () => {
  const s = Familia.stareNoua(dateTest(), {});
  const r = Familia.adaugaInCos(s, 'misterios', 3);
  assert.equal(r.ok, true);
  assert.equal(r.pretLipsa, true);
  Familia.adaugaInCos(s, 'chipsuri', 1);
  Familia.platesteCosul(s);
  const t = Familia.totaluri(s);
  assert.equal(t.neplanificate, 20);
  assert.ok(!Number.isNaN(t.ramasi));
  assert.deepEqual(t.lipsuri.produseFaraPret, ['misterios']);
  verificaSuma(t, 10000);
});

test('un produs amânat iese din coș și revine o singură dată, săptămâna următoare', () => {
  const s = Familia.stareNoua(dateTest(), {});
  Familia.adaugaInCos(s, 'chipsuri', 2);
  Familia.amana(s, 'chipsuri');
  assert.deepEqual(s.cos, {});
  Familia.platesteCosul(s);

  const sapt1 = Familia.incepeSaptamana(s);
  assert.deepEqual(sapt1.revin, [{ tip: 'produs', id: 'chipsuri', cant: 2 }]); // „Mai vrei chipsuri?”

  const sapt2 = Familia.incepeSaptamana(s); // nu a răspuns: nu mai revine
  assert.deepEqual(sapt2.revin, []);
  assert.equal(Familia.totaluri(s).neplanificate, 0);
});

test('dacă spui „da” la un produs amânat, îl cumperi și intră la neplanificate; altfel dispare', () => {
  const s = Familia.stareNoua(dateTest(), {});
  Familia.adaugaInCos(s, 'chipsuri', 2);
  Familia.amana(s, 'chipsuri');
  Familia.platesteCosul(s);
  Familia.incepeSaptamana(s);
  Familia.raspundeAmanat(s, 'chipsuri', true);
  assert.equal(Familia.raspundeAmanat(s, 'chipsuri', true).ok, false); // a doua oară nu se mai poate
  const t = Familia.totaluri(s);
  assert.equal(t.neplanificate, 40);
  assert.equal(t.amanate, 1);
  assert.equal(t.amanateCumparate, 1);
  verificaSuma(t, 10000);
});

test('rezervele încep de la 0, se umplu din coș, scad cu 7 zile pe săptămână și nu coboară sub zero', () => {
  const s = Familia.stareNoua(dateTest(), { lapte: 5, paine: 3 });
  assert.deepEqual(Familia.rezerve(s), { lactate: 0, paine: 0 });
  Familia.adaugaInCos(s, 'lapte', 5); // 5 × 2 zile = 10
  Familia.adaugaInCos(s, 'paine', 3); // 3 × 1 zi = 3
  Familia.platesteCosul(s);
  assert.deepEqual(Familia.rezerve(s), { lactate: 10, paine: 3 });
  Familia.incepeSaptamana(s);
  assert.deepEqual(Familia.rezerve(s), { lactate: 3, paine: 0 });
  for (let i = 0; i < 3; i++) Familia.incepeSaptamana(s);
  Object.values(Familia.rezerve(s)).forEach((z) => assert.ok(z >= 0));
});

test('rezervă la zero: se cumpără de la colț cât ajunge o săptămână, mai scump, și intră la nevoi', () => {
  const s = Familia.stareNoua(dateTest(), { lapte: 2 });
  Familia.adaugaInCos(s, 'lapte', 2); // 4 zile
  Familia.platesteCosul(s);
  const sapt = Familia.incepeSaptamana(s);
  // lactate a ajuns la 0 → 4 lapte de la colț (4 × 2 zile ≥ 7), câte 15 lei în loc de 10
  assert.deepEqual(sapt.colt, [{ rezerva: 'lactate', produs: 'lapte', cant: 4, cost: 60 }]);
  assert.equal(Familia.rezerve(s).lactate, 8);
  const t = Familia.totaluri(s);
  assert.equal(t.nevoi, 20 + 60);
  assert.equal(t.neplanificate, 0);
  assert.equal(t.extraColt, 20); // 4 × (15 − 10)
  // pâinea n-are produs la colț în date: se raportează, nu se cumpără nimic
  assert.deepEqual(t.lipsuri.coltLipsa, ['paine']);
  verificaSuma(t, 10000);
});

test('situații: tentația acceptată → neplanificate, refuzată → nimic, neprevăzutul → neprevăzute reale', () => {
  const s = Familia.stareNoua(dateTest(), {});
  assert.equal(Familia.aplicaSituatie(s, 'mall', 'nu').parte, null);
  assert.deepEqual(Familia.aplicaSituatie(s, 'mall', 'da'), { ok: true, cost: 100, parte: 'neplanificate', costLipsa: false });
  assert.equal(Familia.aplicaSituatie(s, 'doctor', 'privat').parte, 'neprevazute');
  assert.equal(Familia.aplicaSituatie(s, 'doctor', 'amana').ok, false); // neprevăzutul nu se amână
  const t = Familia.totaluri(s);
  assert.equal(t.neplanificate, 100);
  assert.equal(t.neprevazute, 400);
  verificaSuma(t, 10000);
});

test('o tentație din situație se poate amâna: revine o dată, iar „da” o plătește la neplanificate', () => {
  const s = Familia.stareNoua(dateTest(), {});
  assert.equal(Familia.aplicaSituatie(s, 'mall', 'amana').ok, true);
  assert.equal(Familia.totaluri(s).neplanificate, 0);
  const sapt1 = Familia.incepeSaptamana(s);
  assert.deepEqual(sapt1.revin, [{ tip: 'situatie', id: 'mall', cant: 1 }]);
  Familia.raspundeAmanat(s, 'mall', true);
  assert.equal(Familia.totaluri(s).neplanificate, 100);
  assert.deepEqual(Familia.incepeSaptamana(s).revin, []);
});

test('când se termină banii liberi, plata se ia din „Pus deoparte”, apoi soldul trece pe minus', () => {
  const s = Familia.stareNoua(dateTest(), {}); // liberi 5500, pușculiță 1000
  Familia.adaugaInCos(s, 'chipsuri', 300); // 6000 lei
  Familia.platesteCosul(s);
  let t = Familia.totaluri(s);
  assert.equal(t.liberi, 0);
  assert.equal(t.pusculita, 500);
  assert.deepEqual(t.dinPusculita, [{ saptamana: 0, suma: 500 }]);
  Familia.incepeSaptamana(s); // lactate la 0 → colț: 4 × 15 = 60 lei
  Familia.aplicaSituatie(s, 'doctor', 'privat'); // 400
  Familia.aplicaSituatie(s, 'mall', 'da'); // 100 → pușculița se termină, soldul trece pe minus
  t = Familia.totaluri(s);
  assert.equal(t.pusculita, 0);
  assert.equal(t.ramasi, -60);
  verificaSuma(t, 10000);
});

test('cheltuielile fixe și „Pus deoparte” fără sumă (null) nu dau NaN și sunt raportate', () => {
  const d = dateTest();
  d.fixe[0].suma = null;
  d.pusDeoparte = null;
  const t = Familia.totaluri(Familia.stareNoua(d, {}));
  assert.equal(t.fixe, 500);
  assert.equal(t.ramasi, 9500);
  assert.deepEqual(t.lipsuri.fixeFaraSuma, ['chirie']);
  assert.equal(t.lipsuri.pusDeoparteLipsa, true);
  verificaSuma(t, 10000);
});

// O lună întreagă: cumpărăturile lunii, apoi 4 săptămâni. `pasi[n]` rulează în săptămâna n (0 = începutul lunii).
function luna(lista, pasi) {
  const s = Familia.stareNoua(dateTest(), lista);
  for (let n = 0; n <= 4; n++) {
    if (n > 0) Familia.incepeSaptamana(s);
    if (pasi[n]) pasi[n](s);
    Familia.platesteCosul(s);
  }
  return Familia.totaluri(s);
}
const LISTA = { lapte: 16, paine: 28 }; // 160 + 140 = 300 lei, destul pentru toată luna

test('luna fără tentații: 4 părți + rămași = venit', () => {
  const t = luna(LISTA, { 0: (s) => { Familia.adaugaInCos(s, 'lapte', 16); Familia.adaugaInCos(s, 'paine', 28); } });
  // în săptămâna 4 pâinea ajunge la 0, dar n-are produs la colț: nu se cumpără nimic
  assert.deepEqual([t.nevoi, t.neplanificate, t.neprevazute, t.ramasi], [300, 0, 0, 6200]);
  verificaSuma(t, 10000);
});

test('luna cu multe tentații și un neprevăzut: 4 părți + rămași = venit', () => {
  const t = luna(LISTA, {
    0: (s) => { Familia.adaugaInCos(s, 'lapte', 16); Familia.adaugaInCos(s, 'paine', 28); Familia.adaugaInCos(s, 'chipsuri', 10); },
    1: (s) => Familia.aplicaSituatie(s, 'mall', 'da'),
    2: (s) => Familia.aplicaSituatie(s, 'doctor', 'stat'),
    3: (s) => Familia.adaugaInCos(s, 'chipsuri', 5)
  });
  assert.deepEqual([t.nevoi, t.neplanificate, t.neprevazute, t.ramasi], [300, 400, 200, 5600]);
  verificaSuma(t, 10000);
});

test('luna cu amânări: 4 părți + rămași = venit', () => {
  const t = luna(LISTA, {
    0: (s) => {
      Familia.adaugaInCos(s, 'lapte', 16); Familia.adaugaInCos(s, 'paine', 28); Familia.adaugaInCos(s, 'chipsuri', 10);
      Familia.amana(s, 'chipsuri');
      Familia.aplicaSituatie(s, 'mall', 'amana');
    },
    1: (s) => { Familia.raspundeAmanat(s, 'chipsuri', true); Familia.raspundeAmanat(s, 'mall', false); }
  });
  assert.deepEqual([t.nevoi, t.neplanificate, t.ramasi, t.amanate, t.amanateCumparate], [300, 200, 6000, 2, 1]);
  verificaSuma(t, 10000);
});

test('luna cu rezerve la zero (coș gol): colțul intră la nevoi, 4 părți + rămași = venit', () => {
  const t = luna({}, {});
  // lactate: săpt. 1 → 0, colț 4 lapte (8 zile, 60 lei); săpt. 2 → 1; săpt. 3 → 0, încă 60; săpt. 4 → 1
  assert.deepEqual([t.nevoi, t.neplanificate, t.extraColt, t.ramasi], [120, 0, 40, 6380]);
  verificaSuma(t, 10000);
});

// Singurul test pe date.js: verifică doar forma datelor, nu cifrele (care sunt încă „?” în CONTINUT.md).
test('date.js: 62 de produse, 8 rezerve, fiecare produs „de nevoie” are o rezervă, sumele necunoscute sunt null', () => {
  const D = require('./date.js');
  assert.equal(D.venit, 13000);
  assert.equal(D.produse.length, 62);
  assert.equal(D.rezerve.length, 8);
  const rezerve = D.rezerve.map((r) => r.id);
  D.produse.forEach((p) => {
    if (p.nevoie) assert.ok(rezerve.includes(p.rezerva), p.id);
    assert.equal(p.pret, null, p.id);
    assert.equal(p.tine, null, p.id);
  });
  // tabelul din CONTINUT.md are 20 de „da” la ?ev (textul de sub tabel zice 25: de lămurit)
  assert.equal(D.produse.filter((p) => p.eveniment).length, 20);
  D.fixe.forEach((f) => assert.equal(f.suma, null, f.id));
  assert.equal(D.pusDeoparte, null);
  // pe datele reale, logica merge fără NaN chiar dacă totul e încă null
  const t = Familia.totaluri(Familia.stareNoua(D, {}));
  assert.equal(t.ramasi, 13000);
});
