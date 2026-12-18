// luna.js: noiembrie după coșul lunii: cele 4 săptămâni (fiecare începe cu „Câți pui în cont?”) și „Unde au dispărut banii”.
// Doar interfață. Banii se socotesc în logica.js (Familia.*), datele vin din date.js.
// Starea jocului o ține cos.js (window.Cos).
(function () {
  var D = DATE_FAMILIA;
  var $ = function (id) { return document.getElementById(id); };
  var anunt = $('anunt');
  // În fraze: „120 de lei” (js/lei.js, comun cu Banking). Cos.bani() rămâne pentru prețuri și etichete.
  var leiFraza = Lei.leiText;

  // Textele butoanelor pentru variantele din noiembrie (din CONTINUT.md). În date.js sunt doar id-uri.
  var VARIANTE = {
    'ioana-mall': { da: 'Îi dai bani', 'mai-putin': 'Îi dai mai puțin', nu: 'Nu' },
    'gaz-regularizare': { 'tot-acum': 'Plătești toată diferența acum', 'in-rate': 'Plătești în rate: o parte acum, restul luna viitoare' },
    excursie: { acum: 'O plătești acum', 'saptamana-3': 'O plătești în săptămâna 3', nu: 'Ioana nu merge' },
    invitatie: { 'pe-lista': 'Îl pui pe listă pentru săptămâna viitoare', acum: 'Îl cumperi acum', 'mai-tarziu': 'Hotărăști mai târziu' },
    'ioana-casti': { da: 'Da', nu: 'Nu' },
    'matei-racit': { 'medic-familie': 'Medic de familie + medicamente', 'clinica-privata': 'Clinică privată, fără așteptare' },
    'petrecere-cadou': { 'cumpara-acum': 'Îl cumperi acum, în grabă' },
    'masina-stricata': { 'service-acum': 'O duci la service acum', 'autobuz-apoi-repari': 'Mergi cu autobuzul o săptămână și o repari după' },
    'abonament-vechi': { pastrezi: 'Îl păstrezi', anulezi: 'Îl anulezi' },
    'abonament-proba': { pastrezi: 'O păstrezi', anulezi: 'O anulezi (plătești doar luna începută)' },
    'black-friday-ghete': { da: 'Le iei', nu: 'Nu' },
    'black-friday-oferta-2': { da: 'O iei', nu: 'Nu' },
    'black-friday-oferta-3': { da: 'O iei', nu: 'Nu' },
    'ioana-black-friday': { da: 'I-l iei', nu: 'Nu' }
  };
  // Cum se numește, pe ecranul final, fiecare plată care trece în luna următoare.
  var DATORII = {
    'gaz-regularizare': 'pentru restul facturii la gaz',
    'abonament-vechi': 'pentru abonamentul vechi, pe care l-ai păstrat',
    'abonament-proba': 'pentru abonamentul Ioanei, pe care l-ai păstrat'
  };
  // Două situații care pe ecran sunt o singură carte
  var GRUPURI = { 'abonament-vechi': 'Abonamentele', 'abonament-proba': 'Abonamentele' };
  var PARTI = { nevoi: 'nevoi', neplanificate: 'în afara planului', neprevazute: 'neprevăzute' };

  var saptamana = 0;
  var alese = {};        // { idSituatie: idVarianta } în săptămâna curentă
  var alegeriLuna = {};  // toate alegerile din lună (pentru cărțile care depind una de alta)
  var deRaspuns = [];    // amânatele care au revenit și așteaptă „Mai vrei?”
  var contAles = false;  // s-a hotărât săptămâna asta cât merge în cont?

  function stare() { return Cos.stare(); }
  function textCost(c) {
    return c === null || c === undefined ? 'sumă lipsă' : (c === 0 ? 'nu costă nimic' : Cos.bani(c));
  }
  function costLipsa(c) { return c === null || c === undefined; }

  // Situațiile unei săptămâni.
  // „Petrecerea” apare doar dacă la invitație ai hotărât „mai târziu” (logica nu știe încă asta).
  function situatiiSaptamana(n) {
    return D.situatii.filter(function (s) {
      if (s.saptamana !== n) return false;
      if (s.id === 'petrecere-cadou' && alegeriLuna.invitatie && alegeriLuna.invitatie !== 'mai-tarziu') return false;
      return true;
    });
  }

  // ---------- Desenul unei săptămâni ----------
  function deseneazaSaptamana(rez) {
    $('titlu-saptamana').textContent = 'Săptămâna ' + saptamana + (saptamana === 4 ? ': Black Friday' : '');
    var semne = '';
    for (var i = 1; i <= 4; i++) semne += '<li class="' + (i < saptamana ? 'facut' : i === saptamana ? 'acum' : '') + '"><span class="ascuns-vizual">Săptămâna ' + i + (i === saptamana ? ', acum' : '') + '</span></li>';
    $('semne-saptamani').innerHTML = semne;

    // Cămara: zilele rămase, cu o stare (ajunge / se termină / gol), și ce s-a cumpărat forțat de la colț
    var r = Familia.rezerve(stare());
    var faraColt = Familia.totaluri(stare()).lipsuri.coltLipsa.filter(function (id) { return r[id] === 0; });
    var numeRezerva = function (id) { return D.rezerve.filter(function (x) { return x.id === id; })[0].nume; };
    var mare = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
    // pe ecran, zile întregi (rotunjite în jos) sau „sub 1 zi”, la fel ca pe Listă și în coș
    var textZile = Cos.textZile;
    var html = '';
    D.rezerve.forEach(function (x) {
      var z = r[x.id];
      // culoarea are mereu și un cuvânt lângă ea, ca starea să se vadă și fără culori
      var st = z >= 7 ? ['ajunge', 'ajunge'] : z > 0 ? ['putin', 'se termină'] : ['gol', faraColt.indexOf(x.id) >= 0 ? 'gol. Nici la magazinul de lângă casă nu s-a găsit.' : 'gol'];
      html += '<div class="rezerva stare-' + st[0] + '"><dt>' + mare(x.nume) + '</dt><dd>' + textZile(z) +
        ' <span class="stare">' + st[1] + '</span></dd></div>';
    });
    $('rezerve-luna').innerHTML = html;
    var colt = '';
    if (rez.colt.length) {
      var totalColt = 0, totalSuper = 0;
      colt += '<p class="colt-titlu">Ce ai cumpărat de la magazinul de lângă casă, pentru că nu ajungea</p><ul class="colt">';
      // un „coș de urgență” pe rezervă: 7 zile, mai scump decât la supermarket
      rez.colt.forEach(function (c) {
        var sup = Familia.pretSupermarket(D, c.rezerva);
        totalColt += c.cost;
        totalSuper += sup ? sup.cost : 0;
        colt += '<li><span>' + mare(numeRezerva(c.rezerva)) + ', ' + c.zile + ' zile</span><span>' + Cos.bani(c.cost) +
          (sup ? ' <small>(la supermarket: ' + Cos.bani(sup.cost) + ')</small>' : '') + '</span></li>';
      });
      colt += '</ul><p class="colt-total">Dat la magazinul de lângă casă săptămâna asta: ' + leiFraza(totalColt) +
        (totalSuper ? ', cu ' + leiFraza(totalColt - totalSuper) + ' mai mult decât la supermarket' : '') + '.</p>';
    }
    // ce s-a golit și nu se găsește la colț
    faraColt.forEach(function (id) {
      colt += '<p class="colt-lipsa">Săptămâna asta familia s-a descurcat fără ' + numeRezerva(id) + '. Pune pe listă data viitoare.</p>';
    });
    $('colt-luna').innerHTML = colt;

    // Ce revine după „Amână o săptămână”
    deRaspuns = rez.revin;
    $('bloc-revin').hidden = !deRaspuns.length;
    deseneazaRevin();

    // Cărțile săptămânii
    alese = {};
    var carti = '';
    var grupDesenat = {};
    situatiiSaptamana(saptamana).forEach(function (s) {
      var grup = GRUPURI[s.id];
      if (grup) {
        if (grupDesenat[grup]) return;
        grupDesenat[grup] = true;
        var din = situatiiSaptamana(saptamana).filter(function (x) { return GRUPURI[x.id] === grup; });
        carti += '<article class="carte" aria-labelledby="carte-' + s.id + '"><h3 class="carte-titlu" id="carte-' + s.id + '">' + grup + '</h3>';
        din.forEach(function (x) { carti += '<div class="carte-parte">' + corpCarte(x) + '</div>'; });
        carti += '</article>';
        return;
      }
      carti += '<article class="carte' + (s.tip === 'neprevazut' ? ' carte-neprevazut' : '') + '" aria-labelledby="carte-' + s.id + '">' +
        (s.tip === 'neprevazut' ? '<p class="carte-eticheta">Neprevăzut</p>' : '') +
        corpCarte(s, true) + '</article>';
    });
    $('carti-luna').innerHTML = carti || '<p class="nota">Săptămână liniștită.</p>';

    // Drumul scurt se poate face o dată pe săptămână
    $('drum-scurt').hidden = false;
    $('drum-facut').hidden = true;
    pornesteCont();
    actualizeazaBara();
  }

  function corpCarte(s, cuTitlu) {
    var etichete = VARIANTE[s.id] || {};
    var h = cuTitlu
      ? '<h3 class="carte-titlu" id="carte-' + s.id + '">' + s.text + '</h3>'
      : '<p class="carte-text">' + s.text + '</p>';
    h += '<div class="carte-variante" role="group" aria-label="Ce alegi">';
    s.variante.forEach(function (v) {
      var tarziu = v.maiTarziu ? ' <small>' + (costLipsa(v.maiTarziu.cost) ? 'restul: sumă lipsă' : 'restul: ' + Cos.bani(v.maiTarziu.cost)) +
        (v.maiTarziu.saptamana ? ', în săptămâna ' + v.maiTarziu.saptamana : ', luna viitoare') + '</small>' : '';
      h += '<button type="button" class="varianta" data-act="alege" data-sit="' + s.id + '" data-var="' + v.id + '">' +
        '<span>' + (etichete[v.id] || v.id) + '</span><small class="' + (costLipsa(v.cost) ? 'lipsa' : '') + '">' + textCost(v.cost) + '</small>' + tarziu + '</button>';
    });
    if (s.seAmana) {
      h += '<button type="button" class="varianta varianta-amana" data-act="alege" data-sit="' + s.id + '" data-var="amana"><span>Amână o săptămână</span><small>vezi săptămâna viitoare dacă o mai vrei</small></button>';
    }
    h += '</div><p class="carte-rezultat" id="rez-' + s.id + '" hidden></p>';
    return h;
  }

  function deseneazaRevin() {
    var h = '';
    deRaspuns.forEach(function (a) {
      var titlu = a.tip === 'produs' ? Cos.nume(a.id) + (a.cant > 1 ? ' × ' + a.cant : '') : D.situatii.filter(function (s) { return s.id === a.id; })[0].text;
      h += '<div class="revine"><p>Mai vrei: <b>' + titlu + '</b>?</p><div class="revine-actiuni">' +
        '<button type="button" class="buton buton-mic" data-act="revine" data-id="' + a.id + '" data-vrea="da">Da, îl iau</button>' +
        '<button type="button" class="buton buton-mic buton-linie" data-act="revine" data-id="' + a.id + '" data-vrea="nu">Nu mai vreau</button></div></div>';
    });
    $('revin-luna').innerHTML = h;
  }

  function cateRaman() {
    return situatiiSaptamana(saptamana).filter(function (s) { return !alese[s.id]; }).length;
  }

  function actualizeazaBara() {
    var n = cateRaman();
    var b = $('saptamana-urmatoare');
    b.textContent = saptamana < 4 ? 'Săptămâna ' + (saptamana + 1) : 'Încheie luna';
    b.disabled = !contAles || n > 0;
    $('sumar-saptamana').innerHTML = !contAles
      ? '<span>Întâi hotărăște cât pui în cont.</span>'
      : n
        ? '<span>Mai ai de ales la ' + (n === 1 ? '1 carte' : n + ' cărți') + '.</span>'
        : '<span>Ai ales tot ce era de ales săptămâna asta.</span>';
    Cos.antet();
  }

  // ---------- Pornirea lunii și trecerea săptămânilor ----------
  function urmatoarea() {
    saptamana++;
    var rez = Familia.incepeSaptamana(stare());
    Cos.mergiLa('luna');
    deseneazaSaptamana(rez);
    $('titlu-saptamana').focus({ preventScroll: true });
  }

  // ---------- „Câți pui în cont?”, la începutul fiecărei săptămâni, înainte de cărți ----------
  function pornesteCont() {
    contAles = false;
    $('dupa-cont').hidden = true;
    var t = Familia.totaluri(stare());
    var lipsuri = t.lipsuri;
    var areBani = t.liberi > 0;
    $('cont-alegere').hidden = !areBani;
    $('cont-mai-departe').hidden = areBani;
    $('cont-ales').hidden = true;
    $('suma-scrisa').value = '';
    $('suma-eroare').textContent = '';
    $('suma-scrisa').setAttribute('aria-invalid', 'false');
    $('cont-ramas').innerHTML = areBani
      ? 'Acum ai <b>' + leiFraza(t.liberi) + '</b> liberi.'
      : 'Nu ai bani liberi de pus în cont săptămâna asta.';
    $('cont-nota').textContent = lipsuri.fixeFaraSuma.length || lipsuri.produseFaraPret.length || lipsuri.situatiiFaraCost.length
      ? 'Atenție: unele sume sunt încă lipsă, așa că suma de mai sus nu e cea reală.'
      : 'Ce pui în cont rămâne acolo. Dacă rămâi fără bani liberi, plățile se iau din cont.';
  }

  // După alegere apar cărțile săptămânii (și restul blocurilor)
  function gataCont(text) {
    contAles = true;
    $('cont-alegere').hidden = true;
    $('cont-mai-departe').hidden = true;
    $('cont-ales').hidden = false;
    $('cont-ales').textContent = text;
    $('dupa-cont').hidden = false;
    anunt.textContent = text;
    actualizeazaBara();
    $('titlu-carti').setAttribute('tabindex', '-1');
    $('titlu-carti').focus({ preventScroll: true });
  }

  function mutaInCont(sumaLei) {
    var r = Familia.puneInCont(stare(), sumaLei);
    // după mutare, blocul arată ce a rămas liber (altfel rămânea suma de dinainte)
    $('cont-ramas').innerHTML = 'Acum ai <b>' + leiFraza(Familia.totaluri(stare()).liberi) + '</b> liberi.';
    gataCont(r.mutat
      ? 'Ai pus ' + leiFraza(r.mutat) + ' în cont. În cont ai acum ' + leiFraza(r.cont) + '.'
      : 'Săptămâna asta n-ai pus nimic în cont.');
  }

  // Ce scrie jucătorul: „1.234,50” sau „1234.5” (aceeași funcție ca pe Listă, din cos.js)
  var citesteSuma = Cos.citesteSuma;

  // ---------- Finalul lunii ----------
  function finalul() {
    Cos.mergiLa('final');
    pornesteMasuratori();
    pornestePusculita();
    deseneazaFinal();
    $('titlu-final').focus({ preventScroll: true });
  }

  // ---------- Cele 3 măsurători ale lunii (indicatorii) ----------
  // Bonul lunii stă ascuns până răspunzi la „Cât crezi că ai cheltuit?”, ca să nu vezi totalul înainte.
  var raspunsRegret = {};   // { idProdus: 'da' (aș mai cumpăra) / 'nu' (nu aș mai cumpăra) }
  function cheltuitLuna() {
    var t = Familia.totaluri(stare());
    return t.fixe + t.nevoi + t.neplanificate + t.neprevazute;
  }
  function pornesteMasuratori() {
    raspunsRegret = {};
    scopAles = null;
    $('estimare-form').hidden = false;
    $('estimare-rezultat').hidden = true;
    $('masuratori-rest').hidden = true;
    $('final-detalii').hidden = true;
    $('estimare-suma').value = '';
    $('estimare-eroare').textContent = '';
  }
  function arataEstimarea(crezut) {
    var e = Familia.indicatorEstimare(crezut, cheltuitLuna());
    $('estimare-rezultat').innerHTML = 'Ai crezut <b>' + leiFraza(e.crezut) + '</b>. Ai cheltuit <b>' + leiFraza(e.real) + '</b>. ' +
      'Diferența e ' + e.procent + '%, deci e ' + e.marime + '. <span class="nota-mica">(Sub ' + Familia.PRAG_ESTIMARE +
      '% o numim „mică”.)</span>';
    $('estimare-form').hidden = true;
    $('estimare-rezultat').hidden = false;
    $('masuratori-rest').hidden = false;
    $('final-detalii').hidden = false;
    // 2. Cumpărat după plan
    var p = Familia.indicatorPlan(stare());
    $('plan-rezultat').textContent = p.procent === null
      ? 'N-ai cumpărat nimic din magazin luna asta.'
      : 'Din ' + leiFraza(p.peLista + p.inAfara) + ' dați în magazin, ' + p.procent + '% au fost pe produse de pe listă.';
    deseneazaRegret();
    anunt.textContent = 'Ai cheltuit ' + leiFraza(e.real) + '. Diferența față de ce ai crezut e ' + e.procent + '%.';
  }
  // „1 cumpărătură”, „3 cumpărături”, „20 de cumpărături”
  function cumparaturi(n) { return n === 1 ? '1 cumpărătură' : n + ((n > 0 && n % 100 === 0) || n % 100 >= 20 ? ' de cumpărături' : ' cumpărături'); }
  // 3. Regret: fiecare cumpărătură din afara listei, cu „Aș mai cumpăra” / „Nu aș mai cumpăra”
  function deseneazaRegret() {
    var lista = Familia.inAfaraListei(stare());
    if (!lista.length) { $('regret').innerHTML = '<p class="masura-rezultat">N-ai cumpărat nimic în afara listei.</p>'; return; }
    var html = '<ul class="regret-lista">';
    lista.forEach(function (x) {
      var r = raspunsRegret[x.id];
      html += '<li><span>' + Cos.nume(x.id) + (x.cant > 1 ? ' × ' + x.cant : '') + '</span><span class="regret-butoane" role="group" aria-label="' + Cos.nume(x.id) + '">' +
        '<button type="button" class="buton buton-mic buton-linie" data-regret="' + x.id + '" data-r="da" aria-pressed="' + (r === 'da') + '">Aș mai cumpăra</button>' +
        '<button type="button" class="buton buton-mic buton-linie" data-regret="' + x.id + '" data-r="nu" aria-pressed="' + (r === 'nu') + '">Nu aș mai cumpăra</button>' +
        '</span></li>';
    });
    html += '</ul>';
    var raspunse = lista.map(function (x) { return raspunsRegret[x.id]; }).filter(Boolean);
    var g = Familia.indicatorRegret(raspunse);
    html += '<p class="masura-rezultat" id="regret-rezultat">' + (raspunse.length < lista.length
      ? 'Răspunde la fiecare, ca să vezi rezultatul.'
      : 'Din ' + cumparaturi(g.n) + ' în afara listei, ai fi regretat ' + g.m + '.') + '</p>';
    $('regret').innerHTML = html;
  }

  // ---------- Pentru ce strângeți? (js/scop-familie.js) ----------
  // Calculele sunt toate în ScopFamilie; aici doar se desenează. Se redesenează la pușculiță și la regret.
  var scopAles = null;
  function deseneazaScopul() {
    var S = ScopFamilie;
    $('scopuri-familie').innerHTML = S.SCOPURI.map(function (x) {
      return '<button type="button" class="buton buton-linie scop-familie" data-scop-familie="' + x.id + '" aria-pressed="' + (scopAles === x.id) + '">' +
        '<span>' + x.nume + '</span> <b>' + Cos.bani(x.suma) + '</b></button>';
    }).join('');
    var p = scopAles ? S.plan(stare(), scopAles, raspunsRegret) : null;
    $('scop-rezultat').textContent = p ? p.text : '';
    $('scop-rezultat').hidden = !p;
    var i = S.impuls(stare(), raspunsRegret);
    $('scop-impuls').innerHTML = i.luna > 0
      ? 'Luna asta ai dat <b>' + S.leiText(i.luna) + '</b> pe lucruri din afara listei. Douăsprezece luni ca asta fac <b>' + S.leiText(i.an) + '</b>.' +
        (i.regretat > 0 ? ' Din ele, ai regreta <b>' + S.leiText(i.regretat) + '</b> pe lună.' : '')
      : 'Luna asta n-ai luat nimic din afara listei.';
  }

  // „Cât pui deoparte în pușculiță?”: între 0 și banii rămași. Ce trece de bani e dezactivat sau refuzat.
  function ramasi() { return Math.max(0, Familia.totaluri(stare()).liberi); }
  function pornestePusculita() {
    var max = ramasi();
    $('pusculita-ramas').innerHTML = max > 0
      ? 'Ți-au rămas <b>' + leiFraza(max) + '</b>. Cât pui deoparte, din ei?'
      : 'Nu ți-au rămas bani de pus deoparte luna asta.';
    document.querySelectorAll('[data-pusculita]').forEach(function (b) {
      var v = b.dataset.pusculita;
      b.disabled = v !== 'tot' && Number(v) > max;
    });
    $('pusculita-tot').textContent = 'Tot (' + Cos.bani(max) + ')';
    $('pusculita-alegere').hidden = false;
    $('pusculita-ales').hidden = true;
    $('pusculita-suma').value = '';
    $('pusculita-eroare').textContent = '';
    $('pusculita-suma').setAttribute('aria-invalid', 'false');
  }
  function punePusculita(sumaLei) {
    var r = Familia.punePusculita(stare(), sumaLei);
    if (!r.ok) return r;
    var text = 'Ai pus ' + leiFraza(r.pus) + ' deoparte.';
    // după alegere, întrebarea dispare; rămâne doar cât ai avut
    var t = Familia.totaluri(stare());
    $('pusculita-ramas').innerHTML = 'Ți-au rămas <b>' + leiFraza(Math.max(0, t.liberi + t.pusInPusculita)) + '</b> la sfârșitul lunii.';
    $('pusculita-alegere').hidden = true;
    $('pusculita-ales').hidden = false;
    $('pusculita-ales').textContent = text;
    anunt.textContent = text;
    deseneazaFinal();
    Cos.antet();
    return r;
  }

  function deseneazaFinal() {
    var s = stare();
    var t = Familia.totaluri(s);
    var lun = t;
    var L = lun.lipsuri;
    var liberiSfarsit = t.liberi;
    var lipsaFixe = L.fixeFaraSuma.length > 0;
    var lipsaAlte = L.produseFaraPret.length + L.situatiiFaraCost.length + L.coltFaraPret.length > 0;
    // „sumă lipsă” când nu știm nimic; „X lei + sume lipsă” când știm doar o parte
    function rand(dt, val, lipsa, cls) {
      var text = !lipsa ? Cos.bani(val) : val === 0 ? 'sumă lipsă' : Cos.bani(val) + ' + sume lipsă';
      return '<div class="' + (cls || '') + '"><dt>' + dt + '</dt><dd class="' + (lipsa ? 'lipsa' : '') + '">' + text + '</dd></div>';
    }
    // fixele pe grupe (din date, doar pentru afișare)
    var grupe = {};
    D.fixe.forEach(function (f) {
      if (f.sezon === 'cald') return;
      grupe[f.grupa] = grupe[f.grupa] || { suma: 0, lipsa: false };
      if (typeof f.suma === 'number') grupe[f.grupa].suma += f.suma; else grupe[f.grupa].lipsa = true;
    });
    var subFixe = Object.keys(grupe).map(function (g) {
      return '<div class="sub"><dt>' + g + '</dt><dd class="' + (grupe[g].lipsa ? 'lipsa' : '') + '">' +
        (grupe[g].lipsa ? 'sumă lipsă' : Cos.bani(grupe[g].suma)) + '</dd></div>';
    }).join('');
    $('bon-luna').innerHTML =
      rand('Cheltuieli fixe (casa, facturi, mașina, copiii)', t.fixe, lipsaFixe) + subFixe +
      rand('Nevoi', t.nevoi, lipsaAlte) +
      rand('Neplanificate', t.neplanificate, lipsaAlte, 'afara') +
      rand('Neprevăzute reale', t.neprevazute, lipsaAlte) +
      rand('În contul de economii', t.cont, false, 'total') +
      rand('În pușculiță', t.pusculita, L.pusDeoparteLipsa) +
      rand('Bani liberi', t.liberi, lipsaFixe);

    // Fapte, fără lecție
    var f = [];
    // cât ai avut la sfârșit, înainte să alegi pușculița (pușculița nu mai plătește nimic în timpul lunii)
    var avut = liberiSfarsit + t.pusInPusculita;
    f.push(avut < 0 ? 'Ai terminat luna pe minus: ' + leiFraza(-avut) + '.' : 'Ai ajuns la sfârșitul lunii cu ' + leiFraza(avut) + '.');
    f.push(t.pusInCont ? 'Ai pus în cont, în total: ' + leiFraza(t.pusInCont) + '.' : 'N-ai pus nimic în cont luna asta.');
    var dinCont = t.dinCont.reduce(function (a, x) { return a + x.suma; }, 0);
    if (dinCont) f.push('Din contul de economii ai scos ' + leiFraza(dinCont) + '.');
    if (lun.extraColt > 0) f.push('Din nevoi, ' + leiFraza(lun.extraColt) + ' în plus pentru că ai cumpărat de la magazinul de lângă casă.');
    if (lun.amanate) f.push('Ai amânat ' + (lun.amanate === 1 ? '1 lucru' : lun.amanate + ' lucruri') + '. Ai mai cumpărat ' + lun.amanateCumparate + '.');
    var m = Cos.matei();
    f.push('Matei a pus în coș: ' + Cos.nume(m.id) + '. ' + (m.scos ? 'L-ai scos.' : 'A rămas acolo.'));
    // Ce rămâne de plătit în decembrie: rata a doua la gaz, abonamentele păstrate.
    var urm = Familia.lunaViitoare(s);
    if (urm.total > 0) {
      f.push('În ' + D.luni[1] + ' ai deja de plătit ' + leiFraza(urm.total) + ': ' + urm.randuri.map(function (r) {
        return leiFraza(r.suma) + ' ' + (DATORII[r.id] || 'pentru o plată amânată');
      }).join('; ') + '.');
    } else {
      f.push('În ' + D.luni[1] + ' nu ai nimic de plătit în plus din luna asta.');
    }
    $('fapte-luna').innerHTML = f.map(function (x) { return '<li>' + x + '</li>'; }).join('');
    deseneazaScopul(); // economiile s-au putut schimba (pușculița)
    $('final-lipsuri').textContent = lipsaFixe || lipsaAlte
      ? 'Unele prețuri și sume sunt încă lipsă (le completăm înainte de predare), așa că cifrele de mai sus nu sunt încă cele reale.'
      : '';
  }

  // ---------- Clicuri ----------
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var act = b.dataset.act;

    if (b.id === 'porneste-luna') return urmatoarea();

    if (act === 'alege') {
      var idS = b.dataset.sit, idV = b.dataset.var;
      if (alese[idS]) return;
      var r = Familia.aplicaSituatie(stare(), idS, idV);
      if (!r.ok) return;
      alese[idS] = idV;
      alegeriLuna[idS] = idV;
      // marchează alegerea și blochează cartea
      document.querySelectorAll('[data-act="alege"][data-sit="' + idS + '"]').forEach(function (x) {
        x.disabled = true;
        x.classList.toggle('aleasa', x === b);
        if (x === b) x.setAttribute('aria-pressed', 'true');
      });
      var p = $('rez-' + idS);
      p.hidden = false;
      p.textContent = idV === 'amana' ? 'Amânat: revine săptămâna viitoare.'
        : r.parte === null ? 'Nu ai cheltuit nimic.'
        : r.parte === 'venit' ? 'Ai primit ' + (r.costLipsa ? 'o sumă încă lipsă' : leiFraza(r.cost)) + '.'
        : (r.costLipsa ? 'Sumă încă lipsă' : leiFraza(r.cost)) + ', la ' + PARTI[r.parte] + '.';
      anunt.textContent = p.textContent;
      actualizeazaBara();
      return;
    }

    if (act === 'revine') {
      Familia.raspundeAmanat(stare(), b.dataset.id, b.dataset.vrea === 'da');
      deRaspuns = deRaspuns.filter(function (a) { return a.id !== b.dataset.id; });
      deseneazaRevin();
      $('bloc-revin').hidden = !deRaspuns.length;
      anunt.textContent = b.dataset.vrea === 'da' ? 'Cumpărat.' : 'Nu l-ai mai luat.';
      // după ultimul răspuns, focusul merge pe titlul săptămânii (blocul dispare)
      if (!deRaspuns.length) $('titlu-saptamana').focus({ preventScroll: true });
      Cos.antet();
      return;
    }

    if (b.id === 'drum-scurt') {
      Cos.deschideDrum(function (valoareCos) {
        Cos.mergiLa('luna');
        $('drum-scurt').hidden = true;
        $('drum-facut').hidden = false;
        $('drum-facut').textContent = valoareCos.produse
          ? 'Ai făcut drumul la magazin săptămâna asta.'
          : 'Ai trecut pe la magazin, dar n-ai cumpărat nimic.';
        actualizeazaBara();
        $('titlu-drum').setAttribute('tabindex', '-1');
        $('titlu-drum').focus();
      });
      return;
    }

    if (b.id === 'saptamana-urmatoare') {
      if (cateRaman()) return;
      if (!contAles || cateRaman()) return;
      if (saptamana < 4) urmatoarea(); else finalul();
      return;
    }

    if (b.dataset.pune) {
      var t = Familia.totaluri(stare());
      var s = { nimic: 0, jumatate: Math.floor(t.liberi * 100 / 2) / 100, tot: t.liberi }[b.dataset.pune];
      return mutaInCont(s);
    }

    if (b.id === 'cont-mai-departe') return gataCont('Săptămâna asta n-ai avut ce pune în cont.');

    // regret: „Aș mai cumpăra” / „Nu aș mai cumpăra”; focusul rămâne pe butonul apăsat
    if (b.dataset.regret) {
      raspunsRegret[b.dataset.regret] = b.dataset.r;
      deseneazaRegret();
      var inapoi = document.querySelector('[data-regret="' + b.dataset.regret + '"][data-r="' + b.dataset.r + '"]');
      if (inapoi) inapoi.focus();
      var rr = $('regret-rezultat');
      if (rr) anunt.textContent = rr.textContent;
      deseneazaScopul();
      return;
    }

    // scopul familiei: un singur buton apăsat; focusul rămâne pe el după redesenare
    if (b.dataset.scopFamilie) {
      scopAles = b.dataset.scopFamilie;
      deseneazaScopul();
      var ales = document.querySelector('[data-scop-familie="' + scopAles + '"]');
      if (ales) ales.focus();
      anunt.textContent = $('scop-rezultat').textContent;
      return;
    }

    // pușculița, pe ecranul final: 0, 500, 1.000 sau tot
    if (b.dataset.pusculita) {
      var v = b.dataset.pusculita;
      return punePusculita(v === 'tot' ? ramasi() : Number(v));
    }
  });

  // „Cât crezi că ai cheltuit în noiembrie?”: o sumă de cel puțin 0
  $('estimare-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var n = citesteSuma($('estimare-suma').value);
    var err = n === null ? 'Scrie o sumă, de exemplu 8.000. Nu trebuie să fie exactă.'
      : isNaN(n) || n < 0 ? 'Suma trebuie să fie un număr de cel puțin 0, de exemplu 8.000.' : '';
    $('estimare-eroare').textContent = err;
    $('estimare-suma').setAttribute('aria-invalid', err ? 'true' : 'false');
    if (!err) arataEstimarea(n);
  });

  $('pusculita-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var n = citesteSuma($('pusculita-suma').value);
    var max = ramasi();
    var err = '';
    if (n === null) err = 'Scrie o sumă, de exemplu 500.';
    else if (isNaN(n) || n < 0) err = 'Suma trebuie să fie un număr de cel puțin 0, de exemplu 500 sau 250,50.';
    else if (n > max) err = 'Ți-au rămas doar ' + leiFraza(max) + '. Scrie o sumă mai mică sau apasă „Tot”.';
    $('pusculita-eroare').textContent = err;
    $('pusculita-suma').setAttribute('aria-invalid', err ? 'true' : 'false');
    if (!err) punePusculita(n);
  });

  $('suma-cont').addEventListener('submit', function (e) {
    e.preventDefault();
    var n = citesteSuma($('suma-scrisa').value);
    var max = Familia.totaluri(stare()).liberi;
    var err = '';
    if (n === null) err = 'Scrie o sumă, de exemplu 500.';
    else if (isNaN(n) || n < 0) err = 'Suma trebuie să fie un număr, de exemplu 500 sau 250,50.';
    else if (n > max) err = 'Ai doar ' + leiFraza(max) + ' liberi. Scrie o sumă mai mică sau apasă „Tot”.';
    $('suma-eroare').textContent = err;
    $('suma-scrisa').setAttribute('aria-invalid', err ? 'true' : 'false');
    if (!err) mutaInCont(n);
  });
})();
