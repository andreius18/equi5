// emblems.js: desenează, pentru fiecare panou, un fascicul de linii fine, ca cel din logo.
// Fiecare linie e interpolată între o curbă de sus și una de jos (sau decalată paralel, la Labirintul).
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var L = 1000, H = 500;   // sistemul de coordonate al desenului (viewBox)
  var N = 30;              // câte linii are un fascicul

  function lerp(a, b, t) { return a + (b - a) * t; }
  function r(n) { return Math.round(n * 10) / 10; }

  // Curbă Bézier cubică: M p0 C p1 p2 p3
  function bezier(p) {
    return 'M' + r(p[0][0]) + ' ' + r(p[0][1]) +
      ' C' + r(p[1][0]) + ' ' + r(p[1][1]) +
      ' ' + r(p[2][0]) + ' ' + r(p[2][1]) +
      ' ' + r(p[3][0]) + ' ' + r(p[3][1]);
  }

  // Bursa: pornește strâns în stânga, apoi liniile se desfac și urcă sau coboară diferit
  function bursa() {
    var d = [];
    for (var i = 0; i < N; i++) {
      var t = i / (N - 1);
      var abatere = Math.sin(i * 2.3) * 38;         // fiecare linie are drumul ei
      var capat = lerp(30, 470, t) + abatere;
      d.push(bezier([
        [0, lerp(238, 262, t)],
        [lerp(300, 340, t), lerp(242, 258, t)],
        [lerp(560, 620, t), lerp(250, capat, 0.7) - Math.cos(i * 1.7) * 30],
        [L, capat]
      ]));
    }
    return d;
  }

  // Familia: un singur mănunchi care se împarte în 4 mănunchiuri paralele
  function familia() {
    var d = [];
    var pe = Math.ceil(N / 4);
    for (var i = 0; i < N; i++) {
      var g = Math.floor(i / pe);              // în care din cele 4 mănunchiuri intră linia
      var j = i % pe;
      var y0 = lerp(205, 295, i / (N - 1));
      var y1 = 70 + g * 120 + j * 5;
      d.push(bezier([[0, y0], [330, y0], [560, y1], [800, y1]]));
      d[d.length - 1] += ' H' + L;
    }
    return d;
  }

  // Labirintul: un traseu cu cotituri în unghi drept; liniile merg paralel, cu colțuri rotunjite
  function labirintul() {
    var traseu = [[0, 110], [280, 110], [280, 390], [600, 390], [600, 190], [L, 190]];
    var R = 80;      // raza colțului pentru linia din mijloc
    var pas = 4.5;   // distanța dintre linii
    var d = [];

    function dir(a, b) {
      var dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy);
      return [dx / m, dy / m];
    }
    function normala(v) { return [-v[1], v[0]]; }

    for (var i = 0; i < N; i++) {
      var o = (i - (N - 1) / 2) * pas;          // cât e decalată linia față de mijloc
      var v0 = dir(traseu[0], traseu[1]), n0 = normala(v0);
      var s = 'M' + r(traseu[0][0] + o * n0[0]) + ' ' + r(traseu[0][1] + o * n0[1]);

      for (var k = 1; k < traseu.length - 1; k++) {
        var vin = dir(traseu[k - 1], traseu[k]), vout = dir(traseu[k], traseu[k + 1]);
        var nin = normala(vin), nout = normala(vout);
        // colțul liniei decalate și raza lui (mai mică pe interior, mai mare pe exterior)
        var c = [traseu[k][0] + o * (nin[0] + nout[0]), traseu[k][1] + o * (nin[1] + nout[1])];
        var raza = Math.max(4, R - o * (nin[0] * vout[0] + nin[1] * vout[1]));
        s += ' L' + r(c[0] - vin[0] * raza) + ' ' + r(c[1] - vin[1] * raza);
        // arc de cerc adevărat, ca toate colțurile să fie concentrice (sensul depinde de cotitură)
        var sens = (vin[0] * vout[1] - vin[1] * vout[0]) > 0 ? 1 : 0;
        s += ' A' + r(raza) + ' ' + r(raza) + ' 0 0 ' + sens + ' ' + r(c[0] + vout[0] * raza) + ' ' + r(c[1] + vout[1] * raza);
      }
      var u = traseu.length - 1;
      var vl = dir(traseu[u - 1], traseu[u]), nl = normala(vl);
      s += ' L' + r(traseu[u][0] + o * nl[0]) + ' ' + r(traseu[u][1] + o * nl[1]);
      d.push(s);
    }
    return d;
  }

  var forme = { bursa: bursa, familia: familia, labirintul: labirintul };

  Array.prototype.forEach.call(document.querySelectorAll('.emblema[data-forma]'), function (svg) {
    var forma = forme[svg.getAttribute('data-forma')];
    if (!forma) return;
    svg.setAttribute('viewBox', '0 0 ' + L + ' ' + H);
    // „slice”: desenul își păstrează forma; panoul mai lat arată mai mult din el
    svg.setAttribute('preserveAspectRatio', 'xMinYMid slice');
    forma().forEach(function (d) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
    });
  });
})();
