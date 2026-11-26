// card.js: desenează cardul „Scopul meu de economisire” ca imagine 1080×1920 (format de story)
// și îl dă mai departe: pe telefon încearcă întâi meniul de distribuire, altfel descarcă PNG-ul.
var Card = (function () {
  var L = 1080, H = 1920;
  var HARTIE = '#E6ECE4', CERNEALA = '#1B2430', VIOLET = '#5B3F8C';

  function incarcaLogo() {
    return new Promise(function (ok) {
      var img = new Image();
      img.onload = function () { ok(img); };
      img.onerror = function () { ok(null); };
      img.src = '../../assets/logo/equi5-logo-cerneala.png';
    });
  }

  // Împarte un text pe rânduri care încap în lățimea dată
  function randuri(ctx, text, latime) {
    var cuvinte = text.split(' '), rez = [], rand = '';
    cuvinte.forEach(function (c) {
      var incerc = rand ? rand + ' ' + c : c;
      if (ctx.measureText(incerc).width > latime && rand) { rez.push(rand); rand = c; } else rand = incerc;
    });
    if (rand) rez.push(rand);
    return rez;
  }

  function deseneaza(d, logo) {
    var p = PROFILURI[d.profil];
    var c = document.createElement('canvas');
    c.width = L; c.height = H;
    var ctx = c.getContext('2d');
    ctx.fillStyle = HARTIE;
    ctx.fillRect(0, 0, L, H);

    // Rama: linii fine paralele, ca marginea unei bancnote
    ctx.strokeStyle = VIOLET;
    ctx.lineWidth = 1.5;
    for (var k = 0; k < 6; k++) ctx.strokeRect(48 + k * 7, 48 + k * 7, L - 96 - k * 14, H - 96 - k * 14);

    var x = 130, lat = L - 260, y = 230;

    // Medalia: inele fine în culoarea profilului și inițiala
    var cx = L / 2, cy = 400;
    ctx.strokeStyle = p.culoare;
    for (k = 0; k < 9; k++) { ctx.beginPath(); ctx.arc(cx, cy, 170 - k * 6, 0, Math.PI * 2); ctx.lineWidth = 1.5; ctx.stroke(); }
    ctx.fillStyle = p.culoare;
    ctx.beginPath(); ctx.arc(cx, cy, 110, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = HARTIE;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 120px Anybody';
    ctx.fillText(d.profil, cx, cy + 6);

    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    y = 680;
    ctx.fillStyle = CERNEALA;
    ctx.font = '400 40px "Atkinson Hyperlegible Next"';
    ctx.fillText('Am ieșit din labirint ca', x, y);
    y += 90;
    ctx.font = '700 84px Anybody';
    ctx.fillStyle = p.culoare;
    randuri(ctx, p.nume, lat).forEach(function (r) { ctx.fillText(r, x, y); y += 92; });

    y += 50;
    ctx.fillStyle = CERNEALA;
    ctx.font = '700 40px "Atkinson Hyperlegible Next"';
    ctx.fillText('Scopul meu de economisire', x, y);
    y += 80;
    ctx.font = '700 64px Anybody';
    randuri(ctx, d.scop, lat).slice(0, 4).forEach(function (r) { ctx.fillText(r, x, y); y += 74; });

    y += 40;
    ctx.font = '400 44px "Atkinson Hyperlegible Next"';
    var saptamani = d.saptamani === 1 ? '1 săptămână' : d.saptamani + (d.saptamani % 100 >= 20 || d.saptamani % 100 === 0 ? ' de săptămâni' : ' săptămâni');
    [ 'În ' + saptamani + ',', 'pe la ' + d.data + '.' ].forEach(function (r) { ctx.fillText(r, x, y); y += 60; });

    // Bara de progres goală: drumul abia începe
    y += 50;
    ctx.strokeStyle = CERNEALA; ctx.lineWidth = 2;
    ctx.strokeRect(x, y, lat, 36);
    y += 90;

    // Logo-ul (dacă browserul ne lasă să-l desenăm) și semnătura
    if (logo) ctx.drawImage(logo, x, H - 260, 230, 230 * 453 / 1044);
    ctx.fillStyle = CERNEALA;
    ctx.font = '400 36px "Atkinson Hyperlegible Next"';
    ctx.textAlign = 'right';
    ctx.fillText('Labirintul · Equi5', L - x, H - 170);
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
    a.href = url; a.download = 'scopul-meu-equi5.png';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    return 'descarcat';
  }

  return {
    descarca: function (d) {
      // fonturile trebuie să fie încărcate înainte să scriem pe canvas
      return Promise.all([
        document.fonts.load('700 84px Anybody'),
        document.fonts.load('400 40px "Atkinson Hyperlegible Next"'),
        document.fonts.load('700 40px "Atkinson Hyperlegible Next"'),
        document.fonts.ready,
        incarcaLogo()
      ]).then(function (r) {
        var c = deseneaza(d, r[4]);
        // Deschis direct de pe disc, unele browsere nu lasă imaginea logo-ului pe canvas; atunci desenăm fără el
        try { c.getContext('2d').getImageData(0, 0, 1, 1); } catch (e) { c = deseneaza(d, null); }
        return inBlob(c);
      }).then(function (blob) {
        var fisier = new File([blob], 'scopul-meu-equi5.png', { type: 'image/png' });
        var pePrimaMana = window.matchMedia('(pointer: coarse)').matches;
        if (pePrimaMana && navigator.canShare && navigator.canShare({ files: [fisier] })) {
          return navigator.share({ files: [fisier], title: 'Scopul meu de economisire' })
            .then(function () { return 'distribuit'; })
            .catch(function (e) { return e && e.name === 'AbortError' ? 'anulat' : descarcaFisier(blob); });
        }
        return descarcaFisier(blob);
      });
    },
    // Pentru teste: imaginea ca data URL
    _imagine: function (d) { return incarcaLogo().then(function (logo) { return deseneaza(d, logo).toDataURL('image/png'); }); }
  };
})();
