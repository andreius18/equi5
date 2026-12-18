// sticla.js: reflexia „liquid glass” care urmărește cursorul (sau înclinarea telefonului) și refracția opțională.
// Nu folosește nicio librărie și nu atinge logica jocurilor: doar pune variabile CSS (--lx, --ly) pe elementul
// de sticlă de sub cursor. Aspectul e în css/sticla.css. Dacă scriptul nu se încarcă, sticla rămâne, doar fără reflexie mobilă.
(function () {
  'use strict';
  var html = document.documentElement;
  var mq = function (q) { return window.matchMedia(q); };

  // Elementele de sticlă: aceeași listă ca în css/sticla.css (secțiunea „Luciul”). Dacă adaugi o suprafață acolo, adaug-o și aici.
  var STICLA = '.sticla-luciu, html[data-joc] .antet, html[data-joc] .stire, html[data-joc] .tip, html[data-joc] .bara-actiune, ' +
    'html[data-joc] .cos-bara, html[data-joc] .cos-foaie, html[data-joc] .inapoi-dialog, html[data-joc] .breaking-interior, ' +
    'html[data-joc] .usa, html[data-joc] .card-scop, html[data-joc] .rez-colegi, html[data-joc] .scop, html[data-joc] .buton, ' +
    'html[data-joc] .cos-jos, html[data-joc] .carte, body.acasa .joc, body.acasa .buton-intra';

  var faraMiscare = mq('(prefers-reduced-motion: reduce)');
  var faraTransparenta = mq('(prefers-reduced-transparency: reduce)');
  var mouse = mq('(hover: hover) and (pointer: fine)');

  // ---------- Refracția (filtrul SVG), doar în Chromium, doar cu mouse ----------
  // backdrop-filter: url(#…) merge doar în Chromium. În Safari / Firefox, sticla rămâne cu blur simplu.
  function eChromium() {
    var b = navigator.userAgentData && navigator.userAgentData.brands;
    return !!(b && b.some(function (x) { return /Chromium/.test(x.brand); }));
  }
  function adaugaFiltru() {
    if (document.getElementById('sticla-refractie')) return;
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.style.cssText = 'position:fixed;width:0;height:0;pointer-events:none';
    // Zgomot de frecvență mică (unde largi), netezit, apoi deplasarea pixelilor după el: ca printr-o sticlă groasă
    svg.innerHTML =
      '<filter id="sticla-refractie" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.006 0.018" numOctaves="2" seed="5" result="zgomot"/>' +
      '<feGaussianBlur in="zgomot" stdDeviation="2" result="neted"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="neted" scale="22" xChannelSelector="R" yChannelSelector="G"/>' +
      '</filter>';
    document.body.appendChild(svg);
  }
  function refractie() {
    var da = eChromium() && mouse.matches && !faraMiscare.matches && !faraTransparenta.matches;
    if (da) adaugaFiltru();
    html.classList.toggle('sticla-refractie', da);
  }

  // ---------- Luciul după cursor ----------
  var curent = null;      // elementul de sticlă de sub cursor
  var ultim = null;       // ultimul eveniment, procesat o dată pe cadru
  var cadru = 0;

  function aplica() {
    cadru = 0;
    var e = ultim;
    if (!e) return;
    var el = e.target && e.target.closest ? e.target.closest(STICLA) : null;
    if (el !== curent) {
      if (curent) { curent.style.removeProperty('--lx'); curent.style.removeProperty('--ly'); }
      curent = el;
    }
    if (!el) return;
    var r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    // poziția în procente pe element (puțin dincolo de margini, ca lumina să pară că vine din afară)
    var x = (e.clientX - r.left) / r.width * 100;
    var y = (e.clientY - r.top) / r.height * 100;
    el.style.setProperty('--lx', x.toFixed(1) + '%');
    el.style.setProperty('--ly', (y - 25).toFixed(1) + '%');
  }
  function laMiscare(e) {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    ultim = e;
    if (!cadru) cadru = requestAnimationFrame(aplica);
  }
  function laIesire() {
    if (curent) { curent.style.removeProperty('--lx'); curent.style.removeProperty('--ly'); curent = null; }
  }

  // ---------- Luciul după înclinarea telefonului ----------
  // Android trimite deviceorientation fără să ceară voie. iOS cere permisiune printr-un dialog: acolo nu-l pornim,
  // ca să nu apară o cerere de permisiune doar pentru un efect. Actualizăm cel mult de ~15 ori pe secundă.
  var ultimaInclinare = 0, lx = -1, ly = -1;
  function laInclinare(e) {
    if (e.gamma === null || e.beta === null) return;
    var acum = performance.now();
    if (acum - ultimaInclinare < 66) return;
    ultimaInclinare = acum;
    // gamma: stânga-dreapta (−90…90), beta: față-spate (telefonul ținut în mână e pe la 45°)
    var x = Math.max(0, Math.min(100, 50 + e.gamma * 1.6));
    var y = Math.max(-20, Math.min(80, 20 + (e.beta - 45) * 1.2));
    if (Math.abs(x - lx) < 2 && Math.abs(y - ly) < 2) return; // mișcare prea mică: nu redesenăm
    lx = x; ly = y;
    html.style.setProperty('--lx-glob', x.toFixed(0) + '%');
    html.style.setProperty('--ly-glob', y.toFixed(0) + '%');
  }

  var pornit = { mouse: false, inclinare: false };
  function porneste() {
    var miscareOk = !faraMiscare.matches && !faraTransparenta.matches;
    var vreauMouse = miscareOk && mouse.matches;
    if (vreauMouse && !pornit.mouse) {
      window.addEventListener('pointermove', laMiscare, { passive: true });
      document.documentElement.addEventListener('mouseleave', laIesire);
      pornit.mouse = true;
    } else if (!vreauMouse && pornit.mouse) {
      window.removeEventListener('pointermove', laMiscare);
      document.documentElement.removeEventListener('mouseleave', laIesire);
      laIesire();
      pornit.mouse = false;
    }
    var poateInclina = 'DeviceOrientationEvent' in window && typeof DeviceOrientationEvent.requestPermission !== 'function';
    var vreauInclinare = miscareOk && !mouse.matches && poateInclina;
    if (vreauInclinare && !pornit.inclinare) {
      window.addEventListener('deviceorientation', laInclinare, { passive: true });
      pornit.inclinare = true;
    } else if (!vreauInclinare && pornit.inclinare) {
      window.removeEventListener('deviceorientation', laInclinare);
      html.style.removeProperty('--lx-glob');
      html.style.removeProperty('--ly-glob');
      pornit.inclinare = false;
    }
    refractie();
  }

  [faraMiscare, faraTransparenta, mouse].forEach(function (m) {
    if (m.addEventListener) m.addEventListener('change', porneste);
  });
  if (document.body) porneste();
  else document.addEventListener('DOMContentLoaded', porneste);
})();
