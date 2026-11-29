// banking-final.js: ecranul de final din Banking v3 (etapa 2), fără DOM.
// De sus în jos (CONTINUT.md, „Ecranul de final”): scopul, tu față de Pușculiță, cum s-a purtat fiecare tip,
// ce s-a întâmplat la tine (maximum 3). Fără „cel mai bun”, fără lecții: doar cifrele.
// Un singur marcaj scurt pentru tot ecranul: „(cifră inventată pentru joc)”.
var BankingFinal = (function () {
  var node = typeof module !== 'undefined';
  var M = node ? require('./banking-motor.js') : BankingMotor;
  var Z = node ? require('./zona-risc.js') : ZonaRisc;
  var D = M.DATE;
  var lei = M.leiText;

  function semn(p) { return p > 0 ? '+' + p + '%' : p < 0 ? '−' + Math.abs(p) + '%' : '0%'; }
  function numeFirma(id) { return D.firme.filter(function (f) { return f.id === id; })[0].nume; }
  function numeMoneda(id) { return Z.MONEDE.filter(function (m) { return m.id === id; })[0].nume; }
  function esteFirma(id) { return D.firme.some(function (f) { return f.id === id; }); }
  function esteMoneda(id) { return Z.MONEDE.some(function (m) { return m.id === id; }); }
  function lista(nume) { return nume.length > 1 ? nume.slice(0, -1).join(', ') + ' și ' + nume[nume.length - 1] : nume[0]; }

  // 1. Scopul: „Ai strâns pentru căști!” / „Îți mai lipsesc 140 de lei pentru căști.”
  function textScop(s) {
    var p = M.progresScop(s);
    if (!p) return null;
    if (p.procent === null) return 'Suma pentru ' + p.scop.pentru + ' e încă de stabilit.';
    return p.atins ? 'Ai strâns pentru ' + p.scop.pentru + '!'
      : 'Îți mai lipsesc ' + Math.ceil(p.lipsesc).toLocaleString('de-DE') + ' de lei pentru ' + p.scop.pentru + '.';
  }

  // 2. Tu față de Pușculiță: dacă țineai totul în Pușculiță = start + buzunar − surprize
  function comparatiePusculita(s) {
    var surprize = s.surprize.reduce(function (a, x) { return a + (typeof x.suma === 'number' ? x.suma : 0); }, 0);
    var doarPusculita = D.bani.start + s.buzunarPrimit - surprize;
    var tu = M.total(s);
    return { tu: tu, doarPusculita: doarPusculita,
      text: 'Tu: ' + lei(tu) + ' · Dacă țineai totul în Pușculiță: ' + lei(doarPusculita) + '.' };
  }

  // 3. Cum s-a purtat fiecare tip (același pentru toți): 100 de lei puși când a apărut, și cea mai proastă lună.
  // Seria de valori a unor bani puși egal în mai multe ținte, de la apariție până la final
  function serie(s, ids) {
    var ist = ids.map(function (id) { return s.istoric[id]; });
    return ist[0].map(function (_, i) {
      return ist.reduce(function (a, h) { return a + h[i].pret / h[0].pret; }, 0) / ist.length * 100;
    });
  }
  function rand(tip, val) {
    var min = null;
    for (var i = 1; i < val.length; i++) {
      var ch = (val[i] - val[i - 1]) / val[i - 1];
      min = min === null ? ch : Math.min(min, ch);
    }
    var p = min === null ? 0 : Math.round(Math.min(0, min) * 100);
    return { tip: tip, din100: Math.round(val[val.length - 1]), ceaMaiProastaLuna: p, ceaMaiProastaLunaText: semn(p) };
  }
  function tabelFinal(s) {
    var r = D.parametri.depozitDobandaLuna;
    var dep = [100];
    for (var i = 0; i < D.luni; i++) dep.push(dep[dep.length - 1] * (1 + r));
    var randuri = [rand('Depozit', dep), rand('Titluri de stat', serie(s, ['titluri']))];
    D.domenii.forEach(function (d) {
      var ids = D.firme.filter(function (f) { return f.domeniu === d.id; }).map(function (f) { return f.id; });
      randuri.push(rand('Acțiuni: ' + d.nume, serie(s, ids)));
    });
    randuri.push(rand('Aur', serie(s, ['aur'])));
    Z.randuriFinal(s.zona).randuri.forEach(function (x) {
      randuri.push({ tip: x.tip, din100: x.din100, ceaMaiProastaLuna: x.ceaMaiProastaLuna,
        ceaMaiProastaLunaText: x.ceaMaiProastaLuna === null ? '?' : semn(x.ceaMaiProastaLuna) });
    });
    return { coloane: ['Tip', '100 de lei puși aici când a apărut au ajuns la', 'Cea mai proastă lună'],
      randuri: randuri, marcaj: D.texte.marcaj };
  }

  // 4. Ce s-a întâmplat la tine: cel mult 3 rânduri, în ordinea din CONTINUT.md, cu cifrele tale.
  function pretLa(s, id, luna) {
    var ist = esteMoneda(id) ? s.zona.istoric[id] : s.istoric[id];
    var x = ist.filter(function (h) { return h.luna === luna; })[0];
    return x ? x.pret : null;
  }
  function pretFinal(s, id) {
    var ist = esteMoneda(id) ? s.zona.istoric[id] : s.istoric[id];
    return ist[ist.length - 1].pret;
  }

  function randSurpriza(s) {
    if (!s.surprize.length) return null;
    var vandut = s.surprize.filter(function (x) { return !x.doarPusculita; })[0];
    if (!vandut) return 'Ai plătit toate surprizele din Pușculiță.';
    var mare = vandut.din.filter(function (p) { return p.grupa !== 'pusculita'; })
      .sort(function (a, b) { return b.lei - a.lei; })[0];
    return 'În luna ' + vandut.luna + ' n-aveai destui bani în Pușculiță. Am vândut ' + lei(mare.lei) + ' din ' + mare.nume +
      (mare.procent ? ', ' + (mare.procent < 0 ? 'pe minus ' + Math.abs(mare.procent) : 'pe plus ' + mare.procent) + '%' : '') + '.';
  }

  function randCriza(s) {
    var i8 = s.instantanee[8];
    if (!i8 || !(i8.actiuniInainte > 0)) return null;
    // ce ai scos tu (nu surprizele) din acțiuni în lunile 8–9
    var scoase = s.jurnal.filter(function (j) { return j.fel === 'scoate' && esteFirma(j.tinta) && (j.luna === 8 || j.luna === 9); });
    var totalScos = scoase.reduce(function (a, j) { return a + j.lei; }, 0);
    if (totalScos >= i8.tipuri.actiuni / 2 && totalScos > 0) {
      var plus = scoase.reduce(function (a, j) { return a + j.lei * (pretFinal(s, j.tinta) / pretLa(s, j.tinta, j.luna) - 1); }, 0);
      if (plus > 0) return 'Ai scos banii din Acțiuni după criză. Dacă îi lăsai, acum aveai ' + lei(plus) + ' în plus.';
      return null;
    }
    var scadere = Math.round((1 - i8.tipuri.actiuni / i8.actiuniInainte) * 100);
    return 'Ai lăsat banii în Acțiuni în criză. Au scăzut cu ' + scadere + '%, apoi au revenit.';
  }

  function randZona(s) {
    var puse = s.jurnal.filter(function (j) { return j.fel === 'pune' && esteMoneda(j.tinta); });
    if (!puse.length) return null;
    var intrat = puse.reduce(function (a, j) { return a + j.lei; }, 0);
    var iesit = s.jurnal.filter(function (j) { return j.fel !== 'pune' && esteMoneda(j.tinta); }).reduce(function (a, j) { return a + j.lei; }, 0);
    var acum = Z.MONEDE.reduce(function (a, m) { return a + M.valoare(s, m.id); }, 0);
    var monede = Z.MONEDE.filter(function (m) { return puse.some(function (j) { return j.tinta === m.id; }); }).map(function (m) { return m.nume; });
    return 'Ai intrat în Zona de risc cu ' + lei(intrat) + ' (în ' + lista(monede) + '). Au ajuns la ' + lei(acum + iesit) + '.';
  }

  // Ai ieșit din Zbang Coin înainte de prăbușire (luna 10 sau 11) și nu mai ai nimic în ea
  function randZbang(s) {
    var iesiri = s.jurnal.filter(function (j) { return j.fel === 'scoate' && j.tinta === 'zbangCoin' && (j.luna === 10 || j.luna === 11); });
    if (!iesiri.length || M.valoare(s, 'zbangCoin') > 0) return null;
    var luna = iesiri[iesiri.length - 1].luna;
    var pierdut = Math.round((1 - pretFinal(s, 'zbangCoin') / pretLa(s, 'zbangCoin', luna)) * 100);
    return 'Ai ieșit din Zbang Coin în luna ' + luna + '. Cine a rămas până la final a pierdut ' + pierdut + '%.';
  }

  function randConcentrare(s) {
    var t = M.peTipuri(s), tot = M.total(s);
    var mare = ['depozit', 'titluri', 'actiuni', 'aur', 'cripto'].filter(function (k) { return tot > 0 && t[k] / tot > 0.6; })[0];
    if (mare) return 'Peste 60% din bani au stat într-un singur tip: ' + M.NUME_GRUPA[mare] + '.';
    var i8 = s.instantanee[8];
    if (!i8 || !(i8.actiuniInainte > 0)) return null;
    var domenii = {};
    s.jurnal.forEach(function (j) {
      if (j.fel === 'pune' && esteFirma(j.tinta) && j.luna < 8) domenii[D.firme.filter(function (f) { return f.id === j.tinta; })[0].domeniu] = 1;
    });
    if (Object.keys(domenii).length !== 1) return null;
    var scadere = Math.round((1 - i8.tipuri.actiuni / i8.actiuniInainte) * 100);
    return 'Toate acțiunile tale au fost într-un singur domeniu. În criză au scăzut cu ' + scadere + '%.';
  }

  // Ai pus bani într-o firmă în luna știrii ei bune, iar mai târziu firma a scăzut
  function randStire(s) {
    var j = s.jurnal.filter(function (x) { return x.fel === 'pune' && x.tinta === 'kiteGames' && x.luna === 6; })[0];
    if (!j) return null;
    var scadere = Math.round((1 - pretLa(s, 'kiteGames', 11) / pretLa(s, 'kiteGames', 10)) * 100);
    return 'Ai pus ' + lei(j.lei) + ' în Kite Games după trailer. În luna 11 au scăzut cu ' + scadere + '%.';
  }

  // Pușculița a ținut, în medie, peste 60% din bani
  function randPusculita(s) {
    var luni = Object.keys(s.instantanee);
    if (!luni.length) return null;
    var medie = luni.reduce(function (a, l) {
      var t = s.instantanee[l].tipuri, tot = Object.keys(t).reduce(function (x, k) { return x + t[k]; }, 0);
      return a + (tot > 0 ? t.pusculita / tot : 0);
    }, 0) / luni.length;
    return medie > 0.6 ? 'Mare parte din bani au stat în Pușculiță tot anul.' : null;
  }

  function ceSaIntamplat(s) {
    return [randSurpriza, randCriza, randZona, randZbang, randConcentrare, randStire, randPusculita]
      .map(function (f) { return f(s); }).filter(Boolean).slice(0, 3);
  }

  function ecranFinal(s) {
    return { marcaj: D.texte.marcaj, scop: textScop(s), comparatie: comparatiePusculita(s).text,
      tabel: tabelFinal(s), laTine: ceSaIntamplat(s), intrebare: D.texte.intrebare, subsol: D.texte.subsol };
  }

  return { textScop: textScop, comparatiePusculita: comparatiePusculita, tabelFinal: tabelFinal,
    ceSaIntamplat: ceSaIntamplat, ecranFinal: ecranFinal };
})();

if (typeof module !== 'undefined') module.exports = BankingFinal;
