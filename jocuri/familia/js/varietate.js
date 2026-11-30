// varietate.js: nota de varietate de pe Listă („Doar lapte. Adaugă și iaurt sau ouă.”).
// Doar informare: citește lista și datele, nu schimbă zilele, plata sau scorul (acelea sunt în logica.js).
// Pragul, sugestiile și numele scurte sunt în date.js, la `varietate`.
var Varietate = (function () {
  'use strict';

  function rotunjit(x) { return Math.round(x * 100) / 100; }

  // Oferta 2+1 se socotește cu produsul ei de bază (aceeași rezervă, id-ul ofertei începe cu id-ul lui).
  function produsDeBaza(date, p) {
    var oferte = (date.tentatiiMagazin && date.tentatiiMagazin.oferte2plus1) || [];
    if (oferte.indexOf(p.id) < 0) return p.id;
    var baza = date.produse.filter(function (b) {
      return b !== p && b.rezerva === p.rezerva && p.id.indexOf(b.id) === 0;
    })[0];
    return baza ? baza.id : p.id;
  }

  // „iaurt sau ouă”, „iaurt”
  function textSugestii(nume) { return nume.length === 2 ? nume[0] + ' sau ' + nume[1] : nume[0]; }

  // cantitati = { id: bucăți }, ca lista. Întoarce { idRezervă: notă } doar pentru categoriile cu notă.
  // notă = { produs, cota (0–1), zile (ale categoriei), singur, sugestii: [id], text, textBara }
  // text: sub rândul categoriei („Doar lapte. Adaugă și iaurt sau ouă.”); textBara: în bara de jos („Lactate: doar lapte. Adaugă iaurt sau ouă.”)
  function note(date, cantitati) {
    var cfg = date.varietate;
    var rezultat = {};
    if (!cfg) return rezultat;
    var peRezerva = {}; // rezervă → { idProdus: zile }
    Object.keys(cantitati || {}).forEach(function (id) {
      var n = cantitati[id];
      var p = date.produse.filter(function (x) { return x.id === id; })[0];
      if (!p || !p.nevoie || !p.rezerva || typeof p.tine !== 'number' || !(n > 0)) return;
      var baza = produsDeBaza(date, p);
      var z = peRezerva[p.rezerva] || (peRezerva[p.rezerva] = {});
      z[baza] = rotunjit((z[baza] || 0) + p.tine * n);
    });

    Object.keys(peRezerva).forEach(function (rez) {
      var z = peRezerva[rez];
      var ids = Object.keys(z);
      var total = rotunjit(ids.reduce(function (a, id) { return a + z[id]; }, 0));
      if (total < cfg.minZile) return;
      var mare = ids.reduce(function (a, id) { return z[id] > z[a] ? id : a; }, ids[0]);
      var cota = z[mare] / total;
      if (cota < cfg.prag) return;

      // primele 2 din sugestii care nu sunt pe listă; dacă nu ajung, restul produselor categoriei, în ordinea din catalog
      var peLista = function (id) { return ids.indexOf(id) >= 0; };
      var candidati = (cfg.sugestii[rez] || []).concat(date.produse.filter(function (p) {
        return p.nevoie && p.rezerva === rez && produsDeBaza(date, p) === p.id;
      }).map(function (p) { return p.id; }));
      var sugestii = [];
      candidati.forEach(function (id) {
        if (sugestii.length < 2 && !peLista(id) && sugestii.indexOf(id) < 0 && cfg.scurt[id]) sugestii.push(id);
      });
      if (!sugestii.length) return;

      var singur = ids.length === 1;
      var cat = singur ? 'doar ' : cota >= (cfg.maiAles || 1) ? 'mai ales ' : 'cel mai mult ';
      var deAdaugat = textSugestii(sugestii.map(function (id) { return cfg.scurt[id]; }));
      var text = cat.charAt(0).toUpperCase() + cat.slice(1) + cfg.scurt[mare] + '. Adaugă și ' + deAdaugat + '.';
      var eticheta = (cfg.eticheta && cfg.eticheta[rez]) || rez;
      var textBara = eticheta + ': ' + cat + cfg.scurt[mare] + '. Adaugă ' + deAdaugat + '.';
      rezultat[rez] = { produs: mare, cota: cota, zile: total, singur: singur, sugestii: sugestii, text: text, textBara: textBara };
    });
    return rezultat;
  }

  return { note: note };
})();

if (typeof module !== 'undefined') module.exports = Varietate;
