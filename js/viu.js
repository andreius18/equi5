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
  html.classList.add('viu-activ'); // mișcarea e pornită (în css/viu.css, unele animații CSS pornesc doar cu ea)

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
          clearProps: 'opacity,transform,translate'
        }, 0.2);
      }
      sectiuniPeRand(ecran);
      ScrollTrigger_refresh();
    }

    // Când un ecran se ascunde: oprim ce rula pe el și curățăm stilurile puse de GSAP
    function opresteEcran(ecran) {
      opresteSectiuni(ecran);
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

    // Toate ascultătorii de mai jos se scot dintr-o dată când se schimbă setările (de ex. „fără mișcare”)
    var ac = new AbortController();
    var cuSemnal = function (extra) { return Object.assign({ signal: ac.signal }, extra || {}); };
    var observatori = [];
    function observa(el, optiuni, f) {
      if (!el) return;
      var o = new MutationObserver(f);
      o.observe(el, optiuni);
      observatori.push(o);
    }
    // Un element e într-un ecran care tocmai intră? Atunci cascada ecranului îl animă deja.
    function inIntrare(el) {
      var da = false;
      activ.forEach(function (tl, ecran) { if (ecran.contains(el)) da = true; });
      return da;
    }
    // Elementele decorative stau direct în <body>, fixe, ascunse pentru cititoarele de ecran
    function decor(clasa) {
      var el = document.createElement('span');
      el.className = clasa;
      el.setAttribute('aria-hidden', 'true');
      document.body.appendChild(el);
      return el;
    }

    // ---------- 3. BREAKING și Zona de risc ----------
    // Banda de gravură: linii fine, ca pe bancnote, care trec o dată peste ecran
    var gravura = null;
    function bandaGravura() {
      if (gravura) return gravura;
      gravura = decor('viu-gravura');
      var NS = 'http://www.w3.org/2000/svg';
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 200 1000');
      svg.setAttribute('preserveAspectRatio', 'none');
      for (var i = 0; i < 26; i++) {
        var d = 'M' + (20 + i * 6) + ' 0';
        for (var y = 0; y <= 1000; y += 50) d += ' L' + (20 + i * 6 + Math.sin(y / 90 + i * 0.4) * 14).toFixed(1) + ' ' + y;
        var p = document.createElementNS(NS, 'path');
        p.setAttribute('d', d);
        svg.appendChild(p);
      }
      gravura.appendChild(svg);
      return gravura;
    }
    function intraBreaking(el) {
      var eticheta = $('.eticheta', el);
      var rest = $$('.breaking-interior > :not(.eticheta)', el);
      if (c.redus) { gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.2, clearProps: 'opacity' }); return; }
      var g = bandaGravura();
      var tl = gsap.timeline();
      // Ștergere orizontală: ecranul se descoperă de la stânga la dreapta
      tl.fromTo(el, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.55, ease: 'equi', clearProps: 'clipPath' }, 0)
        .fromTo(g, { xPercent: -100, autoAlpha: 1 }, { xPercent: 260, duration: 0.9, ease: 'power2.inOut' }, 0.05)
        .set(g, { autoAlpha: 0 })
        // Eticheta se lățește și tremură scurt
        .fromTo(eticheta, { fontStretch: '70%', opacity: 0 }, { fontStretch: '125%', opacity: 1, duration: 0.5, ease: 'iesire', clearProps: 'fontStretch,opacity' }, 0.3)
        .to(eticheta, { keyframes: { x: [0, -4, 4, -3, 3, -1, 0] }, duration: 0.32, ease: 'none', clearProps: 'transform' }, 0.38)
        .fromTo(rest, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: 'iesire', stagger: 0.07, clearProps: 'opacity,transform,translate' }, 0.4);
    }
    $$('#breaking, #avertizare').forEach(function (el) {
      observa(el, { attributes: true, attributeFilter: ['hidden'], attributeOldValue: true }, function (r) {
        if (!el.hidden && r.some(function (x) { return x.oldValue !== null; })) intraBreaking(el);
      });
    });

    // ---------- 4. Cifre vii ----------
    // „1.234,50 lei” → 1234.5 (primul număr din text; minusul contează)
    var NUMAR = /\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/g;
    function citeste(t) {
      var m = String(t).match(/[−-]?\s*(\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?)/);
      if (!m) return NaN;
      var n = parseFloat(m[1].replace(/\./g, '').replace(',', '.'));
      return /[−-]/.test(m[0]) ? -n : n;
    }
    // Scrie numărul ca în joc: puncte la mii, virgulă la zecimale
    function scrie(n, zecimale) {
      var p = Math.abs(n).toFixed(zecimale).split('.');
      return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (p[1] ? ',' + p[1] : '');
    }

    // Copia decorativă stă fix peste element; o mutăm cu el dacă pagina se derulează între timp
    function lipesteDeasupra(copie, el) {
      var pune = function () {
        var r = el.getBoundingClientRect();
        copie.style.left = r.left + 'px'; copie.style.top = r.top + 'px';
        copie.style.width = r.width + 'px'; copie.style.height = r.height + 'px';
      };
      pune();
      gsap.ticker.add(pune);
      return function () { gsap.ticker.remove(pune); };
    }
    function copiazaFontul(din, spre) {
      var cs = getComputedStyle(din);
      ['fontFamily', 'fontSize', 'fontWeight', 'fontStretch', 'fontVariantNumeric', 'letterSpacing', 'lineHeight', 'color', 'textAlign']
        .forEach(function (k) { spre.style[k] = cs[k]; });
      return cs;
    }

    // Odometrul: cifrele schimbate se rostogolesc, pe o copie; cifra reală e ascunsă doar cât durează
    var oprireOdometru = new Map();
    function rostogoleste(dd, vechi, nou) {
      if (oprireOdometru.has(dd)) oprireOdometru.get(dd)();
      var copie = decor('viu-odometru');
      var cs = copiazaFontul(dd, copie);
      var lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
      var creste = citeste(nou) >= citeste(vechi);
      var coloane = [];
      var dif = vechi.length - nou.length;
      for (var i = 0; i < nou.length; i++) {
        var c1 = nou[i], c0 = vechi[i + dif];
        var s = document.createElement('span');
        if (c0 === c1 || !/\d/.test(c1) || !/\d/.test(c0 || '')) { s.textContent = c1; copie.appendChild(s); continue; }
        // șirul de cifre prin care trece coloana: 3 → 4 → 5 → 6 (sau invers)
        var sir = [+c0];
        while (sir[sir.length - 1] !== +c1) sir.push((sir[sir.length - 1] + (creste ? 1 : 9)) % 10);
        if (!creste) sir.reverse();
        s.className = 'viu-coloana';
        s.style.height = lh + 'px';
        var interior = document.createElement('span');
        sir.forEach(function (cifra) { var r = document.createElement('span'); r.textContent = cifra; interior.appendChild(r); });
        s.appendChild(interior);
        copie.appendChild(s);
        coloane.push({ el: interior, pasi: sir.length - 1 });
      }
      var dezlipeste = lipesteDeasupra(copie, dd);
      dd.classList.add('viu-sub-copie');
      var tl = gsap.timeline({ onComplete: gata });
      coloane.forEach(function (col, k) {
        var sus = -col.pasi * lh;
        tl.fromTo(col.el, { y: creste ? 0 : sus }, { y: creste ? sus : 0, duration: 0.45 + col.pasi * 0.02, ease: 'iesire' }, (coloane.length - 1 - k) * 0.03);
      });
      function gata() {
        tl.kill(); dezlipeste(); copie.remove();
        dd.classList.remove('viu-sub-copie');
        oprireOdometru.delete(dd);
      }
      oprireOdometru.set(dd, gata);
    }

    // Eticheta „+120” / „−45”: apare sub antet, în dreptul sumei, și dispare
    var deltaVeche = new Map();
    function arataDelta(dd, dif) {
      if (deltaVeche.has(dd)) deltaVeche.get(dd).remove();
      var el = decor('viu-delta');
      var zec = Math.round(dif) === dif ? 0 : 2;
      el.textContent = (dif > 0 ? '+' : '−') + scrie(dif, zec);
      el.classList.add(dif > 0 ? 'urca' : 'scade'); // culoarea: verde la urcare, roșu la scădere
      deltaVeche.set(dd, el);
      var r = dd.getBoundingClientRect();
      var antet = dd.closest('.antet');
      var jos = antet ? antet.getBoundingClientRect().bottom : r.bottom;
      el.style.top = (jos + 6) + 'px';
      el.style.left = Math.max(8, r.right - el.offsetWidth) + 'px';
      gsap.timeline({ onComplete: function () { el.remove(); if (deltaVeche.get(dd) === el) deltaVeche.delete(dd); } })
        .fromTo(el, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.25, ease: 'iesire' })
        .to(el, { opacity: 0, y: 10, duration: 0.45, ease: 'power1.in' }, 0.9);
    }

    if (!c.redus) {
      $$('.sume-antet dd').forEach(function (dd) {
        var vechi = dd.textContent;
        observa(dd, { childList: true, characterData: true, subtree: true }, function () {
          var nou = dd.textContent;
          if (nou === vechi) return;
          var v = vechi;
          vechi = nou;
          if (!vizibil(dd) || !/\d/.test(v) || !/\d/.test(nou)) return;
          rostogoleste(dd, v, nou);
          var dif = Math.round((citeste(nou) - citeste(v)) * 100) / 100;
          if (/lei/.test(nou) && dif && isFinite(dif)) arataDelta(dd, dif);
        });
      });
    }

    // Pe ecranele finale, cifrele mari numără de la 0, pe o copie a textului
    function numara(el) {
      if (c.redus || !el || !vizibil(el) || !NUMAR.test(el.textContent)) return;
      NUMAR.lastIndex = 0;
      var copie = el.cloneNode(true);
      copie.removeAttribute('id');
      $$('[id]', copie).forEach(function (x) { x.removeAttribute('id'); });
      copie.setAttribute('aria-hidden', 'true');
      copie.classList.add('viu-numarator');
      copiazaFontul(el, copie);
      document.body.appendChild(copie);
      var dezlipeste = lipesteDeasupra(copie, el);
      // Fiecare număr devine un <span> cu lățimea fixă a valorii finale, ca textul să nu se miște
      var numere = [];
      var noduri = [];
      var w = document.createTreeWalker(copie, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) noduri.push(w.currentNode);
      noduri.forEach(function (nod) {
        var t = nod.nodeValue, frag = document.createDocumentFragment(), ultim = 0;
        t.replace(NUMAR, function (m, poz) {
          frag.appendChild(document.createTextNode(t.slice(ultim, poz)));
          var s = document.createElement('span');
          s.className = 'viu-numar';
          s.textContent = m;
          frag.appendChild(s);
          var zec = (m.split(',')[1] || '').length;
          numere.push({ el: s, final: parseFloat(m.replace(/\./g, '').replace(',', '.')), zec: zec, cuPuncte: m.indexOf('.') >= 0 });
          ultim = poz + m.length;
          return m;
        });
        frag.appendChild(document.createTextNode(t.slice(ultim)));
        nod.parentNode.replaceChild(frag, nod);
      });
      numere.forEach(function (n) { n.el.style.width = n.el.getBoundingClientRect().width + 'px'; });
      el.classList.add('viu-sub-copie');
      var stare = { p: 0 };
      gsap.to(stare, {
        p: 1, duration: 1.2, ease: 'iesire',
        onUpdate: function () {
          numere.forEach(function (n) {
            var v = n.final * stare.p;
            var t = scrie(v, n.zec);
            n.el.textContent = n.cuPuncte ? t : t.replace(/\./g, '');
          });
        },
        onComplete: function () { dezlipeste(); copie.remove(); el.classList.remove('viu-sub-copie'); }
      });
    }

    // ---------- 5. Conținut nou în același ecran ----------
    function cascada(elemente, intarziere) {
      var lista = elemente.filter(function (e) { return vizibil(e) && inViewport(e); }).slice(0, 12);
      if (!lista.length) return;
      gsap.fromTo(lista, { opacity: 0, y: 12 }, {
        opacity: 1, y: 0, duration: 0.45, ease: 'iesire', stagger: 0.05, delay: intarziere || 0,
        clearProps: 'opacity,transform,translate'
      });
    }
    if (!c.redus) {
      // Doar containerele redesenate o dată pe tură (lună sau săptămână)
      $$('#stiri, #carti, #carti-luna, #final-la-tine, #fapte-luna').forEach(function (el) {
        observa(el, { childList: true }, function () {
          if (inIntrare(el) || !vizibil(el)) return;
          cascada(Array.prototype.slice.call(el.children));
          // FLASH: eticheta se lățește ușor (varianta calmă a BREAKING-ului); Știre: doar cascada
          $$('.stire.nivel-flash .eticheta', el).forEach(function (e) {
            gsap.fromTo(e, { fontStretch: '80%' }, { fontStretch: '125%', duration: 0.6, ease: 'iesire', delay: 0.15, clearProps: 'fontStretch' });
          });
        });
      });

      // Labirintul: cartea cu întrebarea se întoarce, apoi ușile intră una câte una
      var carte = $('#carte');
      observa(carte, { childList: true }, function () {
        var f = carte.firstElementChild;
        if (!f || inIntrare(carte)) return;
        if (f.classList.contains('intrebare')) {
          gsap.timeline()
            .fromTo(f, { rotateX: -75, opacity: 0, transformPerspective: 1100, transformOrigin: '50% 0%' },
              { rotateX: 0, opacity: 1, duration: 0.6, ease: 'iesire', clearProps: 'transform,opacity' }, 0)
            .fromTo($$('.usa', f), { opacity: 0, y: 14 },
              { opacity: 1, y: 0, duration: 0.4, ease: 'iesire', stagger: 0.07, clearProps: 'opacity,transform,translate' }, 0.18);
        } else {
          cascada(Array.prototype.slice.call(f.children));
        }
      });
    }

    // Numărătorile de pe finaluri: pornesc când apare ecranul sau blocul lor
    var NUMARATORI = { 'ecran-final': '#final-scop, #final-comparatie', 'final-detalii': '#bon-luna', 'card-plin': '#card-cand', 'estimare-rezultat': '#estimare-rezultat' };
    Object.keys(NUMARATORI).forEach(function (id) {
      var el = document.getElementById(id);
      observa(el, { attributes: true, attributeFilter: ['hidden'], attributeOldValue: true }, function (r) {
        if (el.hidden || !r.some(function (x) { return x.oldValue !== null; })) return;
        // după ce s-a umplut textul și a început intrarea
        gsap.delayedCall(0.15, function () { $$(NUMARATORI[id]).forEach(numara); });
      });
    });

    // ---------- 6. Butoane și interacțiuni ----------
    if (!c.redus) {
      // Ecoul la apăsare (doar cu degetul sau mouse-ul; tastatura nu primește animație)
      document.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        var b = e.target.closest && e.target.closest('.buton, .usa, .cant-buton');
        if (!b || b.disabled) return;
        var r = b.getBoundingClientRect();
        var cadru = decor('viu-ecou');
        cadru.style.left = r.left + 'px'; cadru.style.top = r.top + 'px';
        cadru.style.width = r.width + 'px'; cadru.style.height = r.height + 'px';
        cadru.style.borderRadius = getComputedStyle(b).borderRadius; // ecoul urmează colțurile rotunjite ale butonului
        var cerc = document.createElement('span');
        var d = Math.hypot(r.width, r.height) * 2;
        cerc.style.width = cerc.style.height = d + 'px';
        cerc.style.left = (e.clientX - r.left - d / 2) + 'px';
        cerc.style.top = (e.clientY - r.top - d / 2) + 'px';
        cerc.style.background = getComputedStyle(b).color;
        cadru.appendChild(cerc);
        gsap.fromTo(cerc, { scale: 0.04, opacity: 0.28 }, { scale: 1, opacity: 0, duration: 0.6, ease: 'iesire', onComplete: function () { cadru.remove(); } });
      }, cuSemnal({ passive: true }));

      // Familia: cifra din dreptul produsului „sare” la + și −
      var ultimaApasare = { grup: null, t: 0 };
      document.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('.cant-buton');
        if (b) { ultimaApasare.grup = b.closest('.pas-cant'); ultimaApasare.t = performance.now(); }
      }, cuSemnal({ capture: true }));
      $$('#pas-lista, #pas-magazin').forEach(function (zona) {
        observa(zona, { childList: true, subtree: true, characterData: true }, function (r) {
          if (performance.now() - ultimaApasare.t > 400 || !ultimaApasare.grup) return;
          var gasit = r.some(function (x) { var t = x.target.nodeType === 3 ? x.target.parentNode : x.target; return t && t.matches && t.matches('output.cant'); });
          var out = ultimaApasare.grup.querySelector('output.cant');
          if (!gasit || !out) return;
          ultimaApasare.grup = null;
          gsap.fromTo(out, { scale: 1.35 }, { scale: 1, duration: 0.3, ease: 'iesire', clearProps: 'transform' });
        });
      });

      // Labirintul: ușa aleasă face un mic „stamp”
      observa($('#carte'), { attributes: true, attributeFilter: ['class'], subtree: true, attributeOldValue: true }, function (r) {
        r.forEach(function (x) {
          var u = x.target;
          if (!u.classList.contains('usa') || !u.classList.contains('aleasa') || /\baleasa\b/.test(x.oldValue || '')) return;
          gsap.fromTo(u, { scale: 0.94, rotate: -1.2 }, { scale: 1, rotate: 0, duration: 0.45, ease: 'back.out(2.5)', clearProps: 'transform' });
        });
      });
    }

    // Efectul magnetic pe butoanele pline și pe uși: proprietatea CSS „translate” (prin --mx, --my),
    // ca să nu se bată cu transform-ul de la :active. Doar cu mouse.
    if (c.mouse && c.miscare) {
      html.classList.add('viu-magnet');
      var magnet = null;
      var elibereaza = function (el) { gsap.to(el, { '--mx': '0px', '--my': '0px', duration: 0.5, ease: 'iesire', overwrite: 'auto' }); };
      document.addEventListener('pointermove', function (e) {
        var el = e.target.closest && e.target.closest('.buton-plin, .usa');
        if (el && el.closest('.breaking')) el = null;
        if (el !== magnet) { if (magnet) elibereaza(magnet); magnet = el; }
        if (!el || el.disabled) return;
        var r = el.getBoundingClientRect();
        var dx = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width / 2)));
        var dy = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / (r.height / 2)));
        gsap.to(el, { '--mx': dx * 8 + 'px', '--my': dy * 5 + 'px', duration: 0.35, ease: 'iesire', overwrite: 'auto' });
      }, cuSemnal({ passive: true }));
      document.documentElement.addEventListener('pointerleave', function () { if (magnet) { elibereaza(magnet); magnet = null; } }, cuSemnal());
    }

    // ---------- 8. Scroll ----------
    var ST = window.ScrollTrigger;
    var lenis = null;
    // Lenis (scroll fin) doar cu mouse; pe telefon rămâne scroll-ul nativ
    if (c.mouse && c.miscare && window.Lenis && ST) {
      lenis = new window.Lenis({ autoRaf: false, lerp: 0.12 });
      lenis.on('scroll', ST.update);
      var pasLenis = function (t) { lenis.raf(t * 1000); };
      gsap.ticker.add(pasLenis);
      gsap.ticker.lagSmoothing(0);
      // Ce are scroll propriu nu trece prin Lenis (și roata merge acolo chiar când Lenis e oprit)
      $$('.cos-foaie, #cos-continut, .tabel-loc, .carte-loc').forEach(function (el) { el.setAttribute('data-lenis-prevent', ''); });
      // Lenis se oprește cât e deschis un strat peste pagină, și în faza de joc din Labirint (fără scroll)
      var potrivesteLenis = function () {
        var b = document.body.classList;
        var oprit = b.contains('cos-deschis') || b.contains('faza-joc') ||
          $$('#breaking, #avertizare').some(function (e) { return !e.hidden; }) ||
          !!$('dialog.inapoi-dialog[open]');
        if (oprit) lenis.stop(); else lenis.start();
      };
      potrivesteLenis();
      observa(document.body, { attributes: true, attributeFilter: ['class'] }, potrivesteLenis);
      observa(document.body, { attributes: true, attributeFilter: ['open'], subtree: true }, potrivesteLenis);
      $$('#breaking, #avertizare').forEach(function (e) { observa(e, { attributes: true, attributeFilter: ['hidden'] }, potrivesteLenis); });
      curatFundal.push(function () { gsap.ticker.remove(pasLenis); lenis.destroy(); lenis = null; });
    }

    if (ST && !c.redus) {
      // Bara de progres de 2 px, sus
      var bara = decor('viu-progres');
      gsap.set(bara, { scaleX: 0 });
      // tot aici: antetul se strânge ușor după primii 80 px
      ST.create({ start: 0, end: 'max', onUpdate: function (s) {
        gsap.set(bara, { scaleX: s.progress });
        html.classList.toggle('viu-strans', s.scroll() > 80);
      } });
      curatFundal.push(function () { bara.remove(); html.classList.remove('viu-strans'); });


      // Titlurile h2 se lățesc când intră în ecran (doar cele care au deja font-stretch peste 100%)
      $$('h2').filter(function (h) {
        return !h.closest('#carte, .breaking, .cos') && (parseFloat(getComputedStyle(h).fontStretch) || 100) > 100;
      }).forEach(function (h) {
        var final = parseFloat(getComputedStyle(h).fontStretch) || 100;
        gsap.fromTo(h, { fontStretch: Math.max(50, final - 22) + '%' }, {
          fontStretch: final + '%', ease: 'none',
          scrollTrigger: { trigger: h, start: 'top 98%', end: 'top 72%', scrub: 0.6 }
        });
      });
    }

    // Pe ecranele finale, secțiunile de sub ecran intră pe rând, când ajungi la ele
    var sectiuniFinale = new Map();
    function sectiuniPeRand(ecran) {
      if (!ST || c.redus || !/^(ecran-final|pas-final|rezultat)$/.test(ecran.id)) return;
      var lista = $$(':scope > section, :scope > .bloc, :scope > .actiuni, :scope > div', ecran)
        .filter(function (e) { return vizibil(e) && e.getBoundingClientRect().top > window.innerHeight; });
      var declansatori = lista.map(function (e) {
        gsap.set(e, { opacity: 0, y: 28 });
        return ST.create({
          trigger: e, start: 'top 90%', once: true,
          onEnter: function () { gsap.to(e, { opacity: 1, y: 0, duration: 0.7, ease: 'iesire', clearProps: 'opacity,transform,translate' }); }
        });
      });
      sectiuniFinale.set(ecran, { lista: lista, declansatori: declansatori });
    }
    function opresteSectiuni(ecran) {
      var s = sectiuniFinale.get(ecran);
      if (!s) return;
      s.declansatori.forEach(function (t) { t.kill(); });
      gsap.set(s.lista, { clearProps: 'opacity,transform,translate' });
      sectiuniFinale.delete(ecran);
    }

    // ---------- 9. Cursorul (doar cu mouse) ----------
    if (c.mouse && c.miscare) {
      var inel = decor('viu-cursor');
      var bara2 = decor('viu-cursor-bara');
      var cx = [gsap.quickTo(inel, 'x', { duration: 0.35, ease: 'power3' }), gsap.quickTo(bara2, 'x', { duration: 0.2, ease: 'power3' })];
      var cy = [gsap.quickTo(inel, 'y', { duration: 0.35, ease: 'power3' }), gsap.quickTo(bara2, 'y', { duration: 0.2, ease: 'power3' })];
      var stareCursor = '';
      document.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        cx[0](e.clientX); cy[0](e.clientY); cx[1](e.clientX); cy[1](e.clientY);
        var t = e.target;
        var nou = t.closest && t.closest('input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea') ? 'text'
          : t.closest && t.closest('a, button, summary, label, select, [role=button], [role=radio]') ? 'buton' : 'liber';
        if (nou !== stareCursor) {
          stareCursor = nou;
          html.classList.toggle('viu-cursor-text', nou === 'text');
          html.classList.toggle('viu-cursor-buton', nou === 'buton');
        }
        html.classList.add('viu-cursor-pe');
      }, cuSemnal({ passive: true }));
      document.documentElement.addEventListener('pointerleave', function () { html.classList.remove('viu-cursor-pe'); }, cuSemnal());
      curatFundal.push(function () { inel.remove(); bara2.remove(); html.classList.remove('viu-cursor-pe', 'viu-cursor-text', 'viu-cursor-buton'); });
    }

    // ---------- 10. Momente de reușită ----------
    var CULORI = {
      // paleta 2A, în hex pentru canvas (canvas-confetti nu citește oklch): accentul jocului, tenta lui,
      // cerneala și lumina caldă (css/base.css + css/tokens-jocuri.css). Dacă schimbi paleta, schimbă și aici.
      bursa: ['#24577E', '#A1C2DF', '#162330', '#F5E2C4'],
      familia: ['#7A3D46', '#DFB0B4', '#162330', '#F5E2C4'],
      labirintul: ['#56487C', '#C0B7DE', '#162330', '#F5E2C4']
    }[joc];
    var tragere = null;
    function confetti() {
      if (c.redus || !window.confetti) return;
      if (!tragere) {
        // pânza noastră, decorativă, ca să o putem ascunde de cititoarele de ecran
        var panza = document.createElement('canvas');
        panza.className = 'viu-confetti';
        panza.setAttribute('aria-hidden', 'true');
        document.body.appendChild(panza);
        tragere = window.confetti.create(panza, { resize: true, useWorker: true });
      }
      var baza = { particleCount: 70, spread: 62, startVelocity: 48, ticks: 240, gravity: 1.1, scalar: 0.9, shapes: ['square'], colors: CULORI };
      tragere(Object.assign({ angle: 60, origin: { x: 0, y: 0.9 } }, baza));
      tragere(Object.assign({ angle: 120, origin: { x: 1, y: 0.9 } }, baza));
    }
    var sarbatorit = {};
    function oData(cheie) { if (sarbatorit[cheie]) return; sarbatorit[cheie] = true; confetti(); }
    // Banking: bara scopului ajunge la 100% (doar când urcă la 100, nu dacă era deja acolo)
    var textScop = $('#scop-text');
    if (textScop) {
      var procent = function () { var m = textScop.textContent.match(/(\d+)%/); return m ? +m[1] : null; };
      var inainte = procent();
      observa(textScop, { childList: true, characterData: true, subtree: true }, function () {
        var acum = procent();
        if (inainte !== null && inainte < 100 && acum >= 100 && vizibil(textScop)) oData('scop');
        inainte = acum;
      });
    }
    // Labirintul: ecranul de rezultat; Familia: ai pus ceva în pușculiță
    observa($('#rezultat'), { attributes: true, attributeFilter: ['hidden'] }, function () {
      if ($('#rezultat').hidden) sarbatorit.rezultat = false; // joc nou, moment nou
      else gsap.delayedCall(0.6, function () { oData('rezultat'); });
    });
    observa($('#pusculita-ales'), { attributes: true, attributeFilter: ['hidden'] }, function () {
      var el = $('#pusculita-ales');
      if (!el.hidden && citeste(el.textContent) > 0) oData('pusculita');
    });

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
      // Lățimea urcă în trepte de 5%: fontul nu mai e recalculat la fiecare cadru (pe telefon: de la ~43 la ~53 fps)
      tl.fromTo(split.chars, { opacity: 0, '--latime': 50 }, {
        opacity: 1, '--latime': 125, duration: 0.55, ease: 'equi', stagger: { each: 0.025 },
        onUpdate: function () {
          this.targets().forEach(function (e) {
            var v = Math.round(parseFloat(e.style.getPropertyValue('--latime')) / 5) * 5 + '%';
            if (e.style.fontStretch !== v) e.style.fontStretch = v;
          });
        }
      }, 0)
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
      // Venim din caruselul paginii principale (3D, js/carusel.js): trecerea de acolo s-a încheiat chiar în culoarea
      // cortinei, deci cortina continuă mișcarea; o grăbim puțin, ca drumul până în joc să nu fie lung
      try {
        var din = String(sessionStorage.getItem('equi5-din-carusel') || '').split(':');
        sessionStorage.removeItem('equi5-din-carusel');
        if (din[0] === joc && Date.now() - Number(din[1]) < 8000) tl.timeScale(1.35);
      } catch (e) { /* mod privat */ }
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
      observatori.forEach(function (o) { o.disconnect(); });
      ac.abort();
      html.classList.remove('viu-magnet');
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
