// joc.js: fazele jocului (start → răscruci → ieșire → rezultat), scorul,
// ecranul de rezultat și numerele anonime.
// Textele vin din date.js; aici sunt doar etichetele interfeței.

// ---------- Scorul (funcția reală, folosită și la testele de echilibru) ----------
// Primește codurile profilurilor alese, în ordine (ex. ['E','P','V',...]).
// Întoarce profilurile ordonate: întâi cel cu cele mai multe uși; la egalitate, cel ales mai aproape de final.
function calculeazaProfiluri(coduri) {
  var info = {};
  coduri.forEach(function (c, i) {
    if (!info[c]) info[c] = { cod: c, numar: 0, ultim: -1 };
    info[c].numar++;
    info[c].ultim = i;
  });
  return Object.keys(info).map(function (k) { return info[k]; })
    .sort(function (a, b) { return b.numar - a.numar || b.ultim - a.ultim; });
}

(function () {
  var N = INTREBARI.length;
  var faraMiscare = window.matchMedia('(prefers-reduced-motion: reduce)');

  var $ = function (id) { return document.getElementById(id); };
  var corp = document.body;
  var carte = $('carte');
  var anunt = $('anunt');

  var faza = 'start';   // start | replica | intrebare | mers | rezultat
  var zona = 1;
  var raspunsuri = [];  // codurile profilurilor alese
  var usiAlese = [];    // indexul ușii (0..3) la fiecare răscruce
  var runda = 0;        // crește la fiecare joc nou; pașii vechi care încă așteaptă se opresc singuri

  // ---------- Numere anonime (doar în acest browser) ----------
  var CHEIE = 'equi5-labirint-numere';
  function citesteNumere() {
    var gol = { inceput: 0, terminat: 0, profiluri: {}, scopDa: 0, scopNu: 0 };
    try { return Object.assign(gol, JSON.parse(localStorage.getItem(CHEIE)) || {}); } catch (e) { return gol; }
  }
  function numara(fn) {
    var n = citesteNumere();
    fn(n);
    try { localStorage.setItem(CHEIE, JSON.stringify(n)); } catch (e) { /* fără localStorage: nu numărăm */ }
  }
  // Fiecare număr se adună o singură dată pe joc, chiar dacă jucătorul dă „Înapoi” și ajunge iar acolo.
  // Steagurile stau în memorie și se resetează doar la joc nou (pagină nouă, „Joacă din nou”).
  var numarat = {};
  function oData(ce, fn) {
    if (numarat[ce]) return false;
    numarat[ce] = true;
    numara(fn);
    return true;
  }
  function jocNou() { numarat = {}; arataStart(); }

  // ---------- Mici ajutoare de limbă ----------
  // „1 ușă”, „5 uși”, „20 de uși” (în română, de la 20 în sus se pune „de”)
  function cuDe(n, unu, multe) {
    if (n === 1) return '1 ' + unu;
    var r = n % 100;
    return n + (r === 0 || r >= 20 ? ' de ' : ' ') + multe;
  }
  function suma(n) {
    var text = n.toLocaleString('ro-RO', { maximumFractionDigits: 2 });
    if (n === 1) return '1 leu';
    var r = Math.round(n) % 100;
    return text + (Number.isInteger(n) && (r === 0 || r >= 20) ? ' de lei' : ' lei');
  }
  // Acceptă „1.000”, „1 000”, „12,50”
  function citesteLei(text) {
    var t = String(text || '').trim().replace(/\s/g, '');
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '');
    t = t.replace(',', '.');
    if (!/^\d+(\.\d+)?$/.test(t)) return NaN;
    return parseFloat(t);
  }
  function anunta(text) { anunt.textContent = ''; setTimeout(function () { anunt.textContent = text; }, 30); }

  // ---------- Antetul: numele zonei și cele 8 semne de progres ----------
  var progres = $('progres');
  for (var i = 0; i < N; i++) progres.appendChild(document.createElement('li'));
  function actualizeazaAntet() {
    $('zona-nume').textContent = faza === 'start' || faza === 'rezultat' ? 'The Maze' : ZONE[zona - 1].nume;
    Array.prototype.forEach.call(progres.children, function (li, k) {
      li.className = k < raspunsuri.length ? 'facut' : (faza !== 'start' && k === zona - 1 ? 'curent' : '');
      if (k < raspunsuri.length) li.style.setProperty('--culoare-profil', PROFILURI[raspunsuri[k]].culoare);
    });
    $('progres-text').textContent = faza === 'start' ? '' : 'Răscrucea ' + Math.min(zona, N) + ' din ' + N;
    $('harta').setAttribute('aria-label', Labirint.descriere(Math.min(zona, N)));
  }

  // ---------- Ecranul de start ----------
  function arataStart() {
    runda++;
    faza = 'start'; zona = 1; raspunsuri = []; usiAlese = [];
    corp.className = corp.className.replace(/\bfaza-\S+/g, '').trim() + ' faza-joc';
    $('rezultat').hidden = true;
    $('ecran-joc').hidden = false;
    Labirint.reset();
    carte.innerHTML =
      '<div class="start">' +
        '<h1 class="start-titlu">' + TEXTE.titluStart + '</h1>' +
        '<p class="start-text">' + TEXTE.propozitieStart + '</p>' +
        '<p class="scopul-jocului"><b>Ce înveți:</b> ' + TEXTE.scopulJocului + '</p>' +
        '<ol class="start-pasi" aria-label="Cum se joacă">' + TEXTE.instructiuni.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol>' +
        '<p class="start-fapt">' + TEXTE.faptStart + '</p>' +
        '<button type="button" class="buton buton-plin" id="buton-start">' + TEXTE.butonStart + '</button>' +
        '<p class="nota">' + TEXTE.notaDate + '</p>' +
      '</div>';
    $('buton-start').addEventListener('click', porneste);
    actualizeazaAntet();
  }

  function porneste() {
    var r = ++runda;
    oData('inceput', function (n) { n.inceput++; });
    faza = 'replica'; zona = 1;
    actualizeazaAntet();
    Labirint.graveaza(1).then(function () { if (r === runda) intraInZona(1, r); });
    carte.innerHTML = '';
  }

  // ---------- O răscruce: întâi replica zonei, apoi întrebarea ----------
  function intraInZona(z, r) {
    zona = z;
    faza = 'replica';
    actualizeazaAntet();
    Labirint.camera(z);
    Labirint.arataUsi(z);
    carte.innerHTML =
      '<div class="replica">' +
        '<p class="zona-titlu">' + ZONE[z - 1].nume + '</p>' +
        '<p class="replica-text">' + ZONE[z - 1].replica + '</p>' +
      '</div>';
    anunta(ZONE[z - 1].nume + '. ' + ZONE[z - 1].replica);
    // un click sau o tastă sare peste replică; altfel trece singură după ~1,4 s
    var gata;
    var asteptare = new Promise(function (rezolva) { gata = rezolva; });
    var cronometruReplica = setTimeout(gata, faraMiscare.matches ? 600 : 1400);
    // doar un click nou sare replica, nu click-ul pe ușă care ne-a adus aici
    var inceput = performance.now();
    var laClick = function (e) { if (e.timeStamp >= inceput) gata(); };
    carte.addEventListener('click', laClick);
    sariReplica = gata;
    asteptare.then(function () {
      carte.removeEventListener('click', laClick);
      clearTimeout(cronometruReplica);
      if (r === runda && faza === 'replica') arataIntrebarea(z);
    });
  }
  var sariReplica = null;

  function arataIntrebarea(z) {
    faza = 'intrebare';
    sariReplica = null;
    var q = INTREBARI[z - 1];
    var html =
      '<div class="intrebare">' +
        '<h2 class="intrebare-text" id="intrebare-text" tabindex="-1">' + q.text + '</h2>' +
        '<div class="usi" role="group" aria-labelledby="intrebare-text">';
    q.variante.forEach(function (v, k) {
      var litera = 'ABCD'[k];
      html += '<button type="button" class="usa" data-index="' + k + '" aria-keyshortcuts="' + litera + '">' +
        '<span class="usa-litera" aria-hidden="true">' + litera + '</span>' +
        '<span class="usa-text"><span class="ascuns-vizual">Ușa ' + litera + ': </span>' + v.text + '</span></button>';
    });
    html += '</div></div>';
    var aveaFocusPeUsa = document.activeElement && document.activeElement.classList.contains('usa');
    carte.innerHTML = html;
    Array.prototype.forEach.call(carte.querySelectorAll('.usa'), function (b) {
      b.addEventListener('click', function () { alege(+b.getAttribute('data-index')); });
    });
    anunta('Răscrucea ' + z + ' din ' + N + '. ' + q.text);
    // cine joacă de la tastatură rămâne pe uși
    if (aveaFocusPeUsa || tastatura) carte.querySelector('.usa').focus({ preventScroll: true });
  }

  // ---------- Alegerea unei uși ----------
  function alege(k) {
    if (faza !== 'intrebare') return;
    var r = runda;
    faza = 'mers';
    var z = zona;
    var v = INTREBARI[z - 1].variante[k];
    raspunsuri.push(v.profil);
    usiAlese.push(k);
    Array.prototype.forEach.call(carte.querySelectorAll('.usa'), function (b, j) {
      b.disabled = true;
      if (j === k) b.classList.add('aleasa');
    });
    actualizeazaAntet();
    Labirint.mergiLaUsa(z, k).then(function () {
      if (r !== runda) return;
      if (z < N) {
        zona = z + 1;
        Labirint.camera(zona);
        return Labirint.graveaza(zona).then(function () { if (r === runda) intraInZona(zona, r); });
      }
      return Labirint.iesi().then(function () { if (r === runda) arataRezultat(); });
    });
  }

  // Tastele A, B, C, D aleg ușa; orice tastă sare peste replică
  var tastatura = false;
  document.addEventListener('keydown', function (e) {
    tastatura = true;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (faza === 'replica' && sariReplica && e.key !== 'Tab') { sariReplica(); return; }
    var k = 'abcd'.indexOf(String(e.key).toLowerCase());
    if (k >= 0 && faza === 'intrebare') { e.preventDefault(); alege(k); }
  });
  document.addEventListener('pointerdown', function () { tastatura = false; });

  // ---------- Ecranul de rezultat ----------
  var profil, alDoilea;

  function arataRezultat() {
    faza = 'rezultat';
    var ordine = calculeazaProfiluri(raspunsuri);
    profil = ordine[0];
    alDoilea = ordine[1] || null;
    var p = PROFILURI[profil.cod];
    // a doua oară în același joc (după „Înapoi”): păstrăm ce ai scris pe card
    var revenire = !!numarat.terminat;
    var bifat = document.querySelector('input[name="scop"]:checked');
    bifat = revenire && bifat ? bifat.value : null;
    // profilul se numără doar prima dată (dacă după „Înapoi” alegi altă ușă, rămâne cel de atunci)
    oData('terminat', function (n) { n.terminat++; n.profiluri[profil.cod] = (n.profiluri[profil.cod] || 0) + 1; });

    corp.className = corp.className.replace(/\bfaza-\S+/g, '').trim() + ' faza-rezultat';
    corp.style.setProperty('--culoare-profil', p.culoare);
    $('ecran-joc').hidden = true;
    $('rezultat').hidden = false;
    actualizeazaAntet();
    var rez = $('rezultat');
    rez.hidden = false;
    window.scrollTo(0, 0);

    deseneazaMedalia($('medalie'), profil.cod);
    $('rez-nume').textContent = p.nume;
    $('rez-descriere').textContent = p.peScurt;
    $('rez-colegi').textContent = p.colegii;
    $('rez-sfat').textContent = p.sfat;

    // Harta drumului: cele 8 uși, cu litera ușii și a profilului
    var bara = $('bara-drum');
    bara.innerHTML = '';
    raspunsuri.forEach(function (c, k) {
      var s = document.createElement('li');
      s.style.setProperty('--culoare-profil', PROFILURI[c].culoare);
      // plăcuțele profilului tău sunt pline (labirint.css, .principal): se deosebesc prin umplere, nu prin culoare
      if (c === profil.cod) s.className = 'principal';
      s.innerHTML = '<span class="bara-usa">' + 'ABCD'[usiAlese[k]] + '</span><span class="bara-profil">' + c + '</span>' +
        '<span class="ascuns-vizual">Răscrucea ' + (k + 1) + ': ușa ' + 'ABCD'[usiAlese[k]] + ', ' + PROFILURI[c].nume + '</span>';
      bara.appendChild(s);
    });
    var cuvinte = cuDe(profil.numar, 'ușă', 'uși') + ' de ' + p.scurt;
    if (alDoilea) cuvinte += ', ' + alDoilea.numar + ' de ' + PROFILURI[alDoilea.cod].scurt;
    $('drum-cuvinte').textContent = cuvinte + '.';

    // Scopurile: ale profilului, apoi (dacă există) ale celui de-al doilea
    $('scopuri-1').innerHTML = optiuniScop(p.scopuri, 'a');
    if (alDoilea) {
      $('al-doilea').hidden = false;
      $('al-doilea-nume').textContent = PROFILURI[alDoilea.cod].nume;
      $('scopuri-2').innerHTML = optiuniScop(PROFILURI[alDoilea.cod].scopuri, 'b');
    } else $('al-doilea').hidden = true;
    if (!revenire) {
      provocareNoua();
      $('scop-liber').value = '';
      $('cost').value = '';
      $('pe-saptamana').value = '30';
    }
    // scopul bifat rămâne bifat, dacă există și în lista nouă (profilul se poate schimba)
    Array.prototype.forEach.call(document.querySelectorAll('input[name="scop"]'), function (x) { if (x.value === bifat) x.checked = true; });
    // ai răspuns deja în jocul ăsta (apoi ai dat „Înapoi”): butoanele rămân blocate
    $('scop-da').disabled = $('scop-nu').disabled = !!numarat.scop;
    $('scop-multumim').hidden = !numarat.scop;
    actualizeazaCardul();
    deseneazaProvocarea();

    anunta('Ai ieșit din labirint ca ' + p.nume + '.');
    setTimeout(function () { $('rez-nume').focus({ preventScroll: true }); }, 50);
  }

  function optiuniScop(lista, prefix) {
    return lista.map(function (s, k) {
      return '<label class="scop"><input type="radio" name="scop" value="' + s.replace(/"/g, '&quot;') + '" id="scop-' + prefix + k + '">' +
        '<span>' + s + '</span></label>';
    }).join('');
  }

  // ---------- Cardul „Scopul meu de economisire” ----------
  // Întoarce datele cardului sau ce lipsește
  function dateCard() {
    var ales = document.querySelector('input[name="scop"]:checked');
    var liber = $('scop-liber').value.trim();
    var scop = liber || (ales ? ales.value : '');
    var cost = citesteLei($('cost').value);
    var sapt = citesteLei($('pe-saptamana').value);
    var lipsa = [];
    if (!scop) lipsa.push('alege un scop sau scrie-l tu');
    if (!(cost > 0)) lipsa.push('scrie cât costă (un număr mai mare ca 0)');
    if (!(sapt > 0)) lipsa.push('scrie cât pui deoparte pe săptămână (un număr mai mare ca 0)');
    if (lipsa.length) return { lipsa: lipsa };
    // Aceeași funcție ca în „Săptămâna tentațiilor”, ca cifrele să coincidă (socotește în bani, fără erori de virgulă)
    var saptamani = Provocare.saptamani(cost, sapt);
    var data = new Date();
    data.setDate(data.getDate() + saptamani * 7);
    return {
      scop: scop, cost: cost, sapt: sapt, saptamani: saptamani,
      data: data.toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' }),
      peLuna: Math.round(sapt * 52 / 12 * 100) / 100,
      profil: profil.cod
    };
  }

  function actualizeazaCardul() {
    var d = dateCard();
    var plin = $('card-plin'), lipsa = $('card-lipsa');
    var ok = !d.lipsa;
    plin.hidden = !ok;
    lipsa.hidden = ok;
    $('descarca').disabled = $('copiaza').disabled = !ok;
    if (!ok) {
      lipsa.textContent = 'Ca să-ți facem cardul, ' + d.lipsa.join(', ') + '.';
      return;
    }
    $('card-scop').textContent = d.scop;
    $('card-cand').textContent = 'În ' + cuDe(d.saptamani, 'săptămână', 'săptămâni') + ', pe la ' + d.data + '.';
    $('card-luna').textContent = 'Asta înseamnă cam ' + suma(d.peLuna) + ' pe lună.';
    $('card-pas').textContent = 'Pune deoparte azi primii ' + suma(d.sapt) + '.';
    $('card-progres-text').textContent = '0 din ' + suma(d.cost);
  }

  // ---------- Săptămâna tentațiilor (provocare.js) ----------
  // Calculele sunt în Provocare; aici doar se desenează. Se redesenează și când schimbi cifrele de pe card.
  var prov = null;
  function provocareNoua() {
    var seed;
    try { seed = window.crypto.getRandomValues(new Uint32Array(1))[0]; } catch (e) { seed = Math.floor(Math.random() * 4294967296); }
    prov = Provocare.creeaza(seed);
  }
  function deseneazaProvocarea() {
    if (!prov) provocareNoua();
    var corp = $('provocare-corp'), d = dateCard();
    if (d.lipsa) {
      corp.innerHTML = '<p class="provocare-asteapta">Completează întâi cardul de mai sus: scopul, cât costă și cât pui pe săptămână.</p>';
      return;
    }
    var t = Provocare.curenta(prov);
    if (t) {
      // Numărul („Tentația 2 din 3”) stă în titlu: titlul primește focusul după fiecare alegere,
      // deci cititorul de ecran aude și numărul, nu doar tentația. Vizual, numărul rămâne pe rândul lui, deasupra.
      corp.innerHTML = '<article class="tentatie-lab" aria-labelledby="tentatie-lab-titlu">' +
        '<h3 id="tentatie-lab-titlu" tabindex="-1"><span class="tentatie-lab-nr">Tentația ' + t.numar + ' din ' + t.din + '</span><span class="ascuns-vizual">, </span>' +
        t.text + ', <b>' + suma(t.pret) + '</b></h3>' +
        '<div class="tentatie-lab-butoane"><button type="button" class="buton" data-prov="ia">O iau</button>' +
        '<button type="button" class="buton" data-prov="refuz">Trec peste</button></div></article>';
      return;
    }
    var r = Provocare.rezultat(prov, d.cost, d.sapt);
    corp.innerHTML = '<p class="provocare-rezultat" id="provocare-rezultat" tabindex="-1">' + r.text + '</p>' +
      (r.textZece ? '<p class="provocare-zece">' + r.textZece + '</p>' : '') +
      '<div class="actiuni"><button type="button" class="buton" data-prov="iar">Încearcă alte tentații</button></div>';
  }
  $('provocare-corp').addEventListener('click', function (e) {
    var b = e.target.closest('[data-prov]');
    if (!b) return;
    if (b.dataset.prov === 'iar') provocareNoua();
    else Provocare.decide(prov, b.dataset.prov);
    deseneazaProvocarea();
    // focusul trece la următoarea tentație sau la rezultat, ca la tastatură să nu se piardă
    var tinta = $('tentatie-lab-titlu') || $('provocare-rezultat');
    // Un singur anunț: focusul pe text îl citește deja, deci fără anunta() (s-ar auzi de două ori)
    if (tinta) tinta.focus({ preventScroll: true });
  });

  ['scop-liber', 'cost', 'pe-saptamana'].forEach(function (id) { $(id).addEventListener('input', actualizeazaCardul); });
  ['scop-liber', 'cost', 'pe-saptamana'].forEach(function (id) { $(id).addEventListener('input', deseneazaProvocarea); });
  $('rezultat').addEventListener('change', function (e) {
    if (e.target.name === 'scop') { $('scop-liber').value = ''; actualizeazaCardul(); deseneazaProvocarea(); }
  });
  $('scop-liber').addEventListener('input', function () {
    if (this.value.trim()) Array.prototype.forEach.call(document.querySelectorAll('input[name="scop"]'), function (r) { r.checked = false; });
  });

  $('descarca').addEventListener('click', function () {
    var d = dateCard();
    if (d.lipsa) return;
    var b = this;
    b.disabled = true;
    Card.descarca(d).then(function (rezultat) {
      $('stare-card').textContent = rezultat === 'distribuit' ? 'Gata, cardul a plecat.' : rezultat === 'descarcat' ? 'Cardul s-a descărcat.' : '';
    }).catch(function () {
      $('stare-card').textContent = 'Nu am putut face imaginea. Încearcă din nou.';
    }).then(function () { b.disabled = false; });
  });

  $('copiaza').addEventListener('click', function () {
    var d = dateCard();
    if (d.lipsa) return;
    var text = 'Scopul meu: ' + d.scop + '. Pun deoparte ' + suma(d.sapt) + ' pe săptămână și ajung în ' +
      cuDe(d.saptamani, 'săptămână', 'săptămâni') + ', pe la ' + d.data + '. (The Maze · Equi5)';
    copiaza(text).then(function () { $('stare-card').textContent = 'Am copiat scopul.'; },
      function () { $('stare-card').textContent = 'Nu am putut copia. Selectează textul de pe card.'; });
  });

  function copiaza(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, nu) {
      var t = document.createElement('textarea');
      t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      var reusit = false;
      try { reusit = document.execCommand('copy'); } catch (e) { reusit = false; }
      document.body.removeChild(t);
      reusit ? ok() : nu();
    });
  }

  $('joaca-din-nou').addEventListener('click', function () {
    jocNou();
    setTimeout(function () { var b = $('buton-start'); if (b) b.focus(); }, 30);
  });

  // Întrebarea de măsurare: o singură dată pe joc
  ['scop-da', 'scop-nu'].forEach(function (id) {
    $(id).addEventListener('click', function () {
      oData('scop', function (n) { if (id === 'scop-da') n.scopDa++; else n.scopNu++; });
      $('scop-da').disabled = $('scop-nu').disabled = true;
      $('scop-multumim').hidden = false;
    });
  });

  // ---------- Medalia: rozetă de gravură (ca pe bancnote) cu inițiala profilului ----------
  function deseneazaMedalia(svg, cod) {
    var p = PROFILURI[cod];
    var d = '', t, pas = Math.PI / 360;
    // hipotrohoidă: linia continuă care face rozeta
    var R = 40, r = 9, h = 13;
    for (t = 0; t <= Math.PI * 2 * 9 + pas; t += pas) {
      var x = (R - r) * Math.cos(t) + h * Math.cos((R - r) / r * t);
      var y = (R - r) * Math.sin(t) - h * Math.sin((R - r) / r * t);
      d += (t === 0 ? 'M' : 'L') + x.toFixed(2) + ' ' + y.toFixed(2);
    }
    svg.setAttribute('viewBox', '-50 -50 100 100');
    svg.style.setProperty('--culoare-profil', p.culoare);
    svg.innerHTML =
      '<circle class="medalie-inel" r="48" pathLength="1"></circle>' +
      '<circle class="medalie-inel" r="46" pathLength="1"></circle>' +
      '<path class="medalie-rozeta" d="' + d + '" pathLength="1"></path>' +
      '<circle class="medalie-disc" r="21"></circle>' +
      '<text class="medalie-litera" y="1">' + cod + '</text>';
  }

  // ---------- Pornire ----------
  // Textele fixe din pagină vin tot din date.js, ca să le schimbați într-un singur loc
  $('titlu-masurare').textContent = TEXTE.intrebareScop;
  $('scop-da').textContent = TEXTE.raspunsDa;
  $('scop-nu').textContent = TEXTE.raspunsNu;
  document.querySelector('.rezultat > .nota').textContent = TEXTE.notaDate;

  // ---------- Butonul „Înapoi”: anulează ultima ușă aleasă ----------
  // Pe întrebarea k (sau pe replica ei) → întrebarea k−1. Pe întrebarea 1 → ecranul de start.
  // Pe rezultat → ultima întrebare. Cu ușa în mers → aceeași întrebare, ca să alegi altă ușă.
  // Mereu: întrebarea la care te întorci = câte uși ai ales până acum.
  function inapoiPas() {
    if (faza === 'start') return false;
    runda++;                        // pașii care încă așteaptă (replica, gravarea, jetonul) se opresc singuri
    var k = raspunsuri.length;
    if (k === 0) {                  // n-ai ales încă nicio ușă
      arataStart();
      $('buton-start').focus();
      anunta('Înapoi la început.');
      return true;
    }
    raspunsuri.pop();
    usiAlese.pop();
    zona = k;
    corp.className = corp.className.replace(/\bfaza-\S+/g, '').trim() + ' faza-joc';
    corp.style.removeProperty('--culoare-profil');
    $('rezultat').hidden = true;
    $('ecran-joc').hidden = false;
    Labirint.refa(usiAlese);
    Labirint.arataUsi(k);
    faza = 'intrebare';
    actualizeazaAntet();
    arataIntrebarea(k);
    window.scrollTo(0, 0);
    $('intrebare-text').focus({ preventScroll: true });
    return true;
  }

  // Butonul „Înapoi” (js/inapoi.js): fără confirmare pe ecranul de start.
  // La ieșire oprim pașii care încă așteaptă (runda nouă îi oprește).
  if (window.Equi5Inapoi) window.Equi5Inapoi.porneste({
    areProgres: function () { return faza !== 'start'; },
    laIesire: function () { runda++; },
    inapoiPas: inapoiPas
  });

  Labirint.creeaza($('harta'), N);
  jocNou();
})();
