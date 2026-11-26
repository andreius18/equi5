// grafic.js: graficele, desenate în SVG. Graficul mic de pe fiecare rând și graficul mare de la final.
var Grafic = (function () {
  var NS = 'http://www.w3.org/2000/svg';
  function el(nume, at, parinte) {
    var e = document.createElementNS(NS, nume);
    for (var k in at) e.setAttribute(k, at[k]);
    if (parinte) parinte.appendChild(e);
    return e;
  }
  function linie(valori, x0, y0, l, h, min, max) {
    var span = max - min || 1;
    return valori.map(function (v, i) {
      var x = x0 + (valori.length > 1 ? i / (valori.length - 1) : 0) * l;
      var y = y0 + h - (v - min) / span * h;
      return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }).join('');
  }

  // Graficul mic: ultimele săptămâni, o linie fină
  function mic(svg, valori) {
    svg.setAttribute('viewBox', '0 0 100 32');
    svg.setAttribute('preserveAspectRatio', 'none');
    var min = Math.min.apply(null, valori), max = Math.max.apply(null, valori);
    var cale = svg.firstChild || el('path', { class: 'spark-linie' }, svg);
    cale.setAttribute('d', linie(valori, 0, 2, 100, 28, min, max));
  }

  // Graficul mare de la final: portofoliul tău și fondul, pe 24 de luni,
  // cu știrile BREAKING (linii verticale) și tranzacțiile tale (semne mici)
  function mare(svg, d) {
    var L = 960, H = 380, st = 56, dr = 96, sus = 20, jos = 40;
    var l = L - st - dr, h = H - sus - jos;
    svg.setAttribute('viewBox', '0 0 ' + L + ' ' + H);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var toate = d.tu.concat(d.fond);
    var min = Math.min.apply(null, toate) * 0.95, max = Math.max.apply(null, toate) * 1.03;
    var n = d.tu.length - 1;
    var x = function (sapt) { return st + sapt / n * l; };
    var y = function (v) { return sus + h - (v - min) / (max - min) * h; };

    // axa lunilor
    var ax = el('g', { class: 'axa' }, svg);
    el('line', { x1: st, y1: sus + h, x2: st + l, y2: sus + h }, ax);
    [1, 6, 12, 18, 24].forEach(function (lu) {
      var xx = x((lu - 1) * 4 + (lu === 24 ? 4 : 0));
      el('line', { x1: xx, y1: sus + h, x2: xx, y2: sus + h + 6 }, ax);
      var t = el('text', { x: xx, y: sus + h + 24, 'text-anchor': 'middle' }, ax);
      t.textContent = 'Luna ' + lu;
    });
    // valorile de pe axa verticală
    [min, (min + max) / 2, max].forEach(function (v) {
      var t = el('text', { x: st - 8, y: y(v) + 4, 'text-anchor': 'end' }, ax);
      t.textContent = Math.round(v).toLocaleString('ro-RO');
    });

    // BREAKING-urile
    var gb = el('g', { class: 'marcaj-breaking' }, svg);
    d.breaking.forEach(function (b) {
      el('line', { x1: x(b.sapt), y1: sus, x2: x(b.sapt), y2: sus + h }, gb);
      var t = el('text', { x: x(b.sapt) + 4, y: sus + 12 }, gb);
      t.textContent = b.directie > 0 ? '↑' : '↓';
    });

    el('path', { class: 'linie-fond', d: linie(d.fond, st, sus, l, h, min, max) }, svg);
    el('path', { class: 'linie-tu', d: linie(d.tu, st, sus, l, h, min, max) }, svg);

    // tranzacțiile tale: ▲ cumpărare, ▼ vânzare
    var gt = el('g', { class: 'marcaj-tranzactii' }, svg);
    d.tranzactii.forEach(function (t) {
      var xx = x(t.sapt), yy = y(d.tu[t.sapt]);
      var p = t.tip === 'cumpara' ? 'M' + xx + ' ' + (yy - 9) + 'l-5 8h10z' : 'M' + xx + ' ' + (yy + 9) + 'l-5 -8h10z';
      el('path', { d: p, class: 'semn-' + t.tip }, gt);
    });

    // etichetele de la capătul liniilor
    var et = el('g', { class: 'etichete' }, svg);
    var yt = y(d.tu[n]), yf = y(d.fond[n]);
    if (Math.abs(yt - yf) < 18) { if (yt < yf) { yt -= 9; yf += 9; } else { yt += 9; yf -= 9; } }
    var a = el('text', { x: st + l + 8, y: yt + 4, class: 'eticheta-tu' }, et); a.textContent = 'Tu';
    var b = el('text', { x: st + l + 8, y: yf + 4, class: 'eticheta-fond' }, et); b.textContent = 'Fondul E5';
  }

  return { mic: mic, mare: mare };
})();
