// cos.js: ecranul coșului (lista → magazinul → casa). Doar interfață.
// Banii se socotesc în logica.js (Familia.*). Aici adunăm prețurile doar ca să le arătăm pe ecran
// înainte de plată, pentru că logica nu are încă o funcție pentru totalul coșului.
(function () {
  var D = DATE_FAMILIA;
  var lei = new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 2 });

  var lista = {};        // lista scrisă de jucător, { idProdus: cantitate }
  var stare = null;      // starea din logica.js, creată când intri în magazin
  var faza = 'lista';    // lista | magazin | casa | platit
  var amanate = [];      // ce ai amânat, ca să-l arătăm: { id, cant }
  var drumInapoi = null; // în timpul lunii: unde te întorci după un drum scurt la magazin
  var mateiScos = false; // pentru finalul lunii: ai scos ce a pus Matei?
  var mateiId = D.tentatiiMagazin.matei[0];

  var PRODUSE = {};
  D.produse.forEach(function (p) { PRODUSE[p.id] = p; });
  // pe ecran, „(la casă)” din nume e de prisos: locul se vede din context
  function nume(id) { return PRODUSE[id].nume.replace(/ \(la casă\)$/, ''); }
  var OFERTE = D.tentatiiMagazin.oferte2plus1;

  var $ = function (id) { return document.getElementById(id); };
  var anunt = $('anunt');

  // ---------- Formatare ----------
  // sume întregi fără zecimale; cu bani, mereu două zecimale (1.234,50 lei)
  var leiBani = new Intl.NumberFormat('ro-RO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function bani(n) { return (Math.round(n * 100) % 100 === 0 ? lei.format(n) : leiBani.format(n)) + ' lei'; }
  function areP(id) { return typeof PRODUSE[id].pret === 'number'; }

  // Valoarea unui set de produse { id: cantitate }. Prețurile lipsă nu se adună, se numără.
  function valoare(cantitati) {
    var v = { suma: 0, buc: 0, produse: 0, faraPret: 0 };
    Object.keys(cantitati).forEach(function (id) {
      var c = cantitati[id];
      if (!c) return;
      v.buc += c;
      v.produse++;
      if (areP(id)) v.suma += c * PRODUSE[id].pret;
      else v.faraPret++;
    });
    return v;
  }

  // Niciodată „0 lei” când lipsesc prețuri: spunem clar ce lipsește.
  function textValoare(v) {
    if (v.produse === 0) return '0 lei';
    if (v.faraPret === v.produse) return 'necunoscut, lipsesc prețurile';
    if (v.faraPret === 0) return bani(v.suma);
    return bani(v.suma) + ' + ' + v.faraPret + (v.faraPret === 1 ? ' produs fără preț' : ' produse fără preț');
  }
  function textPret(id) { return areP(id) ? bani(PRODUSE[id].pret) : 'preț lipsă'; }
  function bucati(n) { return n === 1 ? '1 produs' : n + ' produse'; }

  // Zile pe ecran. De la 20 în sus se scrie „de zile” (20 de zile), ca în română.
  function zile(n) { return n === 1 ? '1 zi' : n + ((n > 0 && n % 100 === 0) || n % 100 >= 20 ? ' de zile' : ' zile'); }
  // Zilele dintr-o rezervă: întregi, rotunjite în jos; sub o zi, dar nu zero: „sub 1 zi”.
  function textZile(z) { var n = Math.floor(z); return z > 0 && n === 0 ? 'sub 1 zi' : zile(n); }
  function mare(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  // Ce scrie jucătorul: „1.234,50” sau „1234.5”. null = n-a scris nimic; NaN = nu e un număr.
  function citesteSuma(text) {
    var t = text.trim().replace(/\s|lei/g, '');
    if (!t) return null;
    if (t.indexOf(',') >= 0) t = t.replace(/\./g, '').replace(',', '.');
    var n = Number(t);
    return isFinite(n) ? n : NaN;
  }

  // Indicatorul de acoperire: pe fiecare rezervă, „12 din 28 de zile · mai trebuie 16 zile”, cu o bară.
  // tinta = câte zile trebuie să ai (28 la începutul lunii). Bara e doar decor: textul spune tot.
  // cantitati = lista sau coșul din care vin zilele: nota „prea mult” apare doar dacă puteai lua o bucată mai puțin
  // și tot îți ajungea (un set de radieră și ascuțitoare ține ~3 zile, deci un set în plus la Școală nu e „prea mult”).
  // noteVarietate = { idRezervă: notă } din varietate.js; doar Lista le trimite (în coș nu apar).
  // Nota stă într-un <dd> al rândului; prima din listă are clasa „prima” (pe telefon se vede doar ea, vezi familia.css).
  function acoperire(zileRez, tinta, cantitati, noteVarietate) {
    var primaNota = true;
    var html = '<dl class="acoperire">';
    var preaMult = [];
    D.rezerve.forEach(function (r) {
      var z = zileRez[r.id] || 0, n = Math.floor(z);
      var ajunge = z >= tinta;
      // sub țintă: „12 din 28 de zile”; când ajunge: doar câte zile ai („34 de zile”), nu „34 din 28”
      var cat = ajunge ? textZile(z) : (z > 0 && n === 0 ? 'sub 1' : n) + ' din ' + zile(tinta);
      var stare = ajunge ? '<b>ajunge</b>' : 'mai trebuie ' + zile(Math.ceil(tinta - z - 1e-9));
      var plin = Math.min(100, Math.round(z / tinta * 100));
      html += '<div class="acoperire-rand' + (ajunge ? ' ajunge' : '') + '"><dt>' + mare(r.nume) + '</dt>' +
        '<dd>' + cat + ' · ' + stare + '</dd>' +
        '<span class="acoperire-bara" aria-hidden="true"><span style="width:' + plin + '%"></span></span>' +
        notaVarietate(noteVarietate && noteVarietate[r.id]) + '</div>';
      // mult peste ce trebuie (o dată și jumătate): o notă, fără să blocheze nimic
      var oBucataInPlus = Object.keys(cantitati || {}).some(function (id) {
        var p = PRODUSE[id];
        return cantitati[id] > 0 && p.rezerva === r.id && typeof p.tine === 'number' && z - p.tine >= tinta;
      });
      if (z > tinta * 1.5 && oBucataInPlus) preaMult.push(mare(r.nume) + ': ai pentru ' + textZile(z) + '.');
    });
    html += '</dl>';
    function notaVarietate(n) {
      if (!n) return '';
      var cls = 'acoperire-varietate' + (primaNota ? ' prima' : '');
      primaNota = false;
      return '<dd class="' + cls + '"><span role="status">' + n.text + '</span></dd>';
    }
    if (preaMult.length) html += '<p class="acoperire-nota">' + preaMult.join(' ') + ' Ce rămâne după noiembrie a costat tot acum.</p>';
    return html;
  }

  // „paine” găsește „Pâine”: comparăm fără diacritice și fără majuscule
  function simplu(t) { return t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

  // ---------- Iconițe desenate (nu caractere) ----------
  var SVG_MINUS = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10"/></svg>';
  var SVG_PLUS = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M8 3v10"/></svg>';

  // ---------- Un rând de produs, cu − / + ----------
  function rand(p, unde) {
    var el = document.createElement('div');
    el.className = 'produs';
    el.dataset.id = p.id;
    el.innerHTML =
      '<div class="produs-text">' +
        '<p class="produs-nume"></p>' +
        '<p class="produs-meta"><span class="produs-pret"></span></p>' +
      '</div>' +
      '<div class="pas-cant" role="group">' +
        '<button type="button" class="cant-buton" data-act="minus" data-id="' + p.id + '">' + SVG_MINUS + '</button>' +
        // cantitatea se poate și scrie (tastatura cu cifre pe telefon), ca să nu apeși „+” de zeci de ori
        '<input class="cant" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" value="0" data-id="' + p.id + '">' +
        '<button type="button" class="cant-buton" data-act="plus" data-id="' + p.id + '">' + SVG_PLUS + '</button>' +
      '</div>' +
      '<p class="cant-mesaj" role="status"></p>';
    el.querySelector('.produs-nume').textContent = nume(p.id);
    var pret = el.querySelector('.produs-pret');
    pret.textContent = textPret(p.id);
    if (!areP(p.id)) pret.classList.add('lipsa');
    var meta = el.querySelector('.produs-meta');
    if (OFERTE.indexOf(p.id) >= 0) meta.insertAdjacentHTML('afterbegin', '<span class="eticheta eticheta-plina">ofertă 2+1</span>');
    if (unde !== 'lista') meta.insertAdjacentHTML('beforeend', '<span class="eticheta pe-lista" hidden></span>');
    el.querySelector('.pas-cant').setAttribute('aria-label', p.nume);
    el.querySelector('[data-act="minus"]').setAttribute('aria-label', 'Scoate: ' + p.nume);
    el.querySelector('[data-act="plus"]').setAttribute('aria-label', 'Adaugă: ' + p.nume);
    el.querySelector('.cant').setAttribute('aria-label', 'Câte: ' + p.nume);
    el.dataset.unde = unde;
    el.dataset.cauta = simplu(p.nume + ' ' + p.categorie);
    return el;
  }

  // Produsele grupate pe categorii, în ordinea din date.js
  // (o categorie apare o singură dată, chiar dacă produsele ei nu stau unul după altul în date.js)
  function raftPeCategorii(container, produse, unde) {
    var randuri = {};
    var sectiuni = {};
    produse.forEach(function (p) {
      var sectiune = sectiuni[p.categorie];
      if (!sectiune) {
        sectiune = sectiuni[p.categorie] = document.createElement('section');
        sectiune.className = 'categorie';
        sectiune.innerHTML = '<h2 class="categorie-titlu"></h2>';
        sectiune.querySelector('h2').textContent = p.categorie;
        container.appendChild(sectiune);
      }
      var r = rand(p, unde);
      sectiune.appendChild(r);
      randuri[p.id] = r;
    });
    return randuri;
  }

  function seteazaCant(r, n, min) {
    var c = r.querySelector('.cant');
    // câmpul în care scrie jucătorul nu se rescrie cât timp e în el
    if (c.tagName === 'INPUT') { if (document.activeElement !== c) c.value = n; } else c.textContent = n;
    r.querySelector('[data-act="minus"]').disabled = n <= (min || 0);
    r.querySelector('[data-act="plus"]').disabled = laStoc(r.dataset.id, n);
    r.classList.toggle('ales', n > 0);
  }

  // ---------- Stocul magazinului ----------
  // Pe raft e un număr limitat din fiecare produs (date.js, câmpul stoc). Fără stoc în date: fără limită.
  function laStoc(id, n) { var st = Familia.stoc(D, id); return st !== null && n >= st; }
  function mesajStoc(id, arata) {
    document.querySelectorAll('.produs[data-id="' + id + '"] .cant-mesaj').forEach(function (m) {
      m.textContent = arata ? 'Sunt doar ' + Familia.stoc(D, id) + ' în magazin.' : '';
    });
  }

  // ---------- Pasul 1: lista ----------
  var nevoi = D.produse.filter(function (p) { return p.nevoie; });
  var alte = D.produse.filter(function (p) { return !p.nevoie; });
  var randuriLista = raftPeCategorii($('raft-lista'), nevoi, 'lista');
  Object.assign(randuriLista, raftPeCategorii($('raft-lista-alte'), alte, 'lista'));

  // Cheltuielile fixe din noiembrie (sezonul rece), grupate pe ecran în 4, cu „Vezi detalii”.
  // Doar pentru afișare: plata lor o face logica, la începutul lunii.
  function deseneazaFixe() {
    var sez = D.sezonRece.indexOf('noiembrie') >= 0 ? 'rece' : 'cald';
    var grupe = [];
    D.fixe.forEach(function (f) {
      if (f.sezon && f.sezon !== sez) return;
      var g = grupe.filter(function (x) { return x.nume === f.grupa; })[0];
      if (!g) { g = { nume: f.grupa, randuri: [] }; grupe.push(g); }
      g.randuri.push(f);
    });
    var html = '';
    grupe.forEach(function (g) {
      var lipsa = g.randuri.some(function (f) { return typeof f.suma !== 'number'; });
      var suma = g.randuri.reduce(function (a, f) { return a + (typeof f.suma === 'number' ? f.suma : 0); }, 0);
      html += '<details class="fix-grupa"><summary><span>' + g.nume + '</span><span class="' + (lipsa ? 'lipsa' : '') + '">' +
        (lipsa ? 'sumă lipsă' : bani(suma)) + '</span></summary><ul>';
      g.randuri.forEach(function (f) {
        html += '<li><span>' + f.nume + '</span><span class="' + (typeof f.suma === 'number' ? '' : 'lipsa') + '">' +
          (typeof f.suma === 'number' ? bani(f.suma) : 'sumă lipsă') + '</span></li>';
      });
      html += '</ul></details>';
    });
    $('fixe-luna').innerHTML = html;
  }

  // Lista: câte zile acoperă ce ai scris, pe fiecare categorie, din cele 28 ale lunii.
  // Rândurile care s-au schimbat de data trecută pulsează scurt (clasa creste / scade), ca să se vadă că urcă.
  // Întoarce categoriile schimbate, pentru anunțul cititorului de ecran.
  var zileInainte = null;
  function deseneazaRezerve(zile, noteVarietate) {
    $('rezerve').innerHTML = acoperire(zile, 28, lista, noteVarietate);
    var schimbate = [];
    if (zileInainte) {
      var randuri = $('rezerve').querySelectorAll('.acoperire-rand');
      D.rezerve.forEach(function (r, i) {
        var acum = zile[r.id] || 0, inainte = zileInainte[r.id] || 0;
        if (acum === inainte) return;
        randuri[i].classList.add(acum > inainte ? 'creste' : 'scade');
        schimbate.push(r);
      });
    }
    zileInainte = zile;
    return schimbate;
  }

  // Bara de jos a Listei: un rând scurt cu câte categorii ajung și 8 segmente, câte unul pe categorie.
  // Stă în bara fixă, deci se vede și când derulezi lista.
  // Cu o notă de varietate, rândul devine „Ajung: 3 din 8 · Lactate: doar lapte. Adaugă iaurt sau ouă.” (prima categorie
  // cu notă), pe același rând tăiat cu „…”, ca bara să nu-și schimbe înălțimea. Nu intră în #anunt: nota de sub rând e anunțată deja.
  var baraAcoperire = document.createElement('div');
  baraAcoperire.className = 'bara-acoperire';
  $('sumar-lista').parentNode.insertBefore(baraAcoperire, $('sumar-lista'));
  function deseneazaBaraAcoperire(zile, puls, noteVarietate) {
    var s = Familia.sumarAcoperire(D, zile, 28);
    var sfat = D.rezerve.map(function (r) { return noteVarietate && noteVarietate[r.id]; }).filter(Boolean)[0];
    var text = sfat
      ? 'Ajung: <b>' + s.ajung + ' din ' + s.total + '</b> · ' + sfat.textBara
      : s.ajung === s.total
      ? 'Toate cele ' + s.total + ' categorii ajung pentru 28 de zile'
      : 'Ajung: <b>' + s.ajung + ' din ' + s.total + '</b> categorii · ' +
        (s.lipsesc.length === 1 ? 'mai lipsește 1' : 'mai lipsesc ' + s.lipsesc.length);
    var segmente = D.rezerve.map(function (r) {
      return '<span><span style="width:' + Math.min(100, Math.round((zile[r.id] || 0) / 28 * 100)) + '%"></span></span>';
    }).join('');
    baraAcoperire.innerHTML = '<p class="bara-acoperire-text">' + text + '</p><span class="bara-segmente" aria-hidden="true">' + segmente + '</span>';
    if (puls) {
      // pornește animația din nou, chiar dacă rulează deja (tapuri rapide)
      baraAcoperire.classList.remove('puls');
      void baraAcoperire.offsetWidth;
      baraAcoperire.classList.add('puls');
    }
  }

  // „lactate și ouă: 12 din 28 de zile”, pentru anunț
  function textRezerva(r, z) {
    return r.nume + ': ' + (z >= 28 ? textZile(z) + ', ajunge' : Math.floor(z) + ' din ' + zile(28));
  }

  // Nota de varietate (varietate.js), doar informare. Pe telefon se vede doar prima, deci și anunțul spune doar ce se vede.
  // În anunț intră o notă doar când apare sau i se schimbă textul, nu la fiecare +.
  var telefon = window.matchMedia('(max-width: 479px)');
  var noteVizibileInainte = {};
  function noteVizibile(note) {
    var vizibile = {};
    D.rezerve.forEach(function (r) {
      if (!note[r.id] || (telefon.matches && Object.keys(vizibile).length)) return;
      vizibile[r.id] = note[r.id].text;
    });
    return vizibile;
  }

  var schimbateLista = [];
  var noteNoiLista = [];
  // „Lapte 1 L: 20 pe listă · lactate și ouă: 9 din 28 de zile · Doar lapte. Adaugă și iaurt sau ouă.”
  function anuntLista(nume, n) {
    return nume + ': ' + n + ' pe listă' + (schimbateLista.length ? ' · ' + schimbateLista.join(' · ') : '') +
      (noteNoiLista.length ? ' · ' + noteNoiLista.join(' ') : '');
  }
  function actualizeazaLista() {
    Object.keys(randuriLista).forEach(function (id) { seteazaCant(randuriLista[id], lista[id] || 0); });
    var zileLista = Familia.zileDin(D, lista);
    var note = Varietate.note(D, lista);
    var vizibile = noteVizibile(note);
    noteNoiLista = Object.keys(vizibile).filter(function (id) { return vizibile[id] !== noteVizibileInainte[id]; })
      .map(function (id) { return vizibile[id]; });
    noteVizibileInainte = vizibile;
    schimbateLista = deseneazaRezerve(zileLista, note).map(function (r) { return textRezerva(r, zileLista[r.id] || 0); });
    deseneazaBaraAcoperire(zileLista, schimbateLista.length > 0, note);
    var v = valoare(lista);
    $('sumar-lista').innerHTML = v.produse
      ? '<span>Pe listă: ' + bucati(v.produse) + '</span><span>Total listă: <b>' + textValoare(v) + '</b></span>'
      : '<span>Lista e goală.</span><span>Apasă + la ce cumperi.</span>';
  }

  // ---------- Pașii 2 și 3: magazinul, casa ----------
  var randuriMagazin = raftPeCategorii($('raft-magazin'), D.produse, 'magazin');
  var randuriCasa = raftPeCategorii($('raft-casa'),
    D.tentatiiMagazin.casa.map(function (id) { return PRODUSE[id]; }), 'casa');
  // la casă, rândurile n-au nevoie de titlu de categorie
  $('raft-casa').querySelectorAll('.categorie-titlu').forEach(function (h) { h.remove(); });

  function cos() { return stare ? stare.cos : {}; }

  function actualizeazaRaft(randuri) {
    var c = cos();
    Object.keys(randuri).forEach(function (id) {
      var r = randuri[id];
      seteazaCant(r, c[id] || 0);
      var e = r.querySelector('.pe-lista');
      if (!e) return;
      e.hidden = !lista[id];
      if (lista[id]) e.textContent = 'pe listă: ' + lista[id];
    });
  }

  // Coșul: ce e de pe listă, ce e în afara ei, totalul.
  function deseneazaCos() {
    var c = cos();
    var peste = {};
    Familia.neplanificate(stare).forEach(function (n) { peste[n.id] = n.cant; });

    var dePeLista = [], inAfara = [];
    var valPlan = {}, valAfara = {};
    Object.keys(c).forEach(function (id) {
      if (lista[id]) {
        dePeLista.push(id);
        valPlan[id] = Math.min(c[id], lista[id]);
        if (peste[id]) valAfara[id] = peste[id];
      } else {
        inAfara.push(id);
        valAfara[id] = c[id];
      }
    });

    var html = '';
    if (!dePeLista.length && !inAfara.length) {
      html = '<p class="gol">Coșul e gol. Ia de pe raft ce ai pe listă.</p>';
    }
    if (dePeLista.length) {
      html += '<h3 class="cos-grup">De pe listă</h3><ul class="cos-lista">';
      dePeLista.forEach(function (id) {
        html += randCos(id, c[id], peste[id]
          ? '<p class="cos-nota">' + peste[id] + ' în plus față de listă. Scoate-le cu minus, dacă nu-ți trebuie.</p>' : '');
      });
      html += '</ul>';
    }
    if (inAfara.length) {
      html += '<h3 class="cos-grup cos-grup-afara">În afara listei</h3><ul class="cos-lista">';
      inAfara.forEach(function (id) {
        html += randCos(id, c[id],
          '<button type="button" class="buton buton-mic buton-linie" data-act="amana" data-id="' + id + '">Amână o săptămână</button>', true);
      });
      html += '</ul>';
    }
    if (amanate.length) {
      html += '<h3 class="cos-grup">Amânate pe săptămâna viitoare</h3><ul class="cos-amanate">';
      amanate.forEach(function (a) { html += '<li>' + nume(a.id) + ' <span>× ' + a.cant + '</span></li>'; });
      html += '</ul>';
    }

    pastreazaFocus($('cos-continut'), html);

    var vPlan = valoare(valPlan), vAfara = valoare(valAfara), vTot = valoare(c);
    $('cos-total').innerHTML =
      '<div><dt>De pe listă</dt><dd>' + textValoare(vPlan) + '</dd></div>' +
      '<div class="' + (vAfara.produse ? 'afara' : '') + '"><dt>În afara listei</dt><dd>' + textValoare(vAfara) + '</dd></div>' +
      '<div class="total"><dt>Total</dt><dd>' + textValoare(vTot) + '</dd></div>';
    $('cos-bara-sumar').textContent = bucati(vTot.buc) + ' · ' + textValoare(vTot);

    // Cât ajunge ce ai în coș. La începutul lunii: doar coșul, față de 28 de zile.
    // La drumul scurt: Cămara de acum + coșul, față de zilele rămase din lună (după săptămâna asta).
    var sapt = stare ? stare.saptamana : 0;
    if (drumInapoi && sapt > 0) {
      var tinta = 7 * (4 - sapt);
      if (tinta <= 0) {
        $('acoperire-cos').innerHTML = '<h3 class="cos-grup">Cât ajunge</h3><p class="nota">E ultima săptămână din noiembrie: Cămara nu mai trebuie umplută.</p>';
      } else {
        var acum = Familia.rezerve(stare), dinCos = Familia.zileDin(D, c), suma = {};
        D.rezerve.forEach(function (r) { suma[r.id] = Math.round(((acum[r.id] || 0) + (dinCos[r.id] || 0)) * 100) / 100; });
        $('acoperire-cos').innerHTML = '<h3 class="cos-grup">Cât ajunge: Cămara și coșul, până la sfârșitul lunii</h3>' + acoperire(suma, tinta, c);
      }
    } else {
      $('acoperire-cos').innerHTML = '<h3 class="cos-grup">Cât ajunge ce ai în coș</h3>' + acoperire(Familia.zileDin(D, c), 28, c);
    }

    // „Lista ta”: se vede, dar nu se mai poate schimba după ce ai intrat în magazin
    var lt = '';
    Object.keys(lista).forEach(function (id) {
      var luat = Math.min(c[id] || 0, lista[id]);
      lt += '<li class="' + (luat >= lista[id] ? 'bifat' : '') + '"><span>' + nume(id) + '</span><span>' + luat + ' din ' + lista[id] + '</span></li>';
    });
    $('lista-ta').innerHTML = lt ? '<ul class="lista-ta-randuri">' + lt + '</ul><p class="nota">Lista nu se mai schimbă în magazin.</p>'
      : '<p class="nota">N-ai scris nimic pe listă.</p>';
  }

  function randCos(id, cant, extra, afara) {
    var p = PRODUSE[id];
    var linie = areP(id) ? bani(cant * p.pret) : 'preț lipsă';
    return '<li class="cos-rand' + (afara ? ' afara' : '') + '">' +
      '<div class="cos-rand-sus"><span class="cos-nume">' + nume(id) + '</span>' +
      '<span class="cos-suma' + (areP(id) ? '' : ' lipsa') + '">' + linie + '</span></div>' +
      '<div class="cos-rand-jos">' +
        '<div class="pas-cant pas-cant-mic" role="group" aria-label="' + p.nume + '">' +
          '<button type="button" class="cant-buton" data-act="minus" data-id="' + id + '" aria-label="Scoate: ' + p.nume + '">' + SVG_MINUS + '</button>' +
          '<output class="cant">' + cant + '</output>' +
          '<button type="button" class="cant-buton" data-act="plus" data-id="' + id + '" aria-label="Adaugă: ' + p.nume + '">' + SVG_PLUS + '</button>' +
        '</div>' + extra +
      '</div>' + '</li>';
  }

  // Coșul se redesenează: ținem focusul pe același buton, dacă mai există
  function pastreazaFocus(container, html) {
    var a = document.activeElement;
    var cheie = a && container.contains(a) ? [a.dataset.act, a.dataset.id] : null;
    container.innerHTML = html;
    if (!cheie) return;
    var acelasi = container.querySelector('[data-act="' + cheie[0] + '"][data-id="' + cheie[1] + '"]');
    (acelasi || $('titlu-cos')).focus();
  }

  function actualizeazaMagazin() {
    actualizeazaRaft(randuriMagazin);
    actualizeazaRaft(randuriCasa);
    deseneazaCos();
    // magazin închis: butoanele de adăugat (la casă și în coș) nu mai merg; nici când tot raftul e deja în coș
    var c = cos();
    document.querySelectorAll('#raft-casa [data-act="plus"], #cos-continut [data-act="plus"], #raft-magazin [data-act="plus"]')
      .forEach(function (b) { b.disabled = inchis || laStoc(b.dataset.id, c[b.dataset.id] || 0); });
  }

  // ---------- Banii din antet: liberi, pușculiță, cont ----------
  function antet() {
    var s = stare || Familia.stareNoua(D, {});
    var t = Familia.totaluri(s);
    var lipsuri = t.lipsuri;
    var faraFixe = lipsuri.fixeFaraSuma.length > 0;
    $('bani-liberi').textContent = faraFixe ? 'lipsesc sumele fixe' : bani(t.liberi);
    $('bani-liberi').classList.toggle('lipsa', faraFixe);
    $('bani-liberi').classList.toggle('minus', !faraFixe && t.liberi < 0);
    $('bani-pusculita').textContent = lipsuri.pusDeoparteLipsa ? 'sumă lipsă' : bani(t.pusculita);
    $('bani-pusculita').classList.toggle('lipsa', lipsuri.pusDeoparteLipsa);
    $('bani-cont').textContent = bani(t.cont);
  }

  // ---------- Fazele ----------
  var ACTIUNI = { magazin: 'Mergi la casă', casa: 'Plătește' };
  // ce pas din antet e aprins pentru fiecare fază
  var PAS = { lista: 'lista', magazin: 'magazin', casa: 'magazin', platit: 'magazin', luna: 'luna', final: 'final' };

  // ---------- Cronometrul magazinului: 3 minute la fiecare drum ----------
  // Pornește când intri pe raft, stă cât ești la casă sau pe alt ecran. La 0, te duce la casă.
  // Socoteala e în logica.js (Familia.cronometru…); aici doar citim ora și desenăm.
  var DURATA_MAGAZIN = 180, AVERTIZARE = 30;
  var faraTimer = false;   // „Joc fără timer”, ales pe Listă
  var ceas = null;         // cronometrul drumului de acum (null = fără timer)
  var ticaie = null;       // intervalul care redesenează ceasul
  var avertizat = false, inchis = false;

  function drumNouLaMagazin() {
    ceas = faraTimer ? null : Familia.cronometruNou(DURATA_MAGAZIN, AVERTIZARE);
    avertizat = false;
    inchis = false;
    $('magazin-inchis').hidden = true;
    $('inapoi-raft').disabled = false;
  }
  function timpText(sec) { return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); }
  function deseneazaCeas() {
    var el = $('ceas');
    if (!ceas) { el.hidden = true; return; }
    var acum = Date.now();
    var r = Familia.cronometruRamas(ceas, acum), fz = Familia.cronometruFaza(ceas, acum);
    el.hidden = false;
    el.classList.toggle('avertizare', fz !== 'normal');
    el.innerHTML = fz === 'normal'
      ? 'Magazinul se închide în <b>' + timpText(r) + '</b>'
      : 'Mai ai 30 de secunde. Se închide în <b>' + timpText(r) + '</b>';
    if (fz !== 'normal' && !avertizat) { avertizat = true; anunt.textContent = 'Mai ai 30 de secunde.'; }
    if (fz === 'gata') inchideMagazinul();
  }
  // La 0: casa, cu coșul așa cum e. Acolo poți scoate produse, dar nu mai poți adăuga.
  function inchideMagazinul() {
    if (inchis) return;
    inchis = true;
    mergiLa('casa');
    $('magazin-inchis').hidden = false;
    $('inapoi-raft').disabled = true;
    actualizeazaMagazin();
    anunt.textContent = 'S-a închis magazinul. Mergi la casă cu ce ai în coș.';
    $('titlu-casa').setAttribute('tabindex', '-1');
    $('titlu-casa').focus();
  }
  // Cronometrul merge doar cât ești pe raft
  function ceasPeEcran(f) {
    if (!ceas) return;
    var acum = Date.now();
    if (f === 'magazin' && !inchis) {
      Familia.cronometruPorneste(ceas, acum);
      if (!ticaie) ticaie = setInterval(deseneazaCeas, 250);
      deseneazaCeas();
    } else {
      Familia.cronometruOpreste(ceas, acum);
      clearInterval(ticaie);
      ticaie = null;
    }
  }

  function mergiLa(f) {
    faza = f;
    ceasPeEcran(f);
    document.body.className = 'familia faza-' + f + (drumInapoi ? ' drum' : '');
    $('pas-lista').hidden = f !== 'lista';
    $('pas-magazin').hidden = ['magazin', 'casa', 'platit'].indexOf(f) < 0;
    $('pas-luna').hidden = f !== 'luna';
    $('pas-final').hidden = f !== 'final';
    $('raft-magazin').hidden = f !== 'magazin';
    $('caut').parentNode.hidden = f !== 'magazin';
    $('la-casa').hidden = f !== 'casa';
    $('platit').hidden = f !== 'platit';
    if (f !== 'magazin') { $('matei').hidden = true; $('cautare-goala').hidden = true; }
    document.querySelectorAll('[data-rol="actiune-faza"]').forEach(function (b) {
      b.textContent = ACTIUNI[f] || '';
      b.hidden = !ACTIUNI[f];
    });
    var pas = drumInapoi ? 'luna' : PAS[f];
    document.querySelectorAll('.pasi li').forEach(function (li) {
      if (li.dataset.pas === pas) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    inchideCos(false);
    window.scrollTo(0, 0);
    antet();
  }

  function intraInMagazin() {
    // lista se fixează aici: logica o primește o singură dată
    Object.keys(lista).forEach(function (id) { if (!lista[id]) delete lista[id]; });
    // jocul ține o singură lună: noiembrie
    stare = Familia.stareNoua(D, lista);
    // Matei pune ceva în coș cât nu te uiți
    Familia.adaugaInCos(stare, mateiId, 1);
    $('matei-text').textContent = 'Matei a pus în coș: ' + nume(mateiId) + '.';
    drumNouLaMagazin();
    mergiLa('magazin');
    $('matei').hidden = false;
    actualizeazaMagazin();
  }

  function plateste() {
    var c = cos();
    var vTot = valoare(c);
    var valAfara = {};
    Familia.neplanificate(stare).forEach(function (n) { valAfara[n.id] = n.cant; });
    var valPlan = {};
    Object.keys(c).forEach(function (id) { if (lista[id]) valPlan[id] = Math.min(c[id], lista[id]); });
    Familia.platesteCosul(stare);
    // drumul s-a terminat: cronometrul se oprește de tot
    ceasPeEcran('platit');
    ceas = null;
    inchis = false;
    $('ceas').hidden = true;
    // drum scurt în timpul lunii: după plată te întorci la săptămână
    if (drumInapoi) {
      var inapoi = drumInapoi;
      drumInapoi = null;
      inapoi(vTot);
      return;
    }
    mergiLa('platit');
    $('bon-final').innerHTML =
      '<div><dt>De pe listă</dt><dd>' + textValoare(valoare(valPlan)) + '</dd></div>' +
      '<div class="' + (Object.keys(valAfara).length ? 'afara' : '') + '"><dt>În afara listei</dt><dd>' + textValoare(valoare(valAfara)) + '</dd></div>' +
      '<div class="total"><dt>Total plătit</dt><dd>' + textValoare(vTot) + '</dd></div>';
    $('platit-amanate').textContent = amanate.length
      ? 'Ai amânat ' + bucati(amanate.length) + '. Săptămâna viitoare te întreabă dacă ' +
        (amanate.length === 1 ? 'îl mai vrei.' : 'le mai vrei.')
      : '';
    actualizeazaMagazin();
    $('platit').focus();
  }

  // De la casă înapoi la rafturi (butonul „Înapoi la rafturi” și butonul „Înapoi” din antet).
  // După ce s-a închis magazinul nu se mai poate: întoarce false.
  function inapoiLaRaft() {
    if (inchis) return false;
    mergiLa('magazin');
    actualizeazaMagazin();
    return true;
  }

  // Ai pus tu ceva în coș (sau ai amânat ceva)? Produsul pus de Matei nu se socotește: nu l-ai ales tu.
  function cosulTau() {
    var c = cos();
    return amanate.length > 0 || Object.keys(c).some(function (id) {
      return (c[id] || 0) - (id === mateiId && !mateiScos ? 1 : 0) > 0;
    });
  }

  // Din magazin înapoi la Listă: coșul se golește, lista rămâne cum ai scris-o.
  // Ceasul se oprește de tot; la reintrare pornește un drum nou, cu 3 minute întregi.
  function inapoiLaLista() {
    opresteCeasul();
    ceas = null;
    inchis = false;
    stare = null;
    amanate = [];
    mateiScos = false;
    $('ceas').hidden = true;
    $('caut').value = '';
    $('caut').dispatchEvent(new Event('input'));
    mergiLa('lista');
    actualizeazaLista();
    $('titlu-lista').focus({ preventScroll: true });
    anunt.textContent = 'Înapoi la listă. Coșul s-a golit.';
  }

  // ---------- Foaia coșului pe telefon ----------
  function deschideCos() {
    document.body.classList.add('cos-deschis');
    $('cos-comutator').setAttribute('aria-expanded', 'true');
    $('titlu-cos').focus({ preventScroll: true });
  }
  function inchideCos(focus) {
    if (!document.body.classList.contains('cos-deschis')) return;
    document.body.classList.remove('cos-deschis');
    $('cos-comutator').setAttribute('aria-expanded', 'false');
    if (focus) $('cos-comutator').focus();
  }

  // ---------- Căutarea ----------
  $('caut').addEventListener('input', function () {
    var q = simplu(this.value.trim());
    var gasite = 0;
    $('raft-magazin').querySelectorAll('.categorie').forEach(function (s) {
      var vizibile = 0;
      s.querySelectorAll('.produs').forEach(function (r) {
        var da = !q || r.dataset.cauta.indexOf(q) >= 0;
        r.hidden = !da;
        if (da) vizibile++;
      });
      s.hidden = vizibile === 0;
      gasite += vizibile;
    });
    $('cautare-goala').hidden = gasite > 0;
    $('cautare-goala').textContent = 'Nimic pentru „' + this.value.trim() + '”. Încearcă alt cuvânt.';
    anunt.textContent = q ? (gasite === 1 ? '1 produs găsit' : gasite + ' produse găsite') : '';
  });

  // ---------- Clicuri (un singur ascultător pentru tot) ----------
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var id = b.dataset.id, act = b.dataset.act;

    if (act === 'plus' || act === 'minus') {
      // după ce s-a închis magazinul, la casă poți doar scoate
      if (act === 'plus' && inchis && faza !== 'lista') return;
      var p = PRODUSE[id];
      var acumCant = faza === 'lista' ? (lista[id] || 0) : (cos()[id] || 0);
      // „Sunt doar N în magazin” apare când ajungi la stoc cu „+” și dispare la „−”
      mesajStoc(id, act === 'plus' && laStoc(id, acumCant + 1));
      if (faza === 'lista') {
        lista[id] = Familia.limiteazaLaStoc(D, id, acumCant + (act === 'plus' ? 1 : -1)).cant;
        actualizeazaLista();
        anunt.textContent = anuntLista(p.nume, lista[id]);
      } else if (faza === 'magazin' || faza === 'casa') {
        if (act === 'plus') Familia.adaugaInCos(stare, id, 1);
        else Familia.scoateDinCos(stare, id, 1);
        actualizeazaMagazin();
        anunt.textContent = p.nume + ': ' + (cos()[id] || 0) + ' în coș';
      }
      return;
    }
    if (act === 'amana') {
      var cant = cos()[id];
      if (Familia.amana(stare, id).ok) {
        amanate.push({ id: id, cant: cant });
        actualizeazaMagazin();
        anunt.textContent = PRODUSE[id].nume + ' amânat o săptămână';
      }
      return;
    }
    if (b.id === 'intra-magazin') return intraInMagazin();
    if (b.dataset.rol === 'actiune-faza') {
      if (faza === 'magazin') { mergiLa('casa'); actualizeazaMagazin(); $('titlu-casa').setAttribute('tabindex', '-1'); $('titlu-casa').focus(); }
      else if (faza === 'casa') plateste();
      return;
    }
    if (b.id === 'inapoi-raft') { inapoiLaRaft(); return; }
    if (b.id === 'fara-timer') {
      faraTimer = !faraTimer;
      b.setAttribute('aria-pressed', faraTimer ? 'true' : 'false');
      b.textContent = faraTimer ? 'Joc cu timer' : 'Joc fără timer';
      $('timer-nota').textContent = faraTimer
        ? 'Fără timer: stai în magazin cât vrei.'
        : 'În magazin ai 3 minute la fiecare drum. Lista o faci fără grabă.';
      return;
    }
    if (b.id === 'cos-comutator') {
      if (document.body.classList.contains('cos-deschis')) inchideCos(true); else deschideCos();
      return;
    }
    if (b.id === 'cos-inchide') return inchideCos(true);
    if (b.id === 'matei-scoate') {
      Familia.scoateDinCos(stare, mateiId, 1);
      mateiScos = true;
      $('matei').hidden = true;
      actualizeazaMagazin();
      anunt.textContent = 'Ai scos ' + PRODUSE[mateiId].nume + ' din coș';
      $('raft-magazin').querySelector('.cant-buton:not(:disabled)').focus({ preventScroll: true });
      return;
    }
    if (b.id === 'matei-lasa') { $('matei').hidden = true; $('raft-magazin').querySelector('.cant-buton:not(:disabled)').focus({ preventScroll: true }); }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') inchideCos(true);
    if (e.key === 'Enter' && e.target.matches('input.cant')) { e.preventDefault(); aplicaCantitate(e.target); }
  });

  // ---------- Cantitatea scrisă de mână ----------
  // Doar cifre, pe loc (și la lipire). Se aplică la Enter sau când ieși din câmp.
  document.addEventListener('input', function (e) {
    if (!e.target.matches('input.cant')) return;
    var curat = e.target.value.replace(/\D/g, '');
    if (curat !== e.target.value) e.target.value = curat;
  });
  document.addEventListener('change', function (e) {
    if (e.target.matches('input.cant')) aplicaCantitate(e.target);
  });
  // la intrare în câmp, cifra se selectează: scrii direct numărul nou peste ea
  document.addEventListener('focusin', function (e) {
    if (e.target.matches('input.cant')) e.target.select();
  });

  function aplicaCantitate(camp) {
    var id = camp.dataset.id, p = PRODUSE[id];
    var lim = Familia.limiteazaLaStoc(D, id, camp.value === '' ? 0 : camp.value);
    var n = lim.cant;
    if (faza === 'lista') {
      if (n === (lista[id] || 0)) { camp.value = n; mesajStoc(id, lim.taiat); return; }
      lista[id] = n;
      actualizeazaLista();
      anunt.textContent = anuntLista(p.nume, n);
    } else if (faza === 'magazin' || faza === 'casa') {
      var acum = cos()[id] || 0;
      // după ce s-a închis magazinul poți doar scoate
      if (inchis && n > acum) n = acum;
      if (n > acum) Familia.adaugaInCos(stare, id, n - acum);
      else if (n < acum) Familia.scoateDinCos(stare, id, acum - n);
      actualizeazaMagazin();
      anunt.textContent = p.nume + ': ' + (cos()[id] || 0) + ' în coș';
    }
    camp.value = faza === 'lista' ? (lista[id] || 0) : (cos()[id] || 0);
    mesajStoc(id, lim.taiat);
  }

  // Marcaj pentru pagina de probă cu prețuri fictive
  if (window.PRETURI_FICTIVE) document.body.dataset.fictiv = 'da';

  // Ce folosește luna.js (săptămânile, contul, finalul)
  window.Cos = {
    stare: function () { return stare; },
    lista: function () { return lista; },
    amanate: function () { return amanate; },
    matei: function () { return { id: mateiId, scos: mateiScos }; },
    bani: bani,
    nume: nume,
    textZile: textZile,
    citesteSuma: citesteSuma,
    mergiLa: mergiLa,
    antet: antet,
    // drum scurt în timpul lunii: același magazin, apoi casa; după plată se cheamă inapoi(valoareCos)
    deschideDrum: function (inapoi) {
      drumInapoi = inapoi;
      drumNouLaMagazin();
      $('caut').value = '';
      $('caut').dispatchEvent(new Event('input'));
      mergiLa('magazin');
      actualizeazaMagazin();
    }
  };

  // Butonul „Înapoi” (js/inapoi.js): progres = ai trecut de Listă sau ai scris ceva pe ea.
  // La ieșire oprim ceasul magazinului, ca să nu rămână niciun timer pornit.
  function opresteCeasul() {
    if (ceas) Familia.cronometruOpreste(ceas, Date.now());
    clearInterval(ticaie);
    ticaie = null;
  }
  window.Cos.ceasPornit = function () { return ticaie !== null; };

  // Butonul „Înapoi” din antet: foaia coșului deschisă → o închide; casa → rafturi; magazin → Listă
  // (cu „Pierzi coșul” dacă ai pus ceva în coș). Pe Listă, după plată, în săptămâni și la final: false,
  // deci rămâne „Ieși din joc?”. La drumul scurt din timpul lunii: doar casa → rafturi.
  function inapoiPas() {
    if (document.body.classList.contains('cos-deschis')) { inchideCos(true); return true; }
    if (faza === 'casa' && inapoiLaRaft()) { $('caut').focus({ preventScroll: true }); return true; }
    if ((faza !== 'magazin' && faza !== 'casa') || drumInapoi) return false;
    if (!cosulTau()) { inapoiLaLista(); return true; }
    window.Equi5Inapoi.confirma({
      titlu: 'Te întorci la listă?',
      text: 'Pierzi coșul. Lista rămâne cum ai scris-o.',
      da: 'Mă întorc la listă',
      nu: 'Rămân în magazin'
    }, inapoiLaLista);
    return true;
  }
  window.Cos.inapoiPas = inapoiPas;
  if (window.Equi5Inapoi) window.Equi5Inapoi.porneste({
    areProgres: function () { return faza !== 'lista' || !!drumInapoi || Object.keys(lista).some(function (id) { return lista[id] > 0; }); },
    laIesire: opresteCeasul,
    inapoiPas: inapoiPas
  });

  deseneazaFixe();
  actualizeazaLista();
  mergiLa('lista');
})();
