// banking-inapoi.test.js: ce folosește butonul „Înapoi” în Banking. Rulează cu: node --test jocuri/bursa/teste/
// 1. Copia stării (JSON) e completă: o copie făcută acum se joacă mai departe exact ca originalul.
// 2. Numărătoarea anonimă: fiecare răspuns (start, final) se numără o singură dată pe joc.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../banking-motor.js');
const D = M.DATE;
const CHEIE = 'equi5-banking-masurare';

function stocare(initial) {
  const date = Object.assign({}, initial);
  return { getItem: (k) => (k in date ? date[k] : null), setItem: (k, v) => { date[k] = String(v); }, date };
}
const copie = (x) => JSON.parse(JSON.stringify(x));
const R = D.texte.raspunsuri.map((r) => r.id);

test('starea se poate copia prin JSON fără să piardă nimic (nici funcții, nici NaN, nici undefined)', () => {
  const s = M.creeaza();
  M.alegeScop(s, D.scopuri[0].id);
  M.pune(s, 'depozit', 300);
  let ultima = s.inceput;
  for (let i = 0; i < 11; i++) {
    const c = copie(s);
    assert.deepEqual(c, s, 'luna ' + s.luna);
    assert.deepEqual(copie(ultima), ultima);
    if (s.luna >= 3) M.pune(s, 'titluri', 20);
    ultima = M.lunaUrmatoare(s);
  }
});

test('copia e independentă: „Înapoi” readuce exact luna de atunci, oricât ai jucat după', () => {
  const s = M.creeaza();
  M.alegeScop(s, D.scopuri[0].id);
  for (let i = 0; i < 3; i++) M.lunaUrmatoare(s);
  M.pune(s, 'depozit', 200);
  const instantaneu = copie(s);
  const inainte = { luna: s.luna, total: M.total(s), pus: s.buget.pusculita };
  // jucăm mai departe pe original
  M.pune(s, 'titluri', 50);
  M.lunaUrmatoare(s); M.lunaUrmatoare(s);
  assert.notEqual(s.luna, inainte.luna);
  // revenim
  const r = instantaneu;
  assert.deepEqual({ luna: r.luna, total: M.total(r), pus: r.buget.pusculita }, inainte);
  // și copia se joacă la fel ca un joc care n-a dat niciodată înapoi
  const martor = M.creeaza();
  M.alegeScop(martor, D.scopuri[0].id);
  for (let i = 0; i < 3; i++) M.lunaUrmatoare(martor);
  M.pune(martor, 'depozit', 200);
  while (!r.terminat) M.lunaUrmatoare(r);
  while (!martor.terminat) M.lunaUrmatoare(martor);
  assert.equal(M.total(r), M.total(martor));
});

test('nu numărăm de două ori: răspuns, „Înapoi”, alt răspuns → un singur +1 la start', () => {
  const ls = stocare();
  const n = M.numaratoare(ls, CHEIE);
  assert.equal(n.numara('start', R[0]), true);
  assert.equal(n.numara('start', R[1]), false, 'după „Înapoi” răspunsul nou nu se mai numără');
  assert.equal(n.numara('start', R[0]), false);
  assert.deepEqual(JSON.parse(ls.date[CHEIE]), { start: { [R[0]]: 1 }, final: {} });
  assert.equal(n.numarat('start'), R[0]);
  // finalul se numără separat, tot o singură dată
  assert.equal(n.numara('final', R[2]), true);
  assert.equal(n.numara('final', R[2]), false);
  assert.deepEqual(JSON.parse(ls.date[CHEIE]), { start: { [R[0]]: 1 }, final: { [R[2]]: 1 } });
});

test('joc nou („Joacă din nou” / pagină nouă) = se numără din nou; nimic vechi nu se șterge', () => {
  const ls = stocare({ [CHEIE]: JSON.stringify({ start: { [R[0]]: 5 }, final: { [R[1]]: 2 } }), 'altceva': 'x' });
  M.numaratoare(ls, CHEIE).numara('start', R[0]);
  const joc2 = M.numaratoare(ls, CHEIE);
  joc2.numara('start', R[0]);
  joc2.numara('start', R[0]);
  assert.deepEqual(JSON.parse(ls.date[CHEIE]), { start: { [R[0]]: 7 }, final: { [R[1]]: 2 } });
  assert.equal(ls.date.altceva, 'x');
});

test('fără localStorage (sau cu date stricate) jocul merge mai departe', () => {
  const n = M.numaratoare(null, CHEIE);
  assert.equal(n.numara('start', R[0]), true);
  assert.equal(n.numara('start', R[0]), false);
  const stricat = stocare({ [CHEIE]: '{nu e json' });
  M.numaratoare(stricat, CHEIE).numara('final', R[0]);
  assert.deepEqual(JSON.parse(stricat.date[CHEIE]), { start: {}, final: { [R[0]]: 1 } });
});
