// acasa.js: prima pagină nouă (Promptul 3). În sesiunea 3A face un singur lucru: ora din colțul de sus.
// Ora e cea din România (Europe/Bucharest), oricare ar fi fusul jucătorului: e ora echipei, din Pitești.
// Fără JavaScript, elementul <time> rămâne ascuns (are „hidden” în HTML) și pagina merge la fel.
// Logo-ul de sticlă e în js/intro-sticla.js (3B), caruselul în js/carusel.js (3C). Din 3D, mai jos: revenirea și „Intră” fără carusel.
(function () {
  'use strict';
  var ora = document.querySelector('[data-ora]');
  if (!ora || !window.Intl) return;

  var format;
  try {
    format = new Intl.DateTimeFormat('ro-RO', { timeZone: 'Europe/Bucharest', hour: '2-digit', minute: '2-digit', hour12: false });
  } catch (e) { return; } // browser fără fusuri orare: ora rămâne ascunsă

  function scrie() {
    var acum = new Date();
    ora.textContent = format.format(acum);
    ora.setAttribute('datetime', acum.toISOString());
  }

  scrie();
  ora.hidden = false;
  // Se reîmprospătează la fiecare minut întreg; cât tab-ul e ascuns, nu face nimic (timerul îl încetinește browserul oricum)
  setTimeout(function pas() {
    scrie();
    setTimeout(pas, 60000 - (Date.now() % 60000) + 50);
  }, 60000 - (Date.now() % 60000) + 50);
})();

// ---------- Fără carusel (cardurile: fără WebGL, „reduce motion”, telefon fără placă video, teste) ----------
// Din 3D: (1) la revenirea dintr-un joc, cardul lui vine în ecran; (2) „Intră” are o trecere simplă: cortina jocului
// (aceeași culoare cu care începe jocul) apare în 0,25 s peste pagină, apoi se deschide jocul. Cu caruselul, ambele
// le face js/carusel.js (trecerea lichidă și cea inversă).
(function () {
  'use strict';
  var html = document.documentElement;
  var CORTINE = { bursa: '#dbe8f4', familia: '#f5e1e2', labirintul: '#e7e4f4' };   // ca în js/carusel.js
  var faraCarusel = function () { return !html.classList.contains('carusel') && html.dataset.carusel !== 'pornire'; };

  var deLa = html.dataset.revenire;
  if (deLa && html.dataset.intro === 'fara') {
    var card = document.getElementById('joc-' + deLa);
    if (card) card.scrollIntoView({ block: 'center' });
    // ieșit din joc cu tastatura (js/inapoi.js): focusul pe „Intră” al jocului, nu de la începutul paginii
    var link = card && card.querySelector('.buton-intra');
    try {
      if (link && sessionStorage.getItem('equi5-revenire-focus') === '1') link.focus({ preventScroll: true });
      sessionStorage.removeItem('equi5-revenire-focus');
    } catch (e) { /* fără sessionStorage */ }
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.jocuri .buton-intra');
    if (!a || !faraCarusel() || e.defaultPrevented) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button > 0) return;   // tab nou: browserul se ocupă
    var li = a.closest('.joc');
    e.preventDefault();
    if (document.querySelector('.carusel-voal')) return;
    var v = document.createElement('div');
    v.className = 'carusel-voal';
    v.setAttribute('aria-hidden', 'true');
    v.style.background = CORTINE[li && li.dataset.forma] || '';
    document.body.appendChild(v);
    setTimeout(function () { location.href = a.href; }, 250);
  });
  // Pagina readusă din cache (butonul „înapoi” al browserului): fără voal
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    var v = document.querySelectorAll('.carusel-voal');
    for (var i = 0; i < v.length; i++) v[i].remove();
  });
})();
