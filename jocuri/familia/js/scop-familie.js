// scop-familie.js: „Pentru ce strângeți?” (redesign 2, vezi docs/IDEI-familia.md). Fără DOM, ca să-l putem testa cu Node.
// La final alegi un scop al familiei și vezi în câte luni ajungeți dacă fiecare lună ar fi ca asta,
// plus cât ar face într-un an cumpărăturile din afara listei și cât mai repede ați ajunge fără cele regretate.
// Nu schimbă nimic din starea jocului: doar citește. Socotim în bani (lei × 100), ca logica.js, ca să nu apară zecimale greșite.
var ScopFamilie = (function () {
  // Sume inventate pentru joc, rotunde, ca să se citească ușor.
  // „scurt” e forma cu articol („nu se apropie bicicleta”); „la” e forma de după „ajungeți la” („la bicicletă”).
  var SCOPURI = [
    { id: 'mare', nume: 'O vacanță de 5 zile la mare, pentru toți 4', scurt: 'vacanța la mare', la: 'vacanța la mare', suma: 6000 },
    { id: 'laptop', nume: 'Un laptop pentru școală, pentru cel mare', scurt: 'laptopul', la: 'laptop', suma: 3500 },
    { id: 'bicicleta', nume: 'O bicicletă pentru cel mic', scurt: 'bicicleta', la: 'bicicletă', suma: 1200 },
    { id: 'urgente', nume: 'Un fond pentru urgențe (o mașină de spălat stricată, un dentist)', scurt: 'fondul pentru urgențe', la: 'fondul pentru urgențe', suma: 5000 }
  ];

  function bani(x) { return Math.round(x * 100); }
  function lei(b) { return b / 100; }
  // Suma în fraze: „1 leu”, „15 lei”, „210 de lei”, „6.000 de lei”; cu bani, „12,50 lei” (fără „de”)
  // Regula e în js/lei.js (comun cu Banking).
  var L = typeof module !== 'undefined' ? require('../../../js/lei.js') : Lei;
  var leiText = L.leiText;
  function dupaId(id) { return SCOPURI.filter(function (x) { return x.id === id; })[0] || null; }
  function pret(s, id) {
    var p = s.date.produse.filter(function (x) { return x.id === id; })[0];
    return p && typeof p.pret === 'number' ? bani(p.pret) : 0; // fără preț: nu-l putem socoti
  }

  // Ce a rămas pus deoparte la sfârșitul lunii: contul plus pușculița (banii liberi rămași nu sunt economii)
  function economii(s) { return lei(s.cont + s.pusculita); }

  // Cât ai dat în afara listei luna asta, cât ar face într-un an și cât din ele ai spus că ai regreta.
  // raspunsuri: { idProdus: 'da' | 'nu' }, ca la măsurătoarea 3 („Nu aș mai cumpăra” = 'nu')
  function impuls(s, raspunsuri) {
    var r = raspunsuri || {};
    var regretat = s.inAfara.reduce(function (a, x) { return a + (r[x.id] === 'nu' ? pret(s, x.id) * x.cant : 0); }, 0);
    return { luna: lei(s.magazinInAfara), an: lei(s.magazinInAfara * 12), regretat: lei(regretat), regretatAn: lei(regretat * 12) };
  }

  // În câte luni strângi `suma`, punând `peLuna` în fiecare lună. Rotunjit în sus; fără economii, null.
  function luniPana(suma, peLuna) {
    if (!(peLuna > 0)) return null;
    return Math.ceil(bani(suma) / bani(peLuna));
  }
  // Peste 5 ani cifra nu mai spune nimic („12000 de luni”), deci scriem „mai mult de 5 ani”. Cifra exactă rămâne în `luni`.
  var LIMITA_LUNI = 60;
  function luniText(n) {
    if (n > LIMITA_LUNI) return 'mai mult de 5 ani';
    return n === 1 ? 'o lună' : n + (n % 100 >= 20 || (n > 0 && n % 100 === 0) ? ' de luni' : ' luni');
  }

  function plan(s, idScop, raspunsuri) {
    var scop = dupaId(idScop);
    if (!scop) return null;
    var e = economii(s), i = impuls(s, raspunsuri);
    var luni = luniPana(scop.suma, e);
    var luniFaraRegret = i.regretat > 0 ? luniPana(scop.suma, lei(bani(e) + bani(i.regretat))) : luni;
    var text;
    if (luni === null) {
      text = 'Luna asta n-ați pus nimic deoparte, așa că ' + scop.scurt + ' nu se apropie deloc.';
      if (luniFaraRegret !== null) text += ' Fără cumpărăturile pe care le-ai regreta, ați ajunge în ' + luniText(luniFaraRegret) + '.';
    } else {
      text = 'Dacă fiecare lună ar fi ca asta, ajungeți la ' + scop.la + ' în ' + luniText(luni) + '.';
      // a doua frază doar dacă spune ceva nou (ambele peste 5 ani = același text)
      if (luniFaraRegret < luni && luniText(luniFaraRegret) !== luniText(luni)) text += ' Fără cumpărăturile pe care le-ai regreta, în ' + luniText(luniFaraRegret) + '.';
    }
    return { scop: scop, economii: e, impuls: i, luni: luni, luniFaraRegret: luniFaraRegret, text: text };
  }

  return { SCOPURI: SCOPURI, economii: economii, impuls: impuls, luniPana: luniPana, luniText: luniText, leiText: leiText, plan: plan };
})();

if (typeof module !== 'undefined') module.exports = ScopFamilie;
