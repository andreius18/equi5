// banking-fantome.js: „Același an, jucat altfel” (redesign 2, vezi docs/IDEI-bursa.md). Fără DOM.
// Trei jucători-fantomă trec prin exact același an (aceleași știri, prețuri și surprize) folosind chiar motorul jocului,
// dar aleg mereu același lucru. Nu există calcule separate: dacă motorul se schimbă, fantomele se schimbă odată cu el.
// Fantomele nu iau tentații și nu intră în Zona de risc. Nicio fantomă nu e „cea mai bună”: finalul doar arată cifrele.
var BankingFantome = (function () {
  var node = typeof module !== 'undefined';
  var M = node ? require('./banking-motor.js') : BankingMotor;

  // Ce face fiecare fantomă la începutul fiecărei luni, după ce a primit banii de buzunar
  var STRATEGII = [
    { id: 'pusculita', nume: 'Totul în Pușculiță', muta: function () { /* nu mută nimic */ } },
    { id: 'depozit', nume: 'Totul în Depozit', muta: function (s) {
      if (s.buget.pusculita > 0) M.pune(s, 'depozit', s.buget.pusculita);
    } },
    { id: 'actiuni', nume: 'Totul în acțiuni, de când apar', muta: function (s) {
      // împărțit egal între firmele deschise; ultima primește tot ce a rămas (fără să piardă bani la rotunjire)
      var firme = M.firmeDeblocate(s);
      if (!firme.length || !(s.buget.pusculita > 0)) return;
      var parte = Math.floor(s.buget.pusculita / firme.length * 100) / 100;
      firme.forEach(function (f, i) {
        var lei = i === firme.length - 1 ? s.buget.pusculita : parte;
        if (lei > 0) M.pune(s, f.id, lei);
      });
    } }
  ];

  var cache = null; // scenariul e fix, deci le calculăm o singură dată
  function calculeaza() {
    if (cache) return cache.map(function (f) { return { id: f.id, nume: f.nume, total: f.total }; });
    cache = STRATEGII.map(function (st) {
      var s = M.creeaza();
      st.muta(s);
      while (!s.terminat) {
        var ev = M.lunaUrmatoare(s);
        if (ev && !ev.final) st.muta(s);
      }
      return { id: st.id, nume: st.nume, total: M.total(s) };
    });
    return calculeaza();
  }

  // Barele de pe final: tu, apoi cele 3 fantome, toate pe aceeași scară (cea mai mare valoare = 1), plus linia scopului.
  function grafic(s) {
    var bare = [{ id: 'tu', nume: 'Tu', total: M.total(s) }].concat(calculeaza());
    var p = M.progresScop(s);
    var suma = p && typeof p.scop.suma === 'number' ? p.scop.suma : null;
    var max = Math.max.apply(null, bare.map(function (b) { return b.total; }).concat(suma || 0)) || 1;
    bare.forEach(function (b) { b.latime = b.total / max; });
    return {
      bare: bare,
      scop: suma === null ? null : { suma: suma, nume: p.scop.nume, pozitie: suma / max },
      text: 'Trei jucători-fantomă au trecut prin exact același an ca tine, cu aceleași știri și aceleași surprize. ' +
        'Fiecare a ales mereu același lucru și n-a luat nicio tentație.'
    };
  }

  // Totalul unei singure fantome. Finalul (banking-final.js) ia de aici „Dacă țineai totul în Pușculiță”,
  // ca cifra să fie calculată într-un singur loc.
  function total(id) {
    return calculeaza().filter(function (f) { return f.id === id; })[0].total;
  }

  return { STRATEGII: STRATEGII, calculeaza: calculeaza, grafic: grafic, total: total };
})();

if (typeof module !== 'undefined') module.exports = BankingFantome;
