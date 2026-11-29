// banking-grafic.test.js: funcțiile pure ale graficelor (doar interfață, nu schimbă motorul).
// Rulează cu: node --test jocuri/bursa/teste/
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../banking-motor.js');
const G = require('../banking-grafic.js');

function joacaPana(luna, plan) {
  const s = M.creeaza();
  if (plan) plan(s);
  while (s.luna < luna) { M.lunaUrmatoare(s); if (plan) plan(s); }
  return s;
}

test('seria unui activ: doar lunile jucate, de la apariție, cu 100 de lei la start', () => {
  const s = joacaPana(8);
  const t = G.serie(s, 'titluri');
  assert.deepEqual(t.map((p) => p.luna), [3, 4, 5, 6, 7, 8]);
  assert.equal(t[0].valoare, 100);
  assert.deepEqual(G.serie(s, 'kiteGames').map((p) => p.luna), [5, 6, 7, 8]);
  assert.deepEqual(G.serie(s, 'zbangCoin'), []); // moneda n-a apărut încă
  assert.deepEqual(G.serie(s, 'depozit').map((p) => p.luna), [1, 2, 3, 4, 5, 6, 7, 8]);
});

test('capetele lunii sunt exact valorile din motor', () => {
  const s = joacaPana(12);
  ['titluri', 'aur', 'kiteGames', 'neoPharma'].forEach((id) => {
    const ist = s.istoric[id];
    G.serie(s, id).forEach((p, i) => assert.equal(p.valoare, 100 * ist[i].pret / ist[0].pret, id + ' luna ' + p.luna));
    // și în seria detaliată (cu punctele intermediare), capetele rămân neatinse
    const det = G.detaliata(id, G.serie(s, id)).filter((p) => !p.intermediar);
    det.forEach((p, i) => assert.equal(p.valoare, 100 * ist[i].pret / ist[0].pret));
  });
  const z = s.zona.istoric.zbangCoin;
  G.serie(s, 'zbangCoin').forEach((p, i) => assert.equal(p.valoare, 100 * z[i].pret / z[0].pret));
});

test('intervalul: „Tot”, „Ultimele 3 luni”, „Ultimele 6 luni”, „de la X la Y”, doar luni jucate', () => {
  const s = joacaPana(10);
  const ser = G.serie(s, 'titluri'); // lunile 3–10
  assert.deepEqual(G.interval(ser, { fel: 'tot' }).map((p) => p.luna), [3, 4, 5, 6, 7, 8, 9, 10]);
  assert.deepEqual(G.interval(ser, { fel: 'ultimele', luni: 3 }).map((p) => p.luna), [7, 8, 9, 10]);
  assert.deepEqual(G.interval(ser, { fel: 'ultimele', luni: 6 }).map((p) => p.luna), [4, 5, 6, 7, 8, 9, 10]);
  assert.deepEqual(G.interval(ser, { fel: 'intre', de: 5, la: 8 }).map((p) => p.luna), [5, 6, 7, 8]);
  assert.deepEqual(G.interval(ser, { fel: 'intre', de: 8, la: 5 }).map((p) => p.luna), [5, 6, 7, 8], 'invers = la fel');
  assert.deepEqual(G.interval(ser, { fel: 'intre', de: 1, la: 12 }).map((p) => p.luna), [3, 4, 5, 6, 7, 8, 9, 10], 'doar luni jucate');
  assert.deepEqual(G.interval(G.serie(s, 'kiteGames'), { fel: 'ultimele', luni: 6 }).map((p) => p.luna), [5, 6, 7, 8, 9, 10]);
});

test('punctele intermediare: 4 între două luni, deterministe, fără să atingă capetele', () => {
  const a = { luna: 7, valoare: 110 }, b = { luna: 8, valoare: 90 };
  const p1 = G.puncteIntermediare('kiteGames', a, b);
  const p2 = G.puncteIntermediare('kiteGames', a, b);
  assert.equal(p1.length, 4);
  assert.deepEqual(p1, p2, 'același rezultat la fiecare joc');
  p1.forEach((p) => { assert.ok(p.luna > 7 && p.luna < 8); assert.equal(p.intermediar, true); });
  assert.notDeepEqual(G.puncteIntermediare('zbangCoin', a, b), p1, 'alt activ, altă formă');
  // Depozitul nu tremură: punctele stau pe linia dreaptă
  G.puncteIntermediare('depozit', { luna: 1, valoare: 100 }, { luna: 2, valoare: 100.4 })
    .forEach((p) => assert.ok(Math.abs(p.valoare - (100 + 0.4 * (p.luna - 1))) < 1e-9));
});

test('punctele intermediare nu ating motorul: starea e la fel înainte și după desen', () => {
  const s = joacaPana(12);
  const inainte = JSON.stringify(s);
  ['titluri', 'aur', 'kiteGames', 'zbangCoin', 'depozit'].forEach((id) => G.desen(id, G.serie(s, id), G.luniCuBani(s, id)));
  assert.equal(JSON.stringify(s), inainte);
});

test('direcția și schimbarea pe interval: verde peste start, roșu sub; procentul corect', () => {
  const s = joacaPana(12);
  const z = G.serie(s, 'zbangCoin'); // 100 → 160 → 120 → 60
  assert.equal(G.schimbare(G.interval(z, { fel: 'intre', de: 9, la: 10 })).directie, 'urca');
  const tot = G.schimbare(z);
  assert.equal(tot.directie, 'scade');
  assert.ok(Math.abs(tot.procent + 40) < 1e-9);
  assert.equal(G.schimbare(G.serie(s, 'depozit')).directie, 'urca');
});

test('semnul pe lunile în care ai pus bani și desenul SVG', () => {
  const s = joacaPana(9, (st) => { if (st.luna === 6) M.pune(st, 'kiteGames', 100); if (st.luna === 8) M.pune(st, 'kiteGames', 50); });
  assert.deepEqual(G.luniCuBani(s, 'kiteGames'), [6, 8]);
  const d = G.desen('kiteGames', G.serie(s, 'kiteGames'), G.luniCuBani(s, 'kiteGames'));
  assert.equal((d.svg.match(/class="grafic-pus"/g) || []).length, 2);
  assert.match(d.svg, /class="grafic-start"/);
  assert.equal(d.puncte.length, 5); // lunile 5–9
  // o singură lună: nu se desenează nimic
  assert.equal(G.desen('aur', [{ luna: 7, valoare: 100 }], []).svg, '');
});

test('cifrele jocului nu se schimbă: doar Pușculiță 1.650, jucătorul sigur 1.706', () => {
  const doar = M.creeaza(); while (!doar.terminat) M.lunaUrmatoare(doar);
  assert.equal(M.total(doar), 1650);
  const sig = M.creeaza();
  const plan = (st) => { const x = st.buget.pusculita - 250; if (x <= 0) return; if (st.luna >= 3) { M.pune(st, 'titluri', x / 2); M.pune(st, 'depozit', x / 2); } else M.pune(st, 'depozit', x); };
  plan(sig); while (!sig.terminat) { M.lunaUrmatoare(sig); if (!sig.terminat) plan(sig); }
  assert.equal(Math.round(M.total(sig)), 1706);
});
