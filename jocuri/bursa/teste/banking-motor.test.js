// banking-motor.test.js: testele motorului Banking v3 (etapa 1). Rulează cu: node --test jocuri/bursa/teste/
// Cifrele din joc sunt inventate pentru joc, nu o prognoză. Testele verifică regulile din CONTINUT.md pe scenariul de prezentare.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../banking-motor.js');
const Z = require('../zona-risc.js');
const DZ = require('../zona-risc-date.js');
const D = M.DATE;

// Joacă până la luna dată (inclusiv începutul ei). La fiecare început de lună rulează `laInceput(s, luna)`.
function joaca(pana, laInceput) {
  const s = M.creeaza();
  if (laInceput) laInceput(s, 1);
  while (s.luna < pana) { M.lunaUrmatoare(s); if (laInceput) laInceput(s, s.luna); }
  return s;
}
function joacaTot(laInceput) { const s = joaca(12, laInceput); M.lunaUrmatoare(s); return s; }
const firmeDin = (dom) => D.firme.filter((f) => f.domeniu === dom).map((f) => f.id);
// Valoarea unor bani puși egal în firme, ca procent din cât ai pus, între două luni
function evolutie(s, ids, dinLuna, panaLuna) {
  return ids.reduce((a, id) => {
    const ist = s.istoric[id];
    const p0 = ist.find((x) => x.luna === dinLuna).pret;
    const p1 = panaLuna ? ist.find((x) => x.luna === panaLuna).pret : ist[ist.length - 1].pret;
    return a + p1 / p0;
  }, 0) / ids.length * 100;
}

test('luna 1: 1.000 de lei + 100 de buzunar în Pușculiță; se văd doar Pușculița și Depozitul', () => {
  const s = M.creeaza();
  assert.equal(s.luna, 1);
  assert.equal(s.buget.pusculita, 1100);
  assert.equal(M.total(s), 1100);
  assert.deepEqual(M.tipuriDeblocate(s).map((t) => t.id), ['pusculita', 'depozit']);
  assert.equal(s.inceput.linistit, true);
});

test('cele 6 tipuri se deblochează pe rând: Titluri 3, Acțiuni 5–6 (7, apoi 15 firme), Aur 7, Cripto 9–10', () => {
  const vazut = {};
  joaca(12, (s, l) => { vazut[l] = { tipuri: M.tipuriDeblocate(s).map((t) => t.id), firme: M.firmeDeblocate(s).length, monede: Z.deblocate(l).length }; });
  assert.deepEqual(vazut[2].tipuri, ['pusculita', 'depozit']);
  assert.deepEqual(vazut[3].tipuri, ['pusculita', 'depozit', 'titluri']);
  assert.equal(vazut[4].firme, 0);
  assert.equal(vazut[5].firme, 7);
  assert.equal(vazut[6].firme, 15);
  assert.ok(!vazut[6].tipuri.includes('aur') && vazut[7].tipuri.includes('aur'));
  assert.equal(vazut[8].monede, 0);
  assert.equal(vazut[9].monede, 2);
  assert.equal(vazut[10].monede, 4);
  assert.deepEqual(vazut[12].tipuri, ['pusculita', 'depozit', 'titluri', 'actiuni', 'aur', 'cripto']);
});

test('cărțile de deblocare: 3, 5, 6, 7, 9 și 10; luna 9 anunță Zona de risc', () => {
  const carti = {};
  joaca(12, (s, l) => { carti[l] = M.cartiLuna(l); });
  [3, 5, 6, 7, 9, 10].forEach((l) => assert.equal(carti[l].length, 1, 'luna ' + l));
  [1, 2, 4, 8, 11, 12].forEach((l) => assert.equal(carti[l].length, 0, 'luna ' + l));
  assert.match(carti[9][0], /Zona de risc/);
  assert.match(carti[10][0], /Bism Coin și Nexus/);
});

test('banii de buzunar: +100 la începutul fiecărei luni, 12 luni, în Pușculiță', () => {
  const s = M.creeaza();
  for (let l = 2; l <= 12; l++) {
    const inainte = s.buget.pusculita;
    const ev = M.lunaUrmatoare(s);
    const surpriza = ev.surpriza ? ev.surpriza.suma : 0;
    assert.equal(s.buget.pusculita, inainte + 100 - surpriza, 'luna ' + l);
  }
  assert.equal(s.buzunarPrimit, 1200);
});

test('un singur buget: banii ies din Pușculiță, se întorc acolo, mutările nu costă nimic', () => {
  const s = M.creeaza();
  assert.equal(M.pune(s, 'depozit', 500).ok, true);
  assert.equal(s.buget.pusculita, 600);
  assert.equal(M.total(s), 1100);
  assert.equal(M.scoate(s, 'depozit', 500).ok, true);
  assert.equal(s.buget.pusculita, 1100);
  assert.equal(M.total(s), 1100);
  assert.equal(M.pune(s, 'depozit', 1101).motiv, 'bani');
  assert.equal(M.pune(s, 'depozit', 0).motiv, 'suma');
  assert.equal(M.pune(s, 'titluri', 10).motiv, 'blocat');
  assert.equal(M.pune(s, 'kiteGames', 10).motiv, 'blocat');
  assert.equal(M.pune(s, 'pusculita', 10).motiv, 'tinta');
  assert.equal(M.scoate(s, 'depozit', 1).motiv, 'prea-mult');
});

test('Depozitul: crește puțin în fiecare lună, nu scade niciodată; ce scoți nu primește dobânda lunii', () => {
  const a = M.creeaza(); M.pune(a, 'depozit', 1000);
  const b = M.creeaza(); M.pune(b, 'depozit', 1000); M.scoate(b, 'depozit', 400);
  M.lunaUrmatoare(a); M.lunaUrmatoare(b);
  assert.equal(a.depozit.lei, r(1000 * (1 + D.parametri.depozitDobandaLuna)));
  assert.equal(b.depozit.lei, r(600 * (1 + D.parametri.depozitDobandaLuna)));
  let anterior = a.depozit.lei;
  while (!a.terminat) { M.lunaUrmatoare(a); assert.ok(a.depozit.lei >= anterior); anterior = a.depozit.lei; }
});
function r(n) { return Math.round(n * 100) / 100; }

test('Cripto folosește același buget și cere avertizarea o dată', () => {
  const s = joaca(9);
  assert.equal(M.pune(s, 'zbangCoin', 100).motiv, 'avertizare');
  assert.equal(M.intraZonaRisc(s).arataAvertizare, true);
  assert.equal(M.intraZonaRisc(s).arataAvertizare, false);
  const p = s.buget.pusculita;
  assert.equal(M.pune(s, 'zbangCoin', 100).ok, true);
  assert.equal(s.buget.pusculita, p - 100);
  assert.equal(M.peTipuri(s).cripto, 100);
  assert.equal(M.pune(s, 'nexus', 10).motiv, 'blocat');
});

test('scenariul: Acțiunile scad mult în luna 8, dar termină anul pe plus; fiecare domeniu e pe plus', () => {
  const s = joacaTot();
  const toate = D.firme.map((f) => f.id);
  assert.ok(evolutie(s, toate, 7, 8) < 90, 'scad mult în luna 8');
  assert.ok(evolutie(s, toate, 6) > 100, 'pe plus pe an');
  D.domenii.forEach((d) => assert.ok(evolutie(s, firmeDin(d.id), d.apareLuna) > 100, d.id));
});

test('criza din luna 8: Tehnologia și Băncile pierd mult (~20%), Energia mediu, Consumul și Sănătatea puțin', () => {
  const s = joacaTot();
  const cad = (dom) => 100 - evolutie(s, firmeDin(dom), 7, 8);
  assert.ok(Math.abs(cad('tehnologie') - 20) < 1 && Math.abs(cad('banci') - 20) < 1);
  assert.ok(cad('energie') > 8 && cad('energie') < 15);
  assert.ok(cad('consum') < 8 && cad('sanatate') < 8);
});

test('cine are bani în 3+ domenii pierde în criză mai puțin, în procente, decât cine are doar Tehnologie sau doar Bănci', () => {
  const s = joacaTot();
  const trei = evolutie(s, firmeDin('consum').concat(firmeDin('energie'), firmeDin('sanatate')), 7, 8);
  assert.ok(trei > evolutie(s, firmeDin('tehnologie'), 7, 8));
  assert.ok(trei > evolutie(s, firmeDin('banci'), 7, 8));
});

test('cine scoate tot din Acțiuni în luna 8 și nu mai pune înapoi termină cu mai puțin decât cine le-a lăsat', () => {
  const plan = (vinde) => (s, l) => {
    if (l === 6) D.firme.forEach((f) => M.pune(s, f.id, 40));
    if (l === 8 && vinde) D.firme.forEach((f) => { const v = M.valoare(s, f.id); if (v > 0) M.scoate(s, f.id, v); });
  };
  assert.ok(M.total(joacaTot(plan(true))) < M.total(joacaTot(plan(false))));
});

test('monedele: Zbang Coin sub prețul din luna 9, Krawel sub start, Bism Coin pe plus, Nexus aproape de start', () => {
  const s = joacaTot();
  const p = s.zona.pret;
  assert.ok(p.zbangCoin < s.zona.istoric.zbangCoin[0].pret);
  assert.ok(Math.max(...s.zona.istoric.zbangCoin.map((x) => x.pret)) > 150, 'Zbang urcă mult în luna 10');
  assert.ok(p.krawel < 100);
  assert.ok(p.bismCoin > 100);
  assert.ok(Math.abs(p.nexus - 100) <= 5);
});

test('avertizarea: nicio monedă nu urcă peste +X% sau nu scade sub −Y% într-o lună', () => {
  const s = joacaTot();
  Z.MONEDE.forEach((m) => {
    const ist = s.zona.istoric[m.id];
    for (let i = 1; i < ist.length; i++) {
      const pr = (ist[i].pret - ist[i - 1].pret) / ist[i - 1].pret * 100;
      assert.ok(pr <= DZ.AVERTIZARE_PARAM.X + 1e-9 && pr >= -DZ.AVERTIZARE_PARAM.Y - 1e-9, m.id + ' ' + pr);
    }
  });
});

test('regula jocului: toate 4 monedele la un loc termină sub Acțiuni, pe aceeași perioadă', () => {
  const s = joacaTot();
  const toate = D.firme.map((f) => f.id);
  const din100 = {};
  Z.randuriFinal(s.zona).randuri.forEach((x) => { din100[x.id] = x.din100; });
  // Acțiunile cumpărate în aceeași lună cu fiecare monedă, egal în cele 15 firme
  const actiuni = Z.MONEDE.reduce((a, m) => a + evolutie(s, toate, m.apareLuna), 0) / Z.MONEDE.length;
  assert.equal(Z.respectaRegula(din100, actiuni), true);
});

test('cărțile de risc: Titlurile au o lună de −1% în scenariu, iar Acțiunile ~−20%', () => {
  const s = joacaTot();
  const ist = s.istoric.titluri;
  const minim = Math.min(...ist.slice(1).map((x, i) => x.pret / ist[i].pret - 1));
  assert.ok(Math.abs(minim + 0.01) < 1e-9);
  assert.equal(D.tipuri.find((t) => t.id === 'actiuni').ceaMaiProastaLuna, -20);
});

test('știrile: luna 8 nu mai spune „Cripto”; „criza trece” e în luna 11, nu în 10; Depozitul și Titlurile n-au BREAKING', () => {
  const l8 = M.stiriLuna(8).map((x) => x.text).join(' ');
  assert.ok(!/cripto/i.test(l8));
  assert.ok(M.stiriLuna(11).some((x) => x.id === 'criza-trece'));
  assert.ok(!M.stiriLuna(10).some((x) => x.id === 'criza-trece'));
  D.stiri.filter((x) => x.tinta === 'depozit' || x.tinta === 'titluri').forEach((x) => assert.notEqual(x.nivel, 'breaking'));
});

test('firmele: 15 (Consum 3, Tehnologie 4, Energie 2, Bănci 3, Sănătate 3), verificate, fiecare cu motto', () => {
  assert.equal(D.firme.length, 15);
  const cate = {};
  D.firme.forEach((f) => { cate[f.domeniu] = (cate[f.domeniu] || 0) + 1; });
  assert.deepEqual(cate, { consum: 3, tehnologie: 4, energie: 2, banci: 3, sanatate: 3 });
  D.firme.forEach((f) => {
    assert.equal(f.neverificat, false, f.nume);
    assert.ok(typeof f.motto === 'string' && /^\p{Lu}/u.test(f.motto), f.nume + ': motto cu majusculă la început');
  });
});

test('profilurile: fiecare domeniu are o firmă calmă și una care sare mult, iar media lor e 1 (domeniul scade cât e hotărât)', () => {
  D.domenii.forEach((d) => {
    const p = D.firme.filter((f) => f.domeniu === d.id).map((f) => f.profil);
    assert.ok(p.includes('calma') && p.includes('sare'), d.id);
    const media = p.reduce((a, x) => a + D.parametri.profil[x], 0) / p.length;
    assert.ok(Math.abs(media - 1) < 1e-9, d.id + ': ' + media);
  });
});

test('fără tickere și fără nume interzise în textele de pe ecran', () => {
  const texte = [].concat(
    D.tipuri.map((t) => t.nume + ' ' + t.propozitie), Object.values(D.carti), D.firme.map((f) => f.nume + ' ' + f.ceFace + ' ' + f.motto),
    D.stiri.map((x) => x.text), D.scopuri.map((x) => x.nume), Object.values(D.surprize).map((x) => x.text),
    [D.texte.subsol, D.texte.intrebare, D.linistit], D.texte.raspunsuri.map((x) => x.text));
  const permise = ['FLASH', 'BREAKING', 'LIVE']; // LIVE: din motto-ul bleu apps, nu e o prescurtare
  const vechi = ['Covrig', 'Zmeu', 'Ghiocel', 'Melcul', 'Nasture', 'Bufnița', 'Licurici', 'Priza', 'Floarea', 'Morișca', 'Seiful', 'Stup', 'Racheta', 'Mușețel', 'Zâmbet'];
  texte.forEach((t) => vechi.forEach((n) => assert.ok(!t.includes(n), 'nume vechi ' + n + ' în: ' + t)));
  const interzise = ['TikTok', '@vibe', 'ȘOC', 'ZVÂC', 'Tezaur', 'Fidelis'];
  texte.forEach((t) => {
    const gasite = (t.match(/(?<!\p{L})\p{Lu}{3,5}(?!\p{L})/gu) || []).filter((x) => !permise.includes(x));
    assert.deepEqual(gasite, [], t);
    interzise.forEach((n) => assert.ok(!t.includes(n), n + ' în: ' + t));
  });
});

// Bug: pe ecran sumele sunt rotunjite la leu (642,66 → „643 lei”). Suma de pe ecran trebuie să însemne „tot”.
test('valoare cu zecimale: „Scoate” cu suma de pe ecran (rotunjită) scoate tot, fără rest uitat', () => {
  // în sus: Pomme valorează 642,66, pe ecran „643 lei”
  const s = joaca(7, (st, l) => { if (l === 5) M.pune(st, 'pomme', 600); });
  const v = M.valoare(s, 'pomme');
  assert.ok(v % 1 !== 0, 'valoarea are zecimale: ' + v);
  assert.ok(Math.round(v) > v, 'rotunjită în sus pe ecran');
  const p = s.buget.pusculita;
  const r = M.scoate(s, 'pomme', Math.round(v));
  assert.equal(r.ok, true);
  assert.equal(r.lei, v);                       // a scos exact valoarea reală
  assert.equal(M.valoare(s, 'pomme'), 0);
  assert.equal(s.buget.pusculita, Math.round((p + v) * 100) / 100);
  // peste suma de pe ecran: tot refuzat
  M.pune(s, 'pomme', 100);
  assert.equal(M.scoate(s, 'pomme', Math.round(M.valoare(s, 'pomme')) + 1).motiv, 'prea-mult');
  // mai puțin decât suma de pe ecran: scoate doar cât ai cerut
  assert.equal(M.scoate(s, 'pomme', 10).lei, 10);
});

test('valoare cu zecimale, rotunjită în jos (și la monede): suma de pe ecran scoate tot, nu lasă 0,36 lei', () => {
  const s = joaca(10, (st, l) => { if (l === 9) { M.intraZonaRisc(st); M.pune(st, 'krawel', 333); } });
  const v = M.valoare(s, 'krawel'); // 306,36 → „306 lei”
  assert.ok(Math.round(v) < v);
  const r = M.scoate(s, 'krawel', Math.round(v));
  assert.equal(r.lei, v);
  assert.equal(M.valoare(s, 'krawel'), 0);
});

test('„Pune” din Pușculiță cu suma de pe ecran (rotunjită) pune tot', () => {
  const s = M.creeaza();
  s.buget.pusculita = 1234.56;                   // pe ecran „1.235 lei”
  const r = M.pune(s, 'depozit', 1235);
  assert.equal(r.ok, true);
  assert.equal(r.lei, 1234.56);
  assert.equal(s.buget.pusculita, 0);
  assert.equal(M.valoare(s, 'depozit'), 1234.56);
  assert.equal(M.pune(s, 'depozit', 1).motiv, 'bani');
});

test('surprizele scot în continuare exact suma de care e nevoie (cifrele scenariului rămân 1.650 / 1.706)', () => {
  const doar = M.creeaza(); while (!doar.terminat) M.lunaUrmatoare(doar);
  assert.equal(M.total(doar), 1650);
  const sig = M.creeaza();
  const plan = (st) => { const x = st.buget.pusculita - 250; if (x <= 0) return; if (st.luna >= 3) { M.pune(st, 'titluri', x / 2); M.pune(st, 'depozit', x / 2); } else M.pune(st, 'depozit', x); };
  plan(sig); while (!sig.terminat) { M.lunaUrmatoare(sig); if (!sig.terminat) plan(sig); }
  assert.equal(Math.round(M.total(sig)), 1706);
});
