// zona-risc.test.js: testele Zonei de risc. Rulează cu: node --test jocuri/bursa/teste/
// Parametrii de mișcare de mai jos sunt FICTIVI, doar pentru teste. Nu sunt ai jocului
// (ai jocului sunt încă null, DE VERIFICAT în CONTINUT.md).
const test = require('node:test');
const assert = require('node:assert/strict');
const Z = require('../zona-risc.js');
const D = require('../zona-risc-date.js');

const PARAM_FICTIV = {
  zbangCoin: { 10: 1.8, 11: 0.6, 12: 0.4 },
  krawel: { 10: 0.9, 11: 0.8, 12: 0.9 },
  bismCoin: { 11: 0.8, 12: 1.4 },
  nexus: { 11: 1.3, 12: 0.75 }
};
const ACTIUNI_FICTIV = 110; // „100 de lei puși în Acțiuni au ajuns la 110”, fictiv

// Joacă lunile 9–12 cu parametrii dați
function joaca(param) {
  const z = Z.creeaza();
  for (let l = 9; l <= 12; l++) Z.lunaUrmatoare(z, l, param);
  return z;
}

test('în lunile 1–8 nu e deblocată nicio monedă', () => {
  for (let l = 1; l <= 8; l++) assert.equal(Z.deblocate(l).length, 0);
});

test('luna 9: Zbang Coin și Krawel; luna 10: toate 4', () => {
  assert.deepEqual(Z.deblocate(9).map(m => m.nume), ['Zbang Coin', 'Krawel']);
  assert.deepEqual(Z.deblocate(10).map(m => m.nume), ['Zbang Coin', 'Krawel', 'Bism Coin', 'Nexus']);
  assert.equal(Z.deblocate(12).length, 4);
});

test('cartea „au apărut încă 2 monede” apare doar în luna 10', () => {
  for (let l = 1; l <= 12; l++) {
    if (l === 10) assert.match(Z.carteDeblocare(l), /au apărut încă 2 monede: Bism Coin și Nexus/);
    else assert.equal(Z.carteDeblocare(l), null);
  }
});

test('avertizarea apare o singură dată', () => {
  const z = Z.creeaza();
  assert.equal(Z.intra(z).arataAvertizare, true);
  assert.equal(Z.intra(z).arataAvertizare, false);
  assert.equal(Z.intra(z).arataAvertizare, false);
});

test('nu poți pune bani înainte de avertizare sau înainte de deblocare', () => {
  const z = Z.creeaza();
  const buget = { pusculita: 1000 };
  assert.equal(Z.pune(z, buget, 'krawel', 100, 9).motiv, 'avertizare');
  Z.intra(z);
  assert.equal(Z.pune(z, buget, 'bismCoin', 100, 9).motiv, 'blocata');
  assert.equal(Z.pune(z, buget, 'krawel', 100, 8).motiv, 'blocata');
  assert.equal(buget.pusculita, 1000);
});

test('un singur buget: banii ies din Pușculiță și se întorc acolo', () => {
  const z = Z.creeaza();
  const buget = { pusculita: 1000 };
  Z.intra(z);
  assert.equal(Z.pune(z, buget, 'zbangCoin', 300, 9).ok, true);
  assert.equal(buget.pusculita, 700);
  assert.equal(Z.valoare(z, 'zbangCoin'), 300);
  assert.equal(Z.scoate(z, buget, 'zbangCoin', 300).ok, true);
  assert.equal(buget.pusculita, 1000);
  assert.equal(Z.pune(z, buget, 'krawel', 1001, 9).motiv, 'bani');
  assert.equal(Z.pune(z, buget, 'krawel', -5, 9).motiv, 'suma');
  // Zona nu are bani ai ei
  assert.ok(!('bani' in z) && !('buget' in z) && !('pusculita' in z));
});

test('fără parametri (DE VERIFICAT) jocul merge: prețurile stau pe loc, avertizarea arată „?”', () => {
  const z = joaca(D.PARAMETRI_CRIPTO);
  D.MONEDE.forEach(m => assert.equal(z.pret[m.id], Z.PRET_START));
  const t = Z.textAvertizare(D.AVERTIZARE_PARAM);
  assert.match(t, /\+\?% sau scădea până la −\?%/);
  assert.ok(!t.includes('{'));
  const f = Z.randuriFinal(z);
  f.randuri.forEach(r => assert.equal(r.din100, 100));
});

test('regula jocului: cu parametri fictivi, toate 4 la un loc termină sub Acțiuni', () => {
  const z = joaca(PARAM_FICTIV);
  const din100 = {};
  Z.randuriFinal(z).randuri.forEach(r => { din100[r.id] = r.din100; });
  assert.equal(Z.respectaRegula(din100, ACTIUNI_FICTIV), true);
  // și invers: dacă monedele ar termina peste Acțiuni, regula e încălcată
  assert.equal(Z.respectaRegula({ zbangCoin: 200, krawel: 200, bismCoin: 200, nexus: 200 }, ACTIUNI_FICTIV), false);
  // regula cere toate 4 monedele
  assert.equal(Z.respectaRegula({ zbangCoin: 10 }, ACTIUNI_FICTIV), false);
});

test.todo('regula jocului cu parametrii reali (după ce completați PARAMETRI_CRIPTO și Acțiunile v3)');

test('tabelul final are exact 4 rânduri, unul pentru fiecare monedă, și un singur marcaj', () => {
  const f = Z.randuriFinal(joaca(PARAM_FICTIV));
  assert.equal(f.randuri.length, 4);
  assert.deepEqual(f.randuri.map(r => r.tip), ['Cripto: Zbang Coin', 'Cripto: Krawel', 'Cripto: Bism Coin', 'Cripto: Nexus']);
  assert.equal(f.marcaj, '(cifră inventată pentru joc)');
  f.randuri.forEach(r => assert.ok(!('marcaj' in r)));
});

test('scenariul: Krawel în luna 11, Bism Coin în luna 12; Bism Coin și Nexus doar cu știri neutre', () => {
  const z = Z.creeaza();
  const luna = {};
  for (let l = 9; l <= 12; l++) luna[l] = Z.lunaUrmatoare(z, l);
  assert.ok(luna[11].some(s => s.moneda === 'krawel'));
  assert.ok(luna[12].some(s => s.moneda === 'bismCoin'));
  assert.deepEqual(luna[10].map(s => s.id), ['zbang-viral']);
  D.STIRI_CRIPTO.filter(s => s.moneda === 'bismCoin' || s.moneda === 'nexus')
    .forEach(s => assert.equal(s.directie, 0, s.id));
});

test('regulile și subsolul numesc toate 4 monedele; subsolul are fraza cerută', () => {
  ['Krawel', 'Zbang Coin', 'Bism Coin', 'Nexus'].forEach(n => {
    assert.ok(D.TEXTE_ZONA.reguli.includes(n), n);
    assert.ok(D.TEXTE_ZONA.subsol.includes(n), n);
  });
  assert.ok(D.TEXTE_ZONA.subsol.includes('Nu e sfat financiar. Ca să investești cu bani reali înainte de 18 ani ai nevoie de părinți.'));
});

test('fără tickere: niciun text de pe ecran nu are prescurtări de 3–5 majuscule', () => {
  const permise = ['FLASH', 'BREAKING'];
  Z.textePeEcran().forEach(t => {
    const gasite = (t.match(/(?<!\p{L})\p{Lu}{3,5}(?!\p{L})/gu) || []).filter(x => permise.indexOf(x) < 0);
    assert.deepEqual(gasite, [], t);
  });
});

test('fără nume interzise în texte', () => {
  const interzise = ['TikTok', '@vibe', 'ȘOC', 'ZVÂC', 'Tezaur', 'Fidelis'];
  Z.textePeEcran().forEach(t => interzise.forEach(n => assert.ok(!t.includes(n), n + ' în: ' + t)));
});
