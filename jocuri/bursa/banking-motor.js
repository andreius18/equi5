// banking-motor.js: motorul Banking v3, pe ture (o lună = o tură, 12 luni). Fără DOM, ca să-l putem testa cu Node.
// Datele: banking-date.js (+ zona-risc-date.js pentru monede). Cripto: zona-risc.js, cu același buget.
//
// Un singur buget: toți banii liberi stau în stare.buget.pusculita. Când pui bani într-un tip, ies din Pușculiță;
// când îi scoți, se întorc acolo. Mutările nu costă nimic.
//
// Folosire (în browser: variabila globală BankingMotor; în Node: require('./banking-motor.js')):
//   var s = BankingMotor.creeaza();                  → luna 1, 1.000 + 100 lei în Pușculiță
//   BankingMotor.pune(s, 'depozit', 500)             → 'depozit' | 'titluri' | 'aur' | id de firmă | id de monedă
//   BankingMotor.scoate(s, 'depozit', 200)
//   BankingMotor.intraZonaRisc(s)                    → { arataAvertizare } (o singură dată)
//   BankingMotor.lunaUrmatoare(s)                    → ce se întâmplă la începutul lunii noi (știri, cărți, schimbări)
var BankingMotor = (function () {
  var node = typeof module !== 'undefined';
  var D = node ? require('./banking-date.js') : BANKING_DATE;
  var Z = node ? require('./zona-risc.js') : ZonaRisc;
  var L = node ? require('../../js/lei.js') : Lei; // „de lei” în fraze (js/lei.js, comun cu Familia)
  var DZ = node ? require('./zona-risc-date.js')
    : { PARAMETRI_CRIPTO: PARAMETRI_CRIPTO, STIRI_CRIPTO: STIRI_CRIPTO, SCENARIU_CRIPTO: SCENARIU_CRIPTO };

  var PRET_START = 100; // indicele de preț la apariție; pe ecran se văd doar lei

  function r2(n) { return Math.round(n * 100) / 100; }
  function tip(id) { return D.tipuri.filter(function (t) { return t.id === id; })[0]; }
  function firma(id) { return D.firme.filter(function (f) { return f.id === id; })[0] || null; }
  function domeniu(id) { return D.domenii.filter(function (d) { return d.id === id; })[0]; }
  function esteMoneda(id) { return Z.MONEDE.some(function (m) { return m.id === id; }); }
  var stiriDupaId = {};
  D.stiri.concat(DZ.STIRI_CRIPTO).forEach(function (s) { stiriDupaId[s.id] = s; });

  // Luna în care apare o țintă (tip, firmă sau monedă)
  function apareLuna(id) {
    if (id === 'pusculita' || id === 'depozit' || id === 'titluri' || id === 'aur') return tip(id).apareLuna;
    var f = firma(id);
    if (f) return domeniu(f.domeniu).apareLuna;
    var m = Z.MONEDE.filter(function (x) { return x.id === id; })[0];
    return m ? m.apareLuna : null;
  }
  // Țintele cu preț (tot ce nu e Pușculiță, Depozit sau monedă)
  function cuPret() { return ['titluri', 'aur'].concat(D.firme.map(function (f) { return f.id; })); }

  function deblocat(s, id) {
    var l = apareLuna(id);
    return l !== null && s.luna >= l;
  }
  // Tipurile vizibile în luna curentă (cele 6, deblocate pe rând)
  function tipuriDeblocate(s) { return D.tipuri.filter(function (t) { return s.luna >= t.apareLuna; }); }
  function firmeDeblocate(s) { return D.firme.filter(function (f) { return deblocat(s, f.id); }); }

  // Înmulțitorul unei ținte cu preț în luna dată
  function factor(id, luna) {
    var P = D.parametri;
    if (id === 'titluri') return typeof P.titluri[luna] === 'number' ? P.titluri[luna] : P.titluri.implicit;
    if (id === 'aur') return typeof P.aur[luna] === 'number' ? P.aur[luna] : 1;
    var f = firma(id);
    var m = (P.piata[luna] || 1) * ((P.domenii[f.domeniu] || {})[luna] || 1);
    var beta = P.profil[f.profil];
    return (1 + beta * (m - 1)) * ((P.firme[id] || {})[luna] || 1);
  }

  function deschide(s, luna) {
    cuPret().forEach(function (id) {
      if (s.pret[id] === null && luna >= apareLuna(id)) {
        s.pret[id] = PRET_START;
        s.istoric[id].push({ luna: luna, pret: PRET_START });
      }
    });
  }

  function stiriLuna(luna) {
    var ids = (D.scenariu[luna] || []).concat(DZ.SCENARIU_CRIPTO[luna] || []);
    return ids.map(function (id) { return stiriDupaId[id]; }).filter(Boolean);
  }
  function cartiLuna(luna) {
    return [D.carti[luna], Z.carteDeblocare(luna)].filter(Boolean);
  }

  function creeaza(opt) {
    opt = opt || {};
    var s = {
      luna: 1,
      terminat: false,
      buget: { pusculita: D.bani.start + D.bani.buzunar }, // luna 1 vine și ea cu banii de buzunar
      depozit: { lei: 0, investit: 0 },
      unitati: {}, investit: {}, pret: {}, istoric: {},
      zona: Z.creeaza(),
      zonaParam: opt.zonaParam || DZ.PARAMETRI_CRIPTO,
      investitCripto: {},
      jurnal: [],        // { luna, fel: 'pune'|'scoate'|'surpriza', tinta, lei }
      buzunarPrimit: D.bani.buzunar,
      dobandaPrimita: 0,
      scop: null,
      surprize: [],      // surprizele plătite: { luna, suma, din: [{ grupa, lei, procent }], textPlata }
      instantanee: {},   // luna → cât aveai pe tipuri la începutul ei (după mișcare), pentru final
      masurare: { start: null, final: null }
    };
    cuPret().forEach(function (id) { s.unitati[id] = 0; s.investit[id] = 0; s.pret[id] = null; s.istoric[id] = []; });
    Z.MONEDE.forEach(function (m) { s.investitCripto[m.id] = 0; });
    deschide(s, 1);
    s.inceput = { luna: 1, stiri: stiriLuna(1), carti: cartiLuna(1), linistit: !stiriLuna(1).length };
    return s;
  }

  function valoare(s, id) {
    if (id === 'pusculita') return r2(s.buget.pusculita);
    if (id === 'depozit') return r2(s.depozit.lei);
    if (esteMoneda(id)) return Z.valoare(s.zona, id);
    return s.pret[id] === null ? 0 : r2(s.unitati[id] * s.pret[id]);
  }

  // Cât ai în fiecare dintre cele 6 tipuri (Acțiuni = toate firmele, Cripto = toate monedele)
  function peTipuri(s) {
    var act = D.firme.reduce(function (a, f) { return a + valoare(s, f.id); }, 0);
    var cr = Z.MONEDE.reduce(function (a, m) { return a + valoare(s, m.id); }, 0);
    return { pusculita: valoare(s, 'pusculita'), depozit: valoare(s, 'depozit'), titluri: valoare(s, 'titluri'),
      actiuni: r2(act), aur: valoare(s, 'aur'), cripto: r2(cr) };
  }
  function total(s) {
    var t = peTipuri(s);
    return r2(Object.keys(t).reduce(function (a, k) { return a + t[k]; }, 0));
  }

  // Câți lei ai pus (net) într-o țintă: pentru „pe minus X%”
  function investit(s, id) {
    if (id === 'depozit') return s.depozit.investit;
    if (esteMoneda(id)) return s.investitCripto[id];
    return s.investit[id];
  }

  // Pe ecran sumele apar rotunjite la leu (642,66 lei → „643 lei”). Dacă jucătorul cere exact suma de pe ecran,
  // înseamnă „tot”: folosim valoarea reală, cu zecimale. Așa „Scoate 643” nu mai e refuzat și nici nu rămân 0,36 lei uitați.
  function sumaCeruta(lei, are) {
    return Math.abs(lei - Math.round(are)) < 1e-9 ? are : lei;
  }

  function pune(s, id, lei) {
    if (s.terminat) return { ok: false, motiv: 'terminat' };
    if (id === 'pusculita' || apareLuna(id) === null) return { ok: false, motiv: 'tinta' };
    if (!deblocat(s, id)) return { ok: false, motiv: 'blocat' };
    if (!(lei > 0)) return { ok: false, motiv: 'suma' };
    lei = sumaCeruta(lei, s.buget.pusculita);
    if (lei > s.buget.pusculita + 1e-9) return { ok: false, motiv: 'bani' };
    if (esteMoneda(id)) {
      var r = Z.pune(s.zona, s.buget, id, lei, s.luna);
      if (!r.ok) return r;
      s.investitCripto[id] = r2(s.investitCripto[id] + lei);
    } else {
      s.buget.pusculita = r2(s.buget.pusculita - lei);
      if (id === 'depozit') { s.depozit.lei = r2(s.depozit.lei + lei); s.depozit.investit = r2(s.depozit.investit + lei); }
      else { s.unitati[id] += lei / s.pret[id]; s.investit[id] = r2(s.investit[id] + lei); }
    }
    s.jurnal.push({ luna: s.luna, fel: 'pune', tinta: id, lei: lei });
    return { ok: true, valoare: valoare(s, id), lei: lei };
  }

  // Scoate lei dintr-o țintă, la valoarea din luna asta (și pe minus). fel: 'scoate' sau 'surpriza'.
  function scoate(s, id, lei, fel) {
    if (s.terminat && fel !== 'surpriza') return { ok: false, motiv: 'terminat' };
    if (!(lei > 0)) return { ok: false, motiv: 'suma' };
    var are = valoare(s, id);
    // jucătorul: suma de pe ecran (rotunjită) = tot; surprizele scot exact suma de care e nevoie, ca înainte
    if (fel !== 'surpriza') lei = sumaCeruta(lei, are);
    if (lei > are + 1e-9) return { ok: false, motiv: 'prea-mult' };
    var parte = are > 0 ? lei / are : 0;        // ce parte din poziție vinzi
    var cost = r2(investit(s, id) * parte);     // cât ai pus pe partea asta
    if (esteMoneda(id)) {
      var r = Z.scoate(s.zona, s.buget, id, lei);
      if (!r.ok) return r;
      s.investitCripto[id] = r2(s.investitCripto[id] - cost);
    } else {
      s.buget.pusculita = r2(s.buget.pusculita + lei);
      if (id === 'depozit') { s.depozit.lei = r2(s.depozit.lei - lei); s.depozit.investit = r2(s.depozit.investit - cost); }
      else {
        s.unitati[id] = Math.abs(lei - are) < 1e-9 ? 0 : s.unitati[id] - lei / s.pret[id];
        s.investit[id] = r2(s.investit[id] - cost);
      }
    }
    s.jurnal.push({ luna: s.luna, fel: fel || 'scoate', tinta: id, lei: lei, cost: cost });
    return { ok: true, valoare: valoare(s, id), cost: cost, lei: lei };
  }

  // Bani cheltuiți (tentațiile din banking-tentatii.js): ies din joc, doar din Pușculiță, niciodată pe minus.
  // E singurul loc prin care banii pleacă de tot din joc la alegerea jucătorului (surprizele au funcția lor).
  function cheltuie(s, lei, motiv) {
    if (s.terminat) return { ok: false, motiv: 'terminat' };
    if (!(lei > 0) || !isFinite(lei)) return { ok: false, motiv: 'suma' };
    if (lei > s.buget.pusculita + 1e-9) return { ok: false, motiv: 'bani' };
    s.buget.pusculita = r2(s.buget.pusculita - lei);
    s.jurnal.push({ luna: s.luna, fel: 'cheltuiala', tinta: motiv, lei: lei });
    return { ok: true, lei: lei };
  }

  function intraZonaRisc(s) { return Z.intra(s.zona); }

  // Toate țintele în care ai bani acum, cu valoarea lor
  function pozitii(s) {
    var ids = ['depozit'].concat(cuPret(), Z.MONEDE.map(function (m) { return m.id; }));
    var o = {};
    ids.forEach(function (id) { var v = valoare(s, id); if (v > 0) o[id] = v; });
    return o;
  }

  // Apeși „Luna următoare”. Ordinea:
  // 1. Depozitul primește dobânda lunii care s-a încheiat, pe banii care au stat în el (ce ai scos n-o mai primește).
  // 2. Dacă era luna 12, jocul se termină.
  // 3. Luna nouă: prețurile se mișcă (odată cu știrile ei), apar tipurile/firmele/monedele noi.
  // 4. Surpriza lunii, dacă e una, apoi banii de buzunar.
  function lunaUrmatoare(s) {
    if (s.terminat) return null;
    var dob = r2(s.depozit.lei * D.parametri.depozitDobandaLuna);
    s.depozit.lei = r2(s.depozit.lei + dob);
    s.dobandaPrimita = r2(s.dobandaPrimita + dob);
    if (s.luna >= D.luni) {
      s.terminat = true;
      return { final: true, dobanda: dob };
    }
    var L = s.luna + 1;
    var inainte = pozitii(s);
    cuPret().forEach(function (id) {
      if (s.pret[id] === null) return;
      s.pret[id] = Math.max(0.01, s.pret[id] * factor(id, L));
      s.istoric[id].push({ luna: L, pret: s.pret[id] });
    });
    Z.lunaUrmatoare(s.zona, L, s.zonaParam);
    deschide(s, L);
    s.luna = L;
    // cât s-a schimbat fiecare poziție din cauza pieței (înainte de surpriză, care poate vinde ceva)
    var schimbari = {};
    Object.keys(inainte).forEach(function (id) {
      var acum = valoare(s, id);
      schimbari[id] = { inainte: inainte[id], acum: acum, procent: Math.round((acum - inainte[id]) / inainte[id] * 1000) / 10 };
    });
    // cât valorau acțiunile înainte și după mișcarea lunii (pentru „Au scăzut cu X%” la final)
    var actInainte = D.firme.reduce(function (a, f) { return a + (inainte[f.id] || 0); }, 0);
    s.instantanee[L] = { tipuri: peTipuri(s), actiuniInainte: r2(actInainte) };
    // Surpriza vine înaintea banilor de buzunar: altfel surpriza de 100 de lei din luna 8 s-ar plăti mereu din buzunar
    // și n-ar mai fi nimeni nevoit să vândă pe minus după criză (CONTINUT.md o vrea intenționat). DE CONFIRMAT de echipă.
    var surpriza = platesteSurpriza(s, L);
    s.buget.pusculita = r2(s.buget.pusculita + D.bani.buzunar);
    s.buzunarPrimit += D.bani.buzunar;
    var stiri = stiriLuna(L);
    return { luna: L, stiri: stiri, linistit: !stiri.length, carti: cartiLuna(L), schimbari: schimbari, dobanda: dob,
      surpriza: surpriza };
  }

  // ---------- Etapa 2: surprizele ----------
  // Grupa de pe cartea surprizei („din Acțiuni”, „din Cripto”)
  function grupa(id) {
    if (id === 'pusculita' || id === 'depozit' || id === 'titluri' || id === 'aur') return id;
    return firma(id) ? 'actiuni' : 'cripto';
  }
  var NUME_GRUPA = { pusculita: 'Pușculiță', depozit: 'Depozit', titluri: 'Titluri de stat', aur: 'Aur', actiuni: 'Acțiuni', cripto: 'Cripto' };

  // Ordinea din care se iau banii când Pușculița nu ajunge (hotărâtă de echipă):
  // Depozit → Titluri → Aur → Acțiuni → Cripto; la Acțiuni și Cripto, întâi unde ai cei mai mulți bani.
  function ordineVanzare(s) {
    var dupaValoare = function (ids) {
      return ids.filter(function (id) { return valoare(s, id) > 0; })
        .sort(function (a, b) { return valoare(s, b) - valoare(s, a); });
    };
    return ['depozit', 'titluri', 'aur'].filter(function (id) { return valoare(s, id) > 0; })
      .concat(dupaValoare(D.firme.map(function (f) { return f.id; })), dupaValoare(Z.MONEDE.map(function (m) { return m.id; })));
  }

  // Surpriza lunii: se plătește din Pușculiță; ce lipsește, jocul scoate singur, la valoarea din luna asta (și pe minus).
  // Suma null (DE VERIFICAT) = nu costă nimic încă.
  function platesteSurpriza(s, luna) {
    var sur = D.surprize[luna];
    if (!sur) return null;
    var suma = typeof sur.suma === 'number' ? sur.suma : 0;
    var rest = suma, din = {};
    var adauga = function (g, lei, cost) {
      din[g] = din[g] || { lei: 0, cost: 0 };
      din[g].lei = r2(din[g].lei + lei); din[g].cost = r2(din[g].cost + cost);
    };
    var dinP = Math.min(rest, Math.max(0, s.buget.pusculita));
    if (dinP > 0) { adauga('pusculita', dinP, dinP); rest = r2(rest - dinP); }
    ordineVanzare(s).forEach(function (id) {
      if (rest <= 0) return;
      var x = Math.min(rest, valoare(s, id));
      var rez = scoate(s, id, x, 'surpriza'); // banii intră în Pușculiță, de unde se plătește mai jos
      adauga(grupa(id), x, rez.cost);
      rest = r2(rest - x);
    });
    s.buget.pusculita = r2(s.buget.pusculita - suma); // dacă n-a ajuns nimic, Pușculița intră pe minus (lipsa)
    var parti = Object.keys(din).map(function (g) {
      var p = din[g];
      var procent = g === 'pusculita' || g === 'depozit' || !(p.cost > 0) ? null : Math.round((p.lei - p.cost) / p.cost * 100);
      return { grupa: g, nume: NUME_GRUPA[g], lei: p.lei, procent: procent };
    });
    var plata = { luna: luna, id: sur.id, text: sur.text, suma: sur.suma, din: parti, lipsa: rest > 0 ? rest : 0,
      doarPusculita: parti.every(function (p) { return p.grupa === 'pusculita'; }) };
    plata.textPlata = textPlata(plata);
    s.surprize.push(plata);
    return plata;
  }

  function leiText(n) {
    return L.leiText(Math.round(n)); // pe ecran sumele sunt rotunjite la leu
  }
  function procentText(p) { return p > 0 ? 'pe plus ' + p + '%' : 'pe minus ' + Math.abs(p) + '%'; }
  // „Am luat 150 de lei din Pușculiță și 100 de lei din Acțiuni (pe minus 18%).”
  function textPlata(plata) {
    if (!plata.din.length) return 'Suma e încă de stabilit.';
    var bucati = plata.din.map(function (p) {
      return leiText(p.lei) + ' din ' + p.nume + (p.procent ? ' (' + procentText(p.procent) + ')' : '');
    });
    var lista = bucati.length > 1 ? bucati.slice(0, -1).join(', ') + ' și ' + bucati[bucati.length - 1] : bucati[0];
    return 'Am luat ' + lista + '.';
  }

  // ---------- Etapa 2: scopul ----------
  function alegeScop(s, id) {
    var sc = D.scopuri.filter(function (x) { return x.id === id; })[0];
    if (!sc) return { ok: false, motiv: 'scop' };
    s.scop = id;
    s.scopPropriu = null;
    return { ok: true };
  }
  // „Altceva”: jucătorul scrie el pentru ce strânge (1–40 de caractere) și cât costă (orice sumă de cel puțin 1 leu, fără plafon).
  // Numele rămâne doar în starea jocului: nu se salvează nicăieri.
  function alegeScopPropriu(s, nume, suma) {
    nume = String(nume || '').trim().replace(/\s+/g, ' ');
    if (!nume) return { ok: false, motiv: 'nume' };
    if (nume.length > 40) return { ok: false, motiv: 'nume-lung' };
    if (typeof suma !== 'number' || !isFinite(suma) || suma < 1) return { ok: false, motiv: 'suma' };
    s.scop = 'altceva';
    s.scopPropriu = { id: 'altceva', nume: nume, pentru: nume, suma: Math.round(suma * 100) / 100 };
    return { ok: true };
  }
  function scopAles(s) {
    if (s.scop === 'altceva') return s.scopPropriu;
    return D.scopuri.filter(function (x) { return x.id === s.scop; })[0] || null;
  }
  // Bara „Spre scop: 62%”. procent null dacă suma e încă necunoscută (DE VERIFICAT).
  function progresScop(s) {
    var sc = scopAles(s);
    if (!sc) return null;
    var t = total(s);
    if (typeof sc.suma !== 'number') return { scop: sc, total: t, procent: null, atins: false, lipsesc: null };
    return { scop: sc, total: t, procent: Math.min(100, Math.floor(t / sc.suma * 100)), atins: t >= sc.suma,
      lipsesc: t >= sc.suma ? 0 : r2(sc.suma - t) };
  }

  // ---------- Etapa 2: întrebarea de măsurare (la început și la final) ----------
  function raspundeMasurare(s, moment, idRaspuns) {
    if (moment !== 'start' && moment !== 'final') return { ok: false, motiv: 'moment' };
    if (!D.texte.raspunsuri.some(function (x) { return x.id === idRaspuns; })) return { ok: false, motiv: 'raspuns' };
    s.masurare[moment] = idRaspuns;
    return { ok: true };
  }

  // ---------- Numărătoarea anonimă din localStorage ----------
  // { start: { idRaspuns: câți }, final: { … } }. Fără localStorage (sau cu date stricate): pornim de la zero.
  function citesteNumaratoare(stocare, cheie) {
    var gol = { start: {}, final: {} };
    try {
      var n = stocare && JSON.parse(stocare.getItem(cheie));
      return n && n.start && n.final ? n : gol;
    } catch (e) { return gol; }
  }
  // Fiecare moment ('start', 'final') se numără o singură dată pe joc, chiar dacă jucătorul dă „Înapoi”
  // și răspunde iar. Steagul stă în memorie, în obiectul ăsta: un joc nou = numaratoare() nouă.
  // Nu șterge și nu scade nimic din localStorage, doar adaugă.
  function numaratoare(stocare, cheie) {
    var numarat = {}; // moment → id-ul primului răspuns
    return {
      numara: function (moment, id) {
        if (numarat[moment]) return false;
        numarat[moment] = id;
        var n = citesteNumaratoare(stocare, cheie);
        n[moment][id] = (n[moment][id] || 0) + 1;
        try { stocare.setItem(cheie, JSON.stringify(n)); } catch (e) { /* fără localStorage: jocul merge oricum */ }
        return true;
      },
      numarat: function (moment) { return numarat[moment] || null; }
    };
  }

  // Ce s-a schimbat față de luna trecută la o țintă cu preț, în procente (pentru „+3%” / „−8%” pe ecran)
  function schimbareLuna(s, id) {
    var ist = esteMoneda(id) ? s.zona.istoric[id] : s.istoric[id];
    if (!ist || ist.length < 2) return null;
    var a = ist[ist.length - 2].pret, b = ist[ist.length - 1].pret;
    return Math.round((b - a) / a * 1000) / 10;
  }

  return {
    PRET_START: PRET_START,
    DATE: D,
    creeaza: creeaza,
    apareLuna: apareLuna,
    deblocat: deblocat,
    tipuriDeblocate: tipuriDeblocate,
    firmeDeblocate: firmeDeblocate,
    factor: factor,
    pune: pune,
    scoate: scoate,
    cheltuie: cheltuie,
    valoare: valoare,
    peTipuri: peTipuri,
    total: total,
    investit: investit,
    pozitii: pozitii,
    intraZonaRisc: intraZonaRisc,
    lunaUrmatoare: lunaUrmatoare,
    schimbareLuna: schimbareLuna,
    stiriLuna: stiriLuna,
    cartiLuna: cartiLuna,
    platesteSurpriza: platesteSurpriza,
    alegeScop: alegeScop,
    alegeScopPropriu: alegeScopPropriu,
    progresScop: progresScop,
    raspundeMasurare: raspundeMasurare,
    citesteNumaratoare: citesteNumaratoare,
    numaratoare: numaratoare,
    leiText: leiText,
    NUME_GRUPA: NUME_GRUPA
  };
})();

if (typeof module !== 'undefined') module.exports = BankingMotor;
