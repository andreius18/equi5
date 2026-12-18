// intro-plan.js: hotărăște dacă pagina principală are intro (logo-ul din sticlă 3D) și cât durează fiecare parte.
// Se încarcă în <head>, înainte de prima afișare, ca pagina să nu „clipească” (vezi index.html).
// Partea fără DOM (alege, calendar) e testată cu `node --test` (js/teste/intro-plan.test.js);
// areWebGL, vazut și marcheazaVazut au nevoie de browser.
//
// Modurile:
//  - „lung”: prima vizită din sesiune; logo-ul apare rotindu-se, stă cât se încarcă pagina, apoi pleacă în colț;
//  - „scurt”: a doua vizită în aceeași sesiune (de exemplu un link spre pagina principală);
//  - „revenire” (3D): venim din joc cu „Înapoi” (js/inapoi.js lasă jocul în sessionStorage, cheia REVENIRE):
//    fără logo, direct caruselul, cu jocul din care vii în față și trecerea inversă (js/carusel.js);
//  - „fara”: fără WebGL (sau doar pe procesor), cu „reduce motion”, cu „reduce transparency” (logo-ul e sticlă),
//    deschisă din fișier (file://, dublu-click) sau în testele automate. Motivul: motiv(), în data-intro-motiv. (navigator.webdriver, fără ?viu în adresă).
// Limita totală se socotește de la începutul încărcării paginii: 4 s pentru „lung”, 1,8 s pentru „scurt”.
var IntroPlan = (function () {
  'use strict';

  var CHEIE = 'equi5-intro-vazut';   // sessionStorage: se șterge singur când închizi tab-ul
  var REVENIRE = 'equi5-revenire';   // sessionStorage: din ce joc tocmai ai ieșit (îl citește și îl șterge <head>-ul paginii)
  var JOCURI = ['bursa', 'familia', 'labirintul'];

  var DURATE = {
    lung:  { limita: 4000, intrare: 1300, intrareMin: 500, asteptareMin: 300, iesire: 1000 },
    // scurt: zborul în colț e 0,55 s (era 0,7 s până în 3D), ca pe un telefon lent intro-ul să mai încapă (pornire ≤ 750 ms)
    scurt: { limita: 1800, intrare: 450,  intrareMin: 250, asteptareMin: 0,   iesire: 550 }
  };
  // Rezerva: cadrele întârziate și așteptările adună câteva zeci de ms; calendarul lasă loc pentru ele.
  // Peste limită nu se trece oricum: js/intro-sticla.js închide intro-ul la limită, cu un ceas de siguranță.
  var REZERVA = 250;
  var IESIRE_RAPIDA = 450;   // când omul sare intro-ul (click, tastă, scroll)

  // De ce pagina NU are intro (sau null dacă îl are). Se scrie în data-intro-motiv, ca să se poată verifica pe orice PC:
  // în consolă, document.documentElement.dataset arată modul și motivul.
  function motiv(o) {
    if (o.fisier) return 'fisier-local';        // deschisă cu dublu-click (file://): browserul blochează modulele ES
    if (o.miscareRedusa) return 'reduce-motion'; // și „Efecte de animație” oprite în Windows dau asta
    if (o.transparentaRedusa) return 'reduce-transparency';
    if (o.webdriver && !o.viu) return 'test-automat';
    if (!o.webgl) return o.webglSoftware ? 'webgl-software' : 'fara-webgl';
    return null;
  }

  function alege(o) {
    if (motiv(o)) return 'fara';
    if (o.revenire) return 'revenire';
    return o.vazut ? 'scurt' : 'lung';
  }

  // Din ce joc vii? Citește o singură dată (apoi șterge), ca o reîncărcare a paginii să arate iar intro-ul obișnuit.
  function revenire() {
    try {
      var j = sessionStorage.getItem(REVENIRE);
      sessionStorage.removeItem(REVENIRE);
      return JOCURI.indexOf(j) >= 0 ? j : null;
    } catch (e) { return null; }
  }

  // t0: câte ms au trecut de la începutul încărcării paginii când scena 3D e gata să pornească.
  // Întoarce cât durează fiecare parte, ca totul să încapă în limită; dacă nu mai e timp, { renunta: true }.
  function calendar(mod, t0) {
    var d = DURATE[mod];
    if (!d) return { renunta: true };
    var disponibil = d.limita - REZERVA - Math.max(0, t0) - d.iesire;   // cât rămâne pentru intrare + așteptare
    if (disponibil < d.intrareMin) return { renunta: true };
    var intrare = Math.min(d.intrare, disponibil);
    var asteptareMax = disponibil - intrare;
    return {
      renunta: false,
      intrare: intrare,
      asteptareMin: Math.min(d.asteptareMin, asteptareMax),
      asteptareMax: asteptareMax,
      iesire: d.iesire
    };
  }

  // Ultimul moment (ms de la începutul încărcării) în care animația mai poate porni și încăpea în limită.
  // Dacă scena nu e gata până atunci (de exemplu, rețea lentă), pagina apare fără intro: nu ținem conținutul ascuns.
  function ultimaPornire(mod) {
    var d = DURATE[mod];
    return d ? d.limita - REZERVA - d.iesire - d.intrareMin : 0;
  }

  // Randare pe procesor, fără placă video (SwiftShader, llvmpipe): sticla 3D ar merge sacadat, deci o tratăm ca „fără WebGL”
  function eSoftware(numePlaca) {
    return /swiftshader|llvmpipe|softpipe|software/i.test(numePlaca || '');
  }

  // Ce WebGL are browserul? { webgl: pe placa video (orice placă: dedicată sau integrată, Intel / AMD / Apple),
  // software: doar pe procesor, placa: numele raportat }. O încercare rapidă; contextul de probă e eliberat imediat.
  function testeazaWebGL() {
    try {
      var c = document.createElement('canvas');
      var gl = c.getContext('webgl2') || c.getContext('webgl');
      if (!gl) return { webgl: false, software: false, placa: '' };
      var info = gl.getExtension('WEBGL_debug_renderer_info');
      var placa = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
      var pierde = gl.getExtension('WEBGL_lose_context');
      if (pierde) pierde.loseContext();
      var soft = eSoftware(placa);
      return { webgl: !soft, software: soft, placa: placa };
    } catch (e) { return { webgl: false, software: false, placa: '' }; }
  }
  function areWebGL() { return testeazaWebGL().webgl; }

  function vazut() {
    try { return sessionStorage.getItem(CHEIE) === '1'; } catch (e) { return false; }
  }
  function marcheazaVazut() {
    try { sessionStorage.setItem(CHEIE, '1'); } catch (e) { /* mod privat: intro-ul rămâne lung, nu e grav */ }
  }

  return {
    CHEIE: CHEIE, REVENIRE: REVENIRE, revenire: revenire, DURATE: DURATE, REZERVA: REZERVA, IESIRE_RAPIDA: IESIRE_RAPIDA,
    motiv: motiv, alege: alege, calendar: calendar, testeazaWebGL: testeazaWebGL, ultimaPornire: ultimaPornire, eSoftware: eSoftware, areWebGL: areWebGL, vazut: vazut, marcheazaVazut: marcheazaVazut
  };
})();

if (typeof module !== 'undefined') module.exports = IntroPlan;
