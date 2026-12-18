// logo-traseu.js: logo-ul Equi5 ca trasee, pentru logo-ul din sticlă 3D de pe pagina principală (sesiunea 3B).
// Fără DOM și fără Three.js: doar numere, ca să poată fi testat cu `node --test` (js/teste/logo-traseu.test.js).
//
// De unde vin cifrele: logo-ul (assets/logo/equi5-logo-cerneala.png, 1044 × 453 px) e făcut din linii de aceeași
// grosime (~16 px). Am măsurat pixel cu pixel unde trece mijlocul fiecărei linii (vezi REDESIGN-STARE.md, „Sesiunea 3B”)
// și am refăcut literele din linii drepte, arce și colțuri rotunjite. Coordonatele sunt în pixelii PNG-ului
// (x spre dreapta, y în jos), deci desenul se suprapune peste imagine.
//
// Ce dă modulul:
//  - TRASEE: mijlocul fiecărei linii groase (E, bara lui E, cercul lui q, coada lui q, u, i, 5);
//  - PUNCT: punctul de pe i;
//  - fascicul(): liniile fine dintre E și q (curbe Bézier interpolate între o curbă exterioară și una interioară);
//  - tub(): un tub cu secțiune ovală în jurul unui traseu (pozițiile, normalele și triunghiurile pentru WebGL).
var LogoTraseu = (function () {
  'use strict';

  var LATIME = 1044, INALTIME = 453;   // mărimea PNG-ului
  var CENTRU = [522, 226.5];           // mijlocul PNG-ului: aici e originea logo-ului 3D
  var GROSIME = 16;                    // grosimea liniilor groase, în pixeli

  function arc(cx, cy, r, a0, a1, n) {
    var p = [];
    for (var i = 0; i <= n; i++) {
      var a = a0 + (a1 - a0) * i / n;
      p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    return p;
  }

  // Colț rotunjit între segmentele p0–c și c–p1: un arc de cerc de rază r (colțurile din logo sunt în unghi drept).
  // Raza trebuie să fie mai mare decât raza tubului (8 px), altfel peretele dinăuntru al tubului se pliază.
  function colt(p0, c, p1, r, n) {
    var d0 = [p0[0] - c[0], p0[1] - c[1]], d1 = [p1[0] - c[0], p1[1] - c[1]];
    var l0 = Math.hypot(d0[0], d0[1]), l1 = Math.hypot(d1[0], d1[1]);
    d0 = [d0[0] / l0, d0[1] / l0]; d1 = [d1[0] / l1, d1[1] / l1];
    var o = [c[0] + (d0[0] + d1[0]) * r, c[1] + (d0[1] + d1[1]) * r];   // centrul arcului
    var a0 = Math.atan2(-d1[1], -d1[0]), a1 = Math.atan2(-d0[1], -d0[0]);
    var da = a1 - a0;
    while (da > Math.PI) da -= 2 * Math.PI;
    while (da < -Math.PI) da += 2 * Math.PI;
    var out = [];
    for (var i = 0; i <= n; i++) {
      var a = a0 + da * i / n;
      out.push([o[0] + r * Math.cos(a), o[1] + r * Math.sin(a)]);
    }
    return out;
  }

  // Curbă netedă (Catmull-Rom) prin punctele măsurate; pentru burta lui 5, care nu e un cerc perfect
  function netezeste(pts, n) {
    var out = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (var k = 0; k < n; k++) {
        var t = k / n, t2 = t * t, t3 = t2 * t, q = [];
        for (var j = 0; j < 2; j++) {
          q.push(0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 +
            (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3));
        }
        out.push(q);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  // Scoate punctele care se repetă (unde se întâlnesc două bucăți de traseu)
  function faraDubluri(pts) {
    return pts.filter(function (p, i) {
      return i === 0 || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 0.01;
    });
  }

  var R = 10; // raza colțurilor lui E, pe mijlocul liniei

  var TRASEE = [
    // E: bara de sus, linia din stânga și bara de jos, dintr-o singură bucată
    { litera: 'E', puncte: faraDubluri([[215, 35.5]]
      .concat(colt([215, 35.5], [32, 35.5], [32, 320.5], R, 8))
      .concat(colt([32, 35.5], [32, 320.5], [220, 320.5], R, 8))
      .concat([[220, 320.5]])) },
    // bara din mijloc pornește de la marginea liniei din stânga (nu intră în ea)
    { litera: 'E', puncte: [[40, 179], [208, 179]] },
    // q: cercul (închis) și coada, lipită pe dreapta cercului
    { litera: 'q', inchis: true, puncte: arc(354, 220.5, 104, 0, Math.PI * 2, 96).slice(0, -1) },
    { litera: 'q', puncte: [[459, 222], [459, 428]] },
    // u: două linii și jumătatea de cerc de jos
    { litera: 'u', puncte: [[523, 112]].concat(arc(614.25, 233, 91.25, Math.PI, 0, 48)).concat([[705.5, 112]]) },
    // i (punctul e separat, mai jos)
    { litera: 'i', puncte: [[778, 113], [778, 327]] },
    // 5: bara de sus, linia scurtă și burta (puncte măsurate, netezite)
    { litera: '5', puncte: faraDubluri([[1001, 36]]
      .concat(colt([1001, 36], [852, 36], [852, 168], 10, 6))
      .concat(colt([852, 36], [852, 168.5], [930, 168.5], 12, 6))
      .concat(netezeste([[872, 168.5], [905, 167.5], [950, 170.5], [985, 188], [1006, 215], [1011, 245],
        [1004, 275], [986, 300], [962, 318], [930, 324.5], [895, 321], [866, 307], [839, 282]], 6))) }
  ];

  var PUNCT = { cx: 778, cy: 37, r: 13 };

  // Fasciculul de linii fine dintre E și q: N curbe Bézier cubice, interpolate între două curbe-margine.
  // Se suprapune pe cel din PNG cât să se recunoască (nu linie cu linie).
  function fascicul(N) {
    N = N || 30;
    var ext = [[64, 44], [64, 300], [160, 318], [459, 428]];   // linia din stânga, cea mai lungă
    var int = [[212, 44], [345, 70], [290, 255], [459, 262]];  // linia din dreapta, care atinge q sus
    var out = [];
    for (var i = 0; i < N; i++) {
      var t = N === 1 ? 0 : i / (N - 1);
      out.push(ext.map(function (p, k) { return [p[0] + (int[k][0] - p[0]) * t, p[1] + (int[k][1] - p[1]) * t]; }));
    }
    return out;
  }

  // Un punct pe o curbă Bézier cubică
  function bezier(c, s) {
    var u = 1 - s;
    return [0, 1].map(function (j) {
      return u * u * u * c[0][j] + 3 * u * u * s * c[1][j] + 3 * u * s * s * c[2][j] + s * s * s * c[3][j];
    });
  }

  // Din pixeli PNG în coordonatele logo-ului 3D: originea în mijloc, y în sus, 100 px = 1 unitate
  function in3D(p) {
    return [(p[0] - CENTRU[0]) / 100, -(p[1] - CENTRU[1]) / 100];
  }

  // Un tub în jurul unui traseu, cu secțiune ovală: raza r în planul logo-ului, r × adancime spre privitor.
  // Capetele (dacă traseul nu e închis) sunt astupate cu un disc. Totul în unitățile 3D (vezi in3D).
  // Întoarce { pozitii, normale, indici } (liste simple de numere), gata de pus într-un BufferGeometry.
  function tub(puncte, optiuni) {
    var o = optiuni || {};
    var r = (o.raza || GROSIME / 2) / 100;
    var adancime = o.adancime || 1;
    var S = o.segmente || 16;          // câte vârfuri are o secțiune
    var inchis = !!o.inchis;
    var P = puncte.map(in3D);
    var n = P.length;
    var pozitii = [], normale = [], indici = [];

    // Direcția traseului în fiecare punct (media segmentelor vecine, ca la colțurile rotunjite să fie netedă)
    function tangenta(i) {
      var a = P[inchis ? (i - 1 + n) % n : Math.max(0, i - 1)];
      var b = P[inchis ? (i + 1) % n : Math.min(n - 1, i + 1)];
      var dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1;
      return [dx / m, dy / m];
    }

    for (var i = 0; i < n; i++) {
      var t = tangenta(i), N = [-t[1], t[0]];   // N: perpendiculara în planul logo-ului
      for (var k = 0; k < S; k++) {
        var a = k / S * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        pozitii.push(P[i][0] + N[0] * r * c, P[i][1] + N[1] * r * c, r * adancime * s);
        // normala unei elipse: (cos / 1, sin / adâncime), normalizată
        var nx = N[0] * c, ny = N[1] * c, nz = s / adancime, m = Math.hypot(nx, ny, nz);
        normale.push(nx / m, ny / m, nz / m);
      }
    }
    var inele = inchis ? n : n - 1;
    for (var j = 0; j < inele; j++) {
      var j2 = (j + 1) % n;
      for (var k2 = 0; k2 < S; k2++) {
        var k3 = (k2 + 1) % S;
        var a1 = j * S + k2, b1 = j2 * S + k2, c1 = j2 * S + k3, d1 = j * S + k3;
        indici.push(a1, d1, b1, b1, d1, c1);
      }
    }
    if (!inchis) {
      // Capetele: un vârf în mijloc și un evantai de triunghiuri, cu normala de-a lungul traseului
      [[0, -1], [n - 1, 1]].forEach(function (cap) {
        var i = cap[0], semn = cap[1], t = tangenta(i), centru = pozitii.length / 3;
        pozitii.push(P[i][0], P[i][1], 0);
        normale.push(t[0] * semn, t[1] * semn, 0);
        for (var k = 0; k < S; k++) {
          var v = i * S + k;
          pozitii.push(pozitii[v * 3], pozitii[v * 3 + 1], pozitii[v * 3 + 2]);
          normale.push(t[0] * semn, t[1] * semn, 0);
        }
        for (var k4 = 0; k4 < S; k4++) {
          var x = centru + 1 + k4, y = centru + 1 + (k4 + 1) % S;
          if (semn > 0) indici.push(centru, x, y); else indici.push(centru, y, x);
        }
      });
    }
    return { pozitii: pozitii, normale: normale, indici: indici };
  }

  // Liniile fine ca perechi de puncte (segmente), ordonate după cât de departe sunt pe curbă:
  // dacă desenezi doar primele k segmente, toate liniile „cresc” deodată, de la E spre q.
  function segmenteFascicul(N, pasi) {
    pasi = pasi || 48;
    var curbe = fascicul(N), out = [];
    for (var p = 0; p < pasi; p++) {
      curbe.forEach(function (c) {
        var a = in3D(bezier(c, p / pasi)), b = in3D(bezier(c, (p + 1) / pasi));
        out.push(a[0], a[1], 0, b[0], b[1], 0);
      });
    }
    return out;
  }

  return {
    LATIME: LATIME, INALTIME: INALTIME, CENTRU: CENTRU, GROSIME: GROSIME,
    TRASEE: TRASEE, PUNCT: PUNCT,
    fascicul: fascicul, bezier: bezier, in3D: in3D, tub: tub, segmenteFascicul: segmenteFascicul
  };
})();

if (typeof module !== 'undefined') module.exports = LogoTraseu;
