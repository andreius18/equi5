// card.js: desenează cardul „Scopul meu de economisire” ca imagine 1080×1920 (format de story)
// și îl dă mai departe: pe telefon încearcă întâi meniul de distribuire, altfel descarcă PNG-ul.
// Din sesiunea 2E, cardul e „sticlă” desenată: în canvas nu există backdrop-filter, deci desenăm noi
// ce s-ar vedea: fundalul de ceață cu lumini difuze, un panou semitransparent prin care luminile se văd,
// muchia luminoasă de sus, luciul din colț și rama dublă fină (ca pe ecran). Testul: teste/card-png.e2e.js.
var Card = (function () {
  var L = 1080, H = 1920;
  // Culorile din paletă (css/base.css și css/tokens-jocuri.css, The Maze), în hex pentru canvas:
  var CEATA = '#F5F3F9';      // --joc-fundal, oklch(0.968 0.008 295)
  var CERNEALA = '#1B2430';   // cerneala (textul)
  var LAVANDA = '#56487C';    // --joc-accent, oklch(0.44 0.085 295): medalia, numele profilului
  var TENTA = '192, 183, 222';     // --tenta-labirint, oklch(0.80 0.055 295), ca rgb pentru lumini
  var CALDA = '245, 226, 196';     // --lumina-calda, oklch(0.92 0.045 80)
  // Panoul de sticlă (pe ecran, sticla e suprafața 68–74%): aici alb 50%, ca luminile să se vadă prin el
  var PANOU = { x: 60, y: 90, w: L - 120, h: H - 180, r: 56 };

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

  // Un dreptunghi cu colțuri rotunjite (ca drum, pentru fill / stroke / clip)
  function rotunjit(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // O lumină moale: gradient radial care se stinge spre margine (cel mult 50% tentă, ca în css/fundal.css)
  function lumina(ctx, x, y, raza, rgb, a) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, raza);
    g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')');
    g.addColorStop(0.55, 'rgba(' + rgb + ',' + (a * 0.45) + ')');
    g.addColorStop(1, 'rgba(' + rgb + ',0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, L, H);
  }

  function deseneaza(d, logo) {
    var p = PROFILURI[d.profil];
    var c = document.createElement('canvas');
    c.width = L; c.height = H;
    var ctx = c.getContext('2d');

    // 1. Fundalul: ceața jocului cu lumini difuze (lavanda și lumina caldă)
    ctx.fillStyle = CEATA;
    ctx.fillRect(0, 0, L, H);
    lumina(ctx, 160, 300, 760, TENTA, 0.5);
    lumina(ctx, 980, 1180, 820, CALDA, 0.5);
    lumina(ctx, 260, 1780, 640, TENTA, 0.4);

    // 2. Panoul de sticlă: alb translucid, luciu în colțul din stânga sus, muchie luminoasă, contur fin
    rotunjit(ctx, PANOU.x, PANOU.y, PANOU.w, PANOU.h, PANOU.r);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.fill();
    ctx.save();
    ctx.clip();
    var luciu = ctx.createRadialGradient(PANOU.x + 180, PANOU.y - 60, 0, PANOU.x + 180, PANOU.y - 60, 900);
    luciu.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
    luciu.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = luciu;
    ctx.fillRect(PANOU.x, PANOU.y, PANOU.w, PANOU.h);
    ctx.restore();
    // muchia: o linie albă, mai puternică sus (acolo cade lumina), care se stinge spre jos
    var muchie = ctx.createLinearGradient(0, PANOU.y, 0, PANOU.y + PANOU.h);
    muchie.addColorStop(0, 'rgba(255, 255, 255, 1)');
    muchie.addColorStop(0.35, 'rgba(255, 255, 255, 0.7)');
    muchie.addColorStop(1, 'rgba(255, 255, 255, 0.35)');
    rotunjit(ctx, PANOU.x + 2, PANOU.y + 2, PANOU.w - 4, PANOU.h - 4, PANOU.r - 2);
    ctx.strokeStyle = muchie; ctx.lineWidth = 4; ctx.stroke();
    // conturul exterior fin, în lavanda închisă, ca rama cărții de pe ecran
    rotunjit(ctx, PANOU.x, PANOU.y, PANOU.w, PANOU.h, PANOU.r);
    ctx.strokeStyle = 'rgba(86, 72, 124, 0.55)'; ctx.lineWidth = 1.5; ctx.stroke();
    // rama dublă dinăuntru: două linii fine, ca marginea unei bancnote (pe ecran: .carte::before / ::after)
    [16, 28].forEach(function (k, i) {
      rotunjit(ctx, PANOU.x + k, PANOU.y + k, PANOU.w - 2 * k, PANOU.h - 2 * k, PANOU.r - k);
      ctx.strokeStyle = i ? 'rgba(86, 72, 124, 0.22)' : 'rgba(86, 72, 124, 0.38)'; ctx.lineWidth = 1.5; ctx.stroke();
    });

    var x = 140, lat = L - 280, y;

    // 3. Medalia: inele fine și discul în lavanda închisă (un singur accent), inițiala deschisă
    var cx = L / 2, cy = 420;
    ctx.strokeStyle = LAVANDA; ctx.lineWidth = 1.5;
    for (var k = 0; k < 9; k++) { ctx.beginPath(); ctx.arc(cx, cy, 170 - k * 6, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = LAVANDA;
    ctx.beginPath(); ctx.arc(cx, cy, 110, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = CEATA;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 120px "Nunito Sans"';
    ctx.fillText(d.profil, cx, cy + 6);

    // 4. Textele: cerneală pe sticlă; numele profilului în lavanda închisă
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    y = 700;
    ctx.fillStyle = CERNEALA;
    ctx.font = '300 40px "Nunito Sans"';
    ctx.fillText('Am ieșit din labirint ca', x, y);
    y += 90;
    ctx.font = '900 84px "Nunito Sans"';
    ctx.fillStyle = LAVANDA;
    randuri(ctx, p.nume, lat).forEach(function (r) { ctx.fillText(r, x, y); y += 92; });

    y += 50;
    ctx.fillStyle = CERNEALA;
    ctx.font = '700 40px "Nunito Sans"';
    ctx.fillText('Scopul meu de economisire', x, y);
    y += 80;
    ctx.font = '900 64px "Nunito Sans"';
    randuri(ctx, d.scop, lat).slice(0, 4).forEach(function (r) { ctx.fillText(r, x, y); y += 74; });

    y += 40;
    ctx.font = '300 44px "Nunito Sans"';
    var saptamani = d.saptamani === 1 ? '1 săptămână' : d.saptamani + (d.saptamani % 100 >= 20 || d.saptamani % 100 === 0 ? ' de săptămâni' : ' săptămâni');
    [ 'În ' + saptamani + ',', 'pe la ' + d.data + '.' ].forEach(function (r) { ctx.fillText(r, x, y); y += 60; });

    // 5. Bara de progres goală (drumul abia începe): o pastilă cu contur de cerneală, ca pe ecran
    y += 50;
    rotunjit(ctx, x, y, lat, 36, 18);
    ctx.strokeStyle = CERNEALA; ctx.lineWidth = 2.5; ctx.stroke();

    // 6. Logo-ul (dacă browserul ne lasă să-l desenăm) și semnătura, înăuntrul panoului
    if (logo) ctx.drawImage(logo, x, H - 260, 230, 230 * 453 / 1044);
    ctx.fillStyle = CERNEALA;
    ctx.font = '300 36px "Nunito Sans"';
    ctx.textAlign = 'right';
    ctx.fillText('The Maze · Equi5', L - x, H - 170);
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
        document.fonts.load('900 84px "Nunito Sans"'),
        document.fonts.load('300 40px "Nunito Sans"'),
        document.fonts.ready,
        incarcaLogo()
      ]).then(function (r) {
        // r[3] e logo-ul (al patrulea element din listă; până în 2E se citea r[4], deci logo-ul lipsea)
        var c = deseneaza(d, r[3]);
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
    // Pentru teste: imaginea ca data URL și culorile textului (testul verifică contrastul lor pe panou)
    _imagine: function (d) { return incarcaLogo().then(function (logo) { return deseneaza(d, logo).toDataURL('image/png'); }); },
    _culori: { CERNEALA: CERNEALA, LAVANDA: LAVANDA }
  };
})();
