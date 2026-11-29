// labirint.js: generează labirintul (mereu același, din seed fix), îl desenează ca gravură
// și mută jetonul. Nu știe nimic despre întrebări: joc.js îi spune ce să facă.
//
// Harta e o grilă de celule: 1 = perete, 0 = liber. Lățimea = 4 × zone + 1, înălțimea = 9.
// Zona z (1..N) ocupă coloanele 4(z-1)+1 .. 4z-1. Coloana 4z e răscrucea de la capătul ei,
// cu 4 uși pe rândurile 1, 3, 5, 7 (ușa A, B, C, D). Ultima răscruce e chiar ieșirea.
var Labirint = (function () {
  var NS = 'http://www.w3.org/2000/svg';
  var H = 9;
  var RANDURI_USI = [1, 3, 5, 7];
  var INTRARE_Y = 5;
  var MARGINE = 1;          // cât se vede în afara hărții, în stânga și în dreapta
  var FIRE = [-0.15, -0.075, 0, 0.075, 0.15]; // liniile din fasciculul unui perete

  var zone, W, grila;
  var svg, camera, jeton, dara, litere, clipuri = [];
  var poz, punctePerete = [], puncteDara = [];
  var zonaCamera = 1, latimeVedere = 0, animatie = null;
  var generatie = 0; // crește la reset: gravările vechi încă în curs se opresc singure
  var faraMiscare = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Generator de numere pseudo-aleatoare cu seed (mulberry32): același seed, același labirint
  function aleator(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function genereaza() {
    W = 4 * zone + 1;
    grila = [];
    for (var y = 0; y < H; y++) { grila.push([]); for (var x = 0; x < W; x++) grila[y].push(1); }

    // Fiecare zonă: camere pe coloanele impare și rândurile impare, unite prin DFS.
    // Fiecare zonă are seed-ul ei, ca să nu se schimbe zonele vechi când adăugăm întrebări.
    for (var z = 1; z <= zone; z++) {
      var rnd = aleator(1000 + z * 97);
      var x0 = 4 * (z - 1) + 1, x1 = 4 * z - 1;
      var camere = [];
      for (var cx = x0; cx <= x1; cx += 2) for (var cy = 1; cy < H; cy += 2) { grila[cy][cx] = 0; camere.push([cx, cy]); }
      var vizitat = {}, stiva = [camere[Math.floor(rnd() * camere.length)]];
      vizitat[stiva[0]] = true;
      while (stiva.length) {
        var c = stiva[stiva.length - 1];
        var vecini = [[2, 0], [-2, 0], [0, 2], [0, -2]].map(function (d) { return [c[0] + d[0], c[1] + d[1]]; })
          .filter(function (n) { return n[0] >= x0 && n[0] <= x1 && n[1] >= 1 && n[1] < H && !vizitat[n]; });
        if (!vecini.length) { stiva.pop(); continue; }
        var n = vecini[Math.floor(rnd() * vecini.length)];
        grila[(c[1] + n[1]) / 2][(c[0] + n[0]) / 2] = 0; // spargem peretele dintre camere
        vizitat[n] = true;
        stiva.push(n);
      }
      RANDURI_USI.forEach(function (ry) { grila[ry][4 * z] = 0; }); // ușile răscrucii
    }
    grila[INTRARE_Y][0] = 0; // intrarea
  }

  function el(nume, atribute, parinte) {
    var e = document.createElementNS(NS, nume);
    for (var k in atribute) e.setAttribute(k, atribute[k]);
    if (parinte) parinte.appendChild(e);
    return e;
  }

  function zonaColoanei(x) { return Math.max(1, Math.min(zone, Math.ceil(x / 4))); }
  function ePerete(x, y) { return x >= 0 && x < W && y >= 0 && y < H && grila[y][x] === 1; }

  // Pereții ca segmente între centrele celulelor-perete vecine, grupate pe zone
  function segmentePerZone() {
    var perZona = [];
    for (var z = 0; z <= zone; z++) perZona.push([]);
    var y, x, start, bucata;
    // orizontale: muchia (x, x+1) aparține zonei celulei x+1; muchiile la rând din aceeași zonă se unesc
    for (y = 0; y < H; y++) {
      bucata = null;
      for (x = 0; x + 1 < W; x++) {
        if (ePerete(x, y) && ePerete(x + 1, y)) {
          var zz = zonaColoanei(x + 1);
          if (bucata && bucata.z === zz && bucata.sfarsit === x) bucata.sfarsit = x + 1;
          else {
            if (bucata) perZona[bucata.z].push([bucata.start, y, bucata.sfarsit, y]);
            bucata = { z: zz, start: x, sfarsit: x + 1 };
          }
        } else if (bucata) { perZona[bucata.z].push([bucata.start, y, bucata.sfarsit, y]); bucata = null; }
      }
      if (bucata) perZona[bucata.z].push([bucata.start, y, bucata.sfarsit, y]);
    }
    // verticale: aparțin zonei coloanei
    for (x = 0; x < W; x++) {
      start = null;
      for (y = 0; y < H; y++) {
        var cont = y + 1 < H && ePerete(x, y) && ePerete(x, y + 1);
        if (cont && start === null) start = y;
        if (!cont && start !== null) { perZona[zonaColoanei(x)].push([x, start, x, y]); start = null; }
      }
    }
    // stâlpii singuri (ex. între ușile unei răscruci): un fascicul scurt, vertical, cât celula
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      if (ePerete(x, y) && !ePerete(x - 1, y) && !ePerete(x + 1, y) && !ePerete(x, y - 1) && !ePerete(x, y + 1)) {
        perZona[zonaColoanei(x)].push([x, y - 0.4, x, y + 0.4]);
      }
    }
    return perZona;
  }

  // Un segment devine un fascicul de linii fine paralele, ca în logo
  function fascicul(s) {
    var d = '', i, o;
    var ext = 0.14;
    if (s[1] === s[3]) { // orizontal
      for (i = 0; i < FIRE.length; i++) {
        o = FIRE[i];
        d += 'M' + (s[0] + 0.5 - ext) + ' ' + (s[1] + 0.5 + o) + 'H' + (s[2] + 0.5 + ext);
      }
    } else {
      for (i = 0; i < FIRE.length; i++) {
        o = FIRE[i];
        d += 'M' + (s[0] + 0.5 + o) + ' ' + (s[1] + 0.5 - ext) + 'V' + (s[3] + 0.5 + ext);
      }
    }
    return d;
  }

  function deseneaza(container) {
    svg = el('svg', { class: 'harta-svg', 'aria-hidden': 'true', focusable: 'false', preserveAspectRatio: 'xMinYMid meet' });
    var defs = el('defs', {}, svg);
    camera = el('g', { class: 'camera' }, svg);

    // Rețeaua palidă: locurile unde ar putea fi pereți. Nu arată drumul.
    var retea = '', k;
    for (k = 0; k < H; k += 2) retea += 'M0.5 ' + (k + 0.5) + 'H' + (W - 0.5);
    for (k = 0; k < W; k += 2) retea += 'M' + (k + 0.5) + ' 0.5V' + (H - 0.5);
    el('path', { d: retea, class: 'retea' }, camera);

    // Pereții gravați, câte un grup pe zonă, fiecare cu masca lui care se deschide de la stânga la dreapta
    var perZona = segmentePerZone();
    clipuri = [null];
    for (var z = 1; z <= zone; z++) {
      var xStart = 4 * (z - 1) + 0.3;
      var latime = 4 * z + 0.7 - xStart;
      var cp = el('clipPath', { id: 'gravura-' + z }, defs);
      var r = el('rect', { x: xStart, y: -0.5, width: 0, height: H + 1 }, cp);
      r._latime = latime;
      clipuri.push(r);
      var g = el('g', { class: 'pereti', 'clip-path': 'url(#gravura-' + z + ')' }, camera);
      el('path', { d: perZona[z].map(fascicul).join('') }, g);
    }

    litere = el('g', { class: 'litere' }, camera);
    dara = el('polyline', { class: 'dara', points: '' }, camera);
    jeton = el('g', { class: 'jeton' }, camera);
    el('circle', { r: 0.4, class: 'jeton-inel' }, jeton);
    el('circle', { r: 0.27, class: 'jeton-moneda' }, jeton);

    container.appendChild(svg);
  }

  function puneJeton(p) {
    jeton.setAttribute('transform', 'translate(' + (p[0] + 0.5) + ' ' + (p[1] + 0.5) + ')');
  }

  function actualizeazaDara(inMers) {
    var pts = puncteDara.concat(inMers || []);
    dara.setAttribute('points', pts.map(function (p) { return (p[0] + 0.5) + ',' + (p[1] + 0.5); }).join(' '));
  }

  // Dimensiunea hărții pe ecran și ce porțiune se vede (pe telefon, camera urmărește jetonul)
  function potriveste() {
    if (!svg) return;
    var b = svg.getBoundingClientRect();
    if (!b.height) return;
    var celula = b.height / H;
    latimeVedere = b.width / celula;
    svg.setAttribute('viewBox', '0 0 ' + latimeVedere + ' ' + H);
    misca(zonaCamera, true);
  }

  // Camera: pe ecran lat se vede toată harta, pe ecran îngust zona curentă și următoarea
  function misca(z, instant) {
    zonaCamera = z;
    var total = W + 2 * MARGINE;
    var x0;
    if (latimeVedere >= total) x0 = -MARGINE - (latimeVedere - total) / 2;
    else x0 = Math.max(-MARGINE, Math.min(4 * (z - 1) - 0.6, W + MARGINE - latimeVedere));
    camera.classList.toggle('fara-tranzitie', !!instant || faraMiscare.matches);
    camera.style.transform = 'translateX(' + (-x0) + 'px)';
  }

  // Gravarea unei zone: masca ei se deschide de la stânga la dreapta (~0,7 s)
  function graveaza(z, instant) {
    var r = clipuri[z];
    if (!r) return Promise.resolve();
    if (instant || faraMiscare.matches) { r.setAttribute('width', r._latime); return Promise.resolve(); }
    var g = generatie;
    return new Promise(function (gata) {
      var t0 = performance.now(), durata = 700;
      (function pas(t) {
        if (g !== generatie) return gata(); // harta a fost refăcută între timp („Înapoi”)
        var p = Math.max(0, Math.min(1, (t - t0) / durata)); // t poate fi puțin înainte de t0
        var e = 1 - Math.pow(1 - p, 3); // pornește repede, se oprește lin
        r.setAttribute('width', r._latime * e);
        if (p < 1) requestAnimationFrame(pas); else gata();
      })(t0);
    });
  }

  // Literele A–D la răscrucea de la capătul zonei z
  function arataUsi(z) {
    while (litere.firstChild) litere.removeChild(litere.firstChild);
    if (z < 1 || z > zone) return;
    RANDURI_USI.forEach(function (ry, i) {
      var t = el('text', { x: 4 * z + 0.5, y: ry + 0.5, class: 'litera-usa' }, litere);
      t.textContent = 'ABCD'[i];
    });
  }

  // Cel mai scurt drum (BFS) de la poziția curentă la ținta din zona z, fără să iasă din zonă
  function drum(tinta, z) {
    var xMin = 4 * (z - 1), xMax = 4 * z;
    var cheie = function (p) { return p[0] + ',' + p[1]; };
    var coada = [poz], de = {};
    de[cheie(poz)] = null;
    while (coada.length) {
      var c = coada.shift();
      if (c[0] === tinta[0] && c[1] === tinta[1]) break;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var n = [c[0] + d[0], c[1] + d[1]];
        if (n[0] < xMin || n[0] > xMax || n[1] < 0 || n[1] >= H) return;
        if (grila[n[1]][n[0]] !== 0 || cheie(n) in de) return;
        // pe coloanele de răscruce intrăm doar în ținta noastră sau în celula de plecare
        if ((n[0] === xMin || n[0] === xMax) && !(n[0] === tinta[0] && n[1] === tinta[1])) return;
        de[cheie(n)] = c;
        coada.push(n);
      });
    }
    var rezultat = [], p = tinta;
    if (!(cheie(tinta) in de)) return [poz, tinta]; // n-ar trebui să se întâmple
    while (p) { rezultat.unshift(p); p = de[cheie(p)]; }
    return rezultat;
  }

  // Mută jetonul pe un drum de celule. Durata crește cu lungimea drumului, între 0,9 și 1,5 s.
  function parcurge(puncte) {
    oprește();
    if (faraMiscare.matches || puncte.length < 2) {
      puncte.slice(1).forEach(function (p) { puncteDara.push(p); });
      poz = puncte[puncte.length - 1];
      puneJeton(poz); actualizeazaDara();
      return Promise.resolve();
    }
    var durata = Math.max(900, Math.min(1500, puncte.length * 85));
    return new Promise(function (gata) {
      var t0 = performance.now(), segmente = puncte.length - 1;
      animatie = { gata: gata, puncte: puncte };
      (function pas(t) {
        if (!animatie) return;
        var p = Math.max(0, Math.min(1, (t - t0) / durata)); // t poate fi puțin înainte de t0
        var e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; // accelerează, apoi încetinește la ușă
        var f = e * segmente, i = Math.min(segmente - 1, Math.floor(f)), r = f - i;
        var a = puncte[i], b = puncte[i + 1];
        var curent = [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r];
        puneJeton(curent);
        // dâra: ce era deja + colțurile parcurse acum + poziția jetonului
        actualizeazaDara(puncte.slice(1, i + 1).concat([curent]));
        if (p < 1) requestAnimationFrame(pas);
        else termina();
      })(t0);
      function termina() {
        puncte.slice(1).forEach(function (pt) { puncteDara.push(pt); });
        poz = puncte[puncte.length - 1];
        puneJeton(poz); actualizeazaDara();
        animatie = null;
        gata();
      }
      animatie.termina = termina;
    });
  }

  // Dacă cineva sare peste animație (Joacă din nou în timpul mersului), o terminăm imediat
  function oprește() { if (animatie && animatie.termina) animatie.termina(); }

  return {
    // Construiește harta în container. nrZone = INTREBARI.length
    creeaza: function (container, nrZone) {
      zone = nrZone;
      genereaza();
      deseneaza(container);
      this.reset();
      if ('ResizeObserver' in window) new ResizeObserver(potriveste).observe(svg);
      else window.addEventListener('resize', potriveste);
      potriveste();
    },
    reset: function () {
      oprește();
      generatie++;
      for (var z = 1; z <= zone; z++) clipuri[z].setAttribute('width', 0);
      // la început jetonul stă în fața intrării, în afara hărții
      poz = [-0.6, INTRARE_Y];
      puncteDara = [poz.slice()];
      puneJeton(poz);
      actualizeazaDara();
      arataUsi(0);
      misca(1, true);
    },
    graveaza: graveaza,
    arataUsi: arataUsi,
    camera: function (z) { misca(z, false); },
    // Jetonul merge din poziția curentă la ușa aleasă (0..3) a zonei z
    mergiLaUsa: function (z, indexUsa) {
      arataUsi(0);
      var tinta = [4 * z, RANDURI_USI[indexUsa]];
      var puncte;
      if (z === 1) {
        poz = [0, INTRARE_Y];
        puncte = [[-0.6, INTRARE_Y]].concat(drum(tinta, 1));
      } else puncte = drum(tinta, z);
      return parcurge(puncte);
    },
    // „Înapoi”: harta de la zero, apoi, fără animație, drumul prin ușile deja alese (0..3, câte una pe zonă).
    // Jetonul ajunge la ultima ușă aleasă, zona următoare e gravată și camera stă pe ea.
    refa: function (usi) {
      this.reset();
      for (var i = 0; i < usi.length; i++) {
        var z = i + 1, tinta = [4 * z, RANDURI_USI[usi[i]]], puncte;
        clipuri[z].setAttribute('width', clipuri[z]._latime);
        if (z === 1) { poz = [0, INTRARE_Y]; puncte = [[0, INTRARE_Y]].concat(drum(tinta, 1).slice(1)); }
        else puncte = drum(tinta, z).slice(1);
        puncte.forEach(function (pt) { puncteDara.push(pt); });
        poz = puncte[puncte.length - 1] || poz;
      }
      var urm = Math.min(usi.length + 1, zone);
      clipuri[urm].setAttribute('width', clipuri[urm]._latime);
      puneJeton(poz);
      actualizeazaDara();
      misca(urm, true);
    },
    // După ultima ușă, jetonul iese pe dreapta
    iesi: function () {
      return parcurge([poz, [W + 0.4, poz[1]]]);
    },
    // Text pentru cititoarele de ecran
    descriere: function (z) {
      return 'Harta labirintului: ' + zone + ' zone, fiecare cu o răscruce de patru uși. Ești în zona ' + z + ' din ' + zone + '.';
    },
    // Pentru teste: ce celule sunt libere și drumul spre o ușă
    _grila: function () { return grila; }
  };
})();
