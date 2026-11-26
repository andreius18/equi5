// panels.js: care panou e activ (extins).
// Mouse: hover extinde, click intră în joc.
// Telefon: primul tap extinde, butonul intră în joc, tap pe alt panou îl extinde pe acela.
// Tastatură: Tab extinde, Enter intră, Escape strânge la loc.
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
      if (e.detail === 0) return;               // Enter de la tastatură: intră mereu
      if (ultimulPointer === 'mouse') return;   // mouse: click oriunde intră în joc

      // Atingere: primul tap doar extinde panoul
      if (!panou.classList.contains('is-active')) {
        e.preventDefault();
        activeaza(panou);
        return;
      }
      // Pe panoul deja extins intră doar butonul
      if (!e.target.closest('.buton')) e.preventDefault();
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
    if (e.persisted) activeaza(null);
  });
})();
