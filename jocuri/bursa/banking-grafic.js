// banking-grafic.js: graficele de preț din Banking v3. Doar interfață: nu schimbă motorul și nu intră în calcule.
// Funcții pure (fără DOM), ca să le putem testa cu Node; interfața (banking-ui.js) pune SVG-ul în pagină.
//
// Ce arată graficul: cât au ajuns 100 de lei puși când a apărut activul (doar lei, ca în tabelul final).
// Valorile de la începutul fiecărei luni sunt exact cele din motor. Între două luni desenăm 4 puncte
// intermediare, ca linia să pară vie. Sunt generate determinist (din numele activului și din lună),
// deci la fiecare joc ies la fel. Nu folosim Math.random.
var BankingGrafic = (function () {
  var node = typeof module !== 'undefined';
  var M = node ? require('./banking-motor.js') : BankingMotor;
  var D = M.DATE;
  var INTERMEDIARE = 4;

  function esteMoneda(s, id) { return Object.prototype.hasOwnProperty.call(s.zona.istoric, id); }

  // Seria lunilor jucate: [{ luna, valoare }], valoare = cât au ajuns 100 de lei puși la apariție.
  // Depozitul n-are prețuri în motor: îl calculăm din dobânda lunară din banking-date.js (aceeași regulă ca motorul).
  function serie(s, id) {
    if (id === 'depozit') {
      var r = D.parametri.depozitDobandaLuna, out = [], v = 100;
      for (var l = 1; l <= s.luna; l++) { out.push({ luna: l, valoare: v }); v = v * (1 + r); }
      return out;
    }
    var ist = esteMoneda(s, id) ? s.zona.istoric[id] : s.istoric[id];
    if (!ist || !ist.length) return [];
    var p0 = ist[0].pret;
    return ist.filter(function (h) { return h.luna <= s.luna; })
      .map(function (h) { return { luna: h.luna, valoare: 100 * h.pret / p0 }; });
  }

  // Intervalul ales: { fel: 'tot' } | { fel: 'ultimele', luni: 3 } | { fel: 'intre', de: X, la: Y }.
  // Doar lunile deja jucate; „ultimele 3 luni” = ultimele 3 schimbări de lună (4 puncte), dacă există.
  function interval(ser, alegere) {
    if (!ser.length) return [];
    alegere = alegere || { fel: 'tot' };
    var prima = ser[0].luna, ultima = ser[ser.length - 1].luna;
    var de = prima, la = ultima;
    if (alegere.fel === 'ultimele') de = Math.max(prima, ultima - alegere.luni);
    if (alegere.fel === 'intre') {
      de = Math.max(prima, Math.min(alegere.de, alegere.la));
      la = Math.min(ultima, Math.max(alegere.de, alegere.la));
    }
    return ser.filter(function (p) { return p.luna >= de && p.luna <= la; });
  }

  // Generator determinist (FNV-1a pentru sămânță + mulberry32)
  function samanta(text) {
    var h = 2166136261;
    for (var i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function generator(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // Cele 4 puncte dintre luna a și luna b: în jurul liniei drepte, cu mișcare cât de mare a fost luna
  // (măcar puțin, ca să nu stea nemișcat), și zero la capete (sin), ca valorile din motor să rămână exacte.
  function puncteIntermediare(id, a, b) {
    var rnd = generator(samanta(id + ':' + a.luna));
    // Depozitul crește sigur în fiecare lună: între luni nu tremură (altfel ar părea că scade).
    var amplitudine = id === 'depozit' ? 0 : Math.max(Math.abs(b.valoare - a.valoare) * 0.6, a.valoare * 0.0015);
    var out = [];
    for (var k = 1; k <= INTERMEDIARE; k++) {
      var t = k / (INTERMEDIARE + 1);
      var drept = a.valoare + (b.valoare - a.valoare) * t;
      out.push({ luna: a.luna + t * (b.luna - a.luna), valoare: drept + (rnd() * 2 - 1) * amplitudine * Math.sin(Math.PI * t), intermediar: true });
    }
    return out;
  }

  // Seria de desenat: lunile din motor + câte 4 puncte între ele
  function detaliata(id, ser) {
    var out = [];
    ser.forEach(function (p, i) {
      out.push({ luna: p.luna, valoare: p.valoare, intermediar: false });
      if (i < ser.length - 1) out = out.concat(puncteIntermediare(id, p, ser[i + 1]));
    });
    return out;
  }

  // Schimbarea pe interval, în procente; direcția: 'urca' (verde) dacă termină peste start, altfel 'scade' (roșu)
  function schimbare(ser) {
    if (ser.length < 2) return { procent: 0, directie: 'urca' };
    var a = ser[0].valoare, b = ser[ser.length - 1].valoare;
    var p = (b - a) / a * 100;
    return { procent: p, directie: b >= a ? 'urca' : 'scade' };
  }

  // Lunile în care jucătorul a pus bani în activul ăsta (pentru semnul de pe grafic)
  function luniCuBani(s, id) {
    var l = {};
    s.jurnal.forEach(function (j) { if (j.fel === 'pune' && j.tinta === id) l[j.luna] = 1; });
    return Object.keys(l).map(Number);
  }

  // ---------- SVG (șir de text; interfața îl pune în pagină) ----------
  var LAT = 320, INALT = 150, ST = 34, DR = 10, SUS = 10, JOS = 22;

  function desen(id, ser, puse) {
    var det = detaliata(id, ser);
    if (ser.length < 2) return { svg: '', puncte: [] };
    var vals = det.map(function (p) { return p.valoare; });
    var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
    var marja = Math.max((max - min) * 0.12, 0.5);
    min -= marja; max += marja;
    var l0 = ser[0].luna, l1 = ser[ser.length - 1].luna;
    var x = function (luna) { return ST + (luna - l0) / (l1 - l0) * (LAT - ST - DR); };
    var y = function (v) { return SUS + (max - v) / (max - min) * (INALT - SUS - JOS); };
    var f = function (n) { return Math.round(n * 10) / 10; };
    var dir = schimbare(ser).directie;
    var d = det.map(function (p, i) { return (i ? 'L' : 'M') + f(x(p.luna)) + ' ' + f(y(p.valoare)); }).join(' ');
    var yStart = f(y(ser[0].valoare));
    var h = '<svg class="grafic-svg" viewBox="0 0 ' + LAT + ' ' + INALT + '" role="img" focusable="false">';
    // linia punctată la valoarea de start
    h += '<line class="grafic-start" x1="' + ST + '" x2="' + (LAT - DR) + '" y1="' + yStart + '" y2="' + yStart + '"/>';
    // etichetele: valoarea de start și lunile de la capete
    h += '<text class="grafic-eticheta" x="' + (ST - 4) + '" y="' + (yStart + 3) + '" text-anchor="end">' + Math.round(ser[0].valoare) + '</text>';
    ser.forEach(function (p) {
      h += '<text class="grafic-eticheta" x="' + f(x(p.luna)) + '" y="' + (INALT - 6) + '" text-anchor="middle">' + p.luna + '</text>';
    });
    h += '<path class="grafic-linie ' + dir + '" d="' + d + '"/>';
    // semn pe lunile în care ai pus bani (doar cele din interval)
    puse.filter(function (l) { return l >= l0 && l <= l1; }).forEach(function (l) {
      var p = ser.filter(function (q) { return q.luna === l; })[0];
      if (p) h += '<circle class="grafic-pus" cx="' + f(x(l)) + '" cy="' + f(y(p.valoare)) + '" r="4.5"/>';
    });
    h += '<circle class="grafic-cursor" r="4" cx="0" cy="0" visibility="hidden"/></svg>';
    // pozițiile lunilor (în procente din lățime), pentru atingere și tastatură
    var puncte = ser.map(function (p) { return { luna: p.luna, valoare: p.valoare, x: x(p.luna) / LAT, cx: f(x(p.luna)), cy: f(y(p.valoare)) }; });
    return { svg: h, puncte: puncte };
  }

  return { INTERMEDIARE: INTERMEDIARE, serie: serie, interval: interval, puncteIntermediare: puncteIntermediare,
    detaliata: detaliata, schimbare: schimbare, luniCuBani: luniCuBani, desen: desen, samanta: samanta };
})();

if (typeof module !== 'undefined') module.exports = BankingGrafic;
