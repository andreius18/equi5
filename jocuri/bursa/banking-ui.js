// banking-ui.js: interfața simplă a Banking v3 (etapa 3). Doar afișează și trimite clicurile la motor:
// toate calculele sunt în banking-motor.js și banking-final.js. Zona de risc are fișierul ei (banking-zona-ui.js).
(function () {
  var M = BankingMotor, F = BankingFinal, D = M.DATE;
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
  // ?echipa: arată numărătoarea de pe telefonul ăsta (nu a sălii)
  function deseneazaEchipa() {
    var n = citesteNumaratoare();
    $('echipa').hidden = false;
    $('echipa-tabel').innerHTML = '<table><thead><tr><th scope="col">Răspuns</th><th scope="col">La început</th><th scope="col">La final</th></tr></thead><tbody>' +
      D.texte.raspunsuri.map(function (r) {
        return '<tr><th scope="row">' + esc(r.text) + '</th><td>' + (n.start[r.id] || 0) + '</td><td>' + (n.final[r.id] || 0) + '</td></tr>';
      }).join('') + '</tbody></table>';
  }

  function start() {
    s = M.creeaza();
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
    if (/[?&]echipa\b/.test(location.search)) deseneazaEchipa();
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
        (typeof sp.suma === 'number' ? lei(sp.suma) + '.' : '') + '</p><p>' + esc(sp.textPlata) + '</p></article>';
    }
    $('carti').innerHTML = h;
  }

  function deseneazaScop() {
    var p = M.progresScop(s);
    if (!p) { $('scop-bara').hidden = true; return; }
    $('scop-bara').hidden = false;
    $('scop-text').textContent = p.procent === null ? 'Spre scop: ?' : 'Spre scop (' + p.scop.nume + '): ' + p.procent + '%';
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
      '<div class="grafic-intervale" role="group" aria-label="Intervalul graficului">' +
      buton('tot', 0, 'Tot') + buton('ultimele', 3, 'Ultimele 3 luni') + buton('ultimele', 6, 'Ultimele 6 luni') + '</div>' +
      '<div class="grafic-luni">' + lista('de', 'de la luna', de) + lista('la', 'la luna', la) + '</div>' +
      '<div class="grafic-zona" tabindex="0" role="img" data-puncte=\'' + JSON.stringify(d.puncte) + '\' ' +
      'aria-label="' + esc(nume) + ': 100 de lei puși când a apărut au ajuns la ' + lei(ultimaB.valoare) + ' în luna ' + ultimaB.luna +
      '. Folosește săgețile ca să vezi fiecare lună.">' + d.svg + '</div>' +
      '<p class="grafic-info" aria-live="polite">Atinge graficul ca să vezi luna și valoarea.</p>' +
      '<p class="grafic-schimbare ' + ch.directie + '">' + procent(ch.procent) + ' de la luna ' + primaB.luna + ' la luna ' + ultimaB.luna +
      ' <span class="nota">(100 de lei puși când a apărut, linia punctată = valoarea de start, cerc = ai pus bani)</span></p></div>';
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
    document.querySelectorAll('.grafic-linie').forEach(function (l) {
      var len = l.getTotalLength();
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
    anunta((pune ? 'Ai pus ' : 'Ai scos ') + lei(r.lei) + '. În Pușculiță: ' + lei(s.buget.pusculita) + '.');
    redeseneazaPastrandFocus(act, id);
  }
  function redeseneazaPastrandFocus(act, id) {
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
