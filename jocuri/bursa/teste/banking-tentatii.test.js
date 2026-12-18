// banking-tentatii.test.js: tentațiile lunii și fantomele de pe final (redesign 2). Rulează cu: node --test jocuri/bursa/teste/
// Prețurile tentațiilor sunt inventate pentru joc. Testele verifică regulile din docs/IDEI-bursa.md.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../banking-motor.js');
const T = require('../banking-tentatii.js');
const Fa = require('../banking-fantome.js');

function nou(seed) { const s = M.creeaza(); T.pregateste(s, seed); return s; }
// Joacă până la sfârșitul anului; la începutul fiecărei luni rulează `laInceput(s)`
function pana(s, luna, laInceput) {
  if (laInceput) laInceput(s);
  while (!s.terminat && s.luna < luna) { M.lunaUrmatoare(s); if (laInceput && !s.terminat) laInceput(s); }
  return s;
}

// ---------- cheltuie(): singurul loc prin care ies bani din joc pentru tentații ----------
test('cheltuie scoate exact suma din Pușculiță și scade totalul cu ea', () => {
  const s = M.creeaza();
  const inainte = M.total(s), p0 = s.buget.pusculita;
  const r = M.cheltuie(s, 180, 'tentatie');
  assert.equal(r.ok, true);
  assert.equal(s.buget.pusculita, p0 - 180);
  assert.equal(M.total(s), inainte - 180);
  assert.deepEqual(s.jurnal[s.jurnal.length - 1], { luna: 1, fel: 'cheltuiala', tinta: 'tentatie', lei: 180 });
});
test('cheltuie refuză: sumă nevalidă, mai mult decât în Pușculiță, joc terminat (fără să schimbe ceva)', () => {
  const s = M.creeaza();
  const copie = JSON.stringify(s);
  assert.equal(M.cheltuie(s, 0, 'x').motiv, 'suma');
  assert.equal(M.cheltuie(s, -5, 'x').motiv, 'suma');
  assert.equal(M.cheltuie(s, NaN, 'x').motiv, 'suma');
  assert.equal(M.cheltuie(s, s.buget.pusculita + 1, 'x').motiv, 'bani');
  assert.equal(JSON.stringify(s), copie, 'starea a rămas neatinsă');
  s.terminat = true;
  assert.equal(M.cheltuie(s, 10, 'x').motiv, 'terminat');
});

// ---------- Planul: ce tentații apar și când (cu seed) ----------
test('același seed dă același plan; planul are 4 tentații diferite, în luni diferite, între 2 și 11', () => {
  const a = nou(12345), b = nou(12345);
  assert.deepEqual(a.tentatii.plan, b.tentatii.plan);
  const luni = Object.keys(a.tentatii.plan).map(Number);
  assert.equal(luni.length, T.CATE);
  luni.forEach((l) => assert.ok(l >= 2 && l <= 11, 'luna ' + l));
  const ids = Object.values(a.tentatii.plan);
  assert.equal(new Set(ids).size, ids.length, 'fără tentații repetate');
  ids.forEach((id) => assert.ok(T.TENTATII.some((t) => t.id === id)));
});
test('seed-uri diferite dau, de obicei, planuri diferite', () => {
  const planuri = new Set([1, 2, 3, 4, 5, 6, 7, 8].map((x) => JSON.stringify(nou(x).tentatii.plan)));
  assert.ok(planuri.size >= 5);
});
test('fiecare tentație are text, preț întreg pozitiv și id unic', () => {
  assert.ok(T.TENTATII.length >= T.CATE * 2, 'destule ca să varieze de la joc la joc');
  assert.equal(new Set(T.TENTATII.map((t) => t.id)).size, T.TENTATII.length);
  T.TENTATII.forEach((t) => { assert.ok(t.text.length > 10); assert.ok(Number.isInteger(t.pret) && t.pret > 0); });
});

// ---------- Decizia ----------
test('„O iau”: prețul iese din Pușculiță, totalul scade exact cu el, decizia se ține minte', () => {
  const s = nou(7);
  const luna = Number(Object.keys(s.tentatii.plan)[0]);
  pana(s, luna);
  const t = T.aLunii(s);
  assert.ok(t, 'în luna planului există o tentație');
  const inainte = M.total(s), p0 = s.buget.pusculita;
  const r = T.decide(s, 'ia');
  assert.equal(r.ok, true);
  assert.equal(M.total(s), Math.round((inainte - t.pret) * 100) / 100);
  assert.equal(s.buget.pusculita, Math.round((p0 - t.pret) * 100) / 100);
  assert.equal(s.tentatii.decizii[luna], 'ia');
  assert.equal(T.decide(s, 'ia').motiv, 'decis', 'a doua oară nu mai plătește');
  assert.equal(M.total(s), Math.round((inainte - t.pret) * 100) / 100);
});
test('„Trec peste”: banii nu se mișcă deloc', () => {
  const s = nou(7);
  pana(s, Number(Object.keys(s.tentatii.plan)[0]));
  const copie = JSON.stringify({ b: s.buget, t: M.total(s) });
  assert.equal(T.decide(s, 'refuz').ok, true);
  assert.equal(JSON.stringify({ b: s.buget, t: M.total(s) }), copie);
});
test('în lunile fără tentație, decide refuză și nu schimbă nimic', () => {
  const s = nou(7);
  const fara = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].find((l) => !s.tentatii.plan[l]);
  pana(s, fara);
  assert.equal(T.aLunii(s), null);
  assert.equal(T.decide(s, 'ia').motiv, 'fara-tentatie');
});
test('fără destui bani în Pușculiță: „O iau” e refuzat, cu motivul „bani”, iar nimic nu se schimbă', () => {
  const s = nou(7);
  const luna = Number(Object.keys(s.tentatii.plan)[0]);
  pana(s, luna, (x) => { if (x.buget.pusculita > 0) M.pune(x, 'depozit', x.buget.pusculita); });
  assert.equal(s.buget.pusculita, 0);
  const t = T.aLunii(s);
  assert.equal(T.poate(s).ok, false);
  assert.equal(T.decide(s, 'ia').motiv, 'bani');
  assert.equal(s.tentatii.decizii[luna], undefined, 'poți decide după ce scoți bani');
  M.scoate(s, 'depozit', t.pret);
  assert.equal(T.decide(s, 'ia').ok, true);
});
test('efectul asupra scopului: procentul de acum și cel de după, fără să schimbe starea', () => {
  const s = nou(7);
  M.alegeScop(s, 'casti'); // 750 lei, iar la start ai 1.100: scopul e atins
  pana(s, Number(Object.keys(s.tentatii.plan)[0]));
  const copie = JSON.stringify(s);
  const e = T.efectScop(s);
  assert.equal(JSON.stringify(s), copie);
  assert.equal(e.acum, M.progresScop(s).procent);
  assert.ok(e.dupa <= e.acum);
  const s2 = nou(7);
  pana(s2, Number(Object.keys(s2.tentatii.plan)[0]));
  assert.equal(T.efectScop(s2), null, 'fără scop ales: nimic de arătat');
});

// ---------- Invariantul banilor, pe tot anul ----------
test('pe tot anul: total final = total fără tentații − prețul tentațiilor luate (banii nu apar și nu dispar)', () => {
  for (const seed of [1, 99, 2024, 777]) {
    for (const strategie of ['ia', 'refuz', 'alternativ']) {
      const cu = nou(seed), fara = nou(seed);
      let platit = 0, k = 0;
      const pas = (x) => {
        const t = T.aLunii(x);
        if (!t) return;
        const alegere = strategie === 'alternativ' ? (k++ % 2 ? 'ia' : 'refuz') : strategie;
        const r = T.decide(x, alegere);
        if (r.ok && alegere === 'ia') platit += t.pret;
      };
      pana(cu, 12, pas); M.lunaUrmatoare(cu);
      pana(fara, 12); M.lunaUrmatoare(fara);
      assert.equal(Math.round((M.total(fara) - platit) * 100) / 100, M.total(cu), 'seed ' + seed + ', ' + strategie);
      assert.ok(cu.buget.pusculita >= 0, 'Pușculița nu intră pe minus din cauza tentațiilor');
      assert.equal(T.rezumat(cu).cheltuit, platit);
    }
  }
});
test('rezumatul de final: câte ai luat și câte ai lăsat; ce nu ai hotărât contează ca lăsat', () => {
  const s = nou(31);
  let k = 0;
  pana(s, 12, (x) => { if (T.aLunii(x) && k++ === 0) T.decide(x, 'ia'); }); M.lunaUrmatoare(s);
  const r = T.rezumat(s);
  assert.equal(r.luate.length, 1);
  assert.equal(r.lasate.length, T.CATE - 1);
  assert.equal(r.cheltuit, r.luate[0].pret);
  assert.ok(r.inDepozit >= r.cheltuit, 'în Depozit ar fi crescut');
  assert.ok(r.inDepozit < r.cheltuit * 1.1, 'dar puțin, nu de zece ori');
  assert.match(r.text, /Ai luat 1 din 4 tentații/);
});
test('rezumatul fără nicio tentație luată', () => {
  const s = nou(31);
  pana(s, 12); M.lunaUrmatoare(s);
  const r = T.rezumat(s);
  assert.equal(r.cheltuit, 0);
  assert.equal(r.inDepozit, 0);
  assert.match(r.text, /Ai trecut peste toate cele 4 tentații/);
});
test('o stare veche, fără tentații (pregateste nechemat): modulul nu crapă', () => {
  const s = M.creeaza();
  assert.equal(T.aLunii(s), null);
  assert.equal(T.decide(s, 'ia').motiv, 'fara-tentatie');
  assert.equal(T.rezumat(s).cheltuit, 0);
});

// ---------- Fantomele ----------
test('fantomele: trei strategii, mereu aceleași cifre (scenariul e fix)', () => {
  const a = Fa.calculeaza(), b = Fa.calculeaza();
  assert.deepEqual(a, b);
  assert.deepEqual(a.map((f) => f.id), ['pusculita', 'depozit', 'actiuni']);
  a.forEach((f) => { assert.ok(f.total > 0); assert.ok(f.nume.length > 3); });
});
test('fantoma Pușculiță = start + toți banii de buzunar − surprizele (aceeași cifră ca textul de final)', () => {
  const F = require('../banking-final.js');
  const s = M.creeaza();
  pana(s, 12); M.lunaUrmatoare(s);
  const p = Fa.calculeaza().find((f) => f.id === 'pusculita');
  // calculat de mână aici, ca testul să verifice ceva (finalul ia cifra chiar de la fantomă)
  const surprize = s.surprize.reduce((a, x) => a + (typeof x.suma === 'number' ? x.suma : 0), 0);
  assert.equal(p.total, M.DATE.bani.start + s.buzunarPrimit - surprize);
  assert.equal(Fa.total('pusculita'), p.total);
  assert.equal(F.comparatiePusculita(s).doarPusculita, p.total);
});
test('fantoma Depozit are mai mult decât Pușculița (dobânda), fără să fi pierdut ceva', () => {
  const f = Fa.calculeaza();
  assert.ok(f.find((x) => x.id === 'depozit').total > f.find((x) => x.id === 'pusculita').total);
});
test('fantoma Acțiuni chiar a investit: totalul ei diferă de Pușculiță', () => {
  const f = Fa.calculeaza();
  assert.notEqual(f.find((x) => x.id === 'actiuni').total, f.find((x) => x.id === 'pusculita').total);
});
test('barele de final: tu + 3 fantome, lățimi între 0 și 1, cea mai mare = 1, scopul pe aceeași scară', () => {
  const s = nou(5);
  M.alegeScop(s, 'telefon');
  pana(s, 12); M.lunaUrmatoare(s);
  const g = Fa.grafic(s);
  assert.equal(g.bare.length, 4);
  assert.equal(g.bare[0].id, 'tu');
  assert.equal(g.bare[0].total, M.total(s));
  const max = Math.max(...g.bare.map((x) => x.total), g.scop ? g.scop.suma : 0);
  g.bare.forEach((x) => { assert.ok(x.latime >= 0 && x.latime <= 1); assert.equal(x.latime, x.total / max); });
  assert.equal(g.scop.pozitie, g.scop.suma / max);
  assert.ok(g.text.length > 20);
});
test('barele fără scop ales: scop null, restul la fel', () => {
  const s = nou(5);
  pana(s, 12); M.lunaUrmatoare(s);
  const g = Fa.grafic(s);
  assert.equal(g.scop, null);
  assert.equal(g.bare.length, 4);
});

// ---------- Textele (recenzia etapei 3) ----------
test('lipsesc mai puțin de 50 de bani: suma care lipsește e rotunjită în sus, nu „0 lei”', () => {
  const s = nou(7);
  const luna = Number(Object.keys(s.tentatii.plan)[0]);
  pana(s, luna, (x) => { if (x.buget.pusculita > 0) M.pune(x, 'depozit', x.buget.pusculita); });
  const t = T.aLunii(s);
  M.scoate(s, 'depozit', t.pret - 0.3);
  const p = T.poate(s);
  assert.equal(p.motiv, 'bani');
  assert.equal(p.lipsesc, 1);
  M.scoate(s, 'depozit', 1);
  assert.equal(T.decide(s, 'ia').ok, true, 'după ce scoți suma arătată, poți s-o iei');
});
test('rândul despre scop: fără „100% → 100%”, fără rând când nu se schimbă nimic', () => {
  assert.equal(T.textEfect({ acum: 60, dupa: 45 }), 'Acum ești la 60% din scop. Dacă o iei, ajungi la 45%.');
  assert.equal(T.textEfect({ acum: 100, dupa: 100 }), 'Ai atins scopul. Chiar dacă o iei, rămâi peste el.');
  assert.equal(T.textEfect({ acum: 40, dupa: 40 }), null);
  assert.equal(T.textEfect(null), null);
});
test('sumele în frazele noi: „160 de lei”, „15 lei”, „1 leu”, „1.200 de lei”', () => {
  assert.equal(T.leiText(160), '160 de lei');
  assert.equal(T.leiText(15), '15 lei');
  assert.equal(T.leiText(1), '1 leu');
  assert.equal(T.leiText(0), '0 lei');
  assert.equal(T.leiText(101), '101 lei');
  assert.equal(T.leiText(119.6), '120 de lei');
  assert.equal(T.leiText(1200), '1.200 de lei');
});
test('rezumatul: „Dacă banii ăștia stăteau în Depozit” și „de lei”', () => {
  const s = nou(31);
  let k = 0;
  pana(s, 12, (x) => { if (T.aLunii(x) && k++ === 0) T.decide(x, 'ia'); }); M.lunaUrmatoare(s);
  const r = T.rezumat(s);
  assert.match(r.text, new RegExp('pe ' + T.leiText(r.cheltuit).replace('.', '\\.') + '\\. Dacă banii ăștia stăteau în Depozit, la final erau '));
  assert.ok(r.text.endsWith('la final erau ' + T.leiText(r.inDepozit) + '.'));
});
