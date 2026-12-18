// banking-ui.js: interfața simplă a Banking v3 (etapa 3). Doar afișează și trimite clicurile la motor:
// toate calculele sunt în banking-motor.js și banking-final.js. Zona de risc are fișierul ei (banking-zona-ui.js).
(function () {
  var M = BankingMotor, F = BankingFinal, D = M.DATE;
  var T = BankingTentatii, Fa = BankingFantome; // tentațiile lunii și fantomele de pe final (redesign 2)
  var $ = function (id) { return document.getElementById(id); };
  var s = null;           // starea jocului
  var ultima = null;      // ce s-a întâmplat la începutul lunii curente (știri, cărți, surpriză, schimbări)
  var CHEIE = 'equi5-banking-masurare'; // răspunsurile anonime, doar pe telefonul ăsta
  var numarare = null;    // numără fiecare răspuns o singură dată pe joc (vezi M.numaratoare)
  // Butonul „Înapoi”: înainte de fiecare trecere la ecranul următor punem aici o copie a stării.
  // { ecran, s, ultima }. „Înapoi” scoate ultima copie și redesenează ecranul de atunci.
  var istoric = [];

  // ---------- Formatare ----------
  function lei(n) { return Math.round(n).toLocaleString('de-DE') + ' lei'; }
  // În fraze: „120 de lei” (js/lei.js). lei() rămâne pentru cifrele singure: antet, etichete, tabele.
  function leiFraza(n) { return Lei.leiText(Math.round(n)); }
  function procent(p) {
    if (p === null || p === undefined) return '';
    var r = Math.round(p * 10) / 10;
    var t = String(Math.abs(r)).replace('.', ',') + '%';
    return r > 0 ? '+' + t : r < 0 ? '−' + t : '0%';
  }
  // „1.234,5” sau „1234.5” → număr; null dacă nu e o sumă
  function citesteSuma(t) {
    t = String(t || '').trim().replace(/\s|lei/gi, '');
    if (!t) return null;
    if (t.indexOf(',') >= 0) t = t.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
    var n = Number(t);
    return isFinite(n) ? n : null;
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function anunta(t) { $('anunt').textContent = t; }

  // ---------- Iconițe (SVG desenat în cod, nu emoji) ----------
  var ICON = {
    pusculita: '<circle cx="12" cy="13" r="7"/><path d="M9 6h6"/>',
    depozit: '<path d="M4 10l8-5 8 5"/><path d="M6 10v8M10 10v8M14 10v8M18 10v8M4 19h16"/>',
    titluri: '<path d="M6 3h9l3 3v15H6z"/><path d="M9 10h6M9 14h6M9 18h4"/>',
    actiuni: '<path d="M5 19V13M10 19V9M15 19V11M20 19V5"/>',
    aur: '<path d="M4 17l3-7h10l3 7z"/><path d="M8 10l2-4h4l2 4"/>',
    cripto: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 8v8"/>',
    consum: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
    tehnologie: '<rect x="4" y="5" width="16" height="11"/><path d="M8 20h8M12 16v4"/>',
    energie: '<path d="M13 3L6 13h5l-1 8 7-10h-5z"/>',
    banci: '<path d="M4 10l8-5 8 5H4zM6 10v7M12 10v7M18 10v7M4 19h16"/>',
    sanatate: '<path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z"/>'
  };
  function icon(nume) {
    return '<svg class="iconita" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICON[nume] || '') + '</svg>';
  }

  // ---------- Ecrane ----------
  function arata(id) {
    ['ecran-intrebare', 'ecran-scop', 'ecran-luna', 'ecran-final'].forEach(function (e) { $(e).hidden = e !== id; });
    window.scrollTo(0, 0);
    antet();
  }
  function antet() {
    $('antet-luna').textContent = s ? (s.terminat ? 'gata' : s.luna + ' din ' + D.luni) : '–';
    $('antet-pusculita').textContent = s ? lei(s.buget.pusculita) : '–';
    $('antet-total').textContent = s ? lei(M.total(s)) : '–';
  }

  // ---------- Întrebarea de măsurare (anonim, localStorage) ----------
  function stocare() { try { return window.localStorage; } catch (e) { return null; } }
  function citesteNumaratoare() { return M.citesteNumaratoare(stocare(), CHEIE); }

  // ---------- Copiile pentru „Înapoi” ----------
  // Starea are doar date simple (numere, texte, liste, obiecte; fără funcții sau date calendaristice),
  // deci o copie prin JSON e o copie completă, fără legături cu originalul.
  function copie(x) { return x === null || x === undefined ? x : JSON.parse(JSON.stringify(x)); }
  function tineMinte(ecran) { istoric.push({ ecran: ecran, s: copie(s), ultima: copie(ultima) }); }
  function deseneazaRaspunsuri(loc, moment, laAlegere) {
    $(loc).innerHTML = D.texte.raspunsuri.map(function (r) {
      return '<button type="button" class="buton buton-linie" data-raspuns="' + r.id + '" data-moment="' + moment + '">' + esc(r.text) + '</button>';
    }).join('');
    $(loc).onclick = function (e) {
      var b = e.target.closest('[data-raspuns]');
      if (!b) return;
      laAlegere(b.dataset.raspuns);
    };
  }

  // Seed-ul tentațiilor: la întâmplare la fiecare joc (testele motorului folosesc seed-uri fixe)
  function seedNou() {
    try { return window.crypto.getRandomValues(new Uint32Array(1))[0]; } catch (e) { return Math.floor(Math.random() * 4294967296); }
  }

  function start() {
    s = M.creeaza();
    T.pregateste(s, seedNou());
    ultima = s.inceput;
    istoric = [];                                  // joc nou: nimic de dat înapoi
    numarare = M.numaratoare(stocare(), CHEIE);    // joc nou: se poate număra din nou
    $('intrebare-start').textContent = D.texte.intrebare;
    deseneazaRaspunsuri('raspunsuri-start', 'start', function (id) {
      tineMinte('ecran-intrebare');
      M.raspundeMasurare(s, 'start', id);
      numarare.numara('start', id); // a doua oară (după „Înapoi”) nu mai numără
      alegeScopul();
    });
    arata('ecran-intrebare');
  }

  function alegeScopul() {
    $('instructiuni').innerHTML = D.texte.instructiuni.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    // Scopurile pe categorii, butoane compacte; „Altceva” la final
    var buton = function (sc) {
      return '<button type="button" class="scop" data-scop="' + sc.id + '"><span class="scop-nume">' + esc(sc.nume) + '</span>' +
        '<span class="scop-suma">' + (typeof sc.suma === 'number' ? lei(sc.suma) : '?') + '</span></button>';
    };
    $('scopuri').innerHTML = D.categoriiScop.map(function (c) {
      return '<section class="categorie-scop" aria-labelledby="cat-' + c.id + '"><h2 id="cat-' + c.id + '">' + esc(c.nume) + '</h2>' +
        '<div class="grila-scop">' + D.scopuri.filter(function (sc) { return sc.categorie === c.id; }).map(buton).join('') + '</div></section>';
    }).join('') +
      '<section class="categorie-scop" aria-labelledby="cat-altceva"><h2 id="cat-altceva">Nu găsești ce vrei?</h2><div class="grila-scop">' +
      '<button type="button" class="scop scop-altceva-buton" id="buton-altceva" aria-expanded="false" aria-controls="scop-altceva">' +
      '<span class="scop-nume">Altceva</span><span class="scop-suma">scrii tu ce și cât costă</span></button></div></section>';
    $('nota-scop').textContent = D.notaScop;
    $('scop-altceva').hidden = true;
    $('altceva-eroare').textContent = '';
    $('scopuri').onclick = function (e) {
      if (e.target.closest('#buton-altceva')) {
        var f = $('scop-altceva');
        f.hidden = !f.hidden;
        $('buton-altceva').setAttribute('aria-expanded', String(!f.hidden));
        if (!f.hidden) $('altceva-nume').focus();
        return;
      }
      var b = e.target.closest('[data-scop]');
      if (!b) return;
      tineMinte('ecran-scop');
      M.alegeScop(s, b.dataset.scop);
      incepeLuna();
    };
    $('scop-altceva').onsubmit = function (e) {
      e.preventDefault();
      tineMinte('ecran-scop');
      var r = M.alegeScopPropriu(s, $('altceva-nume').value, citesteSuma($('altceva-suma').value));
      if (!r.ok) {
        istoric.pop(); // am rămas pe ecranul scopului
        $('altceva-eroare').textContent = { nume: 'Scrie pentru ce strângi.', 'nume-lung': 'Scrie mai scurt, cel mult 40 de caractere.',
          suma: 'Scrie cât costă, în lei, de exemplu 1.200.' }[r.motiv];
        ($('altceva-eroare').textContent.indexOf('costă') >= 0 ? $('altceva-suma') : $('altceva-nume')).focus();
        return;
      }
      incepeLuna();
    };
    arata('ecran-scop');
  }

  function incepeLuna() {
    deseneazaLuna();
    arata('ecran-luna');
    $('titlu-luna').focus();
  }

  // ---------- Luna ----------
  var NIVEL = { stire: 'Știre', flash: 'FLASH', breaking: 'BREAKING' };
  var SEMN = { '1': '↑', '-1': '↓', '0': '=' };

  function deseneazaStiri() {
    var st = ultima.stiri || [];
    $('stiri').innerHTML = st.length
      ? st.map(function (x) {
        return '<article class="stire nivel-' + x.nivel + '"><p class="eticheta">' + NIVEL[x.nivel] + ' <span aria-hidden="true">' + SEMN[String(x.directie)] + '</span></p>' +
          '<p>' + esc(x.text) + '</p></article>';
      }).join('')
      : '<article class="stire"><p>' + esc(D.linistit) + '</p></article>';
  }

  function deseneazaCarti() {
    var h = (ultima.carti || []).map(function (c) { return '<article class="carte"><p>' + esc(c) + '</p></article>'; }).join('');
    var sp = ultima.surpriza;
    if (sp) {
      h += '<article class="carte carte-surpriza"><p class="eticheta">Surpriză</p><p><b>' + esc(sp.text) + '</b> ' +
        (typeof sp.suma === 'number' ? leiFraza(sp.suma) + '.' : '') + '</p><p>' + esc(sp.textPlata) + '</p></article>';
    }
    $('carti').innerHTML = h;
  }

  // ---------- Tentația lunii (banking-tentatii.js) ----------
  // Cartea are două butoane; după alegere arată ce s-a întâmplat. Calculele sunt toate în banking-tentatii.js.
  function deseneazaTentatia() {
    var t = T.aLunii(s);
    if (!t) { $('tentatie').innerHTML = ''; return; }
    var h = '<article class="carte carte-tentatie"><p class="eticheta">Tentație</p>' +
      '<p><b>' + esc(t.text) + '</b> ' + T.leiText(t.pret) + '.</p>';
    if (t.decizie === 'ia') {
      h += '<p class="tentatie-rezultat" id="tentatie-rezultat" tabindex="-1">Ai luat-o. ' + T.leiText(t.pret) + ' au ieșit din Pușculiță.</p>';
    } else if (t.decizie === 'refuz') {
      h += '<p class="tentatie-rezultat" id="tentatie-rezultat" tabindex="-1">Ai trecut peste. Cei ' + T.leiText(t.pret) + ' rămân ai tăi.</p>';
    } else {
      var e = T.textEfect(T.efectScop(s)), p = T.poate(s);
      if (e) h += '<p class="tentatie-scop">' + e + '</p>';
      if (!p.ok && p.motiv === 'bani') {
        h += '<p class="tentatie-lipsa">În Pușculiță ai doar ' + T.leiText(Math.floor(s.buget.pusculita)) + '. Ca s-o iei, ar trebui să scoți întâi ' +
          T.leiText(p.lipsesc) + ' dintr-o investiție.</p>';
      }
      h += '<div class="tentatie-butoane">' +
        '<button type="button" class="buton buton-mic" data-act="tentatie" data-alegere="ia"' + (p.ok ? '' : ' disabled') + '>O iau</button>' +
        '<button type="button" class="buton buton-mic" data-act="tentatie" data-alegere="refuz">Trec peste</button></div>';
    }
    $('tentatie').innerHTML = h + '</article>';
  }
  function alegeTentatia(alegere) {
    var r = T.decide(s, alegere);
    if (!r.ok) return;
    deseneazaTentatia();
    deseneazaScop();
    deseneazaTipuri(); // Pușculița s-a schimbat; sumele scrise în câmpuri rămân
    antet();
    var rez = $('tentatie-rezultat');
    // Un singur anunț: focusul pe rezultat îl citește deja (fără anunta(), altfel s-ar auzi de două ori)
    if (rez) rez.focus();
  }

  function deseneazaScop() {
    var p = M.progresScop(s);
    if (!p) { $('scop-bara').hidden = true; return; }
    $('scop-bara').hidden = false;
    // Același text ca înainte (viu.js îl citește după „%”), dar procentul are elementul lui, ca să fie cifra mare a blocului
    $('scop-text').innerHTML = p.procent === null ? 'Spre scop: <b class="scop-procent">?</b>'
      : '<span>Spre scop (' + esc(p.scop.nume) + '):</span> <b class="scop-procent">' + p.procent + '%</b>';
    $('scop-umplut').style.width = (p.procent || 0) + '%';
  }

  // Schimbarea din luna asta pentru un grup de ținte (din valorile de la începutul lunii)
  function schimbareGrup(ids) {
    var ch = ultima.schimbari || {}, a = 0, b = 0;
    ids.forEach(function (id) { if (ch[id]) { a += ch[id].inainte; b += ch[id].acum; } });
    return a > 0 ? (b - a) / a * 100 : null;
  }

  // Un rând cu „pune / scoate” pentru o țintă
  function controale(id, eticheta) {
    return '<div class="controale"><label class="ascuns-vizual" for="suma-' + id + '">Suma în lei pentru ' + esc(eticheta) + '</label>' +
      '<input type="text" inputmode="decimal" autocomplete="off" id="suma-' + id + '" placeholder="lei">' +
      '<button type="button" class="buton buton-mic" data-act="pune" data-id="' + id + '">Pune</button>' +
      '<button type="button" class="buton buton-mic buton-linie" data-act="scoate" data-id="' + id + '">Scoate</button>' +
      // „tot”: toți banii din Pușculiță / toți banii de aici, la leu și ban (fără să scrii suma)
      '<button type="button" class="buton buton-mic buton-linie" data-act="pune-tot" data-id="' + id + '" aria-label="Pune tot din Pușculiță în ' + esc(eticheta) + '">Pune tot</button>' +
      '<button type="button" class="buton buton-mic buton-linie" data-act="scoate-tot" data-id="' + id + '" aria-label="Scoate tot din ' + esc(eticheta) + '">Scoate tot</button>' +
      '<p class="eroare" id="eroare-' + id + '" role="alert"></p></div>';
  }

  var deschis = { actiuni: false };

  // ---------- Graficele (banking-grafic.js) ----------
  // grafice[id] = intervalul ales, doar pentru graficele deschise
  var grafice = {};
  var animeaza = false; // la „Luna următoare”, liniile se trasează treptat

  // Rândul pe care îl atingi ca să deschizi graficul (numele activului)
  function capGrafic(id, interior) {
    return '<button type="button" class="rand-grafic" data-act="grafic" data-id="' + id + '" aria-expanded="' + !!grafice[id] + '">' +
      interior + '<span class="rand-grafic-indiciu">' + (grafice[id] ? 'Ascunde graficul' : 'Grafic') + '</span></button>';
  }

  function blocGrafic(id, nume) {
    if (!grafice[id]) return '';
    var G = BankingGrafic, ser = G.serie(s, id);
    if (ser.length < 2) return '<div class="grafic"><p class="nota">Graficul apare după prima lună.</p></div>';
    var al = grafice[id];
    var luniJucate = ser.map(function (p) { return p.luna; });
    var de = al.fel === 'intre' ? Math.min(al.de, al.la) : luniJucate[0];
    var la = al.fel === 'intre' ? Math.max(al.de, al.la) : luniJucate[luniJucate.length - 1];
    var bucata = G.interval(ser, al);
    var d = G.desen(id, bucata, G.luniCuBani(s, id));
    var ch = G.schimbare(bucata);
    var buton = function (fel, luni, text) {
      var activ = al.fel === fel && (fel !== 'ultimele' || al.luni === luni);
      return '<button type="button" class="buton buton-mic buton-linie" data-act="interval" data-id="' + id + '" data-fel="' + fel + '"' +
        (luni ? ' data-luni="' + luni + '"' : '') + ' aria-pressed="' + activ + '">' + text + '</button>';
    };
    var lista = function (cheie, eticheta, ales) {
      return '<label>' + eticheta + ' <select data-act="interval-luna" data-id="' + id + '" data-cheie="' + cheie + '">' +
        luniJucate.map(function (l) { return '<option value="' + l + '"' + (l === ales ? ' selected' : '') + '>' + l + '</option>'; }).join('') +
        '</select></label>';
    };
    var primaB = bucata[0], ultimaB = bucata[bucata.length - 1];
    return '<div class="grafic" data-grafic="' + id + '">' +
      // Graficul nu arată banii jucătorului, ci un exemplu: 100 de lei puși la apariție
      '<p class="nota grafic-explicatie">Graficul nu arată banii tăi. Arată cât ar fi ajuns 100 de lei dacă i-ai fi pus aici din prima lună în care a apărut.</p>' +
      '<div class="grafic-intervale" role="group" aria-label="Intervalul graficului">' +
      buton('tot', 0, 'Tot') + buton('ultimele', 3, 'Ultimele 3 luni') + buton('ultimele', 6, 'Ultimele 6 luni') + '</div>' +
      '<div class="grafic-luni">' + lista('de', 'de la luna', de) + lista('la', 'la luna', la) + '</div>' +
      '<div class="grafic-zona" tabindex="0" role="img" data-puncte=\'' + JSON.stringify(d.puncte) + '\' ' +
      'aria-label="' + esc(nume) + ': 100 de lei puși când a apărut au ajuns la ' + leiFraza(ultimaB.valoare) + ' în luna ' + ultimaB.luna +
      '. Folosește săgețile ca să vezi fiecare lună.">' + d.svg + '</div>' +
      '<p class="grafic-info" aria-live="polite">Atinge graficul ca să vezi luna și valoarea.</p>' +
      '<p class="grafic-schimbare ' + ch.directie + '">' + procent(ch.procent) + ' de la luna ' + primaB.luna + ' la luna ' + ultimaB.luna + '</p>' +
      legendaGrafic(ch.directie, d.svg.indexOf('grafic-pus') > -1) + '</div>';
  }

  // Legenda de sub grafic: aceleași forme ca pe grafic (nu doar culoarea), desenate mic, cu text.
  // Linia de start e punctată, linia care urcă e plină, cea care scade e întreruptă, lunile în care ai pus bani sunt cercuri goale.
  function legendaGrafic(directie, cuBaniPusi) {
    var mostra = function (forma) { return '<svg class="legenda-mostra" viewBox="0 0 28 12" aria-hidden="true" focusable="false">' + forma + '</svg>'; };
    var rand = function (forma, text) { return '<li>' + mostra(forma) + '<span>' + text + '</span></li>'; };
    return '<ul class="grafic-legenda">' +
      rand('<line class="grafic-start" x1="2" x2="26" y1="6" y2="6"/>', 'Start: 100 de lei') +
      (directie === 'scade'
        ? rand('<line class="grafic-linie scade" x1="2" x2="26" y1="6" y2="6"/>', 'Linia întreruptă: sub start')
        : rand('<line class="grafic-linie urca" x1="2" x2="26" y1="6" y2="6"/>', 'Linia plină: peste start')) +
      (cuBaniPusi ? rand('<circle class="grafic-pus" cx="14" cy="6" r="4"/>', 'Luna în care ai pus bani') : '') +
      '</ul>';
  }

  // Atingere / mouse / săgeți: arată luna și valoarea cea mai apropiată
  function arataPunct(zona, i) {
    var p = JSON.parse(zona.dataset.puncte);
    i = Math.max(0, Math.min(p.length - 1, i));
    zona.dataset.ales = i;
    var c = zona.querySelector('.grafic-cursor');
    if (c) { c.setAttribute('cx', p[i].cx); c.setAttribute('cy', p[i].cy); c.setAttribute('visibility', 'visible'); }
    zona.parentNode.querySelector('.grafic-info').textContent = 'Luna ' + p[i].luna + ': ' + lei(p[i].valoare);
  }
  function punctDinPozitie(zona, clientX) {
    var r = zona.getBoundingClientRect(), x = (clientX - r.left) / r.width;
    var p = JSON.parse(zona.dataset.puncte), best = 0;
    p.forEach(function (q, i) { if (Math.abs(q.x - x) < Math.abs(p[best].x - x)) best = i; });
    return best;
  }
  document.addEventListener('pointermove', function (e) {
    var z = e.target.closest && e.target.closest('.grafic-zona');
    if (z) arataPunct(z, punctDinPozitie(z, e.clientX));
  });
  document.addEventListener('pointerdown', function (e) {
    var z = e.target.closest && e.target.closest('.grafic-zona');
    if (z) arataPunct(z, punctDinPozitie(z, e.clientX));
  });

  // La „Luna următoare”: linia graficelor deschise se trasează treptat (fără animație cu prefers-reduced-motion)
  function traseazaLinii() {
    if (!animeaza) return;
    animeaza = false;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // doar liniile din grafice (nu și mostrele din legendă)
    document.querySelectorAll('.grafic-zona .grafic-linie').forEach(function (l) {
      var len = l.getTotalLength();
      // La final, stilul scris aici se șterge: altfel linia care scade (întreruptă, din CSS) rămânea plină
      l.addEventListener('transitionend', function curata() {
        l.removeEventListener('transitionend', curata);
        l.style.transition = l.style.strokeDasharray = l.style.strokeDashoffset = '';
      });
      l.style.transition = 'none';
      l.style.strokeDasharray = len;
      l.style.strokeDashoffset = len;
      l.getBoundingClientRect(); // ca browserul să ia în seamă pornirea
      l.style.transition = 'stroke-dashoffset 0.9s var(--ease)';
      l.style.strokeDashoffset = '0';
    });
  }

  function cardTip(t) {
    var v, ch = null, corp = '';
    if (t.id === 'pusculita') {
      v = s.buget.pusculita;
    } else if (t.id === 'depozit') {
      v = M.valoare(s, 'depozit');
      corp = controale('depozit', t.nume);
      if (ultima.dobanda > 0) ch = ultima.dobanda / (v - ultima.dobanda) * 100;
    } else if (t.id === 'titluri' || t.id === 'aur') {
      v = M.valoare(s, t.id);
      ch = M.schimbareLuna(s, t.id);
      corp = controale(t.id, t.nume);
    } else if (t.id === 'actiuni') {
      v = M.peTipuri(s).actiuni;
      ch = schimbareGrup(D.firme.map(function (f) { return f.id; }));
      corp = '<button type="button" class="buton buton-mic buton-linie" data-act="deschide" data-id="actiuni" aria-expanded="' + deschis.actiuni + '">' +
        (deschis.actiuni ? 'Ascunde firmele' : 'Vezi firmele') + '</button>' + (deschis.actiuni ? listaFirme() : '');
    }
    var areGrafic = t.id === 'depozit' || t.id === 'titluri' || t.id === 'aur';
    var cap = '<span class="tip-cap">' + icon(t.id) + '<span class="tip-nume">' + esc(t.nume) + '</span></span>';
    return '<article class="tip" id="tip-' + t.id + '">' +
      '<h3>' + (areGrafic ? capGrafic(t.id, cap) : cap) + '</h3>' +
      '<p class="tip-propozitie">' + esc(t.propozitie) + '</p>' +
      '<p class="tip-bani"><span>Banii tăi aici:</span> <b>' + lei(v) + '</b>' + (ch !== null && v > 0 ? ' <span class="schimbare">' + procent(ch) + ' luna asta</span>' : '') + '</p>' +
      (areGrafic ? blocGrafic(t.id, t.nume) : '') + corp + '</article>';
  }

  // Lista firmelor, grupată pe domenii, doar cele deblocate
  function listaFirme() {
    var firme = M.firmeDeblocate(s);
    return '<div class="lista-firme">' + D.domenii.filter(function (d) { return firme.some(function (f) { return f.domeniu === d.id; }); })
      .map(function (d) {
        return '<section class="domeniu"><h4>' + icon(d.id) + esc(d.nume) + '</h4>' +
          firme.filter(function (f) { return f.domeniu === d.id; }).map(function (f) {
            var v = M.valoare(s, f.id), ch = M.schimbareLuna(s, f.id);
            return '<div class="firma"><p class="firma-nume">' + capGrafic(f.id, '<span><b>' + esc(f.nume) + '</b> · ' + esc(f.ceFace) + '</span>') + '</p>' +
              '<p class="motto">„' + esc(f.motto) + '”</p>' +
              '<p class="tip-bani"><span>Banii tăi aici:</span> <b>' + lei(v) + '</b>' +
              (ch !== null ? ' <span class="schimbare">' + procent(ch) + ' față de luna trecută</span>' : '') + '</p>' +
              blocGrafic(f.id, f.nume) + controale(f.id, f.nume) + '</div>';
          }).join('') + '</section>';
      }).join('') + '</div>';
  }

  // ---------- Ce ai scris în câmpurile de sumă ----------
  // Cardurile (și Zona de risc) se redesenează cu innerHTML, care ar goli câmpurile „suma-…”.
  // Înainte de redesenare ținem minte ce scrie în ele, după le punem la loc. Ținem minte și câmpurile
  // care dispar o vreme (firmele sau monedele ascunse), ca să reapară cu ce scriseseși.
  // goleste: id-ul cardului cu mutarea reușită (câmpul lui rămâne gol) sau '*' (lună nouă: toate goale).
  var sume = {};
  function pastreazaSumele(deseneaza, goleste) {
    if (goleste === '*') sume = {};
    else {
      document.querySelectorAll('#tipuri input[id^="suma-"], #zona input[id^="suma-"]').forEach(function (c) { sume[c.id] = c.value; });
      if (goleste) delete sume['suma-' + goleste];
    }
    deseneaza();
    Object.keys(sume).forEach(function (k) { var c = $(k); if (c && sume[k]) c.value = sume[k]; });
  }

  function deseneazaTipuri(goleste) {
    pastreazaSumele(function () {
      var tipuri = M.tipuriDeblocate(s).filter(function (t) { return t.id !== 'cripto'; }); // Cripto stă în Zona de risc
      $('tipuri').innerHTML = tipuri.map(cardTip).join('');
      if (window.BankingZonaUI) window.BankingZonaUI.deseneaza(s, ultima);
    }, goleste);
    traseazaLinii();
  }

  // faraBreaking: la „Înapoi” nu mai deschidem din nou BREAKING-ul lunii (l-ai văzut deja)
  function deseneazaLuna(faraBreaking) {
    $('titlu-luna').textContent = 'Luna ' + s.luna + (s.luna === D.luni ? ', ultima' : '');
    deseneazaStiri();
    deseneazaCarti();
    deseneazaTentatia();
    deseneazaScop();
    deseneazaTipuri('*'); // lună nouă (sau „Înapoi”): câmpurile de sumă pornesc goale, ca până acum
    $('luna-urmatoare').textContent = s.luna === D.luni ? 'Vezi finalul' : 'Luna următoare';
    antet();
    // BREAKING ocupă tot ecranul și se închide cu „Am înțeles”
    var br = (ultima.stiri || []).filter(function (x) { return x.nivel === 'breaking'; })[0];
    if (br && !faraBreaking) {
      $('breaking-text').textContent = br.text;
      $('breaking').hidden = false;
      document.body.classList.add('cu-breaking');
      $('breaking-ok').focus();
    }
  }

  var MESAJ = {
    bani: 'Nu ai atâția lei în Pușculiță.', 'prea-mult': 'Nu ai atâția lei aici.', suma: 'Scrie o sumă mai mare ca 0, de exemplu 100.',
    blocat: 'Încă nu se poate.', blocata: 'Încă nu se poate.', terminat: 'Anul s-a terminat.',
    'pusculita-goala': 'Pușculița e goală.', 'nimic-aici': 'Nu ai bani aici.'
  };

  // Pune / scoate: aceeași funcție și pentru Zona de risc (banking-zona-ui.js o folosește)
  // act: 'pune' | 'scoate' (suma din câmp) sau 'pune-tot' | 'scoate-tot' (toată suma, cu zecimale)
  function muta(act, id) {
    var camp = $('suma-' + id), err = $('eroare-' + id);
    var n = act === 'pune-tot' ? s.buget.pusculita : act === 'scoate-tot' ? M.valoare(s, id) : citesteSuma(camp.value);
    if ((act === 'pune-tot' || act === 'scoate-tot') && !(n > 0)) n = null;
    var pune = act === 'pune' || act === 'pune-tot';
    var r = n === null ? { ok: false, motiv: act === 'pune-tot' ? 'pusculita-goala' : act === 'scoate-tot' ? 'nimic-aici' : 'suma' }
      : (pune ? M.pune(s, id, n) : M.scoate(s, id, n));
    if (!r.ok) {
      if (r.motiv === 'avertizare' && window.BankingZonaUI) return window.BankingZonaUI.cereAvertizarea(s);
      err.textContent = MESAJ[r.motiv] || 'Nu s-a putut.';
      camp.setAttribute('aria-invalid', 'true');
      return;
    }
    anunta((pune ? 'Ai pus ' : 'Ai scos ') + leiFraza(r.lei) + '. În Pușculiță: ' + leiFraza(s.buget.pusculita) + '.');
    redeseneazaPastrandFocus(act, id);
  }
  function redeseneazaPastrandFocus(act, id) {
    deseneazaTentatia(); // Pușculița s-a schimbat: poate acum îți ajung banii pentru tentație (sau nu)
    deseneazaScop();
    deseneazaTipuri(id); // doar câmpul cardului cu mutarea reușită rămâne gol
    antet();
    var b = document.querySelector('[data-act="' + act + '"][data-id="' + id + '"]');
    if (b) b.focus();
  }

  function lunaUrmatoare() {
    tineMinte('ecran-luna'); // și pentru trecerea la final (luna 12 → final)
    var ev = M.lunaUrmatoare(s);
    if (!ev || ev.final) return finalul();
    ultima = ev;
    animeaza = true;
    deseneazaLuna();
    window.scrollTo(0, 0);
    if ($('breaking').hidden) $('titlu-luna').focus();
  }

  // ---------- Finalul ----------
  function finalul() {
    var e = F.ecranFinal(s);
    $('final-scop').textContent = e.scop || '';
    $('final-comparatie').textContent = e.comparatie;
    var t = e.tabel;
    $('final-tabel').innerHTML = '<table><thead><tr>' + t.coloane.map(function (c) { return '<th scope="col">' + esc(c) + '</th>'; }).join('') +
      '</tr></thead><tbody>' + t.randuri.map(function (r) {
        return '<tr><th scope="row">' + esc(r.tip) + '</th><td>' + lei(r.din100) + '</td><td>' + esc(r.ceaMaiProastaLunaText) + '</td></tr>';
      }).join('') + '</tbody></table>';
    $('final-la-tine').innerHTML = e.laTine.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    $('sectiune-la-tine').hidden = !e.laTine.length;
    deseneazaFantomele();
    deseneazaTentatiileFinal();
    $('intrebare-final').textContent = e.intrebare;
    $('multumim').hidden = true;
    var marcheaza = function (id) {
      $('raspunsuri-final').querySelectorAll('button').forEach(function (b) {
        b.disabled = true;
        if (b.dataset.raspuns === id) b.setAttribute('aria-pressed', 'true');
      });
      $('multumim').hidden = false;
    };
    deseneazaRaspunsuri('raspunsuri-final', 'final', function (id) {
      if (s.masurare.final) return; // o singură dată
      M.raspundeMasurare(s, 'final', id);
      numarare.numara('final', id);
      marcheaza(id);
    });
    // Ai răspuns deja în jocul ăsta, apoi ai dat „Înapoi”: răspunsul rămâne cel de atunci
    var deja = numarare.numarat('final');
    if (deja) { M.raspundeMasurare(s, 'final', deja); marcheaza(deja); }
    arata('ecran-final');
    $('titlu-final').focus();
  }

  // Același an, jucat altfel: barele (lățimea vine din banking-fantome.js; în CSS doar se desenează)
  function deseneazaFantomele() {
    var g = Fa.grafic(s);
    $('fantome-text').textContent = g.text;
    var ul = $('final-fantome');
    ul.style.setProperty('--scop', g.scop ? g.scop.pozitie : -1);
    ul.classList.toggle('cu-scop', !!g.scop);
    ul.innerHTML = g.bare.map(function (b, k) {
      return '<li class="fantoma fantoma-' + b.id + '" style="--l:' + b.latime.toFixed(4) + ';--k:' + k + '">' +
        '<span class="fantoma-nume">' + esc(b.nume) + '</span><span class="fantoma-suma">' + lei(b.total) + '</span>' +
        '<span class="fantoma-pista" aria-hidden="true"><span class="fantoma-bara"></span></span></li>';
    }).join('');
    $('fantome-scop').textContent = g.scop ? 'Linia subțire de pe bare e scopul tău: ' + g.scop.nume + ', ' + T.leiText(g.scop.suma) + '.' : '';
    $('fantome-scop').hidden = !g.scop;
  }
  function deseneazaTentatiileFinal() {
    var r = T.rezumat(s);
    $('sectiune-tentatii').hidden = !(r.luate.length + r.lasate.length);
    $('tentatii-text').textContent = r.text;
    $('final-tentatii').innerHTML = r.luate.concat(r.lasate).sort(function (a, b) { return a.luna - b.luna; }).map(function (x) {
      var luat = r.luate.indexOf(x) >= 0;
      return '<li class="' + (luat ? 'luata' : 'lasata') + '"><span>Luna ' + x.luna + ': ' + esc(x.text) + '</span> <b>' +
        (luat ? 'luată, ' + T.leiText(x.pret) : 'lăsată') + '</b></li>';
    }).join('');
  }

  // ---------- Clicuri ----------
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (['pune', 'scoate', 'pune-tot', 'scoate-tot'].indexOf(b.dataset.act) >= 0) return muta(b.dataset.act, b.dataset.id);
    if (b.dataset.act === 'grafic') {
      var gid = b.dataset.id;
      if (grafice[gid]) delete grafice[gid]; else grafice[gid] = { fel: 'tot' };
      return redeseneazaSiFocus('[data-act="grafic"][data-id="' + gid + '"]');
    }
    if (b.dataset.act === 'interval') {
      grafice[b.dataset.id] = b.dataset.fel === 'ultimele' ? { fel: 'ultimele', luni: Number(b.dataset.luni) } : { fel: 'tot' };
      return redeseneazaSiFocus('[data-act="interval"][data-id="' + b.dataset.id + '"][data-fel="' + b.dataset.fel + '"]' +
        (b.dataset.luni ? '[data-luni="' + b.dataset.luni + '"]' : ''));
    }
    if (b.dataset.act === 'deschide') {
      deschis[b.dataset.id] = !deschis[b.dataset.id];
      deseneazaTipuri();
      var nou = document.querySelector('[data-act="deschide"][data-id="' + b.dataset.id + '"]');
      if (nou) nou.focus();
      return;
    }
    if (b.dataset.act === 'tentatie') return alegeTentatia(b.dataset.alegere);
    if (b.id === 'luna-urmatoare') return lunaUrmatoare();
    if (b.id === 'breaking-ok') return inchideBreaking();
    if (b.id === 'din-nou') { deschis = { actiuni: false }; grafice = {}; return start(); }
  });
  function inchideBreaking() {
    $('breaking').hidden = true;
    document.body.classList.remove('cu-breaking');
    $('titlu-luna').focus();
  }
  function redeseneazaSiFocus(selector) {
    deseneazaTipuri();
    var el = document.querySelector(selector);
    if (el) el.focus();
  }
  // „de la luna X” / „la luna Y”
  document.addEventListener('change', function (e) {
    var sel = e.target;
    if (!sel.matches || !sel.matches('select[data-act="interval-luna"]')) return;
    var id = sel.dataset.id, bloc = sel.closest('.grafic');
    var de = Number(bloc.querySelector('[data-cheie="de"]').value), la = Number(bloc.querySelector('[data-cheie="la"]').value);
    grafice[id] = { fel: 'intre', de: de, la: la };
    redeseneazaSiFocus('select[data-act="interval-luna"][data-id="' + id + '"][data-cheie="' + sel.dataset.cheie + '"]');
  });
  // Săgețile pe grafic: luna anterioară / următoare
  document.addEventListener('keydown', function (e) {
    if (!e.target.matches || !e.target.matches('.grafic-zona')) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    var i = e.target.dataset.ales === undefined ? -1 : Number(e.target.dataset.ales);
    arataPunct(e.target, e.key === 'ArrowRight' ? i + 1 : Math.max(0, i - 1));
  });

  // Enter în câmpul de sumă = „Pune”
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !$('breaking').hidden) $('breaking-ok').click();
    if (e.key === 'Enter' && e.target.matches && e.target.matches('input[id^="suma-"]')) {
      e.preventDefault();
      muta('pune', e.target.id.replace('suma-', ''));
    }
  });

  $('subsol').textContent = D.texte.subsol;

  // Ce folosește banking-zona-ui.js
  window.BankingUI = {
    stare: function () { return s; }, lei: lei, procent: procent, esc: esc, icon: icon, controale: controale,
    capGrafic: capGrafic, blocGrafic: blocGrafic,
    muta: muta, redeseneaza: function () { deseneazaScop(); deseneazaTipuri(); antet(); }, anunta: anunta
  };

  // ---------- Butonul „Înapoi” (js/inapoi.js) ----------
  // Întâi închide BREAKING-ul sau avertizarea Zonei de risc, dacă sunt deschise. Apoi: ecranul anterior
  // (final → luna 12, luna k → luna k−1, luna 1 → scopul, scopul → întrebarea). Pe întrebare: false (acasă).
  // Ce ai pus/scos într-o lună rămâne în luna aceea; „Înapoi” sare la luna de dinainte, cum o lăsaseși.
  function inapoiPas() {
    if (!$('breaking').hidden) { inchideBreaking(); return true; }
    if (!$('avertizare').hidden) { $('avertizare-nu').click(); return true; }
    if (!$('ecran-intrebare').hidden || !istoric.length) return false;
    var p = istoric.pop();
    s = p.s;
    ultima = p.ultima;
    if (p.ecran === 'ecran-intrebare') {
      arata('ecran-intrebare');
      $('titlu-intrebare').focus();
    } else if (p.ecran === 'ecran-scop') {
      alegeScopul();
      $('titlu-scop').focus();
    } else {
      arata('ecran-luna');
      deseneazaLuna(true);
      $('titlu-luna').focus();
    }
    anunta('Înapoi: ' + document.querySelector('main.ecran:not([hidden]) h1').textContent + '.');
    return true;
  }
  if (window.Equi5Inapoi) window.Equi5Inapoi.porneste({
    areProgres: function () { return $('ecran-intrebare').hidden; },
    inapoiPas: inapoiPas
  });

  start();
})();
