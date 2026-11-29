// banking-zona-ui.js: Zona de risc pe ecran (etapa 4). Cele 4 monede inventate: Zbang Coin, Krawel, Bism Coin, Nexus.
// Cardul Cripto stă sub o linie, separat, cu bordură întreruptă și eticheta „Zona de risc”.
// Prima dată când intri apare avertizarea cu riscul în cifre (o singură dată). Banii vin din aceeași Pușculiță.
// Calculele sunt în zona-risc.js și banking-motor.js; aici doar se afișează.
(function () {
  var UI = window.BankingUI, M = BankingMotor, Z = ZonaRisc;
  var $ = function (id) { return document.getElementById(id); };
  var deschis = false;   // lista de monede e deschisă?
  var dupaIntrare = null; // ce facem după „Intru în Zona de risc”

  function monedeDeblocate(s) { return Z.deblocate(s.luna); }

  function deseneaza(s, ultima) {
    var loc = $('zona');
    var monede = monedeDeblocate(s);
    if (!monede.length) { loc.innerHTML = ''; loc.hidden = true; deschis = false; return; }
    loc.hidden = false;
    var total = monede.reduce(function (a, m) { return a + M.valoare(s, m.id); }, 0);
    // schimbarea din luna asta, pe toți banii din monede
    var ch = ultima && ultima.schimbari ? ultima.schimbari : {}, a = 0, b = 0;
    monede.forEach(function (m) { if (ch[m.id]) { a += ch[m.id].inainte; b += ch[m.id].acum; } });
    var tip = M.DATE.tipuri.filter(function (t) { return t.id === 'cripto'; })[0];
    var intrat = s.zona.avertizareVazuta;
    var h = '<article class="tip tip-zona" id="tip-cripto">' +
      '<p class="eticheta-zona">' + UI.esc(Z.TEXTE.eticheta) + '</p>' +
      '<div class="tip-cap">' + UI.icon('cripto') + '<h3>' + UI.esc(tip.nume) + '</h3></div>' +
      '<p class="tip-propozitie">' + UI.esc(tip.propozitie) + '</p>' +
      '<p class="tip-bani"><span>Banii tăi aici:</span> <b>' + UI.lei(total) + '</b>' +
      (a > 0 ? ' <span class="schimbare">' + UI.procent((b - a) / a * 100) + ' luna asta</span>' : '') + '</p>' +
      '<button type="button" class="buton buton-mic buton-linie" id="zona-deschide" aria-expanded="' + (intrat && deschis) + '">' +
      (!intrat ? 'Intră în Zona de risc' : deschis ? 'Ascunde monedele' : 'Vezi monedele') + '</button>';
    if (intrat && deschis) {
      h += '<div class="lista-firme">' + monede.map(function (m) {
        var v = M.valoare(s, m.id), p = M.schimbareLuna(s, m.id);
        // același grafic ca la celelalte active: se vede forma monedei (urcare, prăbușire)
        return '<div class="firma"><p class="firma-nume">' + UI.capGrafic(m.id, '<span class="tip-cap">' + UI.icon('cripto') + '<b>' + UI.esc(m.nume) + '</b></span>') + '</p>' +
          '<p class="tip-bani"><span>Banii tăi aici:</span> <b>' + UI.lei(v) + '</b>' +
          (p !== null ? ' <span class="schimbare">' + UI.procent(p) + ' față de luna trecută</span>' : '') + '</p>' +
          UI.blocGrafic(m.id, m.nume) + UI.controale(m.id, m.nume) + '</div>';
      }).join('') + '</div>';
    }
    loc.innerHTML = h + '</article>';
  }

  // Avertizarea: „Intru în Zona de risc” / „Mă mai gândesc”. Doar „Intru” o marchează ca văzută.
  function cereAvertizarea(s, apoi) {
    dupaIntrare = apoi || null;
    $('avertizare-text').textContent = Z.textAvertizare();
    $('avertizare-intru').textContent = Z.TEXTE.intru;
    $('avertizare-nu').textContent = Z.TEXTE.maiGandesc;
    $('avertizare').hidden = false;
    document.body.classList.add('cu-breaking');
    $('avertizare-nu').focus();
  }
  function inchideAvertizarea() {
    $('avertizare').hidden = true;
    document.body.classList.remove('cu-breaking');
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var s = UI.stare();
    if (b.id === 'zona-deschide') {
      if (!s.zona.avertizareVazuta) return cereAvertizarea(s);
      deschis = !deschis;
      UI.redeseneaza();
      $('zona-deschide').focus();
      return;
    }
    if (b.id === 'avertizare-intru') {
      M.intraZonaRisc(s);
      inchideAvertizarea();
      deschis = true;
      UI.redeseneaza();
      UI.anunta('Ai intrat în Zona de risc.');
      if (dupaIntrare) dupaIntrare(); else $('zona-deschide').focus();
      dupaIntrare = null;
      return;
    }
    if (b.id === 'avertizare-nu') {
      inchideAvertizarea();
      dupaIntrare = null;
      var z = $('zona-deschide');
      if (z) z.focus();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !$('avertizare').hidden) $('avertizare-nu').click();
  });

  window.BankingZonaUI = { deseneaza: deseneaza, cereAvertizarea: cereAvertizarea };
  // prima desenare a lunii a avut loc înainte să se încarce fișierul ăsta
  if (UI.stare()) UI.redeseneaza();
})();
