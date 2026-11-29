// banking-final.test.js: scopul, surprizele și ecranul de final din Banking v3 (etapa 2).
// Rulează cu: node --test jocuri/bursa/teste/   Cifrele sunt inventate pentru joc, nu o prognoză.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../banking-motor.js');
const F = require('../banking-final.js');
const D = M.DATE;

// Joacă tot anul. `plan(s)` rulează la fiecare lună, după știri și surpriză (deciziile jucătorului).
function joc(plan, scop) {
  const s = M.creeaza();
  M.alegeScop(s, scop || 'casti');
  if (plan) plan(s);
  while (!s.terminat) { M.lunaUrmatoare(s); if (!s.terminat && plan) plan(s); }
  return s;
}
// Jucătorul „sigur”: ține 250 de lei în Pușculiță, restul în Depozit (și în Titluri, de când apar)
const sigur = (s) => {
  const x = s.buget.pusculita - 250;
  if (x <= 0) return;
  if (s.luna >= 3) { M.pune(s, 'titluri', x / 2); M.pune(s, 'depozit', x / 2); } else M.pune(s, 'depozit', x);
};
// Jucătorul cu Pușculița goală: din luna 6 pune tot în Kite Games
const totInActiuni = (s) => { if (s.luna >= 6 && s.buget.pusculita > 0) M.pune(s, 'kiteGames', s.buget.pusculita); };

test('scopul: se alege dintre cele 3; bara „Spre scop” arată procentul din total', () => {
  const s = M.creeaza();
  assert.equal(M.progresScop(s), null);
  assert.equal(M.alegeScop(s, 'masina').ok, false);
  assert.equal(M.alegeScop(s, 'excursie').ok, true);
  const p = M.progresScop(s);
  assert.equal(p.procent, Math.floor(1100 / 1700 * 100));
  assert.equal(p.atins, false);
});

test('regula scopului: doar Pușculiță ajunge aproape (1.650), dar nu chiar; locurile sigure ajung', () => {
  ['casti', 'excursie', 'telefon'].forEach((scop) => {
    const doar = joc(null, scop);
    assert.equal(M.total(doar), 1650);
    assert.equal(M.progresScop(doar).atins, false);
    assert.ok(M.progresScop(doar).lipsesc <= 100, 'aproape');
    const s = joc(sigur, scop);
    assert.equal(M.progresScop(s).atins, true, scop + ': ' + M.total(s));
  });
});

test('textul scopului: „Ai strâns pentru căști!” sau „Îți mai lipsesc 50 de lei pentru căști.”', () => {
  assert.equal(F.textScop(joc(sigur)), 'Ai strâns pentru căști!');
  assert.equal(F.textScop(joc(null)), 'Îți mai lipsesc 50 de lei pentru căști.');
});

test('surprizele: lunile 4, 8 și 11, plătite din Pușculiță când ajung banii', () => {
  const s = joc(null);
  assert.deepEqual(s.surprize.map((x) => [x.luna, x.suma]), [[4, 200], [8, 100], [11, 250]]);
  s.surprize.forEach((x) => {
    assert.equal(x.doarPusculita, true);
    assert.equal(x.textPlata, 'Am luat ' + x.suma + ' lei din Pușculiță.');
  });
});

test('surpriza fără bani în Pușculiță: întâi Depozitul, apoi Titlurile (ordinea stabilită)', () => {
  const s = M.creeaza();
  M.lunaUrmatoare(s); M.lunaUrmatoare(s); // luna 3: apar Titlurile
  M.pune(s, 'depozit', 50);
  M.pune(s, 'titluri', s.buget.pusculita);
  const ev = M.lunaUrmatoare(s); // luna 4: ecranul spart, 200 de lei
  assert.deepEqual(ev.surpriza.din.map((p) => p.grupa), ['depozit', 'titluri']);
  assert.ok(Math.abs(ev.surpriza.din[0].lei - 50.2) < 0.01, 'tot Depozitul, cu dobânda lui');
  assert.match(ev.surpriza.textPlata, /^Am luat 50 lei din Depozit și 150 lei din Titluri de stat/);
  assert.equal(s.buget.pusculita, 100); // a rămas doar buzunarul lunii
});

test('cine are Pușculița goală în luna 8 vinde pe minus ca să plătească surpriza', () => {
  const s = joc(totInActiuni);
  const l8 = s.surprize.find((x) => x.luna === 8);
  assert.equal(l8.doarPusculita, false);
  assert.ok(l8.din.some((p) => p.grupa === 'actiuni' && p.procent < 0));
  assert.match(l8.textPlata, /din Acțiuni \(pe minus \d+%\)/);
  assert.match(F.ceSaIntamplat(s)[0], /^În luna 8 n-aveai destui bani în Pușculiță\. Am vândut 100 lei din Acțiuni, pe minus \d+%\.$/);
});

test('tu față de Pușculiță: „Tu: … · Dacă țineai totul în Pușculiță: 1.650 lei.”', () => {
  const c = F.comparatiePusculita(joc(sigur));
  assert.equal(c.doarPusculita, 1650);
  assert.match(c.text, /^Tu: 1\.7\d\d lei · Dacă țineai totul în Pușculiță: 1\.650 lei\.$/);
});

test('tabelul de final: 12 rânduri (Depozit, Titluri, 5 domenii, Aur, 4 monede), fără marcaj și fără „cel mai bun”', () => {
  const t = F.tabelFinal(joc(null));
  assert.deepEqual(t.randuri.map((x) => x.tip), ['Depozit', 'Titluri de stat', 'Acțiuni: Consum', 'Acțiuni: Tehnologie',
    'Acțiuni: Energie', 'Acțiuni: Bănci', 'Acțiuni: Sănătate', 'Aur', 'Cripto: Zbang Coin', 'Cripto: Krawel', 'Cripto: Bism Coin', 'Cripto: Nexus']);
  assert.ok(!('marcaj' in t));
  t.randuri.forEach((x) => { assert.ok(!('marcaj' in x)); assert.ok(!('castigator' in x) && !('celMaiBun' in x)); });
  const r = (tip) => t.randuri.find((x) => x.tip === tip);
  assert.equal(r('Depozit').ceaMaiProastaLunaText, '0%');
  assert.equal(r('Titluri de stat').ceaMaiProastaLunaText, '−1%');
  assert.equal(r('Cripto: Zbang Coin').din100, 60);
  D.domenii.forEach((d) => assert.ok(r('Acțiuni: ' + d.nume).din100 > 100, d.nume));
});

test('ce s-a întâmplat la tine: cel mult 3 rânduri, cu cifrele jucătorului', () => {
  const planuri = [null, sigur, totInActiuni, (s) => {
    if (s.luna === 9) { M.intraZonaRisc(s); M.pune(s, 'zbangCoin', 200); M.pune(s, 'krawel', 100); }
    if (s.luna === 10) M.scoate(s, 'zbangCoin', M.valoare(s, 'zbangCoin'));
  }];
  planuri.forEach((p) => assert.ok(F.ceSaIntamplat(joc(p)).length <= 3));
  assert.deepEqual(F.ceSaIntamplat(joc(null)), ['Ai plătit toate surprizele din Pușculiță.', 'Mare parte din bani au stat în Pușculiță tot anul.']);
  const zona = F.ceSaIntamplat(joc(planuri[3]));
  assert.ok(zona.some((x) => /^Ai intrat în Zona de risc cu 300 lei \(în Zbang Coin și Krawel\)\. Au ajuns la \d+ lei\.$/.test(x)));
  assert.ok(zona.some((x) => /^Ai ieșit din Zbang Coin în luna 10\. Cine a rămas până la final a pierdut \d+%\.$/.test(x)));
});

test('criza la final: cine a scos tot după criză vede cât ar fi avut în plus; cine a lăsat, cât au scăzut', () => {
  const pune = (s) => { if (s.luna === 6) D.firme.forEach((f) => M.pune(s, f.id, 40)); };
  const vinde = (s) => { pune(s); if (s.luna === 8) D.firme.forEach((f) => { const v = M.valoare(s, f.id); if (v > 0) M.scoate(s, f.id, v); }); };
  assert.ok(F.ceSaIntamplat(joc(vinde)).some((x) => /^Ai scos banii din Acțiuni după criză\. Dacă îi lăsai, acum aveai \d+ lei în plus\.$/.test(x)));
  assert.ok(F.ceSaIntamplat(joc(pune)).some((x) => /^Ai lăsat banii în Acțiuni în criză\. Au scăzut cu 1\d%, apoi au revenit\.$/.test(x)));
});

test('întrebarea de măsurare: un răspuns la început și unul la final, doar din cele 4', () => {
  const s = M.creeaza();
  assert.equal(M.raspundeMasurare(s, 'start', 'trend').ok, true);
  assert.equal(M.raspundeMasurare(s, 'final', 'imparti').ok, true);
  assert.equal(M.raspundeMasurare(s, 'final', 'altceva').ok, false);
  assert.equal(M.raspundeMasurare(s, 'mijloc', 'trend').ok, false);
  assert.deepEqual(s.masurare, { start: 'trend', final: 'imparti' });
  assert.equal(D.texte.raspunsuri.length, 4);
});

test('ecranul de final are, de sus în jos: scopul, comparația, tabelul, „la tine”, întrebarea, subsolul (fără marcaj)', () => {
  const e = F.ecranFinal(joc(sigur));
  assert.deepEqual(Object.keys(e), ['scop', 'comparatie', 'tabel', 'laTine', 'intrebare', 'subsol']);
  assert.ok(e.subsol.endsWith('Nu e sfat financiar. Ca să investești cu bani reali înainte de 18 ani ai nevoie de părinți.'));
});

test('nimic de pe ecran nu mai spune „inventat”, „imaginar” sau „nu o prognoză”; instrucțiunile există', () => {
  const Z = require('../zona-risc.js');
  const s = joc(sigur);
  const e = F.ecranFinal(s);
  const texte = [].concat(
    Object.values(D.carti), D.tipuri.map((t) => t.propozitie), D.stiri.map((x) => x.text), [D.texte.subsol, D.linistit],
    D.texte.instructiuni, s.surprize.map((x) => x.textPlata), [e.scop, e.comparatie], e.laTine,
    e.tabel.randuri.map((r) => r.tip), Z.textePeEcran(), [Z.textAvertizare()]);
  texte.forEach((t) => assert.ok(!/inventat|imaginar|fictiv|prognoz/i.test(t), t));
  assert.ok(D.texte.instructiuni.length >= 3 && D.texte.instructiuni.length <= 6);
});
