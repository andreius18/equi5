// banking-ui.js: interfața simplă a Banking v3 (etapa 3). Doar afișează și trimite clicurile la motor:
// toate calculele sunt în banking-motor.js și banking-final.js. Zona de risc are fișierul ei (banking-zona-ui.js).
(function () {
  var M = BankingMotor, F = BankingFinal, D = M.DATE;
  var $ = function (id) { return document.getElementById(id); };
  var s = null;           // starea jocului
  var ultima = null;      // ce s-a întâmplat la începutul lunii curente (știri, cărți, surpriză, schimbări)
  var CHEIE = 'equi5-banking-masurare'; // răspunsurile anonime, doar pe telefonul ăsta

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
  function citesteNumaratoare() {
    try { return JSON.parse(localStorage.getItem(CHEIE)) || { start: {}, final: {} }; } catch (e) { return { start: {}, final: {} }; }
  }
  function numara(moment, id) {
    var n = citesteNumaratoare();
    n[moment][id] = (n[moment][id] || 0) + 1;
    try { localStorage.setItem(CHEIE, JSON.stringify(n)); } catch (e) { /* fără localStorage: jocul merge oricum */ }
  }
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
    $('intrebare-start').textContent = D.texte.intrebare;
    deseneazaRaspunsuri('raspunsuri-start', 'start', function (id) {
      M.raspundeMasurare(s, 'start', id);
      numara('start', id);
      alegeScopul();
    });
    if (/[?&]echipa\b/.test(location.search)) deseneazaEchipa();
    arata('ecran-intrebare');
  }

  function alegeScopul() {
    $('scopuri').innerHTML = D.scopuri.map(function (sc) {
      return '<button type="button" class="scop" data-scop="' + sc.id + '"><span class="scop-nume">' + esc(sc.nume) + '</span>' +
        '<span class="scop-suma">' + (typeof sc.suma === 'number' ? lei(sc.suma) : '?') + '</span></button>';
    }).join('');
    $('scopuri').onclick = function (e) {
      var b = e.target.closest('[data-scop]');
      if (!b) return;
      M.alegeScop(s, b.dataset.scop);
      deseneazaLuna();
      arata('ecran-luna');
      $('titlu-luna').focus();
    };
    arata('ecran-scop');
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
    // marcajul scurt o singură dată pe ecran: dacă îl are deja o carte, cel de jos nu mai apare
    document.querySelector('#ecran-luna > .marcaj').hidden = h.indexOf(D.texte.marcaj) >= 0;
  }

  function deseneazaScop() {
    var p = M.progresScop(s);
    if (!p) { $('scop-bara').hidden = true; return; }
    $('scop-bara').hidden = false;
    $('scop-text').textContent = p.procent === null ? 'Spre scop: ?' : 'Spre scop (' + p.scop.nume.toLowerCase() + '): ' + p.procent + '%';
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
      '<p class="eroare" id="eroare-' + id + '" role="alert"></p></div>';
  }

  var deschis = { actiuni: false };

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
    return '<article class="tip" id="tip-' + t.id + '">' +
      '<div class="tip-cap">' + icon(t.id) + '<h3>' + esc(t.nume) + '</h3></div>' +
      '<p class="tip-propozitie">' + esc(t.propozitie) + '</p>' +
      '<p class="tip-bani"><span>Banii tăi aici:</span> <b>' + lei(v) + '</b>' + (ch !== null && v > 0 ? ' <span class="schimbare">' + procent(ch) + ' luna asta</span>' : '') + '</p>' +
      corp + '</article>';
  }

  // Lista firmelor, grupată pe domenii, doar cele deblocate
  function listaFirme() {
    var firme = M.firmeDeblocate(s);
    return '<div class="lista-firme">' + D.domenii.filter(function (d) { return firme.some(function (f) { return f.domeniu === d.id; }); })
      .map(function (d) {
        return '<section class="domeniu"><h4>' + icon(d.id) + esc(d.nume) + '</h4>' +
          firme.filter(function (f) { return f.domeniu === d.id; }).map(function (f) {
            var v = M.valoare(s, f.id), ch = M.schimbareLuna(s, f.id);
            return '<div class="firma"><p class="firma-nume"><b>' + esc(f.nume) + '</b> · ' + esc(f.ceFace) + '</p>' +
              '<p class="motto">„' + esc(f.motto) + '”</p>' +
              '<p class="tip-bani"><span>Banii tăi aici:</span> <b>' + lei(v) + '</b>' +
              (ch !== null ? ' <span class="schimbare">' + procent(ch) + ' față de luna trecută</span>' : '') + '</p>' +
              controale(f.id, f.nume) + '</div>';
          }).join('') + '</section>';
      }).join('') + '</div>';
  }

  function deseneazaTipuri() {
    var tipuri = M.tipuriDeblocate(s).filter(function (t) { return t.id !== 'cripto'; }); // Cripto stă în Zona de risc
    $('tipuri').innerHTML = tipuri.map(cardTip).join('');
    if (window.BankingZonaUI) window.BankingZonaUI.deseneaza(s, ultima);
  }

  function deseneazaLuna() {
    $('titlu-luna').textContent = 'Luna ' + s.luna + (s.luna === D.luni ? ', ultima' : '');
    deseneazaStiri();
    deseneazaCarti();
    deseneazaScop();
    deseneazaTipuri();
    $('luna-urmatoare').textContent = s.luna === D.luni ? 'Vezi finalul' : 'Luna următoare';
    antet();
    // BREAKING ocupă tot ecranul și se închide cu „Am înțeles”
    var br = (ultima.stiri || []).filter(function (x) { return x.nivel === 'breaking'; })[0];
    if (br) {
      $('breaking-text').textContent = br.text;
      $('breaking').hidden = false;
      document.body.classList.add('cu-breaking');
      $('breaking-ok').focus();
    }
  }

  var MESAJ = {
    bani: 'Nu ai atâția lei în Pușculiță.', 'prea-mult': 'Nu ai atâția lei aici.', suma: 'Scrie o sumă mai mare ca 0, de exemplu 100.',
    blocat: 'Încă nu se poate.', blocata: 'Încă nu se poate.', terminat: 'Anul s-a terminat.'
  };

  // Pune / scoate: aceeași funcție și pentru Zona de risc (banking-zona-ui.js o folosește)
  function muta(act, id) {
    var camp = $('suma-' + id), err = $('eroare-' + id);
    var n = citesteSuma(camp.value);
    var r = n === null ? { ok: false, motiv: 'suma' } : (act === 'pune' ? M.pune(s, id, n) : M.scoate(s, id, n));
    if (!r.ok) {
      if (r.motiv === 'avertizare' && window.BankingZonaUI) return window.BankingZonaUI.cereAvertizarea(s);
      err.textContent = MESAJ[r.motiv] || 'Nu s-a putut.';
      camp.setAttribute('aria-invalid', 'true');
      return;
    }
    anunta((act === 'pune' ? 'Ai pus ' : 'Ai scos ') + lei(n) + '. În Pușculiță: ' + lei(s.buget.pusculita) + '.');
    redeseneazaPastrandFocus(act, id);
  }
  function redeseneazaPastrandFocus(act, id) {
    deseneazaScop();
    deseneazaTipuri();
    antet();
    var b = document.querySelector('[data-act="' + act + '"][data-id="' + id + '"]');
    if (b) b.focus();
  }

  function lunaUrmatoare() {
    var ev = M.lunaUrmatoare(s);
    if (!ev || ev.final) return finalul();
    ultima = ev;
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
    deseneazaRaspunsuri('raspunsuri-final', 'final', function (id) {
      if (s.masurare.final) return; // o singură dată
      M.raspundeMasurare(s, 'final', id);
      numara('final', id);
      $('raspunsuri-final').querySelectorAll('button').forEach(function (b) {
        b.disabled = true;
        if (b.dataset.raspuns === id) b.setAttribute('aria-pressed', 'true');
      });
      $('multumim').hidden = false;
    });
    arata('ecran-final');
    $('titlu-final').focus();
  }

  // ---------- Clicuri ----------
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.act === 'pune' || b.dataset.act === 'scoate') return muta(b.dataset.act, b.dataset.id);
    if (b.dataset.act === 'deschide') {
      deschis[b.dataset.id] = !deschis[b.dataset.id];
      deseneazaTipuri();
      var nou = document.querySelector('[data-act="deschide"][data-id="' + b.dataset.id + '"]');
      if (nou) nou.focus();
      return;
    }
    if (b.id === 'luna-urmatoare') return lunaUrmatoare();
    if (b.id === 'breaking-ok') {
      $('breaking').hidden = true;
      document.body.classList.remove('cu-breaking');
      $('titlu-luna').focus();
      return;
    }
    if (b.id === 'din-nou') { deschis = { actiuni: false }; return start(); }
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
    muta: muta, redeseneaza: function () { deseneazaScop(); deseneazaTipuri(); antet(); }, anunta: anunta
  };

  start();
})();
