// banking-tentatii.js: tentațiile lunii (redesign 2, vezi docs/IDEI-bursa.md). Fără DOM, ca să-l putem testa cu Node.
// În 4 luni din 12 apare o tentație: o iei (prețul iese din Pușculiță, prin BankingMotor.cheltuie) sau treci peste.
// Care tentații și în ce luni hotărăște un generator cu seed: același seed = același plan (testele îl fixează,
// jocul alege un seed la întâmplare). Totul stă în s.tentatii, deci „Înapoi” (care copiază starea) merge singur.
//
// Folosire (în browser: variabila globală BankingTentatii; în Node: require('./banking-tentatii.js')):
//   BankingTentatii.pregateste(s, seed)   → pune planul în s.tentatii (la începutul jocului)
//   BankingTentatii.aLunii(s)             → tentația din luna curentă sau null
//   BankingTentatii.decide(s, 'ia' | 'refuz')
//   BankingTentatii.efectScop(s)          → { acum, dupa } procentele scopului, sau null
//   BankingTentatii.rezumat(s)            → pentru final
var BankingTentatii = (function () {
  var node = typeof module !== 'undefined';
  var M = node ? require('./banking-motor.js') : BankingMotor;
  var D = M.DATE;

  var CATE = 4;               // câte tentații pe an
  var LUNI = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; // nu în prima lună (abia ai început) și nici în ultima (n-ai cum să vezi urmarea)

  // Prețurile sunt inventate pentru joc (ca toate cifrele din Banking). Textul e spus de tine, ca la un prieten.
  var TENTATII = [
    { id: 'skin', text: 'Un skin nou în jocul tău preferat, „doar weekendul ăsta”.', pret: 60 },
    { id: 'bluza', text: 'Bluza pe care o poartă jumătate din clasă.', pret: 180 },
    { id: 'mancare', text: 'Mâncare comandată cu prietenii, de trei ori luna asta.', pret: 150 },
    { id: 'husa', text: 'O husă nouă și niște căști ieftine, la ofertă.', pret: 90 },
    { id: 'film', text: 'Film în 4D cu popcorn și suc mare.', pret: 70 },
    { id: 'parfum', text: 'Un parfum „−40%, doar azi”, văzut într-o reclamă.', pret: 220 },
    { id: 'tiktok', text: 'Lumini LED pentru cameră, din reclamele de pe TikTok.', pret: 110 },
    { id: 'abonament', text: 'Un abonament la încă o platformă de streaming, pe un an.', pret: 130 },
    { id: 'sapca', text: 'O șapcă de brand, ca a influencerului pe care-l urmărești.', pret: 160 }
  ];

  // Generator de numere „la întâmplare” cu seed (mulberry32, la fel ca în banking-grafic.js și labirint.js)
  function generator(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  // Primele n elemente dintr-o listă amestecată (Fisher–Yates), fără să schimbe lista primită
  function alege(lista, n, rnd) {
    var a = lista.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; }
    return a.slice(0, n);
  }
  function dupaId(id) { return TENTATII.filter(function (t) { return t.id === id; })[0] || null; }
  function r2(n) { return Math.round(n * 100) / 100; }
  // „1 leu”, „15 lei”, „160 de lei”, „1.200 de lei” (regula e în js/lei.js)
  // Regula e în js/lei.js (comun cu Familia); aici doar rotunjim la leu, ca pe ecran.
  var L = typeof module !== 'undefined' ? require('../../js/lei.js') : Lei;
  function leiText(n) { return L.leiText(Math.round(n)); }

  function pregateste(s, seed) {
    var rnd = generator(seed);
    var luni = alege(LUNI, CATE, rnd).sort(function (a, b) { return a - b; });
    var ids = alege(TENTATII.map(function (t) { return t.id; }), CATE, rnd);
    var plan = {};
    luni.forEach(function (l, i) { plan[l] = ids[i]; });
    s.tentatii = { seed: seed, plan: plan, decizii: {} };
    return s.tentatii;
  }

  // Tentația lunii curente (cu decizia, dacă ai luat-o deja), sau null
  function aLunii(s) {
    if (!s.tentatii || s.terminat) return null;
    var t = dupaId(s.tentatii.plan[s.luna]);
    if (!t) return null;
    return { id: t.id, text: t.text, pret: t.pret, luna: s.luna, decizie: s.tentatii.decizii[s.luna] || null };
  }

  // Poți s-o iei? Doar cu bani din Pușculiță (banii investiți nu sunt la îndemână pentru un impuls).
  function poate(s) {
    var t = aLunii(s);
    if (!t) return { ok: false, motiv: 'fara-tentatie' };
    if (t.pret > s.buget.pusculita + 1e-9) return { ok: false, motiv: 'bani', lipsesc: Math.ceil(r2(t.pret - s.buget.pusculita)) }; // rotunjit în sus, ca să nu scrie „0 lei”
    return { ok: true };
  }

  function decide(s, alegere) {
    var t = aLunii(s);
    if (!t) return { ok: false, motiv: 'fara-tentatie' };
    if (t.decizie) return { ok: false, motiv: 'decis' };
    if (alegere === 'refuz') { s.tentatii.decizii[s.luna] = 'refuz'; return { ok: true }; }
    if (alegere !== 'ia') return { ok: false, motiv: 'alegere' };
    var r = M.cheltuie(s, t.pret, 'tentatie:' + t.id);
    if (!r.ok) return r;
    s.tentatii.decizii[s.luna] = 'ia';
    return { ok: true, lei: t.pret };
  }

  // Cât te îndepărtează de scop: procentul de acum și cel de după (fără să schimbe starea)
  function efectScop(s) {
    var t = aLunii(s), p = M.progresScop(s);
    if (!t || !p || p.procent === null) return null;
    var dupa = Math.max(0, Math.min(100, Math.floor((p.total - t.pret) / p.scop.suma * 100)));
    return { acum: p.procent, dupa: dupa, pentru: p.scop.pentru };
  }
  // Rândul de pe carte. Fără rând dacă procentul nu se schimbă; altă frază dacă scopul rămâne atins oricum.
  function textEfect(e) {
    if (!e) return null;
    if (e.dupa >= 100) return 'Ai atins scopul. Chiar dacă o iei, rămâi peste el.';
    if (e.dupa === e.acum) return null;
    return 'Acum ești la ' + e.acum + '% din scop. Dacă o iei, ajungi la ' + e.dupa + '%.';
  }

  // Cât ar fi ajuns banii unei tentații dacă stăteau în Depozit din luna în care i-ai cheltuit până la final.
  // Depozitul primește dobânda la sfârșitul fiecărei luni (luna aceea inclusiv), ca în motor.
  function caInDepozit(lei, luna) {
    var v = lei;
    for (var l = luna; l <= D.luni; l++) v = r2(v + r2(v * D.parametri.depozitDobandaLuna));
    return v;
  }

  // Pentru final: ce ai luat, ce ai lăsat (ce n-ai hotărât contează ca lăsat), cât ai cheltuit.
  function rezumat(s) {
    var gol = { luate: [], lasate: [], cheltuit: 0, inDepozit: 0, text: '' };
    if (!s.tentatii) return gol;
    var plan = s.tentatii.plan, luate = [], lasate = [];
    Object.keys(plan).map(Number).sort(function (a, b) { return a - b; }).forEach(function (l) {
      var t = dupaId(plan[l]);
      if (!t) return;
      var rand = { luna: l, id: t.id, text: t.text, pret: t.pret };
      (s.tentatii.decizii[l] === 'ia' ? luate : lasate).push(rand);
    });
    var cheltuit = luate.reduce(function (a, x) { return a + x.pret; }, 0);
    var inDepozit = r2(luate.reduce(function (a, x) { return a + caInDepozit(x.pret, x.luna); }, 0));
    var n = luate.length + lasate.length;
    var text = !luate.length
      ? 'Ai trecut peste toate cele ' + n + ' tentații. Banii lor au rămas la tine.'
      : 'Ai luat ' + luate.length + ' din ' + n + ' tentații, pe ' + leiText(cheltuit) + '. ' +
        'Dacă banii ăștia stăteau în Depozit, la final erau ' + leiText(inDepozit) + '.';
    return { luate: luate, lasate: lasate, cheltuit: cheltuit, inDepozit: inDepozit, text: text };
  }

  return {
    CATE: CATE,
    TENTATII: TENTATII,
    generator: generator,
    pregateste: pregateste,
    aLunii: aLunii,
    poate: poate,
    decide: decide,
    efectScop: efectScop,
    textEfect: textEfect,
    leiText: leiText,
    rezumat: rezumat
  };
})();

if (typeof module !== 'undefined') module.exports = BankingTentatii;
