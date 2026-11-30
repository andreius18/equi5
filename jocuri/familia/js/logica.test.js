// logica.test.js: testele logicii Familiei. Rulează cu: node --test
// Datele de aici sunt FICTIVE (prețuri rotunde), doar pentru teste. Nu sunt cele din date.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const Familia = require('./logica.js');

function dateTest() {
  return {
    venit: 11000,
    fixe: [
      { id: 'chirie', suma: 4000 },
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
    coltAdaos: 0.4, // la colț, 7 zile dintr-o rezervă costă cu 40% mai mult decât la supermarket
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
  assert.equal(t.fixe, 4500);
  assert.equal(t.ramasi, 6500);
  verificaSuma(t, 11000);
});

test('un produs de pe listă intră la nevoi, nu la neplanificate', () => {
  const s = Familia.stareNoua(dateTest(), { lapte: 4 });
  Familia.adaugaInCos(s, 'lapte', 4);
  assert.deepEqual(Familia.neplanificate(s), []);
  Familia.platesteCosul(s);
  const t = Familia.totaluri(s);
  assert.equal(t.nevoi, 40);
  assert.equal(t.neplanificate, 0);
  verificaSuma(t, 11000);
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
  verificaSuma(t, 11000);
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
  verificaSuma(t, 11000);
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
  verificaSuma(t, 11000);
});

test('rezervele încep de la 0, se umplu din coș, scad cu 7 zile pe săptămână și nu coboară sub zero', () => {
  const s = Familia.stareNoua(dateTest(), { lapte: 5, paine: 3 });
  assert.deepEqual(Familia.rezerve(s), { lactate: 0, paine: 0 });
  Familia.adaugaInCos(s, 'lapte', 5); // 5 × 2 zile = 10
  Familia.adaugaInCos(s, 'paine', 3); // 3 × 1 zi = 3
  Familia.platesteCosul(s);
  assert.deepEqual(Familia.rezerve(s), { lactate: 10, paine: 3 });
  Familia.incepeSaptamana(s); // pâinea are 3 zile, nu ajunge: +7 de la colț, apoi −7 consumate
  assert.deepEqual(Familia.rezerve(s), { lactate: 3, paine: 3 });
  for (let i = 0; i < 3; i++) Familia.incepeSaptamana(s);
  Object.values(Familia.rezerve(s)).forEach((z) => assert.ok(z >= 0));
});

test('rezervă la zero: la colț cumperi 7 zile din rezervă, cu adaos față de supermarket, și intră la nevoi', () => {
  const s = Familia.stareNoua(dateTest(), { lapte: 2 });
  Familia.adaugaInCos(s, 'lapte', 2); // 4 zile
  Familia.platesteCosul(s);
  const sapt = Familia.incepeSaptamana(s);
  // lactate (4 zile) și pâine (0) nu ajung pentru săptămână. La supermarket o zi costă 5 lei (10 lei / 2 zile, 5 lei / 1 zi).
  // La colț: 7 zile × 5 lei × 1,4 = 49 lei pe rezervă.
  assert.deepEqual(sapt.colt, [{ rezerva: 'lactate', zile: 7, cost: 49 }, { rezerva: 'paine', zile: 7, cost: 49 }]);
  assert.deepEqual(Familia.rezerve(s), { lactate: 4, paine: 0 }); // 4 + 7 − 7 și 0 + 7 − 7
  const t = Familia.totaluri(s);
  assert.equal(t.nevoi, 20 + 98);
  assert.equal(t.neplanificate, 0);
  assert.equal(t.extraColt, 28); // 2 × (49 − 35)
  assert.deepEqual(t.lipsuri.coltLipsa, []);
  verificaSuma(t, 11000);
});

test('colțul: o rezervă fără niciun produs cu preț și zile se raportează, nu se cumpără nimic', () => {
  const d = dateTest();
  d.produse.find((p) => p.id === 'paine').pret = null;
  const s = Familia.stareNoua(d, {});
  const sapt = Familia.incepeSaptamana(s);
  assert.deepEqual(sapt.colt, [{ rezerva: 'lactate', zile: 7, cost: 49 }]);
  assert.deepEqual(Familia.totaluri(s).lipsuri.coltLipsa, ['paine']);
});

test('colțul: media pe zi a unei rezerve nu ia în calcul ofertele 2+1', () => {
  const d = dateTest();
  d.produse.push({ id: 'lapte-2plus1', pret: 20, nevoie: true, rezerva: 'lactate', tine: 6 });
  d.tentatiiMagazin = { oferte2plus1: ['lapte-2plus1'] };
  assert.deepEqual(Familia.pretColt(d, 'lactate'), { zile: 7, cost: 49 });
});

// Cei 3 jucători din VERIFICARE.md („Jocul întreg”), jucați pe datele reale ca pe ecran.
// Compară ce vede jucătorul la final: „Ți-au rămas X lei” (ce poate pune în pușculiță).
test('cei 3 jucători pe datele reale: atent > listă prea mică > „da” la tot, la pușculiță', () => {
  const D = require('./date.js');
  // fiecare rezervă are preț la magazinul de lângă casă
  D.rezerve.forEach((r) => assert.ok(Familia.pretColt(D, r.id), r.id));
  // lista normală: consumul pe săptămână × 4, în bucăți întregi (DE-COMPLETAT-CANTITATI.md)
  const normala = { lapte: 20, iaurt: 8, telemea: 3, cascaval: 4, unt: 4, oua: 6, 'paine-alba': 36, 'paine-integrala': 12, cornuri: 8,
    'piept-pui': 5, 'pulpe-pui': 5, 'carne-tocata': 8, carnati: 4, peste: 2, cartofi: 6, ceapa: 6, morcovi: 4, rosii: 10, castraveti: 8,
    mere: 6, banane: 5, portocale: 4, ulei: 4, faina: 2, zahar: 3, orez: 2, paste: 8, malai: 2, fasole: 4, cafea: 2, apa: 4,
    'detergent-rufe': 1, 'detergent-vase': 2, 'solutie-pardoseala': 1, 'saci-menajeri': 2, 'hartie-bucatarie': 2, 'hartie-igienica': 3,
    'pasta-dinti': 2, sapun: 1, sampon: 1, 'gel-dus': 2, caiete: 1, pixuri: 1, 'caiete-mate': 1, 'bloc-desen': 1, lipici: 1 };
  // dacă se schimbă prețurile și lista normală nu mai ține 28 de zile, testul spune asta, nu compară două liste proaste
  const z = Familia.zileDin(D, normala);
  D.rezerve.forEach((r) => assert.ok(z[r.id] >= 28, r.id + ': ' + z[r.id] + ' zile'));
  // lista prea mică: primul produs din fiecare rezervă, câte unul
  const mica = { lapte: 1, 'paine-alba': 1, 'piept-pui': 1, cartofi: 1, ulei: 1, 'detergent-rufe': 1, 'hartie-igienica': 1, caiete: 1 };
  const atent = { 'ioana-mall': 'nu', 'gaz-regularizare': 'tot-acum', excursie: 'nu', invitatie: 'pe-lista', 'ioana-casti': 'nu',
    'matei-racit': 'medic-familie', 'masina-stricata': 'service-acum', 'abonament-vechi': 'anulezi', 'abonament-proba': 'anulezi',
    'black-friday-ghete': 'nu', 'black-friday-oferta-2': 'nu', 'black-friday-oferta-3': 'nu', 'ioana-black-friday': 'nu' };
  const daLaTot = { 'ioana-mall': 'da', 'gaz-regularizare': 'tot-acum', excursie: 'acum', invitatie: 'acum', 'ioana-casti': 'da',
    'matei-racit': 'clinica-privata', 'masina-stricata': 'service-acum', 'abonament-vechi': 'pastrezi', 'abonament-proba': 'pastrezi',
    'black-friday-ghete': 'da', 'black-friday-oferta-2': 'da', 'black-friday-oferta-3': 'da', 'ioana-black-friday': 'da' };
  // ca pe ecran: coșul (Matei pune oul cu jucărie; atentul îl scoate), plata, 4 săptămâni cu cărțile lor, „Nimic” în cont
  const joaca = (lista, alegeri, inPlus, lasaMatei) => {
    const s = Familia.stareNoua(D, lista);
    Familia.adaugaInCos(s, 'ou-jucarie', 1);
    if (!lasaMatei) Familia.scoateDinCos(s, 'ou-jucarie', 1);
    Object.entries(lista).forEach(([id, n]) => Familia.adaugaInCos(s, id, n));
    inPlus.forEach((id) => Familia.adaugaInCos(s, id, 1));
    Familia.platesteCosul(s);
    for (let w = 1; w <= 4; w++) {
      Familia.incepeSaptamana(s);
      D.situatii.filter((x) => x.saptamana === w).forEach((x) => {
        if (x.id === 'petrecere-cadou' && alegeri.invitatie !== 'mai-tarziu') return; // apare doar dacă ai amânat cadoul
        assert.ok(Familia.aplicaSituatie(s, x.id, alegeri[x.id]).ok, x.id);
      });
    }
    return Familia.totaluri(s);
  };
  const a = joaca(normala, atent, [], false);
  const m = joaca(mica, atent, [], false);
  const d = joaca(normala, daLaTot, ['suc-2plus1', 'biscuiti-2plus1', 'baton', 'guma', 'ou-jucarie'], true);
  assert.equal(a.extraColt, 0); // atentul nu ajunge niciodată la magazinul de lângă casă
  assert.ok(m.extraColt > 0);
  assert.ok(a.liberi > m.liberi && m.liberi > d.liberi, a.liberi + ' > ' + m.liberi + ' > ' + d.liberi);
  // cifrele de pe ecran la prețurile din 29.11.2026 (Școală: 30.11.2026) și adaosul de 20%; dacă se schimbă prețurile, se actualizează aici și în VERIFICARE.md
  assert.deepEqual([a.liberi, m.liberi, d.liberi], [2185, 1726, 381]);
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
  verificaSuma(t, 11000);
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
  Familia.incepeSaptamana(s); // lactate și pâine la 0 → colț: 2 × 49 = 98 lei
  Familia.aplicaSituatie(s, 'doctor', 'privat'); // 400
  Familia.aplicaSituatie(s, 'mall', 'da'); // 100 → pușculița se termină, soldul trece pe minus
  t = Familia.totaluri(s);
  assert.equal(t.pusculita, 0);
  assert.equal(t.ramasi, -98);
  verificaSuma(t, 11000);
});

test('cheltuielile fixe și „Pus deoparte” fără sumă (null) nu dau NaN și sunt raportate', () => {
  const d = dateTest();
  d.fixe[0].suma = null;
  d.pusDeoparte = null;
  const t = Familia.totaluri(Familia.stareNoua(d, {}));
  assert.equal(t.fixe, 500);
  assert.equal(t.ramasi, 10500);
  assert.deepEqual(t.lipsuri.fixeFaraSuma, ['chirie']);
  assert.equal(t.lipsuri.pusDeoparteLipsa, true);
  verificaSuma(t, 11000);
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
  verificaSuma(t, 11000);
});

test('luna cu multe tentații și un neprevăzut: 4 părți + rămași = venit', () => {
  const t = luna(LISTA, {
    0: (s) => { Familia.adaugaInCos(s, 'lapte', 16); Familia.adaugaInCos(s, 'paine', 28); Familia.adaugaInCos(s, 'chipsuri', 10); },
    1: (s) => Familia.aplicaSituatie(s, 'mall', 'da'),
    2: (s) => Familia.aplicaSituatie(s, 'doctor', 'stat'),
    3: (s) => Familia.adaugaInCos(s, 'chipsuri', 5)
  });
  assert.deepEqual([t.nevoi, t.neplanificate, t.neprevazute, t.ramasi], [300, 400, 200, 5600]);
  verificaSuma(t, 11000);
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
  verificaSuma(t, 11000);
});

test('luna cu rezerve la zero (coș gol): colțul intră la nevoi, 4 părți + rămași = venit', () => {
  const t = luna({}, {});
  // în fiecare săptămână, lactate și pâine au sub 7 zile: de 4 ori × 2 rezerve × 49 lei la colț
  assert.deepEqual([t.nevoi, t.neplanificate, t.extraColt, t.ramasi], [392, 0, 112, 6108]);
  verificaSuma(t, 11000);
});

// Testele pe date.js verifică forma datelor, nu cifrele: o sumă poate fi număr sau încă null.
// O sumă din date.js e fie un număr pozitiv, fie null (încă necunoscută, DE VERIFICAT).
function numarSauNull(x, id) { assert.ok(x === null || (typeof x === 'number' && x > 0), id); }
// Fixele unei luni din date.js, adunate (null = 0), în lei.
function fixeDate(D, luna) {
  const sez = D.sezonRece.includes(luna) ? 'rece' : 'cald';
  return D.fixe.filter((f) => !f.sezon || f.sezon === sez).reduce((a, f) => a + (f.suma || 0), 0);
}

test('date.js: 71 de produse, 8 rezerve, fiecare produs „de nevoie” are o rezervă, sumele sunt număr sau null', () => {
  const D = require('./date.js');
  assert.equal(D.venit, 11700); // cifră inventată pentru joc
  assert.equal(D.produse.length, 71);
  assert.equal(D.rezerve.length, 8);
  const rezerve = D.rezerve.map((r) => r.id);
  D.produse.forEach((p) => {
    if (p.nevoie) assert.ok(rezerve.includes(p.rezerva), p.id);
    numarSauNull(p.pret, p.id);
    numarSauNull(p.tine, p.id);
  });
  D.fixe.forEach((f) => numarSauNull(f.suma, f.id));
  assert.equal(D.pusDeoparte, 0); // nimic automat: jucătorul alege la final cât pune în pușculiță
  // pe datele reale, logica merge fără NaN chiar dacă unele sume sunt încă null
  const t = Familia.totaluri(Familia.stareNoua(D, {}));
  assert.equal(t.ramasi, D.venit - fixeDate(D, 'noiembrie'));
});

// ---------- Anul (noiembrie + lunile scurte) ----------
// Date FICTIVE pentru an: pornesc de la dateTest() și adaugă lunile, sezoanele, dobânda și cărțile.
function dateAn() {
  const d = dateTest();
  d.luni = ['noiembrie', 'decembrie', 'ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie'];
  d.sezonRece = ['noiembrie', 'decembrie', 'ianuarie', 'februarie', 'martie'];
  d.dobandaAn = 0.025;
  d.doarVerificate = false;
  // fixe: chiria 4000 tot anul; gazul are două sezoane
  d.fixe = [
    { id: 'chirie', suma: 4000 },
    { id: 'gaz-rece', suma: 500, sezon: 'rece' },
    { id: 'gaz-cald', suma: 100, sezon: 'cald' }
  ];
  d.cartiLuna = {};
  d.pachet = [];
  return d;
}

test('anul începe cu noiembrie: fixele de sezon rece, pușculița, contul gol', () => {
  const s = Familia.anNou(dateAn(), {}, 1);
  const t = Familia.totaluriAn(s);
  assert.equal(t.luna, 'noiembrie');
  assert.equal(t.fixe, 4500);
  assert.equal(t.pusculita, 1000);
  assert.equal(t.cont, 0);
  assert.equal(t.liberi, 5500);
});

test('sfârșitul lunii: muți bani în cont și primești dobânda lunii, în bani întregi', () => {
  const s = Familia.anNou(dateAn(), {}, 1);
  const r = Familia.inchideLuna(s, 4000);
  // 4000 × 2,5% ÷ 12 = 8,333… lei → 833 de bani
  assert.deepEqual(r, { mutat: 4000, dobanda: 8.33, cont: 4008.33 });
  const t = Familia.totaluriAn(s);
  assert.equal(t.liberi, 1500);
  assert.equal(t.dobanda, 8.33);
});

test('luna următoare: intră iar venitul, banii liberi rămași trec mai departe, pușculița se adună, fixele urmează sezonul', () => {
  const s = Familia.anNou(dateAn(), {}, 1);
  Familia.inchideLuna(s, 0);
  const r = Familia.incepeLuna(s);
  assert.equal(r.luna, 'decembrie');
  let t = Familia.totaluriAn(s);
  // 5500 rămași + 11000 − 4500 (chirie + gaz de iarnă) − 1000 (pușculiță)
  assert.equal(t.liberi, 11000);
  assert.equal(t.pusculita, 2000);
  assert.equal(t.fixe, 9000);
  // până în aprilie: decembrie, ianuarie, februarie, martie au gaz de iarnă; aprilie are gaz de vară
  for (let i = 0; i < 4; i++) { Familia.inchideLuna(s, 0); Familia.incepeLuna(s); }
  t = Familia.totaluriAn(s);
  assert.equal(t.luna, 'aprilie');
  assert.equal(t.fixe, 4500 * 5 + 4100);
});

test('după octombrie nu mai urmează nicio lună', () => {
  const s = Familia.anNou(dateAn(), {}, 1);
  for (let i = 0; i < 11; i++) { Familia.inchideLuna(s, 0); assert.equal(Familia.incepeLuna(s).ok, true); }
  Familia.inchideLuna(s, 0);
  assert.equal(Familia.incepeLuna(s).ok, false);
  assert.equal(Familia.totaluriAn(s).luna, 'octombrie');
});

test('lunile scurte repetă coșul de la începutul lui noiembrie, cu aceeași împărțire nevoi / neplanificate', () => {
  const s = Familia.anNou(dateAn(), { lapte: 4 }, 1);
  Familia.adaugaInCos(s, 'lapte', 6); // 4 pe listă (40) + 2 peste (20)
  Familia.platesteCosul(s);
  Familia.incepeSaptamana(s); // lactate: 12 zile − 7 = 5, fără colț; pâinea e la 0 → colț 49 lei (doar în noiembrie)
  Familia.adaugaInCos(s, 'chipsuri', 1); // drum în săptămâna 1 (20 lei): nu se repetă
  Familia.platesteCosul(s);
  Familia.inchideLuna(s, 0);
  Familia.incepeLuna(s);
  const t = Familia.totaluriAn(s);
  assert.equal(t.nevoi, 40 + 49 + 40);
  assert.equal(t.neplanificate, 20 + 20 + 20);
});

test('când se golește pușculița, plata se ia din cont; apoi soldul trece pe minus și minusul trece în luna următoare', () => {
  const s = Familia.anNou(dateAn(), {}, 1);
  Familia.inchideLuna(s, 5000); // cont 5000 + dobândă 10,42 (5000 × 2,5% ÷ 12 = 10,4166…)
  Familia.incepeLuna(s); // decembrie: liberi 500 + 11000 − 4500 − 1000 = 6000, pușculiță 2000
  Familia.adaugaInCos(s, 'chipsuri', 450); // 9000 lei: 6000 liberi + 2000 pușculiță + 1000 din cont
  Familia.platesteCosul(s);
  let t = Familia.totaluriAn(s);
  assert.deepEqual([t.liberi, t.pusculita, t.cont], [0, 0, 4010.42]);
  assert.deepEqual(t.dinCont, [{ luna: 'decembrie', suma: 1000 }]);
  Familia.adaugaInCos(s, 'chipsuri', 300); // 6000 lei: 4010,42 din cont, restul pe minus
  Familia.platesteCosul(s);
  t = Familia.totaluriAn(s);
  assert.deepEqual([t.liberi, t.cont], [-1989.58, 0]);
  assert.equal(Familia.inchideLuna(s, 100).mutat, 0); // pe minus: nu ai ce muta
  Familia.incepeLuna(s); // ianuarie: −1989,58 + 11000 − 4500 − 1000
  assert.equal(Familia.totaluriAn(s).liberi, 3510.42);
});

// Un an întreg: în fiecare lună nu muți nimic în cont și nu alegi nimic; întoarce cărțile trase.
function cartiPeAn(d, seed) {
  const s = Familia.anNou(d, {}, seed);
  const rez = [];
  for (let i = 0; i < 11; i++) { Familia.inchideLuna(s, 0); rez.push(Familia.incepeLuna(s)); }
  return rez;
}
function carte(id, extra) {
  return Object.assign({ id: id, tip: 'tentatie', cand: null, verificat: false, variante: [{ id: 'da', cost: 10 }, { id: 'nu', cost: 0 }] }, extra);
}

test('o lună scurtă are cartea ei și o carte trasă la sorți, care respectă „Când” și iese o singură dată pe an', () => {
  const d = dateAn();
  d.cartiLuna = { decembrie: carte('craciun'), iulie: carte('vacanta') };
  d.pachet = [carte('doar-iulie', { cand: ['iulie'] })];
  for (let i = 0; i < 12; i++) d.pachet.push(carte('c' + i));
  const luni = cartiPeAn(d, 7);
  assert.deepEqual(luni[0].carti[0], 'craciun');
  assert.deepEqual(luni[7].carti[0], 'vacanta');
  assert.equal(luni[1].carti[0], null); // ianuarie n-are carte a lunii în datele de test
  const trase = luni.map((l) => l.carti[1]).filter(Boolean);
  assert.equal(trase.length, 11);
  assert.equal(new Set(trase).size, 11); // fără repetări
  luni.forEach((l, i) => { if (l.carti[1] === 'doar-iulie') assert.equal(l.luna, 'iulie'); });
});

test('același seed dă aceleași cărți; alt seed, de obicei, altele', () => {
  const d = dateAn();
  for (let i = 0; i < 30; i++) d.pachet.push(carte('c' + i));
  const a = cartiPeAn(d, 42).map((l) => l.carti[1]);
  assert.deepEqual(cartiPeAn(d, 42).map((l) => l.carti[1]), a);
  assert.notDeepEqual(cartiPeAn(d, 43).map((l) => l.carti[1]), a);
});

test('cel mult 4 neprevăzute mari pe an; fără alte cărți, luna rămâne fără carte trasă', () => {
  const d = dateAn();
  for (let i = 0; i < 10; i++) d.pachet.push(carte('m' + i, { tip: 'neprevazut', mare: true }));
  const trase = cartiPeAn(d, 3).map((l) => l.carti[1]);
  assert.equal(trase.filter(Boolean).length, 4);
});

test('cu „doar verificate” pornit, se trag doar cărțile verificate; cărțile „doar urmare” nu se trag niciodată', () => {
  const d = dateAn();
  d.doarVerificate = true;
  d.pachet = [carte('neverificata'), carte('verificata', { verificat: true }), carte('urmare', { verificat: true, doarUrmare: true })];
  const trase = cartiPeAn(d, 5).map((l) => l.carti[1]).filter(Boolean);
  assert.deepEqual(trase, ['verificata']);
});

test('o variantă își poate alege partea: abonamentul vechi păstrat intră la nevoi, proba păstrată la neplanificate', () => {
  const d = dateAn();
  d.situatii.push({ id: 'abonament-vechi', tip: 'tentatie', variante: [{ id: 'pastrezi', cost: 50, parte: 'nevoi' }, { id: 'anulezi', cost: 0 }] });
  d.situatii.push({ id: 'abonament-proba', tip: 'tentatie', variante: [{ id: 'pastrezi', cost: 30 }, { id: 'anulezi', cost: 10 }] });
  const s = Familia.anNou(d, {}, 1);
  assert.equal(Familia.aplicaSituatie(s, 'abonament-vechi', 'pastrezi').parte, 'nevoi');
  assert.equal(Familia.aplicaSituatie(s, 'abonament-proba', 'pastrezi').parte, 'neplanificate');
  const t = Familia.totaluriAn(s);
  assert.deepEqual([t.nevoi, t.neplanificate], [50, 30]);
});

test('o carte cu venit în plus adaugă bani la banii liberi și la „venit în plus”', () => {
  const d = dateAn();
  d.pachet = [carte('vinzi', { tip: 'venit', variante: [{ id: 'vinzi', cost: 300 }, { id: 'pastrezi', cost: 0 }] })];
  const s = Familia.anNou(d, {}, 1);
  const r = Familia.aplicaSituatie(s, 'vinzi', 'vinzi');
  assert.equal(r.parte, 'venit');
  const t = Familia.totaluriAn(s);
  assert.deepEqual([t.liberi, t.venitPlus], [5800, 300]);
});

test('o plată care se repetă se plătește acum și în fiecare lună rămasă, până o anulezi; intră la „bani care au plecat singuri”', () => {
  const d = dateAn();
  d.pachet = [carte('sala', { variante: [{ id: 'da', cost: 100, seRepeta: true }, { id: 'nu', cost: 0 }] })];
  const s = Familia.anNou(d, {}, 1);
  Familia.aplicaSituatie(s, 'sala', 'da'); // noiembrie
  Familia.inchideLuna(s, 0); Familia.incepeLuna(s); // decembrie
  Familia.inchideLuna(s, 0); Familia.incepeLuna(s); // ianuarie
  assert.equal(Familia.anuleaza(s, 'sala').ok, true);
  Familia.inchideLuna(s, 0); Familia.incepeLuna(s); // februarie: nu se mai plătește
  const t = Familia.totaluriAn(s);
  assert.equal(t.plecateSingure, 300);
  assert.equal(t.neplanificate, 300);
  assert.equal(Familia.anuleaza(s, 'sala').ok, false);
});

test('țeapa intră la neplanificate și are un rând separat', () => {
  const d = dateAn();
  d.pachet = [carte('sms-fals', { variante: [{ id: 'platesti', cost: 250, tepa: true }, { id: 'ignori', cost: 0 }] })];
  const s = Familia.anNou(d, {}, 1);
  Familia.aplicaSituatie(s, 'sms-fals', 'platesti');
  const t = Familia.totaluriAn(s);
  assert.deepEqual([t.neplanificate, t.tepe], [250, 250]);
});

test('o plată amânată în noiembrie se face în săptămâna scrisă (excursia plătită în săptămâna 3)', () => {
  const d = dateAn();
  d.situatii.push({ id: 'excursie', tip: 'tentatie', variante: [
    { id: 'acum', cost: 200 },
    { id: 'saptamana-3', cost: 0, maiTarziu: { cost: 200, saptamana: 3 } },
    { id: 'nu', cost: 0 }] });
  const s = Familia.anNou(d, {}, 1);
  Familia.incepeSaptamana(s);
  Familia.aplicaSituatie(s, 'excursie', 'saptamana-3');
  Familia.incepeSaptamana(s);
  assert.equal(Familia.totaluriAn(s).neplanificate, 0);
  Familia.incepeSaptamana(s);
  assert.equal(Familia.totaluriAn(s).neplanificate, 200);
});

test('o plată amânată peste o lună se face la începutul lunii următoare (regularizarea la gaz în rate)', () => {
  const d = dateAn();
  d.situatii.push({ id: 'gaz-regularizare', tip: 'neprevazut', variante: [
    { id: 'tot-acum', cost: 250 },
    { id: 'in-rate', cost: 100, maiTarziu: { cost: 150, luni: 1 } }] });
  const s = Familia.anNou(d, {}, 1);
  Familia.aplicaSituatie(s, 'gaz-regularizare', 'in-rate');
  assert.equal(Familia.totaluriAn(s).neprevazute, 100);
  Familia.inchideLuna(s, 0); Familia.incepeLuna(s);
  assert.equal(Familia.totaluriAn(s).neprevazute, 250);
  Familia.inchideLuna(s, 0); Familia.incepeLuna(s);
  assert.equal(Familia.totaluriAn(s).neprevazute, 250); // nu se plătește de două ori
});

test('în lunile scurte, „Amână” trimite cartea în luna următoare, o singură dată', () => {
  const d = dateAn();
  d.pachet = [carte('telefon', { seAmana: 'da', variante: [{ id: 'da', cost: 1500 }, { id: 'nu', cost: 0 }] })];
  const s = Familia.anNou(d, {}, 1);
  Familia.inchideLuna(s, 0); Familia.incepeLuna(s); // decembrie
  assert.equal(Familia.aplicaSituatie(s, 'telefon', 'amana').ok, true);
  Familia.inchideLuna(s, 0);
  const ian = Familia.incepeLuna(s);
  assert.deepEqual(ian.revin, [{ tip: 'situatie', id: 'telefon', cant: 1 }]);
  Familia.inchideLuna(s, 0);
  assert.deepEqual(Familia.incepeLuna(s).revin, []); // n-a răspuns: nu mai revine
  assert.equal(Familia.totaluriAn(s).neplanificate, 0);
});

// Joacă tot anul alegând o variantă în decembrie; întoarce urmările apărute, pe luni.
function urmariPeAn(variantaRevizie) {
  const d = dateAn();
  d.cartiLuna = { decembrie: { id: 'revizie', tip: 'nevoie', variante: variantaRevizie } };
  d.pachet = [carte('centrala-strica', { tip: 'neprevazut', mare: true, doarUrmare: true })];
  const s = Familia.anNou(d, {}, 9);
  const rez = {};
  for (let i = 0; i < 11; i++) {
    Familia.inchideLuna(s, 0);
    const l = Familia.incepeLuna(s);
    if (l.luna === 'decembrie') Familia.aplicaSituatie(s, 'revizie', 'amani');
    if (l.urmari.length) rez[l.luna] = l.urmari;
  }
  return rez;
}

test('o urmare cu șansa necompletată (null) nu apare niciodată', () => {
  const rez = urmariPeAn([{ id: 'faci', cost: 300 }, { id: 'amani', cost: 0, urmare: { carte: 'centrala-strica', sansa: null, luna: 'octombrie' } }]);
  assert.deepEqual(rez, {});
});

test('o urmare cu șansă sigură apare în luna scrisă', () => {
  const rez = urmariPeAn([{ id: 'faci', cost: 300 }, { id: 'amani', cost: 0, urmare: { carte: 'centrala-strica', sansa: 1, luna: 'octombrie' } }]);
  assert.deepEqual(rez, { octombrie: ['centrala-strica'] });
});

test('o urmare „într-o lună de mai târziu, la sorți” apare o singură dată, după luna alegerii', () => {
  const rez = urmariPeAn([{ id: 'faci', cost: 300 }, { id: 'amani', cost: 0, urmare: { carte: 'centrala-strica', sansa: 1, laSorti: true } }]);
  const luni = Object.keys(rez);
  assert.equal(luni.length, 1);
  assert.notEqual(luni[0], 'decembrie');
});

// Socoteala de la cartea anului, în bani întregi:
// venit + venit în plus + dobândă = fixe + nevoi + neplanificate + neprevăzute + cont + pușculiță + liberi
function verificaAnul(s) {
  const b = Familia.totaluriAn(s).bani;
  assert.equal(b.venit + b.venitPlus + b.dobanda, b.fixe + b.nevoi + b.neplanificate + b.neprevazute + b.cont + b.pusculita + b.liberi);
}

test('cartea anului: socoteala iese la ban, într-un an cu de toate', () => {
  const d = dateAn();
  d.produse.push({ id: 'cafea', pret: 23.37, nevoie: false });
  d.fixe.push({ id: 'apa', suma: 133.33 });
  d.situatii.push({ id: 'gaz-regularizare', tip: 'neprevazut', variante: [{ id: 'in-rate', cost: 99.99, maiTarziu: { cost: 150.01, luni: 1 } }] });
  d.cartiLuna = { iulie: { id: 'vacanta', tip: 'tentatie', variante: [{ id: 'strainatate', cost: 9876.54 }] } };
  d.pachet = [
    carte('sala', { variante: [{ id: 'da', cost: 149.5, seRepeta: true }] }),
    carte('vinzi', { tip: 'venit', variante: [{ id: 'vinzi', cost: 412.25 }] }),
    carte('sms-fals', { variante: [{ id: 'platesti', cost: 77.7, tepa: true }] }),
    carte('telefon', { seAmana: 'da', variante: [{ id: 'da', cost: 1999.99 }] })
  ];
  const s = Familia.anNou(d, { lapte: 3 }, 11);
  Familia.adaugaInCos(s, 'lapte', 5);
  Familia.adaugaInCos(s, 'cafea', 3);
  Familia.platesteCosul(s);
  Familia.aplicaSituatie(s, 'gaz-regularizare', 'in-rate');
  for (let i = 1; i <= 4; i++) Familia.incepeSaptamana(s);
  verificaAnul(s);
  Familia.inchideLuna(s, 3333.33);
  for (let i = 0; i < 11; i++) {
    const l = Familia.incepeLuna(s);
    l.carti.filter(Boolean).forEach((id) => {
      if (id === 'telefon') Familia.aplicaSituatie(s, id, 'amana');
      else Familia.aplicaSituatie(s, id, ({ sala: 'da', vinzi: 'vinzi', 'sms-fals': 'platesti', vacanta: 'strainatate' })[id]);
    });
    l.revin.forEach((r) => Familia.raspundeAmanat(s, r.id, true));
    verificaAnul(s);
    Familia.inchideLuna(s, i % 2 ? 1234.56 : 0);
    verificaAnul(s);
  }
  const t = Familia.totaluriAn(s);
  assert.equal(t.bani.venit, 12 * 1100000);
  assert.ok(t.dobanda > 0);
});

test('o variantă poate anula o plată lunară („Mai mergeți la sală?” → anulezi)', () => {
  const d = dateAn();
  d.pachet = [
    carte('sala', { variante: [{ id: 'da', cost: 100, seRepeta: true }] }),
    carte('sala-mai-mergeti', { doarUrmare: true, variante: [{ id: 'anulezi', cost: 0, anuleaza: 'sala' }, { id: 'continui', cost: 0 }] })
  ];
  const s = Familia.anNou(d, {}, 1);
  Familia.aplicaSituatie(s, 'sala', 'da');
  Familia.aplicaSituatie(s, 'sala-mai-mergeti', 'anulezi');
  Familia.inchideLuna(s, 0); Familia.incepeLuna(s);
  assert.equal(Familia.totaluriAn(s).plecateSingure, 100);
});

test('o variantă poate împărți banii în două părți (masa de Paște: normalul la nevoi, ce e peste la neplanificate)', () => {
  const d = dateAn();
  d.situatii.push({ id: 'paste', tip: 'nevoie', variante: [{ id: 'masa-mare', cost: 400, parte: 'nevoi', siPeste: { cost: 250, parte: 'neplanificate' } }] });
  const s = Familia.anNou(d, {}, 1);
  Familia.aplicaSituatie(s, 'paste', 'masa-mare');
  const t = Familia.totaluriAn(s);
  assert.deepEqual([t.nevoi, t.neplanificate], [400, 250]);
});

// Al doilea test pe date.js: tot doar forma (sumele sunt încă „?” în CONTINUT.md).
test('date.js pentru an: fixele pe grupe și sezoane, lunile, cărțile lunii, pachetul, urmările duc la cărți care există', () => {
  const D = require('./date.js');
  assert.deepEqual(D.fixe.map((f) => f.id), ['rata', 'impozit', 'asigurare-casa', 'curent-rece', 'curent-cald', 'gaz-rece', 'gaz-cald',
    'apa-canal', 'gunoi', 'internet-telefoane', 'masina', 'sport-matei', 'spaniola-matei', 'meditatii-ioana', 'pian-ioana', 'buzunar-ioana']);
  D.fixe.forEach((f) => assert.ok(['Casa', 'Facturi', 'Mașina', 'Copiii'].includes(f.grupa), f.id));
  // totalul fixelor pe lună, fără mașină: iarna (sezonul rece) și vara (sezonul cald)
  const faraMasina = (sez) => D.fixe.filter((f) => f.id !== 'masina' && (!f.sezon || f.sezon === sez)).reduce((a, f) => a + f.suma, 0);
  assert.equal(faraMasina('rece'), 4954);
  assert.equal(faraMasina('cald'), 4654);
  assert.equal(D.luni.length, 12);
  assert.equal(D.luni[0], 'noiembrie');
  assert.deepEqual(D.sezonRece, ['noiembrie', 'decembrie', 'ianuarie', 'februarie', 'martie']);
  assert.equal(D.dobandaAn, 0.025);
  assert.equal(D.doarVerificate, false);
  assert.deepEqual(Object.keys(D.cartiLuna), D.luni.slice(1));
  // pachetul: 46 de cărți trase la sorți + cărțile care vin doar ca urmare
  assert.equal(D.pachet.filter((c) => !c.doarUrmare).length, 46);
  assert.equal(D.pachet.filter((c) => c.mare).length, 9);
  const ids = D.situatii.map((c) => c.id).concat(D.pachet.map((c) => c.id), Object.values(D.cartiLuna).map((c) => c.id));
  assert.equal(new Set(ids).size, ids.length, 'id-uri unice');
  const toate = D.pachet.concat(Object.values(D.cartiLuna), D.situatii);
  toate.forEach((c) => {
    if (c.cand) c.cand.forEach((l) => assert.ok(D.luni.includes(l), c.id + ': ' + l));
    c.variante.forEach((v) => { if (v.urmare) assert.ok(ids.includes(v.urmare.carte), c.id + ' → ' + v.urmare.carte); });
  });
  // noiembrie: situațiile noi; pana a devenit „mașina s-a stricat”
  ['gaz-regularizare', 'excursie', 'masina-stricata', 'abonament-vechi', 'abonament-proba'].forEach((id) => assert.ok(ids.includes(id), id));
  assert.ok(!ids.includes('pana-masina'));
  // pe datele reale, un an întreg merge fără NaN chiar dacă unele sume sunt încă null
  const s = Familia.anNou(D, {}, 1);
  for (let i = 0; i < 11; i++) { Familia.inchideLuna(s, 0); Familia.incepeLuna(s); }
  const asteptat = D.luni.reduce((a, l) => a + (D.venit - fixeDate(D, l) - (D.pusDeoparte || 0)) * 100, 0); // în bani
  assert.equal(Familia.totaluriAn(s).bani.liberi, asteptat);
});

// ---------- Contul săptămânal, doar în noiembrie (fără an, fără dobândă) ----------
test('puneInCont mută bani din liberi în cont, fără dobândă, cel mult cât ai liber, și ține totalul pus', () => {
  const s = Familia.stareNoua(dateTest(), {}); // liberi 5500, pușculiță 1000
  assert.deepEqual(Familia.puneInCont(s, 2000), { mutat: 2000, cont: 2000 });
  assert.deepEqual(Familia.puneInCont(s, 99999), { mutat: 3500, cont: 5500 }); // doar cât ai liber
  assert.deepEqual(Familia.puneInCont(s, 100), { mutat: 0, cont: 5500 });
  const t = Familia.totaluri(s);
  assert.deepEqual([t.liberi, t.cont, t.pusInCont], [0, 5500, 5500]);
  verificaSuma(t, 11000);
});

test('fără an: când se golește pușculița, plata se ia din cont, apoi soldul trece pe minus', () => {
  const s = Familia.stareNoua(dateTest(), {});
  Familia.puneInCont(s, 5000); // liberi 500
  Familia.adaugaInCos(s, 'chipsuri', 100); // 2000 lei: 500 liberi + 1000 pușculiță + 500 din cont
  Familia.platesteCosul(s);
  let t = Familia.totaluri(s);
  assert.deepEqual([t.liberi, t.pusculita, t.cont], [0, 0, 4500]);
  assert.deepEqual(t.dinCont, [{ saptamana: 0, suma: 500 }]);
  Familia.adaugaInCos(s, 'chipsuri', 250); // 5000 lei: 4500 din cont, 500 pe minus
  Familia.platesteCosul(s);
  t = Familia.totaluri(s);
  assert.deepEqual([t.liberi, t.cont], [-500, 0]);
  verificaSuma(t, 11000);
});

// ---------- Ce ai deja de plătit luna viitoare (pe ecranul final) ----------

function dateLunaViitoare() {
  const d = dateTest();
  d.situatii.push(
    { id: 'gaz', tip: 'neprevazut', variante: [{ id: 'tot', cost: 400 }, { id: 'rate', cost: 200, maiTarziu: { cost: 200, luni: 1 } }] },
    { id: 'abo', tip: 'tentatie', variante: [{ id: 'pastrezi', cost: 26, seRepeta: true }, { id: 'anulezi', cost: 26 }] }
  );
  return d;
}

test('luna viitoare: restul plătit în rate și abonamentul păstrat apar ca datorii pentru luna viitoare', () => {
  const s = Familia.stareNoua(dateLunaViitoare(), {});
  Familia.aplicaSituatie(s, 'gaz', 'rate');
  Familia.aplicaSituatie(s, 'abo', 'pastrezi');
  assert.deepEqual(Familia.lunaViitoare(s), {
    total: 226,
    randuri: [{ id: 'gaz', suma: 200, fel: 'rest' }, { id: 'abo', suma: 26, fel: 'lunar' }]
  });
});

test('luna viitoare: dacă plătești tot acum și anulezi abonamentul, nu ai nimic de plătit', () => {
  const s = Familia.stareNoua(dateLunaViitoare(), {});
  Familia.aplicaSituatie(s, 'gaz', 'tot');
  Familia.aplicaSituatie(s, 'abo', 'anulezi');
  assert.deepEqual(Familia.lunaViitoare(s), { total: 0, randuri: [] });
  // în noiembrie, ambele variante costă la fel; diferența e doar luna viitoare
  assert.equal(Familia.totaluri(s).neplanificate, 26);
});

test('date.js: abonamentele păstrate din noiembrie se repetă, cele anulate nu', () => {
  const D = require('./date.js');
  const v = (id, vid) => D.situatii.find((x) => x.id === id).variante.find((x) => x.id === vid);
  assert.equal(v('abonament-vechi', 'pastrezi').seRepeta, true);
  assert.equal(v('abonament-proba', 'pastrezi').seRepeta, true);
  assert.ok(!v('abonament-proba', 'anulezi').seRepeta);
});

test('Cămara: un coș care ține exact 28 de zile ajunge pentru 4 săptămâni, fără colț', () => {
  const s = Familia.stareNoua(dateTest(), { lapte: 14, paine: 28 });
  Familia.adaugaInCos(s, 'lapte', 14); // 14 × 2 = 28 de zile
  Familia.adaugaInCos(s, 'paine', 28); // 28 × 1 = 28 de zile
  Familia.platesteCosul(s);
  for (let i = 0; i < 4; i++) assert.deepEqual(Familia.incepeSaptamana(s).colt, [], 'săptămâna ' + (i + 1));
  assert.deepEqual(Familia.rezerve(s), { lactate: 0, paine: 0 });
  assert.equal(Familia.totaluri(s).extraColt, 0);
});

test('Cămara: colțul pornește când rezerva nu ajunge pentru săptămâna care începe (mai puțin de 7 zile)', () => {
  const s = Familia.stareNoua(dateTest(), { lapte: 3, paine: 7 });
  Familia.adaugaInCos(s, 'lapte', 3); // 6 zile: nu ajunge
  Familia.adaugaInCos(s, 'paine', 7); // 7 zile: ajunge fix
  Familia.platesteCosul(s);
  const sapt = Familia.incepeSaptamana(s);
  assert.deepEqual(sapt.colt, [{ rezerva: 'lactate', zile: 7, cost: 49 }]);
  // lactate: 6 + 7 de la colț − 7 consumate = 6; pâine: 7 − 7 = 0
  assert.deepEqual(Familia.rezerve(s), { lactate: 6, paine: 0 });
});

test('colțul: prețul celor 7 zile la supermarket, pentru comparația de pe ecran', () => {
  // o zi costă 5 lei la supermarket → 7 zile = 35 lei; la colț, cu 40% în plus, 49 lei
  assert.deepEqual(Familia.pretSupermarket(dateTest(), 'lactate'), { zile: 7, cost: 35 });
  assert.deepEqual(Familia.pretColt(dateTest(), 'lactate'), { zile: 7, cost: 49 });
  const d = dateTest();
  d.produse.find((p) => p.id === 'paine').pret = null;
  assert.equal(Familia.pretSupermarket(d, 'paine'), null);
});

test('Cămara: zilele cu zecimale se adună fără erori de rotunjire', () => {
  const d = dateTest();
  d.produse.find((p) => p.id === 'lapte').tine = 0.1;
  const s = Familia.stareNoua(d, {});
  Familia.adaugaInCos(s, 'lapte', 3); // 3 × 0,1 = 0,3 zile, nu 0,30000000000000004
  Familia.platesteCosul(s);
  assert.equal(Familia.rezerve(s).lactate, 0.3);
});

// ---------- Indicatorul „X din 28 de zile” (Lista și coșul) ----------

test('zileDin: câte zile acoperă o listă sau un coș, pe rezervă, cu rotunjire la sutimi', () => {
  const d = dateTest();
  assert.deepEqual(Familia.zileDin(d, {}), { lactate: 0, paine: 0 });
  // lapte: 2 zile × 3 = 6; pâine: 1 zi × 5 = 5; chipsurile n-au rezervă și nu contează
  assert.deepEqual(Familia.zileDin(d, { lapte: 3, paine: 5, chipsuri: 2 }), { lactate: 6, paine: 5 });
  d.produse.find((p) => p.id === 'lapte').tine = 0.1;
  assert.deepEqual(Familia.zileDin(d, { lapte: 3 }), { lactate: 0.3, paine: 0 });
});

test('zileDin pe datele reale: coșul normal din consum acoperă cel puțin 28 de zile în fiecare categorie', () => {
  const D = require('./date.js');
  const normal = { lapte: 20, iaurt: 8, telemea: 3, cascaval: 4, unt: 4, oua: 6, 'paine-alba': 36, 'paine-integrala': 12, cornuri: 8,
    'piept-pui': 5, 'pulpe-pui': 5, 'carne-tocata': 8, carnati: 4, peste: 2, cartofi: 6, ceapa: 6, morcovi: 4, rosii: 10, castraveti: 8,
    mere: 6, banane: 5, portocale: 4, ulei: 4, faina: 2, zahar: 3, orez: 2, paste: 8, malai: 2, fasole: 4, cafea: 2, apa: 4,
    'detergent-rufe': 1, 'detergent-vase': 2, 'solutie-pardoseala': 1, 'saci-menajeri': 2, 'hartie-bucatarie': 2, 'hartie-igienica': 3,
    'pasta-dinti': 2, sapun: 1, sampon: 1, 'gel-dus': 2, caiete: 1, pixuri: 1, 'caiete-mate': 1, 'bloc-desen': 1, lipici: 1 };
  const z = Familia.zileDin(D, normal);
  D.rezerve.forEach((r) => assert.ok(z[r.id] >= 28, r.id + ': ' + z[r.id]));
});

// ---------- Pușculița aleasă la final și estimarea de la început ----------

// Date de test fără „Pus deoparte” automat: 11000 − 4500 fixe = 6500 liberi.
function faraPus() { const d = dateTest(); d.pusDeoparte = 0; return d; }

test('pușculița: minim 0 lei e acceptat și nu mută nimic', () => {
  const s = Familia.stareNoua(faraPus(), {});
  assert.deepEqual(Familia.punePusculita(s, 0), { ok: true, pus: 0, pusculita: 0 });
  const t = Familia.totaluri(s);
  assert.deepEqual([t.liberi, t.pusculita, t.pusInPusculita], [6500, 0, 0]);
  verificaSuma(t, 11000);
});

test('pușculița: maximul („tot”) mută exact banii rămași', () => {
  const s = Familia.stareNoua(faraPus(), {});
  Familia.adaugaInCos(s, 'chipsuri', 25); // 500 lei
  Familia.platesteCosul(s);
  assert.deepEqual(Familia.punePusculita(s, 6000), { ok: true, pus: 6000, pusculita: 6000 });
  const t = Familia.totaluri(s);
  assert.deepEqual([t.liberi, t.pusculita, t.pusInPusculita], [0, 6000, 6000]);
  verificaSuma(t, 11000);
});

test('pușculița: o sumă peste banii rămași sau negativă e refuzată și nu schimbă nimic', () => {
  const s = Familia.stareNoua(faraPus(), {});
  const r = Familia.punePusculita(s, 6500.01);
  assert.equal(r.ok, false);
  assert.match(r.motiv, /6500/);
  assert.equal(Familia.punePusculita(s, -1).ok, false);
  assert.equal(Familia.punePusculita(s, NaN).ok, false);
  const t = Familia.totaluri(s);
  assert.deepEqual([t.liberi, t.pusculita], [6500, 0]);
});

test('pușculița: dacă banii liberi sunt pe minus, singura alegere e 0', () => {
  const s = Familia.stareNoua(faraPus(), {});
  Familia.adaugaInCos(s, 'chipsuri', 330); // 6600 lei → 100 pe minus
  Familia.platesteCosul(s);
  assert.equal(Familia.totaluri(s).liberi, -100);
  assert.equal(Familia.punePusculita(s, 1).ok, false);
  assert.equal(Familia.punePusculita(s, 0).ok, true);
});

// ---------- Cei 3 indicatori (funcții pure) ----------

test('indicatorul 1: estimare exactă → 0%, „mică”', () => {
  assert.deepEqual(Familia.indicatorEstimare(9000, 9000), { crezut: 9000, real: 9000, procent: 0, marime: 'mică' });
});

test('indicatorul 1: estimare foarte departe → procent mare, „mare”', () => {
  assert.deepEqual(Familia.indicatorEstimare(1000, 10000), { crezut: 1000, real: 10000, procent: 90, marime: 'mare' });
  // mai mult decât ai cheltuit contează la fel: diferența e în valoare absolută
  assert.equal(Familia.indicatorEstimare(15000, 10000).procent, 50);
});

test('indicatorul 1: pragul de 10% (cifră inventată pentru joc): sub 10% e „mică”, de la 10% e „mare”', () => {
  assert.equal(Familia.PRAG_ESTIMARE, 10);
  assert.equal(Familia.indicatorEstimare(9001, 10000).marime, 'mică');  // 9,99%
  assert.equal(Familia.indicatorEstimare(9000, 10000).marime, 'mare');  // exact 10%
  assert.equal(Familia.indicatorEstimare(9001, 10000).procent, 10);     // pe ecran, rotunjit
});

test('indicatorul 2: coș fără nimic în afara listei → 100% după plan', () => {
  const s = Familia.stareNoua(dateTest(), { lapte: 3 });
  Familia.adaugaInCos(s, 'lapte', 3);
  Familia.platesteCosul(s);
  assert.deepEqual(Familia.indicatorPlan(s), { peLista: 30, inAfara: 0, procent: 100 });
  assert.deepEqual(Familia.inAfaraListei(s), []);
});

test('indicatorul 2: banii din magazin, separați „de pe listă / în afara listei”, din toate drumurile', () => {
  const s = Familia.stareNoua(dateTest(), { lapte: 2 });
  Familia.adaugaInCos(s, 'lapte', 3);    // 2 pe listă (20) + 1 peste (10)
  Familia.adaugaInCos(s, 'chipsuri', 1); // 20, în afara listei
  Familia.platesteCosul(s);
  Familia.adaugaInCos(s, 'chipsuri', 1); // un drum scurt: încă 20
  Familia.platesteCosul(s);
  assert.deepEqual(Familia.indicatorPlan(s), { peLista: 20, inAfara: 50, procent: 28 }); // 20 / 70 = 28,6%, rotunjit în jos
  assert.deepEqual(Familia.inAfaraListei(s), [{ id: 'lapte', cant: 1 }, { id: 'chipsuri', cant: 2 }]);
  // fără nimic cumpărat din magazin: nu există procent
  assert.equal(Familia.indicatorPlan(Familia.stareNoua(dateTest(), {})).procent, null);
});

test('indicatorul 3: regret — 0 din 0, și câte „Nu aș mai cumpăra” din N', () => {
  assert.deepEqual(Familia.indicatorRegret([]), { n: 0, m: 0 });
  assert.deepEqual(Familia.indicatorRegret(['da', 'nu', 'nu']), { n: 3, m: 2 });
});

// ---------- Cronometrul magazinului (cu ceas fals: „acum” e dat de test, în milisecunde) ----------

test('cronometrul: 180 de secunde, avertizare la 30, gata la 0', () => {
  const c = Familia.cronometruNou(180, 30);
  Familia.cronometruPorneste(c, 0);
  assert.deepEqual([Familia.cronometruRamas(c, 0), Familia.cronometruFaza(c, 0)], [180, 'normal']);
  assert.deepEqual([Familia.cronometruRamas(c, 149000), Familia.cronometruFaza(c, 149000)], [31, 'normal']);
  assert.deepEqual([Familia.cronometruRamas(c, 150000), Familia.cronometruFaza(c, 150000)], [30, 'avertizare']);
  assert.deepEqual([Familia.cronometruRamas(c, 180000), Familia.cronometruFaza(c, 180000)], [0, 'gata']);
  assert.deepEqual([Familia.cronometruRamas(c, 999000), Familia.cronometruFaza(c, 999000)], [0, 'gata']);
});

test('cronometrul: oprit (pe Listă sau la casă) nu scade; pornit din nou continuă de unde a rămas', () => {
  const c = Familia.cronometruNou(180, 30);
  assert.equal(Familia.cronometruRamas(c, 50000), 180); // nepornit
  Familia.cronometruPorneste(c, 0);
  Familia.cronometruOpreste(c, 60000);              // 60 s în magazin
  assert.equal(Familia.cronometruRamas(c, 100000), 120);
  Familia.cronometruPorneste(c, 100000);            // înapoi în magazin
  Familia.cronometruPorneste(c, 110000);            // a doua pornire nu resetează
  assert.equal(Familia.cronometruRamas(c, 160000), 60);
  Familia.cronometruOpreste(c, 160000);
  Familia.cronometruOpreste(c, 170000);             // a doua oprire nu schimbă nimic
  assert.equal(Familia.cronometruRamas(c, 500000), 60);
});

// Pe ecran se spune „magazinul de lângă casă”, niciodată „colț” (în nicio formă). Numele din cod (colt, coltAdaos) rămân.
// Caută în tot ce poate ajunge pe ecran: textul din index.html și șirurile din cos.js, luna.js, date.js, varietate.js (fără comentarii).
test('textul vizibil nu conține «colț»', () => {
  const fs = require('fs');
  const path = require('path');
  const citeste = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8');
  const html = citeste('../index.html').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '');
  // comentariile JS: /* … */ și // până la capătul rândului (dar nu „//” din „https://”)
  const faraComentarii = (js) => js.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/.*$/gm, '$1');
  const surse = { 'index.html': html, 'cos.js': faraComentarii(citeste('cos.js')), 'luna.js': faraComentarii(citeste('luna.js')),
    'date.js': faraComentarii(citeste('date.js')), 'varietate.js': faraComentarii(citeste('varietate.js')) };
  Object.entries(surse).forEach(([f, text]) => {
    const gasit = text.match(/.{0,30}colț.{0,30}/i);
    assert.equal(gasit, null, f + ': „' + (gasit && gasit[0]) + '”');
  });
});

// ---------- Bara de jos a Listei: câte categorii ajung ----------
test('sumarAcoperire: 0, 3 și 8 din 8 categorii ajung; lipsă = sub 28 de zile', () => {
  const D = require('./date.js');
  const toate = D.rezerve.map((r) => r.id);
  const zile = (cate) => Object.fromEntries(toate.map((id, i) => [id, i < cate ? 28 : 27.99]));
  assert.deepEqual(Familia.sumarAcoperire(D, {}, 28), { total: 8, ajung: 0, lipsesc: toate });
  assert.deepEqual(Familia.sumarAcoperire(D, zile(3), 28), { total: 8, ajung: 3, lipsesc: toate.slice(3) });
  assert.deepEqual(Familia.sumarAcoperire(D, zile(8), 28), { total: 8, ajung: 8, lipsesc: [] });
  // aceleași cifre ca indicatorul de pe ecran: din zileDin
  const s = Familia.sumarAcoperire(D, Familia.zileDin(D, { caiete: 3 }), 28);
  assert.equal(s.ajung, 1);
  assert.ok(!s.lipsesc.includes('scoala'));
});

// ---------- Stocul magazinului ----------
test('limiteazaLaStoc: întreg între 0 și stoc; fără stoc în date, fără limită', () => {
  const D = { produse: [{ id: 'lapte', stoc: 43 }, { id: 'paine' }], rezerve: [] };
  assert.deepEqual(Familia.limiteazaLaStoc(D, 'lapte', 0), { cant: 0, taiat: false, stoc: 43 });
  assert.deepEqual(Familia.limiteazaLaStoc(D, 'lapte', -3), { cant: 0, taiat: false, stoc: 43 });
  assert.deepEqual(Familia.limiteazaLaStoc(D, 'lapte', '10'), { cant: 10, taiat: false, stoc: 43 });
  assert.deepEqual(Familia.limiteazaLaStoc(D, 'lapte', 43), { cant: 43, taiat: false, stoc: 43 });
  assert.deepEqual(Familia.limiteazaLaStoc(D, 'lapte', 44), { cant: 43, taiat: true, stoc: 43 });
  assert.deepEqual(Familia.limiteazaLaStoc(D, 'lapte', 'abc'), { cant: 0, taiat: false, stoc: 43 });
  assert.deepEqual(Familia.limiteazaLaStoc(D, 'paine', 5000), { cant: 5000, taiat: false, stoc: null });
  assert.equal(Familia.stoc(D, 'lapte'), 43);
  assert.equal(Familia.stoc(D, 'paine'), null);
});

test('adaugaInCos nu trece de stoc; „+” la stoc nu schimbă nimic', () => {
  const d = dateTest();
  d.produse = d.produse.map((p, i) => (i === 0 ? Object.assign({}, p, { stoc: 5 }) : p));
  const id = d.produse[0].id;
  const s = Familia.stareNoua(d, {});
  assert.equal(Familia.adaugaInCos(s, id, 3).taiat, false);
  assert.equal(s.cos[id], 3);
  assert.equal(Familia.adaugaInCos(s, id, 10).taiat, true);
  assert.equal(s.cos[id], 5);
  assert.deepEqual(Familia.adaugaInCos(s, id, 1), { ok: false, motiv: 'stoc', stoc: 5 });
  assert.equal(s.cos[id], 5);
  // după ce scoți, poți pune la loc până la stoc
  Familia.scoateDinCos(s, id, 2);
  assert.equal(Familia.adaugaInCos(s, id, 2).ok, true);
  assert.equal(s.cos[id], 5);
});

test('date.js: fiecare produs are stoc întreg > 0 și nicio categorie nu e imposibil de acoperit din stoc', () => {
  const D = require('./date.js');
  D.produse.forEach((p) => assert.ok(Number.isInteger(p.stoc) && p.stoc > 0, p.id + ': ' + p.stoc));
  D.rezerve.forEach((r) => {
    const zile = D.produse.filter((p) => p.rezerva === r.id).reduce((a, p) => a + p.stoc * p.tine, 0);
    assert.ok(zile >= 28, r.id + ': din tot stocul ies doar ' + zile + ' zile');
  });
});
