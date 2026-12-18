// intro.js: ecranul de încărcare (max. 3 s). Aspectul și animațiile sunt în css/home.css.
//
// Cum urmărește încărcarea reală: avem o listă de „sarcini” (fontul Nunito Sans în cele 3 greutăți folosite,
// logo-urile, evenimentul load al paginii). Fiecare sarcină terminată (sau eșuată: nu blocăm) urcă ținta
// cu o parte egală. Nivelul lichidului nu sare direct la țintă: o ajunge din urmă puțin câte puțin, la fiecare cadru,
// și nu are voie să termine mai repede de MIN (altfel ar clipi). Dacă ceva întârzie, după MAX_UMPLERE
// considerăm totul încărcat (pagina merge și cu fontul de rezervă). Plasa de siguranță: la 3 s intro-ul dispare oricum.
// Click, tap sau orice tastă: direct la pagină.
(function () {
  var html = document.documentElement;
  if (!html.classList.contains('cu-intro')) return; // scriptul din <head> a hotărât să nu ruleze

  // Timpii se socotesc de la deschiderea paginii (performance.now() pornește de la 0 la navigare),
  // ca toată animația să încapă în 3 s chiar dacă scriptul a pornit târziu.
  var MIN = 900;            // ms: umplerea durează cel puțin atât (de la pornirea scriptului)
  var DESCHIDERE = 900;     // ms: faza 2 (luciul, zborul logo-ului, benzile)
  var PLASA = 3000;         // ms de la deschiderea paginii: intro-ul dispare oricum
  var MAX_UMPLERE = PLASA - DESCHIDERE - 100; // ms de la deschiderea paginii: după atât, umplem până sus orice ar fi

  var zbor = document.querySelector('.intro-logo');
  var tinta = document.querySelector('.marca img');
  var nivel = document.querySelector('.lichid-nivel');
  var nr = document.querySelector('.intro-procent-nr');
  var procent = document.querySelector('.intro-procent');
  var start = performance.now();
  var gata = false, deschis = false;
  // Plasa de siguranță, armată prima: orice s-ar întâmpla mai jos, intro-ul se termină (mai e una în <head>)
  setTimeout(termina, Math.max(0, PLASA - start));

  // ---------- Sarcinile de încărcare ----------
  var total = 0, terminate = 0;
  function sarcina(promisiune) {
    total++;
    Promise.resolve(promisiune).then(numara, numara);
  }
  function numara() { terminate++; }

  if (document.fonts && document.fonts.load) {
    ['900', '700', '300'].forEach(function (g) { sarcina(document.fonts.load(g + ' 1em "Nunito Sans"', 'ăîșț')); });
  }
  Array.prototype.forEach.call(document.querySelectorAll('.marca img, .intro img'), function (img) {
    sarcina(img.decode ? img.decode() : null);
  });
  sarcina(new Promise(function (ok) {
    if (document.readyState === 'complete') ok();
    else window.addEventListener('load', ok, { once: true });
  }));

  // ---------- Zborul logo-ului: cât să se mute și să se micșoreze ca să ajungă peste logo-ul din colț ----------
  function masoara() {
    var a = zbor.getBoundingClientRect();
    var b = tinta.getBoundingClientRect();
    if (!a.width || !b.width) return; // logo-ul din colț încă nedesenat: rămâne zborul implicit (--s: 0.1)
    zbor.style.setProperty('--dx', (b.left - a.left) + 'px');
    zbor.style.setProperty('--dy', (b.top - a.top) + 'px');
    zbor.style.setProperty('--s', b.width / a.width);
  }

  // ---------- Umplerea, cadru cu cadru ----------
  var p = 0;            // nivelul afișat, 0…1
  var latimeAfisata = 0;
  var anterior = start;
  function cadru(acum) {
    if (deschis || gata) return;
    var t = acum - start;
    var dt = Math.min(100, Math.max(0, acum - anterior)); anterior = acum;
    var tintaP = total ? terminate / total : 1;
    if (acum >= MAX_UMPLERE) tintaP = 1;
    var plafon = Math.min(1, t / MIN);           // nu mai repede de MIN
    // ajunge ținta din urmă, lin; pasul depinde de timp, nu de câte cadre pe secundă are ecranul (60 sau 120 Hz)
    p += (Math.min(tintaP, plafon) - p) * (1 - Math.pow(0.86, dt / 16.7));
    if (tintaP >= 1 && plafon >= 1 && p > 0.985) p = 1;
    // nivelul: 100% = sub logo, 0% = plin (valul iese puțin peste, deci urcăm până la -8%)
    nivel.style.transform = 'translateY(' + ((1 - p) * 108 - 8).toFixed(2) + '%)';
    var n = Math.round(p * 100);
    if (nr.textContent !== String(n)) nr.textContent = n;
    // lățimea cifrelor crește odată cu umplerea, în trepte de 10% (lățirea continuă ar reface fontul la fiecare cadru)
    var latime = 75 + Math.floor(p * 5) * 10;
    if (latime !== latimeAfisata) { procent.style.fontStretch = latime + '%'; latimeAfisata = latime; }
    if (p >= 1) { deschide(); return; }
    requestAnimationFrame(cadru);
  }

  // ---------- Faza 2: luciul, zborul, benzile ----------
  function deschide() {
    if (deschis) return;
    deschis = true;
    masoara(); // fontul poate fi venit între timp: măsurăm din nou
    html.classList.add('intro-gata');
    setTimeout(termina, DESCHIDERE);
  }

  function termina() {
    if (gata) return;
    gata = true;
    try { sessionStorage.setItem('equi5-intro', '1'); } catch (e) { /* nimic */ }
    html.classList.remove('cu-intro', 'intro-gata'); // overlay-ul dispare, panourile sunt deja dedesubt
    window.removeEventListener('pointerdown', sare);
    window.removeEventListener('keydown', sare);
    // liniile din panouri se desenează acum (panels.js ascultă evenimentul)
    document.dispatchEvent(new CustomEvent('equi5:intro-gata'));
  }

  // Click, tap sau orice tastă: direct la final. Un tap care sare intro-ul nu are voie să deschidă și panoul
  // de dedesubt (click-ul vine după pointerdown, când stratul a dispărut deja): îl oprim pe acela.
  function sare(e) {
    if (gata) return;
    if (e.type === 'pointerdown') {
      var opreste = function (c) { c.preventDefault(); c.stopPropagation(); };
      window.addEventListener('click', opreste, { capture: true, once: true });
      setTimeout(function () { window.removeEventListener('click', opreste, true); }, 700);
    }
    termina();
  }
  window.addEventListener('pointerdown', sare);
  window.addEventListener('keydown', sare);

  masoara();
  requestAnimationFrame(cadru);
})();
