// provocare.test.js: „Săptămâna tentațiilor” (redesign 2). Rulează cu: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../provocare.js');

function joaca(seed, alegeri) {
  const st = P.creeaza(seed);
  alegeri.forEach((a) => P.decide(st, a));
  return st;
}

test('tentațiile: id unic, text, preț întreg pozitiv; destule ca să varieze', () => {
  assert.ok(P.TENTATII.length >= P.CATE * 2);
  assert.equal(new Set(P.TENTATII.map((t) => t.id)).size, P.TENTATII.length);
  P.TENTATII.forEach((t) => { assert.ok(t.text.length > 8); assert.ok(Number.isInteger(t.pret) && t.pret > 0); });
});

test('același seed: aceleași 3 tentații, diferite între ele', () => {
  const a = P.creeaza(42), b = P.creeaza(42);
  assert.deepEqual(a.plan, b.plan);
  assert.equal(a.plan.length, P.CATE);
  assert.equal(new Set(a.plan).size, P.CATE);
  const diferite = new Set([1, 2, 3, 4, 5, 6, 7, 8].map((x) => P.creeaza(x).plan.join()));
  assert.ok(diferite.size >= 5);
});

test('curenta merge pe rând, apoi null; decide după final e refuzat', () => {
  const st = P.creeaza(3);
  for (let i = 0; i < P.CATE; i++) {
    const t = P.curenta(st);
    assert.equal(t.id, st.plan[i]);
    assert.equal(t.numar, i + 1);
    assert.equal(P.decide(st, i % 2 ? 'ia' : 'refuz').ok, true);
  }
  assert.equal(P.curenta(st), null);
  assert.equal(P.gata(st), true);
  assert.equal(P.decide(st, 'ia').ok, false);
  assert.equal(P.decide(P.creeaza(3), 'poate').ok, false, 'alegere necunoscută');
});

test('cheltuit = suma prețurilor tentațiilor luate, nimic altceva', () => {
  const st = joaca(9, ['ia', 'refuz', 'ia']);
  const pret = (id) => P.TENTATII.find((t) => t.id === id).pret;
  assert.equal(P.cheltuit(st), pret(st.plan[0]) + pret(st.plan[2]));
  assert.equal(P.cheltuit(joaca(9, ['refuz', 'refuz', 'refuz'])), 0);
});

test('săptămânile: aceeași regulă ca pe card (rotunjit în sus, cel puțin 1)', () => {
  assert.equal(P.saptamani(300, 30), 10);
  assert.equal(P.saptamani(301, 30), 11);
  assert.equal(P.saptamani(10, 30), 1);
  assert.equal(P.saptamani(0.3, 0.1), 3, 'fără erori de virgulă');
  assert.equal(P.saptamani(300, 0), null);
});

test('rezultatul: scopul se mută exact cu săptămânile necesare pentru banii cheltuiți', () => {
  const st = joaca(9, ['ia', 'ia', 'ia']);
  const c = P.cheltuit(st);
  const r = P.rezultat(st, 600, 30);
  assert.equal(r.inainte, 20);
  assert.equal(r.dupa, Math.ceil((600 + c) / 30));
  assert.equal(r.mutat, r.dupa - r.inainte);
  assert.ok(r.mutat > 0);
  assert.match(r.text, /se mută de la 20 la/);
  assert.match(r.text, new RegExp('pe ' + c + (c % 100 >= 20 ? ' de' : '') + ' lei'), 'ca în restul jocului: „95 de lei”');
  assert.equal(r.cuZece, Math.ceil(600 / 40));
  assert.match(r.textZece, /Cu încă 10 lei pe săptămână/);
});

test('fără nicio tentație luată: scopul nu se mută', () => {
  const r = P.rezultat(joaca(9, ['refuz', 'refuz', 'refuz']), 600, 30);
  assert.equal(r.mutat, 0);
  assert.equal(r.inainte, r.dupa);
  assert.match(r.text, /rămâne la 20 de săptămâni/);
});

test('rezultatul înainte de final sau fără cifre bune: null', () => {
  assert.equal(P.rezultat(P.creeaza(1), 600, 30), null);
  const st = joaca(1, ['ia', 'ia', 'ia']);
  assert.equal(P.rezultat(st, 0, 30), null);
  assert.equal(P.rezultat(st, 600, NaN), null);
});

test('rezultatul nu schimbă starea provocării', () => {
  const st = joaca(5, ['ia', 'refuz', 'ia']);
  const copie = JSON.stringify(st);
  P.rezultat(st, 450, 25);
  assert.equal(JSON.stringify(st), copie);
});

test('„Cu încă 10 lei”: lipsește când nu schimbă nimic; „într-o săptămână” la 1', () => {
  const st = joaca(9, ['refuz', 'refuz', 'refuz']);
  assert.equal(P.rezultat(st, 10, 20).textZece, null, '1 săptămână și cu 10 lei în plus tot 1: fără frază');
  const unu = P.rezultat(st, 30, 20);
  assert.equal(unu.cuZece, 1);
  assert.match(unu.textZece, /ajungeai într-o săptămână în loc de 2\./);
  assert.doesNotMatch(unu.textZece, /în o săptămână/);
});

test('sume cu virgulă: 2,1 lei cu 0,3 pe săptămână fac 7 săptămâni (cardul folosește aceeași funcție)', () => {
  assert.equal(P.saptamani(2.1, 0.3), 7);
});
