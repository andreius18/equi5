// panels.js: care panou e activ (extins).
// Mouse: hover extinde, click intră în joc.
// Telefon: primul tap extinde, butonul intră în joc, tap pe alt panou îl extinde pe acela.
// Tastatură: Tab extinde, Enter intră, Escape strânge la loc.
// Când intri într-un joc, panoul acoperă tot ecranul în culoarea lui (apoi cortina din joc continuă).
(function () {
  var nav = document.querySelector('.panouri');
  if (!nav) return;
  var panouri = Array.prototype.slice.call(nav.querySelectorAll('.panou'));
  var ultimulPointer = 'mouse'; // ce a folosit omul ultima dată: mouse, touch sau pen
  var ultimaAtingere = 0;       // momentul ultimului tap
  var areHover = window.matchMedia('(hover: hover)');

  // Hover adevărat de la mouse. După un tap, Chrome trimite un „hover” fals de mouse
  // când panoul se mișcă sub deget; îl ignorăm, altfel s-ar extinde alt panou.
  function eHoverReal(e) {
    return e.pointerType === 'mouse' && areHover.matches && Date.now() - ultimaAtingere > 1000;
  }

  var faraMiscare = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Testele automate rulează fără animații (ca în jocuri); ?viu le pornește pentru capturi
  var testAutomat = navigator.webdriver && !/[?&]viu(=|&|$)/.test(location.search);

  // ---------- Liniile din embleme: se desenează la deschiderea paginii ----------
  // Fiecare linie primește lungimea 1 (pathLength), deci „liniuța” de 1 = linia întreagă; --i = ordinea ei.
  // css/home.css animă liniile doar cu clasa linii-gata, ca fără acest script să rămână întregi.
  Array.prototype.forEach.call(nav.querySelectorAll('.emblema'), function (svg) {
    Array.prototype.forEach.call(svg.querySelectorAll('path'), function (p, i) {
      p.setAttribute('pathLength', '1');
      p.style.setProperty('--i', i);
    });
  });
  var html = document.documentElement;
  html.classList.add('linii-gata');
  function deseneazaLiniile() {
    if (faraMiscare.matches || testAutomat) return;
    html.classList.add('linii-desen');
    setTimeout(function () { html.classList.remove('linii-desen'); }, 2000);
  }
  if (html.classList.contains('cu-intro')) document.addEventListener('equi5:intro-gata', deseneazaLiniile, { once: true });
  else deseneazaLiniile();

  // ---------- Trecerea spre joc ----------
  // Un strat de culoarea jocului pornește exact de pe panou (clip-path) și se lărgește pe tot ecranul,
  // apoi deschidem jocul. Fără animație: cu „reduce motion”, în teste, sau cu Ctrl / Cmd / Shift / clic de mijloc.
  var plecare = false;
  function trecere(panou, e) {
    if (plecare) { e.preventDefault(); return; } // un al doilea click în timpul trecerii nu pornește alt joc
    if (faraMiscare.matches || testAutomat) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button > 0) return;
    e.preventDefault();
    plecare = true;
    var r = panou.getBoundingClientRect();
    var strat = document.createElement('div');
    strat.className = 'trecere-joc';
    strat.setAttribute('aria-hidden', 'true');
    strat.style.setProperty('--culoare-joc', getComputedStyle(panou).backgroundColor);
    strat.style.setProperty('--sus', Math.max(0, r.top) + 'px');
    strat.style.setProperty('--stanga', Math.max(0, r.left) + 'px');
    strat.style.setProperty('--dreapta', Math.max(0, window.innerWidth - r.right) + 'px');
    strat.style.setProperty('--jos', Math.max(0, window.innerHeight - r.bottom) + 'px');
    document.body.appendChild(strat);
    strat.getBoundingClientRect(); // browserul „vede” poziția de start înainte de lărgire
    strat.classList.add('plin');
    var dus = false;
    var mergi = function () { if (dus) return; dus = true; window.location.href = panou.href; };
    strat.addEventListener('transitionend', mergi);
    setTimeout(mergi, 520); // dacă tranziția nu raportează sfârșitul
  }

  // Un singur loc care schimbă starea; null = toate trei egale
  function activeaza(panou) {
    panouri.forEach(function (p) { p.classList.toggle('is-active', p === panou); });
    nav.classList.toggle('are-activ', !!panou);
  }

  panouri.forEach(function (panou) {
    panou.addEventListener('pointerdown', function (e) {
      ultimulPointer = e.pointerType;
      if (e.pointerType !== 'mouse') ultimaAtingere = Date.now();
    });

    panou.addEventListener('pointerenter', function (e) {
      if (eHoverReal(e)) activeaza(panou);
    });

    // Focus de la tastatură (focus-within pe panou)
    panou.addEventListener('focusin', function () { activeaza(panou); });

    panou.addEventListener('click', function (e) {
      if (e.detail === 0) { trecere(panou, e); return; }               // Enter de la tastatură: intră mereu
      if (ultimulPointer === 'mouse') { trecere(panou, e); return; }   // mouse: click oriunde intră în joc

      // Atingere: primul tap doar extinde panoul
      if (!panou.classList.contains('is-active')) {
        e.preventDefault();
        activeaza(panou);
        return;
      }
      // Pe panoul deja extins intră doar butonul
      if (!e.target.closest('.buton')) e.preventDefault();
      else trecere(panou, e);
    });
  });

  // Mouse-ul a ieșit de pe panouri: revin toate egale (dacă focusul nu e pe un panou)
  nav.addEventListener('pointerleave', function (e) {
    if (eHoverReal(e) && !nav.contains(document.activeElement)) activeaza(null);
  });

  // Focusul a plecat de pe panouri
  nav.addEventListener('focusout', function (e) {
    if (!nav.contains(e.relatedTarget)) activeaza(null);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') activeaza(null);
  });

  // Întoarcere cu „Înapoi” din browser: pagina poate veni din cache cu un panou extins
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) {
      activeaza(null);
      // stratul de trecere rămâne în pagina din cache: îl scoatem
      Array.prototype.forEach.call(document.querySelectorAll('.trecere-joc'), function (s) { s.remove(); });
      plecare = false;
    }
  });
})();
