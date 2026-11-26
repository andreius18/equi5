// piata.js: toată matematica Bursei, fără nimic de desen (fără DOM), ca s-o putem testa cu Node.
// Totul pleacă dintr-un seed: același seed + aceleași acțiuni ale jucătorului = același joc.
// Timpul: 24 de luni × 4 săptămâni = 96 de pași. Un pas = o săptămână.
//
// Folosire (în browser e variabila globală Piata; în Node: require('./piata.js')):
//   var s = Piata.creeaza({ seed: 123, mod: 'liber', stiri: STIRI, scenariu: SCENARIU, povesteZvc: POVESTE_ZVC });
//   Piata.pas(s)                       → știrile apărute săptămâna asta
//   Piata.cumpara(s, 'PIX', 10)        → { ok, motiv, valoare, comision, total }
//   Piata.vinde(s, 'E5', 3)
//   Piata.munceste(s)                  → câți lei ai primit (0 dacă ai atins limita lunii)
//   Piata.analiza(s)                   → cifrele pentru ecranul de final
var Piata = (function () {
  var SAPT_PE_LUNA = 4;
  var LUNI = 24;
  var TOTAL_SAPT = SAPT_PE_LUNA * LUNI;
  var CODURI = ['PIX', 'VOLT', 'CUR', 'MAM', 'ZVC'];

  // Parametrii pieței. Cererea 2 (testele de echilibru) îi poate ajusta.
  var PARAMETRI = {
    baniStart: 1000,
    buzunar: 100,        // la începutul fiecărei luni, din luna 2
    muncaPas: 5,         // lei pe apăsare
    muncaMax: 100,       // lei pe lună
    comision: 0.01,      // 1%
    comisionMin: 1,      // minimum 1 leu
    fondStart: 50,       // prețul Fondului E5 la început
    firme: {             // preț inițial, creșterea pe an a valorii de bază, cât de tare se mișcă
      PIX: { pret: 40, crestereAn: 0.25, vol: 1.5 },
      VOLT: { pret: 24, crestereAn: 0.15, vol: 1.0 },
      CUR: { pret: 55, crestereAn: 0.12, vol: 0.7 },
      MAM: { pret: 18, crestereAn: 0.08, vol: 0.4 },
      ZVC: { pret: 12, crestereAn: -0.10, vol: 1.8 }
    },
    revenire: 0.05,      // cât trage prețul spre valoarea de bază, pe săptămână
    stari: {             // d = direcția pe săptămână, z = cât de mult zgomot
      stabil: { d: 0, z: 0.012 },
      urcaIncet: { d: 0.006, z: 0.012 },
      coboaraIncet: { d: -0.006, z: 0.012 },
      urcaRepede: { d: 0.02, z: 0.02 },
      coboaraRepede: { d: -0.02, z: 0.02 },
      haotic: { d: 0, z: 0.04 }
    },
    sanseStari: [['stabil', 40], ['urcaIncet', 20], ['coboaraIncet', 20], ['urcaRepede', 4], ['coboaraRepede', 4], ['haotic', 12]],
    sansaSchimbare: 0.1, // pe săptămână, când starea nu e impusă de o știre
    salt: { stire: 0.04, flash: 0.09, breaking: 0.2 },
    durataStare: { flash: [4, 8], breaking: [8, 16] }, // în săptămâni
    efectBazaBreaking: 0.12, // cât mută valoarea de bază o știre BREAKING adevărată
    // ZVÂC: cât înmulțește fiecare episod valoarea de bază (hype, vârf, declin, prăbușire)
    zvcBaza: { 'zvc-vlad-sus': 1.4, 'zvc-viral': 1.8, 'zvc-aroma': 1.05, 'zvc-moda': 0.6, 'zvc-vlad-platit': 0.6, 'zvc-retras': 0.25 },
    dezmintireDupa: [3, 6] // săptămâni
  };

  // ---------- Generator aleator cu seed (mulberry32); starea lui stă în s.rng ----------
  function aleator(s) {
    s.rng = (s.rng + 0x6D2B79F5) | 0;
    var t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function intre(s, a, b) { return a + Math.floor(aleator(s) * (b - a + 1)); }
  function normal(s) { // zgomot „clopot” (Box–Muller)
    var u = Math.max(1e-9, aleator(s)), v = aleator(s);
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function rotunjeste(n) { return Math.round(n * 100) / 100; }
  function alegeStare(s) {
    var total = PARAMETRI.sanseStari.reduce(function (a, x) { return a + x[1]; }, 0);
    var r = aleator(s) * total;
    for (var i = 0; i < PARAMETRI.sanseStari.length; i++) { r -= PARAMETRI.sanseStari[i][1]; if (r < 0) return PARAMETRI.sanseStari[i][0]; }
    return 'stabil';
  }

  // ---------- Prețuri ----------
  function pret(s, cod) {
    if (cod === 'E5') {
      // Fondul: media celor 5 firme, cu greutăți egale (fiecare cântărește cât evoluția ei față de start)
      var suma = 0;
      CODURI.forEach(function (c) { suma += s.firme[c].pret / s.firme[c].pret0; });
      return rotunjeste(PARAMETRI.fondStart * suma / CODURI.length);
    }
    return rotunjeste(s.firme[cod].pret);
  }
  function comision(valoare) { return Math.max(PARAMETRI.comisionMin, rotunjeste(valoare * PARAMETRI.comision)); }
  function luna(s) { return Math.min(LUNI, Math.floor(s.sapt / SAPT_PE_LUNA) + 1); }
  function valoareActiuni(s) {
    var v = 0;
    Object.keys(s.actiuni).forEach(function (c) { v += s.actiuni[c] * pret(s, c); });
    return rotunjeste(v);
  }
  function valoareTotala(s) { return rotunjeste(s.bani + valoareActiuni(s)); }

  // ---------- Calendarul știrilor ----------
  var dupaId = {};
  function adaugaInCalendar(s, sapt, id) {
    if (sapt < 1 || sapt > TOTAL_SAPT) return;
    (s.calendar[sapt] = s.calendar[sapt] || []).push(id);
  }
  function calendarPrezentare(s, scenariu) {
    Object.keys(scenariu).forEach(function (l) {
      scenariu[l].forEach(function (id, k) { adaugaInCalendar(s, (l - 1) * SAPT_PE_LUNA + 1 + k * 2, id); });
    });
  }
  function calendarLiber(s, stiri, poveste) {
    // ZVÂC: aceeași ordine, momente la întâmplare
    var luni = [];
    while (luni.length < poveste.length) {
      var l = intre(s, 2, 22);
      if (luni.indexOf(l) < 0) luni.push(l);
    }
    luni.sort(function (a, b) { return a - b; });
    poveste.forEach(function (id, k) { adaugaInCalendar(s, (luni[k] - 1) * SAPT_PE_LUNA + intre(s, 1, 4), id); });
    // Criza (jumătate din jocuri), urmată de revenire după 3-5 luni
    if (aleator(s) < 0.5) {
      var lc = intre(s, 5, 16);
      adaugaInCalendar(s, (lc - 1) * SAPT_PE_LUNA + intre(s, 1, 4), 'tot-criza');
      adaugaInCalendar(s, (lc + intre(s, 3, 5) - 1) * SAPT_PE_LUNA + intre(s, 1, 4), 'tot-revenire');
    }
    // Restul știrilor, fiecare o dată, împrăștiate în cele 23 de luni (cam 1-2 pe lună în total)
    var rest = stiri.filter(function (x) {
      return x.firma !== 'ZVC' && !x.esteDezmintire && x.id !== 'tot-criza' && x.id !== 'tot-revenire';
    });
    rest.forEach(function (x) { adaugaInCalendar(s, intre(s, 1, 23 * SAPT_PE_LUNA), x.id); });
  }

  // ---------- Aplicarea unei știri ----------
  function aplicaStire(s, id) {
    var st = dupaId[id];
    if (!st) return null;
    s.evenimente.push({ sapt: s.sapt, id: id });
    if (st.directie === 0) return st; // neutră: nu mișcă nimic
    var tinte = st.firma === 'TOT' ? CODURI : [st.firma];
    tinte.forEach(function (c) {
      var f = s.firme[c];
      if (st.esteDezmintire) {
        // dezmințirea anulează saltul zvonului
        var z = s.zvonuri[c];
        f.pret = f.pret / (z || (1 + PARAMETRI.salt[st.nivel]));
        delete s.zvonuri[c];
        f.stare = 'stabil'; f.ramas = 4;
        return;
      }
      var salt = 1 + st.directie * PARAMETRI.salt[st.nivel] * (0.85 + aleator(s) * 0.3);
      f.pret = f.pret * salt;
      if (st.nivel === 'flash' || st.nivel === 'breaking') {
        var d = PARAMETRI.durataStare[st.nivel];
        f.stare = st.nivel === 'flash' ? (st.directie > 0 ? 'urcaIncet' : 'coboaraIncet') : (st.directie > 0 ? 'urcaRepede' : 'coboaraRepede');
        f.ramas = intre(s, d[0], d[1]);
      }
      if (c === 'ZVC' && PARAMETRI.zvcBaza[id]) f.baza *= PARAMETRI.zvcBaza[id];
      else if (st.nivel === 'breaking' && !st.zvon && !st.criza && st.firma !== 'TOT') f.baza *= 1 + st.directie * PARAMETRI.efectBazaBreaking;
      if (st.zvon) {
        s.zvonuri[c] = salt;
        if (s.mod !== 'prezentare' && st.dezmintire) {
          var dd = PARAMETRI.dezmintireDupa;
          adaugaInCalendar(s, s.sapt + intre(s, dd[0], dd[1]), st.dezmintire);
        }
      }
    });
    return st;
  }

  // ---------- Banii care intră (buzunar, muncă): îi urmărim și pentru comparația de la final ----------
  function intraInComparatie(s, suma) {
    // „Dacă puneai totul în Fondul E5”: aceiași bani, cumpărați în fond în aceeași lună (cu comision)
    s.comparatie.unitatiFond += (suma - comision(suma)) / pret(s, 'E5');
    s.comparatie.pusculita += suma;
  }

  function inregistreaza(s) {
    var valori = {};
    var total = s.bani;
    Object.keys(s.actiuni).forEach(function (c) { valori[c] = s.actiuni[c] * pret(s, c); total += valori[c]; });
    s.istoric.preturi.push(CODURI.concat(['E5']).reduce(function (o, c) { o[c] = pret(s, c); return o; }, {}));
    s.istoric.tu.push(rotunjeste(total));
    s.istoric.fond.push(rotunjeste(s.comparatie.unitatiFond * pret(s, 'E5')));
    s.istoric.pusculita.push(rotunjeste(s.comparatie.pusculita));
    s.istoric.bani.push(rotunjeste(s.bani));
    // cea mai mare parte într-o singură firmă (fără fond)
    var max = 0, firma = null;
    CODURI.forEach(function (c) { if (total > 0 && valori[c] / total > max) { max = valori[c] / total; firma = c; } });
    s.istoric.concentrare.push({ cota: max, firma: firma });
  }

  // ---------- API ----------
  function creeaza(opt) {
    opt = opt || {};
    (opt.stiri || []).forEach(function (x) { dupaId[x.id] = x; });
    var s = {
      mod: opt.mod || 'liber',
      seed: opt.seed >>> 0,
      rng: opt.seed | 0,
      sapt: 0,
      bani: PARAMETRI.baniStart,
      actiuni: { PIX: 0, VOLT: 0, CUR: 0, MAM: 0, ZVC: 0, E5: 0 },
      firme: {},
      calendar: {},
      evenimente: [],
      zvonuri: {},
      muncaLuna: 0,
      muncaTotal: 0,
      tranzactii: [],
      comparatie: { unitatiFond: 0, pusculita: 0 },
      istoric: { preturi: [], tu: [], fond: [], pusculita: [], bani: [], concentrare: [] },
      terminat: false
    };
    CODURI.forEach(function (c) {
      var p = PARAMETRI.firme[c];
      s.firme[c] = { pret: p.pret, pret0: p.pret, baza: p.pret, stare: 'stabil', ramas: 0 };
    });
    if (s.mod === 'prezentare') calendarPrezentare(s, opt.scenariu || {});
    else calendarLiber(s, opt.stiri || [], opt.povesteZvc || []);
    intraInComparatie(s, PARAMETRI.baniStart);
    inregistreaza(s);
    return s;
  }

  // O săptămână: prețurile se mișcă, vin știrile, la început de lună vin banii de buzunar
  function pas(s) {
    if (s.terminat) return [];
    s.sapt++;
    CODURI.forEach(function (c) {
      var f = s.firme[c], p = PARAMETRI.firme[c];
      f.baza *= Math.pow(1 + p.crestereAn, 1 / 48);
      if (f.ramas > 0) f.ramas--;
      else if (aleator(s) < PARAMETRI.sansaSchimbare) f.stare = alegeStare(s);
      var st = PARAMETRI.stari[f.stare];
      f.pret = f.pret + (f.baza - f.pret) * PARAMETRI.revenire + f.pret * (st.d + st.z * p.vol * normal(s));
      f.pret = Math.max(0.5, f.pret);
    });
    var aparute = (s.calendar[s.sapt] || []).map(function (id) { return aplicaStire(s, id); }).filter(Boolean);
    // banii munciți luna trecută intră și în comparație, apoi luna nouă: bani de buzunar
    if (s.sapt % SAPT_PE_LUNA === 0) {
      if (s.muncaLuna > 0) intraInComparatie(s, s.muncaLuna);
      s.muncaLuna = 0;
      if (s.sapt < TOTAL_SAPT) {
        s.bani = rotunjeste(s.bani + PARAMETRI.buzunar);
        intraInComparatie(s, PARAMETRI.buzunar);
      }
    }
    inregistreaza(s);
    if (s.sapt >= TOTAL_SAPT) s.terminat = true;
    return aparute;
  }

  function costCumparare(s, cod, n) {
    var valoare = rotunjeste(n * pret(s, cod));
    var com = n > 0 ? comision(valoare) : 0;
    return { valoare: valoare, comision: com, total: rotunjeste(valoare + com) };
  }
  function incasareVanzare(s, cod, n) {
    var valoare = rotunjeste(n * pret(s, cod));
    var com = n > 0 ? Math.min(valoare, comision(valoare)) : 0; // nu iei niciodată mai mult decât valorează
    return { valoare: valoare, comision: com, total: rotunjeste(valoare - com) };
  }
  function maxCumparabil(s, cod) {
    var p = pret(s, cod);
    if (p <= 0) return 0;
    var n = Math.floor(s.bani / (p * (1 + PARAMETRI.comision)));
    while (n > 0 && costCumparare(s, cod, n).total > s.bani) n--;
    return n;
  }
  function cumpara(s, cod, n) {
    n = Math.floor(n);
    if (s.terminat) return { ok: false, motiv: 'terminat' };
    if (!(n > 0)) return { ok: false, motiv: 'cantitate' };
    var c = costCumparare(s, cod, n);
    if (c.total > s.bani) return { ok: false, motiv: 'bani', valoare: c.valoare, comision: c.comision, total: c.total };
    s.bani = rotunjeste(s.bani - c.total);
    s.actiuni[cod] += n;
    s.tranzactii.push({ sapt: s.sapt, cod: cod, tip: 'cumpara', n: n, pret: pret(s, cod), comision: c.comision, total: c.total });
    return { ok: true, valoare: c.valoare, comision: c.comision, total: c.total };
  }
  function vinde(s, cod, n) {
    n = Math.floor(n);
    if (s.terminat) return { ok: false, motiv: 'terminat' };
    if (!(n > 0)) return { ok: false, motiv: 'cantitate' };
    if (n > s.actiuni[cod]) return { ok: false, motiv: 'actiuni' };
    var c = incasareVanzare(s, cod, n);
    s.bani = rotunjeste(s.bani + c.total);
    s.actiuni[cod] -= n;
    s.tranzactii.push({ sapt: s.sapt, cod: cod, tip: 'vinde', n: n, pret: pret(s, cod), comision: c.comision, total: c.total });
    return { ok: true, valoare: c.valoare, comision: c.comision, total: c.total };
  }
  function munceste(s) {
    if (s.terminat || s.muncaLuna >= PARAMETRI.muncaMax) return 0;
    var suma = Math.min(PARAMETRI.muncaPas, PARAMETRI.muncaMax - s.muncaLuna);
    s.muncaLuna += suma;
    s.muncaTotal += suma;
    s.bani = rotunjeste(s.bani + suma);
    return suma;
  }
  // Schimbarea prețului în ultima lună (4 săptămâni), în procente
  function schimbareLuna(s, cod) {
    var ist = s.istoric.preturi;
    var acum = ist[ist.length - 1][cod], atunci = ist[Math.max(0, ist.length - 1 - SAPT_PE_LUNA)][cod];
    return atunci ? (acum - atunci) / atunci : 0;
  }

  // ---------- Analiza de la final: tot ce arată ecranul de final, calculat din ce s-a întâmplat ----------
  function analiza(s) {
    var preturiFinal = s.istoric.preturi[s.istoric.preturi.length - 1];
    var ist = s.istoric.preturi;
    var rez = {
      tu: valoareTotala(s),
      fond: s.istoric.fond[s.istoric.fond.length - 1],
      pusculita: s.istoric.pusculita[s.istoric.pusculita.length - 1],
      tranzactii: s.tranzactii.length,
      comisioane: rotunjeste(s.tranzactii.reduce(function (a, t) { return a + t.comision; }, 0)),
      panica: [], zvc: null, zvon: null, cos: null, baniStatut: 0, stil: 'echilibrat'
    };

    // Vânzări în panică: ai vândut după o scădere de peste 10% în ultimele 4 săptămâni
    s.tranzactii.filter(function (t) { return t.tip === 'vinde'; }).forEach(function (t) {
      var max = 0;
      for (var w = Math.max(0, t.sapt - SAPT_PE_LUNA); w <= t.sapt; w++) max = Math.max(max, ist[w][t.cod]);
      if (max > 0 && t.pret <= max * 0.9) {
        rez.panica.push({ cod: t.cod, n: t.n, sapt: t.sapt, valoareAcum: rotunjeste(t.n * preturiFinal[t.cod]), incasat: t.total });
      }
    });

    // ZVÂC: cât ai câștigat sau pierdut pe el
    var zt = s.tranzactii.filter(function (t) { return t.cod === 'ZVC'; });
    if (zt.length) {
      var dat = 0, primit = 0, cumparate = 0, vandutSus = false;
      var varf = Math.max.apply(null, ist.map(function (p) { return p.ZVC; }));
      zt.forEach(function (t) {
        if (t.tip === 'cumpara') { dat += t.total; cumparate += t.n; }
        else { primit += t.total; if (t.pret >= varf * 0.8) vandutSus = true; }
      });
      var ramas = s.actiuni.ZVC * preturiFinal.ZVC;
      var mediu = cumparate ? dat / cumparate : 0;
      rez.zvc = {
        rezultat: rotunjeste(primit + ramas - dat),
        vandutSus: vandutSus,
        pierdereCineATinut: mediu ? Math.round(Math.max(0, (mediu - preturiFinal.ZVC) / mediu) * 100) : 0
      };
    }

    // Zvonul: ai cumpărat firma între zvon și dezmințire, iar după dezmințire valora mai puțin
    s.evenimente.forEach(function (e) {
      var st = dupaId[e.id];
      if (!st || !st.zvon) return;
      var dez = s.evenimente.filter(function (x) { return x.id === st.dezmintire && x.sapt >= e.sapt; })[0];
      if (!dez) return;
      var dupa = ist[Math.min(ist.length - 1, dez.sapt)][st.firma];
      s.tranzactii.forEach(function (t) {
        if (t.tip === 'cumpara' && t.cod === st.firma && t.sapt >= e.sapt && t.sapt < dez.sapt && dupa < t.pret) {
          var p = rotunjeste(t.n * (t.pret - dupa));
          rez.zvon = { cod: st.firma, pierdere: rotunjeste((rez.zvon ? rez.zvon.pierdere : 0) + p) };
        }
      });
    });

    // Toate ouăle într-un coș: peste 60% într-o singură firmă, măcar o lună
    var maxC = s.istoric.concentrare.reduce(function (a, c) { return c.cota > a.cota ? c : a; }, { cota: 0, firma: null });
    if (maxC.cota > 0.6) rez.cos = { cod: maxC.firma, cota: maxC.cota };

    // Bani care au stat: în medie, ce parte din total a stat ca bani neinvestiți
    var cote = s.istoric.bani.map(function (b, i) { return s.istoric.tu[i] > 0 ? b / s.istoric.tu[i] : 1; });
    rez.baniStatut = cote.reduce(function (a, b) { return a + b; }, 0) / cote.length;

    // Stilul de investitor (unul singur)
    var vanzari = s.tranzactii.filter(function (t) { return t.tip === 'vinde'; }).length;
    var activitate = s.tranzactii.filter(function (t) { return t.tip === 'vinde' || t.cod !== 'E5'; }).length;
    var dupaStiri = 0;
    s.tranzactii.forEach(function (t) {
      if (t.tip !== 'cumpara') return;
      var cauza = s.evenimente.some(function (e) {
        var st = dupaId[e.id];
        return st && st.directie > 0 && st.nivel !== 'stire' && st.firma === t.cod && t.sapt >= e.sapt && t.sapt <= e.sapt + SAPT_PE_LUNA;
      });
      if (cauza) dupaStiri++;
    });
    var hype = s.evenimente.filter(function (e) { return e.id === 'zvc-vlad-sus' || e.id === 'zvc-viral'; })[0];
    var zvcDupaHype = hype && zt.some(function (t) { return t.tip === 'cumpara' && t.sapt >= hype.sapt; });
    var criza = s.evenimente.filter(function (e) { var st = dupaId[e.id]; return st && st.criza; })[0];
    var aTinutPrinCriza = !criza || (s.istoric.tu[criza.sapt] - s.istoric.bani[criza.sapt] > 0 &&
      !s.tranzactii.some(function (t) { return t.tip === 'vinde' && t.sapt >= criza.sapt && t.sapt <= criza.sapt + 2 * SAPT_PE_LUNA; }));
    if (activitate >= 20) rez.stil = 'grabit';
    else if (dupaStiri >= 2 || zvcDupaHype) rez.stil = 'trend';
    else if (rez.baniStatut > 0.5) rez.stil = 'prudent';
    else if (vanzari <= 2 && aTinutPrinCriza) rez.stil = 'calm';
    else rez.stil = 'echilibrat';
    return rez;
  }

  return {
    PARAMETRI: PARAMETRI,
    CODURI: CODURI,
    LUNI: LUNI,
    SAPT_PE_LUNA: SAPT_PE_LUNA,
    TOTAL_SAPT: TOTAL_SAPT,
    creeaza: creeaza,
    pas: pas,
    pret: pret,
    luna: luna,
    comision: comision,
    costCumparare: costCumparare,
    incasareVanzare: incasareVanzare,
    maxCumparabil: maxCumparabil,
    cumpara: cumpara,
    vinde: vinde,
    munceste: munceste,
    valoareTotala: valoareTotala,
    schimbareLuna: schimbareLuna,
    analiza: analiza
  };
})();

if (typeof module !== 'undefined') module.exports = Piata;
