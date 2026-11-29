// viu.js: mișcarea comună pentru cele 3 jocuri (GSAP de pe CDN). Nu atinge logica jocurilor:
// doar ascultă ce ecrane apar și animă ce vede omul. Stilurile ajutătoare sunt în css/viu.css.
(function () {
  'use strict';
  var html = document.documentElement;

  // Fără GSAP (CDN căzut): pagina merge normal, doar fără mișcare
  if (!window.gsap) { html.classList.remove('viu-start'); return; }

  // Testele automate rulează fără animații; ?viu în adresă le pornește (pentru capturi)
  var cuViu = /[?&]viu(=|&|$)/.test(location.search);
  if (navigator.webdriver && !cuViu) { html.classList.remove('viu-start'); return; }

  var gsap = window.gsap;
  gsap.registerPlugin(window.ScrollTrigger, window.SplitText, window.Flip, window.CustomEase);
  // Easing-ul de bază din CLAUDE.md și un ease-out puternic pentru intrări
  window.CustomEase.create('equi', '0.77,0,0.175,1');
  window.CustomEase.create('iesire', '0.23,1,0.32,1');

  var joc = html.getAttribute('data-joc'); // bursa | familia | labirintul
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Ecranele mari și elementele mici care apar și dispar (prin atributul hidden)
  var ECRANE = '#ecran-intrebare, #ecran-scop, #ecran-luna, #ecran-final, #pas-lista, #pas-magazin, #pas-luna, #pas-final, ' +
    '#la-casa, #platit, #ecran-joc, #rezultat';
  var MICI = '#scop-altceva, #matei, #dupa-cont, #cont-ales, #estimare-rezultat, #masuratori-rest, #final-detalii, ' +
    '#pusculita-ales, #drum-facut, #multumim, #scop-multumim, #card-plin, #al-doilea, #magazin-inchis, #bloc-revin';
  // Ce intră în cascadă când apare un ecran
  var CASCADA = '.buton, .usa, .carte, [data-raspuns], [data-scop], .scop, .cum-se-joaca, .bloc, .categorie, ' +
    '.scop-bara, .stire, .rez-sectiune, .card-scop, .rez-cap';
  // Titluri care își schimbă textul din joc: pe ele nu folosim SplitText
  var TITLURI_VII = ['titlu-luna', 'titlu-saptamana', 'rez-nume'];

  var vizibil = function (el) { return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length); };
  var inViewport = function (el) {
    var r = el.getBoundingClientRect();
    return r.height > 0 && r.bottom > 0 && r.top < window.innerHeight;
  };

  // Textul inițial al fiecărui h1, ca să știm dacă e încă „static”
  var textInitial = new Map();
  $$('h1').forEach(function (h) { textInitial.set(h, h.textContent); });

  var mm = gsap.matchMedia();
  mm.add({
    miscare: '(prefers-reduced-motion: no-preference)',
    redus: '(prefers-reduced-motion: reduce)',
    mouse: '(hover: hover) and (pointer: fine)'
  }, function (ctx) {
    var c = ctx.conditions;
    var activ = new Map(); // ecran → timeline-ul lui de intrare

    // ---------- 2. Intrarea ecranelor ----------

    // Titlul: liniile urcă din spatele unei măști, apoi textul se lățește până la lățimea lui din CSS.
    // Lățimea finală o citim din CSS; pornim de la ~28 de puncte mai îngust.
    function titlu(h1, tl, la) {
      var final = parseFloat(getComputedStyle(h1).fontStretch) || 100;
      var ingust = Math.max(50, final - 28) + '%';
      var static_ = TITLURI_VII.indexOf(h1.id) < 0 && textInitial.get(h1) === h1.textContent;
      if (static_ && window.SplitText) {
        // Împărțim la lățimea finală (rupturile corecte), apoi îngustăm: textul doar crește, nu se rupe altfel
        var split = window.SplitText.create(h1, { type: 'lines', mask: 'lines', linesClass: 'viu-linie' });
        tl.fromTo(split.lines, { yPercent: 105 }, { yPercent: 0, duration: 0.7, ease: 'iesire', stagger: 0.08 }, la)
          .fromTo(h1, { fontStretch: ingust }, { fontStretch: final + '%', duration: 0.9, ease: 'equi',
            onComplete: function () { split.revert(); gsap.set(h1, { clearProps: 'fontStretch' }); } }, la);
        tl.eventCallback('onInterrupt', function () { split.revert(); });
      } else {
        // Titlu cu text care se schimbă: masca e un clip-path pe tot titlul
        tl.fromTo(h1, { clipPath: 'inset(0 0 100% 0)', y: 18, fontStretch: ingust },
          { clipPath: 'inset(0 0 0% 0)', y: 0, fontStretch: final + '%', duration: 0.8, ease: 'iesire',
            clearProps: 'clipPath,transform,fontStretch' }, la);
      }
    }

    // Butoanele și cardurile din viewport, max. 12, fără cele aflate deja în alt element din listă
    function deCascada(ecran) {
      var toate = $$(CASCADA, ecran).filter(function (el) { return vizibil(el) && inViewport(el); });
      return toate.filter(function (el) {
        return !toate.some(function (alt) { return alt !== el && alt.contains(el); });
      }).slice(0, 12);
    }

    // Ecranul apare doar prin opacitate (fără transform: pe telefon, coșul fix din Familia s-ar muta).
    // Folosim opacity, nu autoAlpha: autoAlpha ascunde cu visibility și ar scoate focusul pus de joc pe titlu.
    function intraEcran(ecran, intarziere) {
      opresteEcran(ecran);
      var tl = gsap.timeline({ delay: intarziere || 0, onComplete: function () { activ.delete(ecran); } });
      activ.set(ecran, tl);

      if (c.redus) {
        tl.fromTo(ecran, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'none', clearProps: 'opacity' });
        return;
      }
      tl.fromTo(ecran, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'none', clearProps: 'opacity' }, 0);
      var h1 = $$('h1', ecran).filter(vizibil)[0];
      if (h1) titlu(h1, tl, 0.05);
      var bucati = deCascada(ecran);
      if (bucati.length) {
        tl.fromTo(bucati, { opacity: 0, y: 16 }, {
          opacity: 1, y: 0, duration: 0.55, ease: 'iesire', stagger: 0.05,
          // la final scoatem transformul, ca :active de pe butoane să meargă iar
          clearProps: 'opacity,transform'
        }, 0.2);
      }
      ScrollTrigger_refresh();
    }

    // Când un ecran se ascunde: oprim ce rula pe el și curățăm stilurile puse de GSAP
    function opresteEcran(ecran) {
      var tl = activ.get(ecran);
      if (!tl) return;
      tl.progress(1).kill();
      activ.delete(ecran);
    }

    // Elementele mici: o alunecare scurtă de 8 px
    function intraMic(el) {
      if (c.redus) { gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.15, clearProps: 'opacity' }); return; }
      gsap.fromTo(el, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.3, ease: 'iesire', clearProps: 'opacity,transform' });
    }

    var observator = new MutationObserver(function (inregistrari) {
      var intra = [];
      inregistrari.forEach(function (r) {
        var el = r.target;
        var eraAscuns = r.oldValue !== null;
        if (el.hidden) { if (el.matches(ECRANE)) opresteEcran(el); return; }
        if (!eraAscuns || intra.indexOf(el) >= 0) return; // setat la fel ca înainte: nimic nou
        intra.push(el);
      });
      intra.forEach(function (el) {
        if (el.matches(MICI)) { intraMic(el); return; }
        // un ecran din interiorul altui ecran care apare acum: îl animă părintele
        if (intra.some(function (p) { return p !== el && p.contains(el); })) return;
        intraEcran(el);
      });
    });
    $$(ECRANE + ', ' + MICI).forEach(function (el) {
      observator.observe(el, { attributes: true, attributeFilter: ['hidden'], attributeOldValue: true });
    });

    // ---------- 7. Fundalul viu ----------
    var fundal = $('.fundal-viu');
    var linii = fundal ? $$('path', fundal) : [];
    var curatFundal = [];
    function deseneazaFundal(la) {
      if (!linii.length || c.redus) return;
      // fiecare linie are lungimea 1 (pathLength), deci dash 1 = linia întreagă
      linii.forEach(function (p) { p.setAttribute('pathLength', '1'); });
      gsap.fromTo(linii, { strokeDasharray: 1, strokeDashoffset: 1 },
        { strokeDashoffset: 0, duration: 1.6, ease: 'equi', stagger: { each: 0.025, from: 'center' }, delay: la });
    }
    if (linii.length && !c.redus) {
      gsap.set(linii, { strokeDasharray: 1, strokeDashoffset: 1 });
      // Parallax după cursor, max. 20 px, doar cu mouse
      if (c.mouse) {
        var mx = gsap.quickTo(fundal, 'x', { duration: 1.2, ease: 'power3' });
        var my = gsap.quickTo(fundal, 'y', { duration: 1.2, ease: 'power3' });
        var muta = function (e) {
          mx((e.clientX / window.innerWidth - 0.5) * -40);
          my((e.clientY / window.innerHeight - 0.5) * -40);
        };
        window.addEventListener('pointermove', muta, { passive: true });
        curatFundal.push(function () { window.removeEventListener('pointermove', muta); });
      }
      // La scroll, liniile se unduiesc: fiecare urcă sau coboară puțin, după poziția ei în fascicul
      if (window.ScrollTrigger) {
        gsap.to(linii, {
          y: function (i) { return Math.sin(i * 0.55) * 16; },
          ease: 'none',
          scrollTrigger: { start: 0, end: 'max', scrub: 1.2 }
        });
      }
    }

    // ---------- 1. Cortina de intrare ----------
    function cortina() {
      var nume = { bursa: 'Banking', familia: 'The Breadwinner', labirintul: 'The Maze' }[joc] || '';
      var el = document.createElement('div');
      el.className = 'cortina-viu';
      el.setAttribute('aria-hidden', 'true');
      var p = document.createElement('p');
      p.textContent = nume;
      el.appendChild(p);
      document.body.appendChild(el);
      html.classList.remove('viu-start'); // cortina adevărată a luat locul celei din CSS

      // Rândurile le stabilim la lățimea finală (125%), ca un cuvânt să nu sară pe rândul următor în timpul lățirii
      p.style.fontStretch = '125%';
      var split = window.SplitText.create(p, { type: 'lines,words,chars', wordsClass: 'viu-cuvant', charsClass: 'viu-litera' });
      var tl = gsap.timeline({
        onComplete: function () { split.revert(); el.remove(); sari(); }
      });
      // Numele jocului: literele apar și se lățesc de la 50% la 125%, una după alta
      tl.fromTo(split.chars, { opacity: 0, fontStretch: '50%' },
        { opacity: 1, fontStretch: '125%', duration: 0.55, ease: 'equi', stagger: { each: 0.025 } }, 0)
        // Cortina se ridică; marginea de jos rămâne curbată (elipsa)
        .to(el, { clipPath: 'ellipse(150% 0% at 50% 0%)', duration: 0.5, ease: 'equi' }, 0.62)
        .to(p, { yPercent: -40, opacity: 0, duration: 0.35, ease: 'equi' }, 0.62);

      // Un click, un tap sau o tastă: cortina dispare pe loc
      function sari() {
        window.removeEventListener('pointerdown', sari, true);
        window.removeEventListener('keydown', sari, true);
        if (tl.progress() < 1) tl.progress(1);
      }
      window.addEventListener('pointerdown', sari, true);
      window.addEventListener('keydown', sari, true);
      return tl;
    }

    // ---------- Pornirea ----------
    var primele = $$(ECRANE).filter(function (e) { return !e.hidden && !$$(ECRANE).some(function (p) { return p !== e && !p.hidden && p.contains(e); }); });
    if (html.classList.contains('viu-start') && !c.redus && window.SplitText) {
      var tl = cortina();
      // Ecranul de dedesubt începe să intre cât se ridică cortina
      primele.forEach(function (e) { gsap.set(e, { opacity: 0 }); });
      tl.call(function () { primele.forEach(function (e) { intraEcran(e); }); }, null, 0.72);
      deseneazaFundal(0.7);
    } else {
      html.classList.remove('viu-start');
      primele.forEach(function (e) { intraEcran(e); });
      deseneazaFundal(0);
    }

    return function () {
      observator.disconnect();
      curatFundal.forEach(function (f) { f(); });
      activ.forEach(function (tl) { tl.progress(1).kill(); });
    };
  });

  // ScrollTrigger își recalculează pozițiile după ce se schimbă înălțimea paginii
  var reimprospatare = null;
  function ScrollTrigger_refresh() {
    if (!window.ScrollTrigger) return;
    clearTimeout(reimprospatare);
    reimprospatare = setTimeout(function () { window.ScrollTrigger.refresh(); }, 120);
  }
})();
