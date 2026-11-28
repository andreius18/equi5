// zona-risc.js: logica Zonei de risc din Banking v3 (cele 4 criptomonede inventate).
// Fără DOM, ca s-o putem testa cu Node. Interfața vine odată cu restul jocului v3.
// Sursa de adevăr pentru texte și reguli: CONTINUT.md. Datele stau în zona-risc-date.js.
//
// Folosire (în browser e variabila globală ZonaRisc; în Node: require('./zona-risc.js')):
//   var z = ZonaRisc.creeaza();
//   ZonaRisc.deblocate(9)                       → monedele care se văd în luna 9
//   ZonaRisc.intra(z)                           → { arataAvertizare: true } doar prima dată
//   ZonaRisc.pune(z, buget, 'krawel', 100, 9)   → banii ies din buget.pusculita (un singur buget pentru tot jocul)
//   ZonaRisc.lunaUrmatoare(z, 10)               → știrile lunii 10; prețurile se mișcă după parametri
//   ZonaRisc.randuriFinal(z)                    → cele 4 rânduri din tabelul de final
var ZonaRisc = (function () {
  var D = typeof module !== 'undefined' ? require('./zona-risc-date.js')
    : { MONEDE: MONEDE, PARAMETRI_CRIPTO: PARAMETRI_CRIPTO, STIRI_CRIPTO: STIRI_CRIPTO,
        SCENARIU_CRIPTO: SCENARIU_CRIPTO, TEXTE_ZONA: TEXTE_ZONA, AVERTIZARE_PARAM: AVERTIZARE_PARAM };

  var PRET_START = 100; // prețul de start al fiecărei monede, ca indice; nu apare pe ecran
  var stiriDupaId = {};
  D.STIRI_CRIPTO.forEach(function (x) { stiriDupaId[x.id] = x; });

  function rotunjeste(n) { return Math.round(n * 100) / 100; }
  function moneda(id) { return D.MONEDE.filter(function (m) { return m.id === id; })[0] || null; }

  function deblocate(luna) {
    return D.MONEDE.filter(function (m) { return luna >= m.apareLuna; });
  }

  // Cartea de deblocare. CONTINUT.md are text doar pentru luna 10.
  // TODO DE VERIFICAT: luna 9 nu are carte în CONTINUT.md (acolo jucătorul vede avertizarea la prima intrare).
  function carteDeblocare(luna) {
    return luna === 10 ? D.TEXTE_ZONA.carteLuna10 : null;
  }

  function creeaza() {
    var z = { avertizareVazuta: false, unitati: {}, pret: {}, istoric: {}, luna: 0 };
    D.MONEDE.forEach(function (m) { z.unitati[m.id] = 0; z.pret[m.id] = null; z.istoric[m.id] = []; });
    return z;
  }

  // Monedele noi primesc prețul de start în luna în care apar
  function deschideMonedeNoi(z, luna) {
    deblocate(luna).forEach(function (m) {
      if (z.pret[m.id] === null) {
        z.pret[m.id] = PRET_START;
        z.istoric[m.id].push({ luna: luna, pret: PRET_START });
      }
    });
  }

  // Prima intrare în Zona de risc arată avertizarea. A doua oară, nu.
  function intra(z) {
    var prima = !z.avertizareVazuta;
    z.avertizareVazuta = true;
    return { arataAvertizare: prima };
  }

  // Textul avertizării. Dacă X sau Y lipsesc (TODO DE VERIFICAT), pe ecran apare „?”.
  function textAvertizare(param) {
    param = param || D.AVERTIZARE_PARAM;
    var v = function (x) { return typeof x === 'number' ? String(x) : '?'; };
    return D.TEXTE_ZONA.avertizare.replace('{X}', v(param.X)).replace('{Y}', v(param.Y));
  }

  function valoare(z, id) {
    return z.pret[id] === null ? 0 : rotunjeste(z.unitati[id] * z.pret[id]);
  }

  // Un singur buget: banii vin din buget.pusculita (obiectul jocului) și se întorc tot acolo.
  function pune(z, buget, id, lei, luna) {
    var m = moneda(id);
    if (!m) return { ok: false, motiv: 'moneda' };
    if (luna < m.apareLuna) return { ok: false, motiv: 'blocata' };
    if (!z.avertizareVazuta) return { ok: false, motiv: 'avertizare' };
    if (!(lei > 0)) return { ok: false, motiv: 'suma' };
    if (lei > buget.pusculita) return { ok: false, motiv: 'bani' };
    deschideMonedeNoi(z, luna);
    buget.pusculita = rotunjeste(buget.pusculita - lei);
    z.unitati[id] += lei / z.pret[id];
    return { ok: true, valoare: valoare(z, id) };
  }

  function scoate(z, buget, id, lei) {
    var m = moneda(id);
    if (!m) return { ok: false, motiv: 'moneda' };
    if (!(lei > 0)) return { ok: false, motiv: 'suma' };
    var are = valoare(z, id);
    if (lei > are) return { ok: false, motiv: 'prea-mult' };
    z.unitati[id] = lei === are ? 0 : z.unitati[id] - lei / z.pret[id];
    buget.pusculita = rotunjeste(buget.pusculita + lei);
    return { ok: true, valoare: valoare(z, id) };
  }

  // Trecerea în luna nouă: monedele deja deschise se mișcă după parametri, apar monedele noi,
  // iar funcția întoarce știrile lunii (în ordinea din scenariu).
  // Dacă parametrul unei monede lipsește (null, TODO DE VERIFICAT), prețul ei stă pe loc.
  function lunaUrmatoare(z, luna, param) {
    param = param || D.PARAMETRI_CRIPTO;
    D.MONEDE.forEach(function (m) {
      if (z.pret[m.id] === null) return;
      var p = param[m.id];
      var factor = p && typeof p[luna] === 'number' ? p[luna] : 1;
      z.pret[m.id] = Math.max(0.01, z.pret[m.id] * factor);
      z.istoric[m.id].push({ luna: luna, pret: z.pret[m.id] });
    });
    deschideMonedeNoi(z, luna);
    z.luna = luna;
    return (D.SCENARIU_CRIPTO[luna] || []).map(function (id) { return stiriDupaId[id]; }).filter(Boolean);
  }

  // Cea mai proastă lună a unei monede, din istoric, în procente (negativ = scădere). null dacă n-a avut nicio lună.
  function ceaMaiProastaLuna(z, id) {
    var ist = z.istoric[id];
    if (ist.length < 2) return null;
    var min = Infinity;
    for (var i = 1; i < ist.length; i++) min = Math.min(min, (ist[i].pret - ist[i - 1].pret) / ist[i - 1].pret);
    return Math.round(min * 100);
  }

  // Tabelul de final: un rând pentru fiecare dintre cele 4 monede, plus un singur marcaj scurt pentru tot tabelul.
  function randuriFinal(z) {
    var randuri = D.MONEDE.map(function (m) {
      var ist = z.istoric[m.id];
      var start = ist.length ? ist[0].pret : PRET_START;
      var final = ist.length ? ist[ist.length - 1].pret : PRET_START;
      var cmpl = ceaMaiProastaLuna(z, m.id);
      return {
        id: m.id,
        tip: 'Cripto: ' + m.nume,
        din100: Math.round(100 * final / start),
        ceaMaiProastaLuna: cmpl, // null → pe ecran „?”
        ceaMaiProastaLunaText: cmpl === null ? '?' : (cmpl > 0 ? '+' : cmpl < 0 ? '−' : '') + Math.abs(cmpl) + '%'
      };
    });
    return { randuri: randuri, eticheta: D.TEXTE_ZONA.randFinal, marcaj: D.TEXTE_ZONA.marcaj };
  }

  // REGULA JOCULUI (nu o afirmație despre lumea reală): în jocul ăsta, toate 4 monedele la un loc
  // termină sub Acțiuni. Comparăm „100 de lei puși când a apărut” (media celor 4) cu același lucru pentru Acțiuni.
  // Acțiunile v3 nu există încă în cod, așa că valoarea lor vine din afară.
  // Folosire: verifici parametrii când îi completați (testele) și, mai târziu, în modul aleator.
  function respectaRegula(din100Monede, din100Actiuni) {
    var ids = Object.keys(din100Monede);
    if (ids.length !== D.MONEDE.length) return false;
    var media = ids.reduce(function (a, id) { return a + din100Monede[id]; }, 0) / ids.length;
    return media < din100Actiuni;
  }

  // Toate textele care pot apărea pe ecran (pentru testul fără tickere și fără nume interzise).
  function textePeEcran() {
    var t = [];
    D.MONEDE.forEach(function (m) { t.push(m.nume, m.poveste); });
    D.STIRI_CRIPTO.forEach(function (s) { t.push(s.text); });
    Object.keys(D.TEXTE_ZONA).forEach(function (k) { t.push(D.TEXTE_ZONA[k]); });
    return t;
  }

  return {
    PRET_START: PRET_START,
    MONEDE: D.MONEDE,
    TEXTE: D.TEXTE_ZONA,
    creeaza: creeaza,
    deblocate: deblocate,
    carteDeblocare: carteDeblocare,
    intra: intra,
    textAvertizare: textAvertizare,
    pune: pune,
    scoate: scoate,
    valoare: valoare,
    lunaUrmatoare: lunaUrmatoare,
    ceaMaiProastaLuna: ceaMaiProastaLuna,
    randuriFinal: randuriFinal,
    respectaRegula: respectaRegula,
    textePeEcran: textePeEcran
  };
})();

if (typeof module !== 'undefined') module.exports = ZonaRisc;
