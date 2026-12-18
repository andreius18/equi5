// provocare.js: „Săptămâna tentațiilor” (redesign 2, vezi docs/IDEI-labirintul.md). Fără DOM, ca să-l putem testa cu Node.
// După ce îți faci cardul, vin pe rând 3 tentații dintr-o săptămână obișnuită. Ce iei trebuie pus deoparte din nou,
// așa că scopul se mută cu câteva săptămâni. Tentațiile sunt trase cu seed: același seed, aceleași tentații.
// Prețurile sunt inventate pentru joc.
var Provocare = (function () {
  var CATE = 3;
  var TENTATII = [
    { id: 'suc', text: 'Un suc și o gustare după ore, cu ai tăi', pret: 25 },
    { id: 'skin', text: 'Un skin nou în joc, „doar azi la reducere”', pret: 45 },
    { id: 'husa', text: 'O husă nouă de telefon, deși a ta e bună', pret: 60 },
    { id: 'livrare', text: 'Mâncare comandată, că n-ai chef să mergi până la magazin', pret: 55 },
    { id: 'cinema', text: 'Cinema cu popcorn mare, pentru un film pe care nu-l aștepta nimeni', pret: 50 },
    { id: 'reclama', text: 'Ceva văzut într-o reclamă pe TikTok, cu „transport gratuit”', pret: 80 },
    { id: 'cafea', text: 'O băutură la pahar mare de la cafenea, în fiecare dimineață', pret: 70 },
    { id: 'accesoriu', text: 'Un accesoriu pe care îl are deja jumătate din clasă', pret: 40 }
  ];

  // mulberry32, la fel ca labirint.js
  function aleator(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function dupaId(id) { return TENTATII.filter(function (t) { return t.id === id; })[0] || null; }
  function bani(x) { return Math.round(x * 100); }

  // Starea provocării: ce tentații vin (în ordine) și ce ai ales la fiecare
  function creeaza(seed) {
    var rnd = aleator(seed), ids = TENTATII.map(function (t) { return t.id; });
    for (var i = ids.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var x = ids[i]; ids[i] = ids[j]; ids[j] = x; }
    return { seed: seed, plan: ids.slice(0, CATE), decizii: [] };
  }
  function gata(st) { return st.decizii.length >= st.plan.length; }
  function curenta(st) {
    if (gata(st)) return null;
    var t = dupaId(st.plan[st.decizii.length]);
    return { id: t.id, text: t.text, pret: t.pret, numar: st.decizii.length + 1, din: st.plan.length };
  }
  function decide(st, alegere) {
    if (gata(st)) return { ok: false, motiv: 'gata' };
    if (alegere !== 'ia' && alegere !== 'refuz') return { ok: false, motiv: 'alegere' };
    st.decizii.push(alegere);
    return { ok: true };
  }
  function cheltuit(st) {
    return st.decizii.reduce(function (a, d, i) { return a + (d === 'ia' ? dupaId(st.plan[i]).pret : 0); }, 0);
  }

  // Aceeași regulă ca pe card (joc.js): cost ÷ pe săptămână, rotunjit în sus, cel puțin 1. În bani, ca să nu greșească virgula.
  function saptamani(cost, peSaptamana) {
    if (!(peSaptamana > 0) || !(cost > 0)) return null;
    return Math.max(1, Math.ceil(bani(cost) / bani(peSaptamana)));
  }
  // „1 leu”, „15 lei”, „95 de lei” (aceeași regulă ca suma() din joc.js)
  function leiText(n) { var r = n % 100; return n === 1 ? '1 leu' : n.toLocaleString('ro-RO') + (r === 0 || r >= 20 ? ' de lei' : ' lei'); }
  function sapt(n) { return n === 1 ? 'o săptămână' : n + (n % 100 >= 20 || (n > 0 && n % 100 === 0) ? ' de săptămâni' : ' săptămâni'); }

  // După toate cele 3 alegeri: cu cât s-a mutat scopul și ce ar face 10 lei în plus pe săptămână
  function rezultat(st, cost, peSaptamana) {
    if (!gata(st)) return null;
    var inainte = saptamani(cost, peSaptamana);
    if (inainte === null) return null;
    var c = cheltuit(st);
    var dupa = c > 0 ? saptamani((bani(cost) + bani(c)) / 100, peSaptamana) : inainte;
    var luate = st.decizii.filter(function (d) { return d === 'ia'; }).length;
    var text = c === 0
      ? 'Ai trecut peste toate. Scopul tău rămâne la ' + sapt(inainte) + '.'
      : 'Ai luat ' + (luate === 1 ? 'o tentație' : luate + ' tentații') + ', pe ' + leiText(c) + '. ' +
        (dupa > inainte ? 'Scopul tău se mută de la ' + inainte + ' la ' + sapt(dupa) + '.'
          : 'Scopul rămâne la ' + sapt(inainte) + ', dar ultima săptămână devine mai grea.');
    var cuZece = saptamani(cost, (bani(peSaptamana) + 1000) / 100);
    // Fraza apare doar dacă 10 lei în plus chiar scurtează drumul
    var textZece = cuZece < inainte
      ? 'Cu încă 10 lei pe săptămână, ajungeai ' + (cuZece === 1 ? 'într-o săptămână' : 'în ' + sapt(cuZece)) +
        ' în loc de ' + inainte + '.'
      : null;
    return {
      cheltuit: c, inainte: inainte, dupa: dupa, mutat: dupa - inainte, cuZece: cuZece, text: text,
      textZece: textZece
    };
  }

  return { CATE: CATE, TENTATII: TENTATII, creeaza: creeaza, curenta: curenta, decide: decide, gata: gata,
    cheltuit: cheltuit, saptamani: saptamani, rezultat: rezultat };
})();

if (typeof module !== 'undefined') module.exports = Provocare;
