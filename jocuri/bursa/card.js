// card.js: cardul de final ca imagine 1080×1920 (format de story): stilul, rezultatul și comparația cu fondul.
// Aceeași idee ca la Labirint: pe telefon încearcă meniul de distribuire, altfel descarcă PNG-ul.
var Card = (function () {
  var L = 1080, H = 1920;
  var HARTIE = '#E6ECE4', CERNEALA = '#1B2430', BURSA = '#23466E';

  function incarcaLogo() {
    return new Promise(function (ok) {
      var img = new Image();
      img.onload = function () { ok(img); };
      img.onerror = function () { ok(null); };
      img.src = '../../assets/logo/equi5-logo-cerneala.png';
    });
  }
  function lei(n) { return Math.round(n).toLocaleString('ro-RO') + ' lei'; }

  function deseneaza(d, logo) {
    var c = document.createElement('canvas');
    c.width = L; c.height = H;
    var ctx = c.getContext('2d');
    ctx.fillStyle = HARTIE; ctx.fillRect(0, 0, L, H);

    // Rama: linii fine paralele, ca marginea unei bancnote
    ctx.strokeStyle = BURSA; ctx.lineWidth = 1.5;
    for (var k = 0; k < 6; k++) ctx.strokeRect(48 + k * 7, 48 + k * 7, L - 96 - k * 14, H - 96 - k * 14);

    var x = 130, y = 300;
    ctx.fillStyle = CERNEALA;
    ctx.font = '400 42px "Atkinson Hyperlegible Next"';
    ctx.fillText('Stilul meu de investitor', x, y);
    y += 120;
    ctx.fillStyle = BURSA;
    // numele stilului se micșorează până încape între margini
    var marime = 104;
    do { ctx.font = '700 ' + marime + 'px Anybody'; marime -= 4; } while (ctx.measureText(d.stil).width > L - 2 * x && marime > 48);
    ctx.fillText(d.stil, x, y);

    y += 190;
    ctx.fillStyle = CERNEALA;
    ctx.font = '400 42px "Atkinson Hyperlegible Next"';
    ctx.fillText('După 24 de luni am', x, y);
    y += 110;
    ctx.font = '700 120px Anybody';
    ctx.fillText(lei(d.tu), x, y);

    // Comparația cu fondul și cu pușculița
    y += 140;
    ctx.strokeStyle = BURSA; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(L - x, y); ctx.stroke();
    y += 90;
    ctx.font = '400 40px "Atkinson Hyperlegible Next"';
    ctx.fillText('Fondul E5, neatins', x, y);
    ctx.textAlign = 'right'; ctx.font = '700 48px "Atkinson Hyperlegible Next"';
    ctx.fillText(lei(d.fond), L - x, y);
    ctx.textAlign = 'left';
    y += 90;
    ctx.font = '400 40px "Atkinson Hyperlegible Next"';
    ctx.fillText('Pușculița', x, y);
    ctx.textAlign = 'right'; ctx.font = '700 48px "Atkinson Hyperlegible Next"';
    ctx.fillText(lei(d.pusculita), L - x, y);
    ctx.textAlign = 'left';

    if (logo) ctx.drawImage(logo, x, H - 260, 230, 230 * 453 / 1044);
    ctx.fillStyle = CERNEALA;
    ctx.font = '400 36px "Atkinson Hyperlegible Next"';
    ctx.textAlign = 'right';
    ctx.fillText('Banking · Equi5', L - x, H - 170);
    return c;
  }

  function inBlob(c) {
    return new Promise(function (ok, nu) {
      try { c.toBlob(function (b) { b ? ok(b) : nu(new Error('blob gol')); }, 'image/png'); } catch (e) { nu(e); }
    });
  }
  function descarcaFisier(blob) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'bursa-equi5.png';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    return 'descarcat';
  }

  return {
    // d: { stil, tu, fond, pusculita }
    descarca: function (d) {
      return Promise.all([
        document.fonts.load('700 104px Anybody'),
        document.fonts.load('400 40px "Atkinson Hyperlegible Next"'),
        document.fonts.load('700 48px "Atkinson Hyperlegible Next"'),
        document.fonts.ready,
        incarcaLogo()
      ]).then(function (r) {
        var c = deseneaza(d, r[4]);
        // Deschis direct de pe disc, unele browsere nu lasă logo-ul pe canvas; atunci desenăm fără el
        try { c.getContext('2d').getImageData(0, 0, 1, 1); } catch (e) { c = deseneaza(d, null); }
        return inBlob(c);
      }).then(function (blob) {
        var fisier = new File([blob], 'bursa-equi5.png', { type: 'image/png' });
        if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [fisier] })) {
          return navigator.share({ files: [fisier], title: 'Banking · Equi5' })
            .then(function () { return 'distribuit'; })
            .catch(function (e) { return e && e.name === 'AbortError' ? 'anulat' : descarcaFisier(blob); });
        }
        return descarcaFisier(blob);
      });
    }
  };
})();
