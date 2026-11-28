// joc.js: tot ce se vede și se apasă în Bursa. Matematica e în piata.js; textele în date.js.
// Faze: ghid (3 pași + întrebarea) → joc (24 de luni) → final. Plus ?echipa și ?stand.
(function () {
  var parametri = new URLSearchParams(location.search);
  var modPrezentare = parametri.has('prezentare');
  var modStand = parametri.has('stand');
  var modEchipa = parametri.has('echipa');
  var faraMiscare = window.matchMedia('(prefers-reduced-motion: reduce)');

  var $ = function (id) { return document.getElementById(id); };
  var corp = document.body;
  var ACTIVE = FIRME.concat([FOND]);
  var numeDupaCod = {}; ACTIVE.forEach(function (f) { numeDupaCod[f.cod] = f.nume; });
  var stiriDupaId = {}; STIRI.forEach(function (x) { stiriDupaId[x.id] = x; });

  var DURATA_SAPT = 2000;  // ms pe săptămână la viteza ×1 (o lună ≈ 8 s)
  var PAUZA_BREAKING = 2500;

  var s = null;            // starea pieței (din piata.js)
  var faza = 'ghid';
  var pauza = false, viteza = 1, pauzaPana = 0, acumulat = 0, ultimTic = 0;
  var cantitati = {};      // cantitatea aleasă pe fiecare rând: '1' | '10' | 'tot'
  var raspunsStart = null;

  // ---------- Format ----------
  function lei(n, zecimale) {
    var z = zecimale === undefined ? 0 : zecimale;
    return n.toLocaleString('ro-RO', { minimumFractionDigits: z, maximumFractionDigits: z }) + ' lei';
  }
  function pretText(n) { return lei(n, 2); }
  function procent(x) {
    var v = Math.abs(x * 100).toLocaleString('ro-RO', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    if (Math.abs(x) < 0.0005) return '= 0,0%';
    return x > 0 ? '↑ +' + v + '%' : '↓ −' + v + '%';
  }
  function anunta(text) { var a = $('anunt'); a.textContent = ''; setTimeout(function () { a.textContent = text; }, 30); }
  function seteazaFaza(f) {
    faza = f;
    corp.className = corp.className.replace(/\bfaza-\S+/g, '').trim() + ' faza-' + f;
    ['ghid', 'joc', 'final', 'echipa'].forEach(function (id) { $(id).hidden = id !== f; });
    masoaraAntet();
  }

  // ---------- Numere anonime ----------
  var CHEIE = 'equi5-bursa-numere';
  function citesteNumere() {
    var gol = { inceput: 0, terminat: 0, stiluri: {}, panica: 0, intrebareStart: {}, intrebareFinal: {} };
    try { return Object.assign(gol, JSON.parse(localStorage.getItem(CHEIE)) || {}); } catch (e) { return gol; }
  }
  function numara(fn) {
    var n = citesteNumere(); fn(n);
    try { localStorage.setItem(CHEIE, JSON.stringify(n)); } catch (e) { /* fără localStorage: nu numărăm */ }
  }

  // ---------- Ghidul de la început ----------
  function arataGhid(pas) {
    seteazaFaza('ghid');
    $('luna').textContent = 'Banking';
    var carte = $('ghid-carte');
    if (pas < TEXTE.pasi.length) {
      carte.innerHTML =
        '<p class="ghid-pas" aria-live="polite"><span class="ascuns-vizual">Pasul ' + (pas + 1) + ' din ' + TEXTE.pasi.length + ': </span>' + TEXTE.pasi[pas] + '</p>' +
        '<ol class="ghid-semne" aria-hidden="true">' + TEXTE.pasi.map(function (_, k) { return '<li' + (k <= pas ? ' class="facut"' : '') + '></li>'; }).join('') + '</ol>' +
        '<div class="actiuni">' +
          '<button type="button" class="buton buton-plin" id="ghid-mai-departe">Mai departe</button>' +
          '<button type="button" class="buton" id="ghid-sari">Sari peste</button>' +
        '</div>';
      $('ghid-mai-departe').addEventListener('click', function () { arataGhid(pas + 1); });
      $('ghid-sari').addEventListener('click', function () { arataGhid(TEXTE.pasi.length); });
      $('ghid-mai-departe').focus({ preventScroll: true });
      return;
    }
    // Întrebarea cu 1.000 de lei (opțională)
    carte.innerHTML =
      '<h1 class="ghid-intrebare" id="intrebare-start">' + INTREBARE_1000.text + '</h1>' +
      '<div class="variante" role="group" aria-labelledby="intrebare-start">' +
        INTREBARE_1000.variante.map(function (v) { return '<button type="button" class="buton varianta" data-id="' + v.id + '">' + v.text + '</button>'; }).join('') +
      '</div>' +
      '<div class="actiuni"><button type="button" class="buton" id="ghid-incepe">Sari peste întrebare</button></div>';
    Array.prototype.forEach.call(carte.querySelectorAll('.varianta'), function (b) {
      b.addEventListener('click', function () {
        raspunsStart = b.getAttribute('data-id');
        numara(function (n) { n.intrebareStart[raspunsStart] = (n.intrebareStart[raspunsStart] || 0) + 1; });
        porneste();
      });
    });
    $('ghid-incepe').addEventListener('click', porneste);
    carte.querySelector('.varianta').focus({ preventScroll: true });
  }

  // ---------- Pornirea jocului ----------
  function porneste() {
    var seed = modPrezentare ? 2026 : (Math.random() * 4294967296) >>> 0;
    s = Piata.creeaza({ seed: seed, mod: modPrezentare ? 'prezentare' : 'liber', stiri: STIRI, scenariu: SCENARIU, povesteZvc: POVESTE_ZVC });
    numara(function (n) { n.inceput++; });
    pauza = false; viteza = 1; pauzaPana = 0; acumulat = 0; ultimTic = performance.now();
    $('pauza').textContent = 'Pauză'; $('pauza').setAttribute('aria-pressed', 'false');
    $('viteza').textContent = '×1';
    stiriBanda = []; $('banda').innerHTML = '';
    $('breaking').hidden = true; $('flash').hidden = true;
    construiesteRanduri();
    seteazaFaza('joc');
    deseneaza();
    anunta('Jocul a început. Luna 1 din 24. Ai ' + lei(s.bani) + '.');
  }

  // ---------- Rândurile firmelor ----------
  function construiesteRanduri() {
    var html = '';
    ACTIVE.forEach(function (f) {
      cantitati[f.cod] = cantitati[f.cod] || '1';
      var esteFond = f.cod === 'E5';
      html +=
        '<section class="rand' + (esteFond ? ' rand-fond' : '') + '" data-cod="' + f.cod + '" aria-labelledby="nume-' + f.cod + '">' +
          '<div class="rand-cap">' +
            '<button type="button" class="rand-comutator" aria-expanded="false" aria-controls="det-' + f.cod + '">' +
              '<span class="ascuns-vizual">Arată butoanele pentru ' + f.nume + '</span></button>' +
            '<div class="rand-id"><h2 class="rand-nume" id="nume-' + f.cod + '">' + f.nume + '</h2>' +
              '<p class="rand-propozitie">' + f.propozitie + '</p></div>' +
            '<p class="rand-pret"><span class="pret" data-camp="pret"></span><span class="schimbare" data-camp="schimbare"></span></p>' +
            '<svg class="spark" aria-hidden="true" focusable="false"></svg>' +
          '</div>' +
          '<div class="rand-det" id="det-' + f.cod + '">' +
            '<p class="rand-detii" data-camp="detii"></p>' +
            '<fieldset class="cantitate"><legend class="ascuns-vizual">Câte acțiuni ' + f.nume + '</legend>' +
              ['1', '10', 'tot'].map(function (q) {
                return '<label><input type="radio" name="q-' + f.cod + '" value="' + q + '"' + (cantitati[f.cod] === q ? ' checked' : '') + '><span>' + (q === 'tot' ? 'Tot' : q) + '</span></label>';
              }).join('') +
            '</fieldset>' +
            '<button type="button" class="tranzactie cumpara" data-tip="cumpara"></button>' +
            '<button type="button" class="tranzactie vinde" data-tip="vinde"></button>' +
          '</div>' +
        '</section>';
    });
    var cont = $('randuri');
    cont.innerHTML = html;
    Array.prototype.forEach.call(cont.querySelectorAll('.rand'), function (r) {
      var cod = r.getAttribute('data-cod');
      r.querySelector('.rand-comutator').addEventListener('click', function () {
        var deschis = !r.classList.contains('deschis');
        Array.prototype.forEach.call(cont.querySelectorAll('.rand.deschis'), function (x) {
          x.classList.remove('deschis'); x.querySelector('.rand-comutator').setAttribute('aria-expanded', 'false');
        });
        r.classList.toggle('deschis', deschis);
        this.setAttribute('aria-expanded', String(deschis));
      });
      r.querySelector('.cantitate').addEventListener('change', function (e) { cantitati[cod] = e.target.value; deseneazaRand(r); });
      Array.prototype.forEach.call(r.querySelectorAll('.tranzactie'), function (b) {
        b.addEventListener('click', function () { tranzactioneaza(cod, b.getAttribute('data-tip')); });
      });
    });
  }

  function cantitateDorita(cod, tip) {
    var q = cantitati[cod];
    if (q === 'tot') return tip === 'cumpara' ? Piata.maxCumparabil(s, cod) : s.actiuni[cod];
    return +q;
  }

  function deseneazaRand(r) {
    var cod = r.getAttribute('data-cod');
    var p = Piata.pret(s, cod);
    var sch = Piata.schimbareLuna(s, cod);
    r.querySelector('[data-camp="pret"]').textContent = pretText(p);
    var schEl = r.querySelector('[data-camp="schimbare"]');
    schEl.textContent = procent(sch);
    schEl.className = 'schimbare ' + (sch > 0.0005 ? 'urca' : sch < -0.0005 ? 'scade' : '');
    var detin = s.actiuni[cod];
    r.querySelector('[data-camp="detii"]').textContent = detin ? 'Ai ' + detin + (detin === 1 ? ' acțiune' : ' acțiuni') + ' · ' + lei(detin * p) : 'Nu ai acțiuni';
    var ist = s.istoric.preturi.slice(-24).map(function (x) { return x[cod]; });
    Grafic.mic(r.querySelector('.spark'), ist);

    // Butoanele arată deja costul, cu comision
    var bc = r.querySelector('.cumpara'), bv = r.querySelector('.vinde');
    var nc = cantitateDorita(cod, 'cumpara');
    var cc = Piata.costCumparare(s, cod, nc);
    var poateCumpara = nc > 0 && cc.total <= s.bani && !s.terminat;
    bc.disabled = !poateCumpara;
    bc.innerHTML = '<span>Cumpără ' + (nc || cantitati[cod].replace('tot', '')) + '</span><small>' +
      (poateCumpara ? lei(cc.valoare, 2) + ' + ' + lei(cc.comision, 2) + ' comision' : 'Nu ai destui bani') + '</small>';
    var nv = cantitateDorita(cod, 'vinde');
    var cv = Piata.incasareVanzare(s, cod, nv);
    var poateVinde = nv > 0 && nv <= detin && !s.terminat;
    bv.disabled = !poateVinde;
    bv.innerHTML = '<span>Vinde ' + (nv || '') + '</span><small>' +
      (poateVinde ? 'primești ' + lei(cv.total, 2) + ' (comision ' + lei(cv.comision, 2) + ')' : detin ? 'Ai doar ' + detin : 'Nu ai acțiuni') + '</small>';
  }

  function tranzactioneaza(cod, tip) {
    var n = cantitateDorita(cod, tip);
    var r = tip === 'cumpara' ? Piata.cumpara(s, cod, n) : Piata.vinde(s, cod, n);
    if (!r.ok) return;
    anunta((tip === 'cumpara' ? 'Ai cumpărat ' : 'Ai vândut ') + n + (n === 1 ? ' acțiune ' : ' acțiuni ') + numeDupaCod[cod] +
      (tip === 'cumpara' ? ' cu ' : ' și ai primit ') + lei(r.total, 2) + '.');
    deseneaza();
  }

  // ---------- Muncește în weekend ----------
  $('munca').addEventListener('click', function () {
    if (faza !== 'joc' || !s) return;
    if (Piata.munceste(s) > 0) deseneaza();
  });
  function deseneazaMunca() {
    var max = Piata.PARAMETRI.muncaMax;
    var plin = s.muncaLuna >= max;
    $('munca').disabled = plin || s.terminat;
    $('munca-text').textContent = plin ? TEXTE.muncaPlina : TEXTE.munca;
    $('munca-suma').textContent = plin ? '' : '+' + Piata.PARAMETRI.muncaPas + ' lei';
    $('munca-umplere').style.transform = 'scaleX(' + (s.muncaLuna / max) + ')';
    $('munca-contor').textContent = s.muncaLuna + ' din ' + max + ' lei luna asta';
  }

  // ---------- Tot ecranul de joc ----------
  function deseneaza() {
    $('luna').textContent = 'Luna ' + Piata.luna(s) + ' din ' + Piata.LUNI;
    $('total').textContent = lei(Piata.valoareTotala(s));
    $('bani').textContent = lei(s.bani);
    Array.prototype.forEach.call(document.querySelectorAll('.rand'), deseneazaRand);
    deseneazaMunca();
  }

  // ---------- Știrile ----------
  var cronometruFlash = null, cronometruBreaking = null;
  function tintaText(st) { return st.firma === 'TOT' ? TEXTE.totaPiata : numeDupaCod[st.firma]; }
  function semn(st) { return st.directie > 0 ? '↑' : st.directie < 0 ? '↓' : '='; }
  function eticheta(st) {
    if (st.esteDezmintire) return 'Dezmințire';
    return st.nivel === 'breaking' ? 'BREAKING' : st.nivel === 'flash' ? 'FLASH' : 'Știre';
  }

  // Banda de știri: știrile apar de două ori la rând, ca bucla să curgă fără salt.
  // La o știre nouă, banda pornește din nou de la stânga, cu știrea nouă prima.
  var stiriBanda = [];
  function deseneazaBanda() {
    var pista = $('banda');
    pista.innerHTML = stiriBanda.join('') + stiriBanda.join('');
    pista.style.animation = 'none';
    void pista.offsetWidth; // repornește animația
    pista.style.animation = '';
    // viteza constantă: cam 60 de pixeli pe secundă, oricât de lungă e banda
    pista.style.animationDuration = Math.max(12, pista.scrollWidth / 2 / 60) + 's';
  }

  function arataStire(st) {
    // banda de jos: cea mai nouă știre la început
    stiriBanda.unshift('<span class="banda-stire nivel-' + st.nivel + '"><b>' + eticheta(st) + ' ' + semn(st) + '</b> ' + st.text + '</span>');
    stiriBanda.length = Math.min(stiriBanda.length, 8);
    deseneazaBanda();

    if (st.nivel === 'flash') {
      var f = $('flash');
      f.innerHTML = '<b>FLASH ' + semn(st) + '</b> ' + st.text;
      f.hidden = false;
      clearTimeout(cronometruFlash);
      cronometruFlash = setTimeout(function () { f.hidden = true; }, 5000);
    }
    if (st.nivel === 'breaking') {
      $('breaking-text').textContent = st.text;
      $('breaking-tinta').textContent = 'BREAKING · ' + semn(st) + ' ' + tintaText(st);
      $('breaking').hidden = false;
      pauzaPana = performance.now() + PAUZA_BREAKING;
      clearTimeout(cronometruBreaking);
      cronometruBreaking = setTimeout(function () { $('breaking').hidden = true; }, PAUZA_BREAKING + 2500);
    }
    // marcăm rândul firmei afectate câteva secunde
    if (st.directie !== 0) {
      var coduri = st.firma === 'TOT' ? Piata.CODURI : [st.firma];
      coduri.forEach(function (c) {
        var r = document.querySelector('.rand[data-cod="' + c + '"]');
        if (!r) return;
        r.classList.add('marcat');
        setTimeout(function () { r.classList.remove('marcat'); }, 4000);
      });
    }
    anunta(eticheta(st) + ': ' + st.text);
  }

  // ---------- Timpul ----------
  function tic() {
    var acum = performance.now();
    var dt = acum - ultimTic;
    ultimTic = acum;
    if (faza !== 'joc' || !s || s.terminat || pauza || acum < pauzaPana) return;
    acumulat += dt * viteza;
    if (acumulat < DURATA_SAPT) return;
    acumulat = 0;
    var aparute = Piata.pas(s);
    aparute.forEach(arataStire);
    deseneaza();
    if (s.sapt % Piata.SAPT_PE_LUNA === 0 && !s.terminat) anunta('Luna ' + Piata.luna(s) + '. Ai primit ' + lei(Piata.PARAMETRI.buzunar) + ' bani de buzunar.');
    if (s.terminat) setTimeout(arataFinal, 600);
  }
  setInterval(tic, 100);

  function comutaPauza() {
    if (faza !== 'joc') return;
    pauza = !pauza;
    $('pauza').textContent = pauza ? 'Continuă' : 'Pauză';
    $('pauza').setAttribute('aria-pressed', String(pauza));
    anunta(pauza ? 'Pauză.' : 'Jocul continuă.');
  }
  $('pauza').addEventListener('click', comutaPauza);
  // un tap pe bannerul BREAKING îl ascunde (pauza de 2-3 secunde rămâne)
  $('breaking').addEventListener('click', function () { this.hidden = true; });
  $('viteza').addEventListener('click', function () {
    viteza = viteza === 1 ? 2 : 1;
    this.textContent = '×' + viteza;
    anunta('Viteza ×' + viteza + '.');
  });
  // Space pune pauză (dacă nu ești pe un buton sau într-un câmp, unde Space are alt rost)
  document.addEventListener('keydown', function (e) {
    if (e.code !== 'Space' && e.key !== ' ') return;
    var t = e.target;
    if (t && (/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(t.tagName))) return;
    e.preventDefault();
    comutaPauza();
  });

  // ---------- Ecranul de final ----------
  function inlocuieste(sablon, v) { return sablon.replace(/\{(\w+)\}/g, function (_, k) { return v[k]; }); }

  function ceSaIntamplat(a) {
    var lista = [];
    if (a.panica.length) {
      var valoare = a.panica.reduce(function (x, p) { return x + p.valoareAcum; }, 0);
      lista.push(inlocuieste(CE_S_A_INTAMPLAT.panica, { X: lei(valoare) }));
    }
    if (a.zvc) {
      if (a.zvc.vandutSus) lista.push(inlocuieste(CE_S_A_INTAMPLAT.zvcNoroc, { P: a.zvc.pierdereCineATinut }));
      else lista.push(inlocuieste(a.zvc.rezultat >= 0 ? CE_S_A_INTAMPLAT.zvcCastig : CE_S_A_INTAMPLAT.zvcPierdere, { X: lei(Math.abs(a.zvc.rezultat)) }));
    }
    if (a.zvon) lista.push(inlocuieste(CE_S_A_INTAMPLAT.zvon, { X: lei(a.zvon.pierdere) }));
    if (a.cos) lista.push(inlocuieste(CE_S_A_INTAMPLAT.cos, { firma: numeDupaCod[a.cos.cod] }));
    if (a.baniStatut > 0.5) lista.push(CE_S_A_INTAMPLAT.bani);
    if (a.tranzactii > 0) lista.push(inlocuieste(CE_S_A_INTAMPLAT.comisioane, { N: a.tranzactii === 1 ? "o tranzacție" : a.tranzactii + (a.tranzactii % 100 >= 20 || a.tranzactii % 100 === 0 ? " de tranzacții" : " tranzacții"), X: lei(a.comisioane, 2) }));
    return lista.slice(0, 3);
  }

  var ultimaAnaliza = null;
  function arataFinal() {
    if (faza !== 'joc') return;
    var a = Piata.analiza(s);
    ultimaAnaliza = a;
    numara(function (n) {
      n.terminat++;
      n.stiluri[a.stil] = (n.stiluri[a.stil] || 0) + 1;
      n.panica += a.panica.length;
    });
    var stil = STILURI[a.stil];
    var breaking = s.evenimente.map(function (e) { var st = stiriDupaId[e.id]; return st && st.nivel === 'breaking' ? { sapt: e.sapt, directie: st.directie } : null; }).filter(Boolean);
    var html =
      '<section class="comparatie" aria-labelledby="titlu-final">' +
        '<h1 class="ascuns-vizual" id="titlu-final">Rezultatul tău după 24 de luni</h1>' +
        '<div class="comp comp-tu"><p>' + TEXTE.comparatieTu + '</p><p class="comp-suma">' + lei(a.tu) + '</p></div>' +
        '<div class="comp"><p>' + TEXTE.comparatieFond + '</p><p class="comp-suma">' + lei(a.fond) + '</p></div>' +
        '<div class="comp"><p>' + TEXTE.comparatiePusculita + '</p><p class="comp-suma">' + lei(a.pusculita) + '</p></div>' +
      '</section>' +
      '<section class="final-sectiune">' +
        '<h2>Tu și fondul, în 24 de luni</h2>' +
        '<svg class="grafic-mare" id="grafic-mare" role="img" aria-label="Graficul valorii tale și al fondului E5 pe 24 de luni. La final: tu ' + lei(a.tu) + ', fondul ' + lei(a.fond) + '."></svg>' +
        '<p class="legenda"><span class="leg-tu"></span> Tu <span class="leg-fond"></span> Fondul E5 <span class="leg-breaking"></span> BREAKING · ▲ ai cumpărat · ▼ ai vândut</p>' +
      '</section>' +
      '<section class="final-sectiune">' +
        '<h2>Ce s-a întâmplat la tine</h2>' +
        '<ul class="intamplari">' + ceSaIntamplat(a).map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' +
      '</section>' +
      '<section class="final-sectiune stil">' +
        '<h2>Stilul tău de investitor</h2>' +
        '<p class="stil-nume">' + stil.nume + '</p>' +
        '<p>' + stil.descriere + '</p>' +
      '</section>' +
      '<section class="final-sectiune">' +
        '<h2 id="intrebare-final">' + INTREBARE_1000.text + '</h2>' +
        '<div class="variante" role="group" aria-labelledby="intrebare-final">' +
          INTREBARE_1000.variante.map(function (v) { return '<button type="button" class="buton varianta" data-id="' + v.id + '">' + v.text + '</button>'; }).join('') +
        '</div>' +
        '<p id="multumim" role="status" hidden>Mulțumim! Am numărat răspunsul, fără nume.</p>' +
      '</section>' +
      '<div class="actiuni">' +
        '<button type="button" class="buton buton-plin" id="din-nou">Joacă din nou</button>' +
        '<button type="button" class="buton" id="descarca">Descarcă cardul</button>' +
        '<p class="stare-card" id="stare-card" role="status"></p>' +
      '</div>' +
      '<p class="nota">' + TEXTE.nota + '</p>';
    var fin = $('final');
    fin.innerHTML = html;
    seteazaFaza('final');
    $('luna').textContent = 'Final';
    window.scrollTo(0, 0);
    Grafic.mare($('grafic-mare'), { tu: s.istoric.tu, fond: s.istoric.fond, breaking: breaking, tranzactii: s.tranzactii });

    Array.prototype.forEach.call(fin.querySelectorAll('.varianta'), function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-id');
        numara(function (n) { n.intrebareFinal[id] = (n.intrebareFinal[id] || 0) + 1; });
        Array.prototype.forEach.call(fin.querySelectorAll('.varianta'), function (x) { x.disabled = true; x.classList.toggle('aleasa', x === b); });
        $('multumim').hidden = false;
      });
    });
    $('din-nou').addEventListener('click', function () { arataGhid(0); });
    $('descarca').addEventListener('click', function () {
      var btn = this; btn.disabled = true;
      Card.descarca({ stil: stil.nume, tu: a.tu, fond: a.fond, pusculita: a.pusculita }).then(function (r) {
        $('stare-card').textContent = r === 'distribuit' ? 'Gata, cardul a plecat.' : r === 'descarcat' ? 'Cardul s-a descărcat.' : '';
      }).catch(function () { $('stare-card').textContent = 'Nu am putut face imaginea. Încearcă din nou.'; })
        .then(function () { btn.disabled = false; });
    });
    anunta('Gata, au trecut 24 de luni. Ai ' + lei(a.tu) + '. Fondul neatins ar fi avut ' + lei(a.fond) + '.');
    var h = fin.querySelector('.comp-tu');
    h.setAttribute('tabindex', '-1');
    h.focus({ preventScroll: true });
    pornesteStand();
  }

  // ---------- ?stand: după 90 s fără atingere, înapoi la început ----------
  var cronometruStand = null;
  function pornesteStand() {
    if (!modStand) return;
    clearTimeout(cronometruStand);
    if (faza === 'final') cronometruStand = setTimeout(function () { arataGhid(0); }, 90000);
  }
  if (modStand) ['pointerdown', 'keydown', 'touchstart', 'scroll'].forEach(function (t) { window.addEventListener(t, pornesteStand, { passive: true }); });

  // ---------- ?echipa ----------
  function arataEchipa() {
    seteazaFaza('echipa');
    var n = citesteNumere();
    var rand = function (e, v) { return '<tr><th scope="row">' + e + '</th><td>' + v + '</td></tr>'; };
    var html = rand('Jocuri începute', n.inceput) + rand('Jocuri terminate', n.terminat) + rand('Vânzări în panică', n.panica);
    Object.keys(STILURI).forEach(function (k) { html += rand('Stil: ' + STILURI[k].nume, n.stiluri[k] || 0); });
    INTREBARE_1000.variante.forEach(function (v) {
      html += rand('La început: ' + v.text, n.intrebareStart[v.id] || 0) + rand('La final: ' + v.text, n.intrebareFinal[v.id] || 0);
    });
    $('echipa-tabel').innerHTML = html;
  }
  var stergeArmat = false;
  $('echipa-sterge').addEventListener('click', function () {
    // fără fereastră de confirmare: a doua apăsare șterge
    if (!stergeArmat) { stergeArmat = true; this.textContent = 'Sigur? Apasă încă o dată'; return; }
    try { localStorage.removeItem(CHEIE); } catch (e) { /* nimic */ }
    stergeArmat = false; this.textContent = 'Șterge numerele';
    arataEchipa();
  });

  // Înălțimea antetului, ca bannerul BREAKING de pe telefon să stea lipit chiar sub el
  function masoaraAntet() { corp.style.setProperty('--antet-h', document.querySelector('.antet').offsetHeight + 'px'); }
  window.addEventListener('resize', masoaraAntet);
  masoaraAntet();

  // ---------- Pornire ----------
  if (modPrezentare) corp.classList.add('mod-prezentare');
  if (modEchipa) arataEchipa(); else arataGhid(0);

  // pentru teste (Playwright): starea curentă și un pas imediat
  window.__bursa = { stare: function () { return s; }, pas: function () { acumulat = DURATA_SAPT; pauzaPana = 0; tic(); } };
})();
