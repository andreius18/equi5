// logica.js: toată matematica Familiei, fără nimic de desen (fără DOM), ca s-o putem testa cu Node.
// Datele (prețuri, sume, rezerve, cărți) vin din date.js, ca parametru. Aici nu e scrisă nicio cifră din joc.
//
// Banii se țin în BANI ÎNTREGI (1 leu = 100 de bani), ca socotelile să iasă exact, fără zecimale pierdute.
// Ce iese în afară (totaluri, rezultate) e în lei.
//
// O lună: la început intră venitul; se plătesc fixele; „Pus deoparte” intră în pușculiță; restul sunt banii liberi.
// Când se termină banii liberi, plata se ia din pușculiță, apoi din contul de economii, apoi soldul trece pe minus.
// Socoteala care iese mereu:
//   venit (+ venit în plus + dobândă) = fixe + nevoi + neplanificate + neprevăzute + cont + pușculiță + liberi.
var Familia = (function () {
  // lei → bani. null (sumă încă „?”) se socotește 0, dar se ține minte ca lipsă.
  function bani(x) { return typeof x === 'number' ? Math.round(x * 100) : 0; }
  function lei(b) { return b / 100; }

  function sezonul(date, numeLuna) {
    if (!date.sezonRece) return 'rece';
    return date.sezonRece.indexOf(numeLuna) >= 0 ? 'rece' : 'cald';
  }

  // Fixele unei luni: rândurile fără sezon + cele din sezonul lunii.
  function fixeLuna(date, numeLuna) {
    var sez = sezonul(date, numeLuna);
    var total = 0, faraSuma = [];
    date.fixe.forEach(function (f) {
      if (f.sezon && f.sezon !== sez) return;
      if (typeof f.suma !== 'number') faraSuma.push(f.id);
      total += bani(f.suma);
    });
    return { total: total, faraSuma: faraSuma };
  }

  function stareNoua(date, lista) {
    var f = fixeLuna(date, 'noiembrie');
    var pus = bani(date.pusDeoparte);
    var rezerve = {};
    date.rezerve.forEach(function (r) { rezerve[r.id] = 0; }); // încep de la 0
    return {
      date: date,
      fixe: f.total,
      liberi: bani(date.venit) - f.total - pus,
      pusculita: pus,
      cont: 0,
      // lista scrisă de jucător, { idProdus: cantitate }. Scade pe măsură ce cumperi ce e pe ea.
      listaRamasa: Object.assign({}, lista),
      cos: {},
      cheltuieli: { nevoi: 0, neplanificate: 0, neprevazute: 0 },
      rezerve: rezerve,      // câte zile mai ajunge fiecare rezervă, pentru 4 persoane
      // ce lipsește din date (prețuri, zile, sume încă „?”), ca să se vadă clar
      lipsuri: {
        fixeFaraSuma: f.faraSuma,
        pusDeoparteLipsa: typeof date.pusDeoparte !== 'number',
        produseFaraPret: [], zileLipsa: [], coltLipsa: [], coltFaraPret: [], situatiiFaraCost: [] },
      dinPusculita: [],      // { saptamana, suma }: cât s-a luat din pușculiță
      extraColt: 0,          // cât ai dat în plus la colț, față de prețul normal
      saptamana: 0,          // 0 = cumpărăturile lunii, apoi 1..4
      amanate: [],           // ce așteaptă să revină: { tip, id, cant, revine }
      deIntrebat: [],        // ce a revenit acum („Mai vrei X?”)
      nrAmanate: 0,
      nrAmanateCumparate: 0,
      venitPlus: 0,          // bani veniți în plus (prima, vânzări…)
      repetate: [],          // plăți care se repetă lunar: { id, suma, parte }
      plecateSingure: 0,     // cât au costat plățile care se repetă
      tepe: 0,               // cât s-a pierdut pe țepe
      dePlatit: [],          // plăți amânate: { suma, parte, saptamana } sau { suma, parte, luna }
      pusInCont: 0,          // cât ai mutat în cont în luna asta, în total
      pusInPusculita: 0,     // cât ai ales la final să pui în pușculiță
      // pentru indicatorul 2 și 3: banii dați în magazin (de pe listă / în afara listei) și ce ai luat în afara listei
      magazinPeLista: 0,
      magazinInAfara: 0,
      inAfara: [],           // [{ id, cant }], în ordinea în care le-ai cumpărat
      dinCont: []            // { saptamana, suma }: cât s-a luat din cont când s-a golit pușculița
    };
  }

  function produs(s, id) {
    for (var i = 0; i < s.date.produse.length; i++) if (s.date.produse[i].id === id) return s.date.produse[i];
    return null;
  }

  function noteazaLipsa(s, tip, id) {
    if (s.lipsuri[tip].indexOf(id) < 0) s.lipsuri[tip].push(id);
  }

  // Cât e pe raft în magazin (câmpul stoc din date.js). null = nu știm, deci fără limită.
  function stoc(date, id) {
    var p = date.produse.filter(function (x) { return x.id === id; })[0];
    return p && typeof p.stoc === 'number' ? p.stoc : null;
  }

  // Cantitatea cerută de jucător (scrisă sau cu +): număr întreg, între 0 și stoc.
  // taiat = a cerut mai mult decât e pe raft.
  function limiteazaLaStoc(date, id, n) {
    var c = Math.floor(Number(n));
    if (!isFinite(c) || c < 0) c = 0;
    var st = stoc(date, id);
    if (st !== null && c > st) return { cant: st, taiat: true, stoc: st };
    return { cant: c, taiat: false, stoc: st };
  }

  function adaugaInCos(s, id, cant) {
    var p = produs(s, id);
    if (!p) return { ok: false, motiv: 'produs necunoscut' };
    // nu iei de pe raft mai mult decât e acolo
    var inCos = s.cos[id] || 0;
    var lim = limiteazaLaStoc(s.date, id, inCos + cant);
    if (lim.cant <= inCos) return { ok: false, motiv: 'stoc', stoc: lim.stoc };
    s.cos[id] = lim.cant;
    if (p.pret === null) { noteazaLipsa(s, 'produseFaraPret', id); return { ok: true, pretLipsa: true, taiat: lim.taiat }; }
    return { ok: true, pretLipsa: false, taiat: lim.taiat };
  }

  function scoateDinCos(s, id, cant) {
    if (!s.cos[id]) return { ok: false, motiv: 'nu e în coș' };
    s.cos[id] -= cant;
    if (s.cos[id] <= 0) delete s.cos[id];
    return { ok: true };
  }

  // Ce e în coș peste cantitatea rămasă pe listă. Pe listă 4, în coș 6 → 2 neplanificate.
  function neplanificate(s) {
    var rez = [];
    Object.keys(s.cos).forEach(function (id) {
      var peste = s.cos[id] - (s.listaRamasa[id] || 0);
      if (peste > 0) rez.push({ id: id, cant: peste });
    });
    return rez;
  }

  // Plătește (în bani) din banii liberi. Când nu mai ajung, ia automat din pușculiță.
  // Când se termină și pușculița, banii liberi trec pe minus (jocul nu se oprește).
  function plateste(s, b, parte) {
    s.cheltuieli[parte] += b;
    s.liberi -= b;
    acoperaMinus(s);
  }

  // Banii liberi pe minus se acoperă întâi din pușculiță, apoi din contul de economii (în an).
  function acoperaMinus(s) {
    if (s.liberi < 0 && s.pusculita > 0) {
      var luat = Math.min(s.pusculita, -s.liberi);
      s.pusculita -= luat;
      s.liberi += luat;
      noteaza(s.dinPusculita, s.an ? { saptamana: s.saptamana, luna: s.date.luni[s.an.luna] } : { saptamana: s.saptamana }, luat);
    }
    if (s.liberi < 0 && s.cont > 0) {
      var dinCont = Math.min(s.cont, -s.liberi);
      s.cont -= dinCont;
      s.liberi += dinCont;
      if (s.an) noteaza(s.an.dinCont, { luna: s.date.luni[s.an.luna] }, dinCont);
      else noteaza(s.dinCont, { saptamana: s.saptamana }, dinCont);
    }
  }

  // Ține socoteala pe săptămână / lună: aceeași săptămână (sau lună) se adună într-un singur rând.
  function noteaza(lista, cheie, b) {
    var ultim = lista[lista.length - 1];
    var acelasi = ultim && Object.keys(cheie).every(function (k) { return ultim[k] === cheie[k]; });
    if (acelasi) ultim.suma = lei(bani(ultim.suma) + b);
    else lista.push(Object.assign({}, cheie, { suma: lei(b) }));
  }

  // Cumpără un produs: ce mai era pe listă → nevoi, restul → neplanificate.
  function cumparaProdus(s, id, cant) {
    var pret = bani(produs(s, id).pret);
    var peLista = Math.min(cant, s.listaRamasa[id] || 0);
    s.listaRamasa[id] = (s.listaRamasa[id] || 0) - peLista;
    plateste(s, peLista * pret, 'nevoi');
    plateste(s, (cant - peLista) * pret, 'neplanificate');
    // pentru indicatori: cât din magazin a fost de pe listă și ce ai luat în afara ei
    s.magazinPeLista += peLista * pret;
    s.magazinInAfara += (cant - peLista) * pret;
    if (cant - peLista > 0) {
      var deja = s.inAfara.filter(function (x) { return x.id === id; })[0];
      if (deja) deja.cant += cant - peLista; else s.inAfara.push({ id: id, cant: cant - peLista });
    }
    umpleRezerva(s, id, cant);
  }

  // Un produs „de nevoie” umple rezerva lui cu (zile pe bucată × bucăți).
  function umpleRezerva(s, id, cant) {
    var p = produs(s, id);
    if (!p.rezerva) return;
    if (p.tine === null || p.tine === undefined) { noteazaLipsa(s, 'zileLipsa', id); return; }
    // zilele pot avea zecimale (0,43 zile la un litru de lapte): rotunjim la sutimi, ca 0,1 + 0,2 să dea 0,3
    s.rezerve[p.rezerva] = Math.round((s.rezerve[p.rezerva] + p.tine * cant) * 100) / 100;
  }

  function rezerve(s) { return Object.assign({}, s.rezerve); }

  // ---------- Cronometrul magazinului ----------
  // Nu citește ceasul: „acum” (în milisecunde) îl dă cine îl folosește. Așa, testele nu depind de timpul real.
  function cronometruNou(durataSec, avertizareSec) {
    return { durata: durataSec * 1000, avertizare: avertizareSec, folosit: 0, pornitLa: null };
  }
  function cronometruPorneste(c, acum) { if (c.pornitLa === null) c.pornitLa = acum; return c; }
  function cronometruOpreste(c, acum) {
    if (c.pornitLa !== null) { c.folosit += acum - c.pornitLa; c.pornitLa = null; }
    return c;
  }
  // secunde rămase, rotunjite în sus (la 179,2 s arată 180), niciodată sub 0
  function cronometruRamas(c, acum) {
    var folosit = c.folosit + (c.pornitLa === null ? 0 : acum - c.pornitLa);
    return Math.max(0, Math.ceil((c.durata - folosit) / 1000));
  }
  function cronometruFaza(c, acum) {
    var r = cronometruRamas(c, acum);
    return r === 0 ? 'gata' : r <= c.avertizare ? 'avertizare' : 'normal';
  }

  // Câte zile acoperă o listă sau un coș ({ id: bucăți }), pe rezervă. Pentru indicatorul „X din 28 de zile”.
  // Aceeași socoteală ca la plată (tine × bucăți), rotunjită la sutimi.
  function zileDin(date, cantitati) {
    var z = {};
    date.rezerve.forEach(function (r) { z[r.id] = 0; });
    Object.keys(cantitati).forEach(function (id) {
      var p = date.produse.filter(function (x) { return x.id === id; })[0];
      if (!p || !p.rezerva || typeof p.tine !== 'number') return;
      z[p.rezerva] = Math.round((z[p.rezerva] + p.tine * cantitati[id]) * 100) / 100;
    });
    return z;
  }

  // Rezumatul pentru bara de jos a Listei: câte rezerve ajung (z >= tinta) și care mai lipsesc, în ordinea din date.
  function sumarAcoperire(date, zile, tinta) {
    var lipsesc = date.rezerve.filter(function (r) { return (zile[r.id] || 0) < tinta; }).map(function (r) { return r.id; });
    return { total: date.rezerve.length, ajung: date.rezerve.length - lipsesc.length, lipsesc: lipsesc };
  }

  // Plătește plățile amânate care au ajuns la termen (după săptămână sau după lună).
  function platesteScadente(s, cheie, valoare) {
    var ramase = [];
    s.dePlatit.forEach(function (p) {
      if (p[cheie] === valoare) plateste(s, p.suma, p.parte);
      else ramase.push(p);
    });
    s.dePlatit = ramase;
  }

  // Cât costă o zi dintr-o rezervă la supermarket: media (preț ÷ zile) a produselor ei, fără ofertele 2+1.
  // Media, nu cel mai ieftin produs: la colț nu trăiești doar cu lapte, iei câte puțin din toate. În bani; null = nu știm.
  function costZiRezerva(date, idRezerva) {
    var oferte = (date.tentatiiMagazin && date.tentatiiMagazin.oferte2plus1) || [];
    var peZi = date.produse.filter(function (p) {
      return p.rezerva === idRezerva && oferte.indexOf(p.id) < 0 && typeof p.pret === 'number' && typeof p.tine === 'number' && p.tine > 0;
    }).map(function (p) { return bani(p.pret) / p.tine; });
    if (!peZi.length) return null;
    return peZi.reduce(function (a, x) { return a + x; }, 0) / peZi.length;
  }

  // Cât ar fi costat aceleași 7 zile la supermarket (pentru comparația de pe ecran), rotunjit la leu.
  function pretSupermarket(date, idRezerva) {
    var zi = costZiRezerva(date, idRezerva);
    if (zi === null) return null;
    return { zile: 7, cost: Math.round(7 * zi / 100) };
  }

  // Coșul de urgență de la colț: 7 zile dintr-o rezervă, cu adaosul colțului (coltAdaos), rotunjit la leu.
  function pretColt(date, idRezerva) {
    var zi = costZiRezerva(date, idRezerva);
    if (zi === null || typeof date.coltAdaos !== 'number') return null;
    return { zile: 7, cost: Math.round(7 * zi * (1 + date.coltAdaos) / 100) };
  }

  // Rezervă goală → cumpărare forțată de la magazinul din colț, cât să ajungă 7 zile.
  // Intră la nevoi (era nevoie), dar mai scump. Ce ai dat în plus față de supermarket merge în extraColt.
  function cumparaDeLaColt(s, idRezerva) {
    var c = pretColt(s.date, idRezerva);
    if (!c) { noteazaLipsa(s, 'coltLipsa', idRezerva); return null; }
    var cost = bani(c.cost);
    plateste(s, cost, 'nevoi');
    s.extraColt += cost - Math.round(7 * costZiRezerva(s.date, idRezerva));
    s.rezerve[idRezerva] += c.zile;
    return { rezerva: idRezerva, zile: c.zile, cost: c.cost };
  }

  // Plătește tot ce e în coș, apoi îl golește. (La cronometru expirat, interfața cheamă direct asta.)
  function platesteCosul(s) {
    var inainte = { nevoi: s.cheltuieli.nevoi, neplanificate: s.cheltuieli.neplanificate };
    Object.keys(s.cos).forEach(function (id) { cumparaProdus(s, id, s.cos[id]); });
    s.cos = {};
    // coșul de la începutul lui noiembrie se ține minte: lunile scurte îl repetă
    if (s.an && s.an.luna === 0 && s.saptamana === 0) {
      s.an.cosLuna.nevoi += s.cheltuieli.nevoi - inainte.nevoi;
      s.an.cosLuna.neplanificate += s.cheltuieli.neplanificate - inainte.neplanificate;
    }
  }

  // „Amână o săptămână”: produsul iese din coș și revine săptămâna următoare, o singură dată.
  function amana(s, id) {
    if (!s.cos[id]) return { ok: false, motiv: 'nu e în coș' };
    s.amanate.push({ tip: 'produs', id: id, cant: s.cos[id], revine: s.saptamana + 1 });
    delete s.cos[id];
    s.nrAmanate++;
    return { ok: true };
  }

  // O carte poate fi o situație din noiembrie, cartea unei luni scurte sau o carte din pachet.
  function situatie(s, id) {
    var d = s.date;
    var toate = d.situatii.concat(d.pachet || []);
    if (d.cartiLuna) Object.keys(d.cartiLuna).forEach(function (l) { toate.push(d.cartiLuna[l]); });
    for (var i = 0; i < toate.length; i++) if (toate[i].id === id) return toate[i];
    return null;
  }

  // Partea în care intră banii: varianta o poate alege singură; altfel o dă tipul cărții.
  var PARTE_TIP = { neprevazut: 'neprevazute', nevoie: 'nevoi', venit: 'venit' };

  // Plătește varianta aleasă dintr-o situație. Tentația → neplanificate. Neprevăzutul → neprevăzute reale.
  function platesteVarianta(s, sit, v) {
    var costLipsa = v.cost === null || v.cost === undefined;
    if (costLipsa) noteazaLipsa(s, 'situatiiFaraCost', sit.id + '/' + v.id);
    var cost = bani(v.cost);
    var parte = v.parte || PARTE_TIP[sit.tip] || 'neplanificate';
    // o parte din plată poate veni mai târziu: la o săptămână din noiembrie sau peste câteva luni
    if (v.maiTarziu) {
      if (typeof v.maiTarziu.cost !== 'number') noteazaLipsa(s, 'situatiiFaraCost', sit.id + '/' + v.id + '/mai-tarziu');
      s.dePlatit.push({
        id: sit.id, suma: bani(v.maiTarziu.cost), parte: parte,
        saptamana: v.maiTarziu.saptamana,
        luna: v.maiTarziu.luni ? (s.an ? s.an.luna : 0) + v.maiTarziu.luni : undefined
      });
    }
    // urmarea: o carte care poate apărea mai târziu. Șansa necompletată (null) = nu apare.
    if (v.urmare && s.an && typeof v.urmare.sansa === 'number' && aleator(s) < v.urmare.sansa) {
      var cand = null;
      if (v.urmare.luna) cand = s.date.luni.indexOf(v.urmare.luna);
      else if (v.urmare.laSorti && s.an.luna < s.date.luni.length - 1) {
        var ramase = s.date.luni.length - 1 - s.an.luna;
        cand = s.an.luna + 1 + Math.floor(aleator(s) * ramase);
      }
      if (cand !== null && cand > s.an.luna) s.an.urmari.push({ carte: v.urmare.carte, luna: cand });
    }
    // varianta poate opri o plată lunară („Mai mergeți la sală?” → anulezi)
    if (v.anuleaza) anuleaza(s, v.anuleaza);
    // o parte din bani poate merge în altă parte (masa de Paște: ce e peste normal → neplanificate)
    if (v.siPeste) {
      if (typeof v.siPeste.cost !== 'number') noteazaLipsa(s, 'situatiiFaraCost', sit.id + '/' + v.id + '/peste');
      plateste(s, bani(v.siPeste.cost), v.siPeste.parte);
    }
    if (cost === 0 && !costLipsa) parte = null; // „nu” nu costă nimic
    if (parte === 'venit') {
      s.liberi += cost;
      s.venitPlus += cost;
    } else if (parte) {
      plateste(s, cost, parte);
      if (v.tepa) s.tepe += cost;
      if (v.seRepeta) { s.repetate.push({ id: sit.id, suma: cost, parte: parte }); s.plecateSingure += cost; }
    }
    return { ok: true, cost: lei(cost), parte: parte, costLipsa: costLipsa };
  }

  // Jucătorul alege o variantă. „amana” e „Amână o săptămână” și merge doar la tentații.
  // Neprevăzutele n-au refuz și nu se amână: ai doar variante, toate cu cost.
  function aplicaSituatie(s, idSituatie, idVarianta) {
    var sit = situatie(s, idSituatie);
    if (!sit) return { ok: false, motiv: 'situație necunoscută' };
    if (idVarianta === 'amana') {
      if (sit.tip !== 'tentatie' || !sit.seAmana) return { ok: false, motiv: 'nu se poate amâna' };
      // în noiembrie revine săptămâna următoare; în lunile scurte, luna următoare
      if (s.an && s.an.luna > 0) s.amanate.push({ tip: 'situatie', id: sit.id, cant: 1, revineLuna: s.an.luna + 1 });
      else s.amanate.push({ tip: 'situatie', id: sit.id, cant: 1, revine: s.saptamana + 1 });
      s.nrAmanate++;
      return { ok: true, cost: 0, parte: null, costLipsa: false };
    }
    var v = sit.variante.filter(function (x) { return x.id === idVarianta; })[0];
    if (!v) return { ok: false, motiv: 'variantă necunoscută' };
    return platesteVarianta(s, sit, v);
  }

  // Răspunsul la „Mai vrei X?”. vrea = true → îl cumperi acum.
  function raspundeAmanat(s, id, vrea) {
    for (var i = 0; i < s.deIntrebat.length; i++) {
      var a = s.deIntrebat[i];
      if (a.id !== id) continue;
      s.deIntrebat.splice(i, 1);
      if (vrea) {
        if (a.tip === 'produs') cumparaProdus(s, a.id, a.cant);
        else {
          var sit = situatie(s, a.id);
          platesteVarianta(s, sit, sit.variante.filter(function (x) { return x.id === sit.seAmana; })[0]);
        }
        s.nrAmanateCumparate++;
      }
      return { ok: true };
    }
    return { ok: false, motiv: 'nu e de întrebat acum' };
  }

  // Începutul unei săptămâni: rezervele scad, colțul, amânatele de săptămâna trecută revin.
  // Ce n-a primit răspuns săptămâna trecută dispare (revine o singură dată).
  function incepeSaptamana(s) {
    s.saptamana++;
    // Ce nu ajunge pentru săptămâna care începe (sub 7 zile) se cumpără întâi de la colț,
    // apoi familia consumă săptămâna: 7 zile din fiecare rezervă, fără să coboare sub 0.
    // Așa, un coș de fix 28 de zile ține toată luna și nu cumperi pentru o „săptămâna a 5-a”.
    var colt = [];
    Object.keys(s.rezerve).forEach(function (r) {
      if (s.rezerve[r] >= 7) return;
      var c = cumparaDeLaColt(s, r);
      if (c) colt.push(c);
    });
    Object.keys(s.rezerve).forEach(function (r) { s.rezerve[r] = Math.max(0, Math.round((s.rezerve[r] - 7) * 100) / 100); });
    platesteScadente(s, 'saptamana', s.saptamana);
    s.deIntrebat = s.amanate.filter(function (a) { return a.revine === s.saptamana; });
    s.amanate = s.amanate.filter(function (a) { return a.revine !== s.saptamana; });
    return {
      saptamana: s.saptamana,
      colt: colt,
      revin: s.deIntrebat.map(function (a) { return { tip: a.tip, id: a.id, cant: a.cant }; })
    };
  }

  // „Câți pui în cont?” în noiembrie (la începutul fiecărei săptămâni): fără dobândă, cel mult cât ai liber.
  function puneInCont(s, sumaLei) {
    var mutat = Math.max(0, Math.min(bani(sumaLei), s.liberi));
    s.liberi -= mutat;
    s.cont += mutat;
    s.pusInCont += mutat;
    return { mutat: lei(mutat), cont: lei(s.cont) };
  }

  // O sumă scrisă de jucător: număr, cel puțin 0.
  function sumaBuna(sumaLei) { return typeof sumaLei === 'number' && isFinite(sumaLei) && sumaLei >= 0; }

  // La final, jucătorul alege cât pune în pușculiță din banii rămași: între 0 și tot (niciodată mai mult).
  function punePusculita(s, sumaLei) {
    if (!sumaBuna(sumaLei)) return { ok: false, motiv: 'suma trebuie să fie un număr, cel puțin 0' };
    var b = bani(sumaLei);
    var max = Math.max(0, s.liberi);
    if (b > max) return { ok: false, motiv: 'ai doar ' + lei(max) + ' lei rămași' };
    s.liberi -= b;
    s.pusculita += b;
    s.pusInPusculita += b;
    return { ok: true, pus: lei(b), pusculita: lei(s.pusculita) };
  }

  // ---------- Cei 3 indicatori (pe ecranul final) ----------
  // Pragul pentru „mică” / „mare” la estimare, în procente. Cifră inventată pentru joc.
  var PRAG_ESTIMARE = 10;

  // 1. Estimarea cheltuielilor: cât de departe a fost „cât crezi că ai cheltuit” de ce ai cheltuit de fapt.
  // Diferența se socotește din cheltuiala reală, în valoare absolută; sub prag = „mică”.
  function indicatorEstimare(crezutLei, realLei) {
    var exact = realLei === 0 ? (crezutLei === 0 ? 0 : 100) : Math.abs(crezutLei - realLei) / realLei * 100;
    return { crezut: crezutLei, real: realLei, procent: Math.round(exact), marime: exact < PRAG_ESTIMARE ? 'mică' : 'mare' };
  }

  // 2. Cumpărat după plan: ce procent din banii dați în magazin au fost pe produse de pe listă, rotunjit în jos
  // (100% doar dacă chiar totul a fost de pe listă). null = n-ai cumpărat nimic.
  function indicatorPlan(s) {
    var total = s.magazinPeLista + s.magazinInAfara;
    return { peLista: lei(s.magazinPeLista), inAfara: lei(s.magazinInAfara), procent: total ? Math.floor(s.magazinPeLista / total * 100) : null };
  }
  function inAfaraListei(s) { return s.inAfara.map(function (x) { return { id: x.id, cant: x.cant }; }); }

  // 3. Regret: din N cumpărături în afara listei, la câte ai răspuns „Nu aș mai cumpăra” („nu”).
  function indicatorRegret(raspunsuri) {
    return { n: raspunsuri.length, m: raspunsuri.filter(function (r) { return r === 'nu'; }).length };
  }

  // Ce ai deja de plătit luna viitoare: restul plăților în rate + ce se repetă lunar (abonamente păstrate).
  // Pentru ecranul final: arată de ce „în rate” sau „îl păstrezi” nu e gratis, chiar dacă jocul se oprește aici.
  function lunaViitoare(s) {
    var luna = (s.an ? s.an.luna : 0) + 1;
    var randuri = [];
    s.dePlatit.forEach(function (p) { if (p.luna === luna) randuri.push({ id: p.id, suma: lei(p.suma), fel: 'rest' }); });
    s.repetate.forEach(function (r) { randuri.push({ id: r.id, suma: lei(r.suma), fel: 'lunar' }); });
    var total = randuri.reduce(function (a, r) { return a + bani(r.suma); }, 0);
    return { total: lei(total), randuri: randuri };
  }

  function totaluri(s) {
    return {
      fixe: lei(s.fixe),
      nevoi: lei(s.cheltuieli.nevoi),
      neplanificate: lei(s.cheltuieli.neplanificate),
      neprevazute: lei(s.cheltuieli.neprevazute),
      ramasi: lei(s.liberi + s.pusculita + s.cont),
      cont: lei(s.cont),
      pusInCont: lei(s.pusInCont),
      pusInPusculita: lei(s.pusInPusculita),
      dinCont: s.dinCont,
      liberi: lei(s.liberi),
      pusculita: lei(s.pusculita),
      dinPusculita: s.dinPusculita,
      extraColt: lei(s.extraColt),
      amanate: s.nrAmanate,
      amanateCumparate: s.nrAmanateCumparate,
      lipsuri: s.lipsuri
    };
  }

  // ---------- Anul: noiembrie întreg + lunile scurte ----------

  // Anul începe cu noiembrie (starea lunii întregi), plus ce ține de an.
  function anNou(date, lista, seed) {
    var s = stareNoua(date, lista);
    s.an = { luna: 0, seed: seed, dobanda: 0, dinCont: [], urmari: [], folosite: [], nrMari: 0, rng: (seed | 0), cosLuna: { nevoi: 0, neplanificate: 0 } };
    return s;
  }

  // Sfârșitul lunii: muți bani în cont (cât alegi, cel mult cât ai liber), apoi se adaugă dobânda lunii.
  function inchideLuna(s, sumaLei) {
    var mutat = Math.max(0, Math.min(bani(sumaLei), s.liberi));
    s.liberi -= mutat;
    s.cont += mutat;
    // dobânda pe an ÷ 12, rotunjită la ban întreg, pe soldul de după mutare
    var dob = Math.round(s.cont * s.date.dobandaAn / 12);
    s.cont += dob;
    s.an.dobanda += dob;
    return { mutat: lei(mutat), dobanda: lei(dob), cont: lei(s.cont) };
  }

  // Numere „la întâmplare” care se repetă pentru același seed (mulberry32): testele sunt mereu la fel,
  // iar în joc seed-ul e ales aleatoriu.
  function aleator(s) {
    s.an.rng = (s.an.rng + 0x6D2B79F5) | 0;
    var t = s.an.rng;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  // Cartea trasă la sorți: doar din lunile ei („Când”), o singură dată pe an, cel mult 4 neprevăzute mari,
  // doar cele verificate dacă e pornit „doarVerificate”, niciodată cele care vin doar ca urmare.
  function trageCarte(s, nume) {
    var d = s.date;
    var bune = (d.pachet || []).filter(function (c) {
      if (c.doarUrmare) return false;
      if (s.an.folosite.indexOf(c.id) >= 0) return false;
      if (c.cand && c.cand.indexOf(nume) < 0) return false;
      if (c.mare && s.an.nrMari >= 4) return false;
      if (d.doarVerificate && !c.verificat) return false;
      return true;
    });
    if (!bune.length) return null;
    var c = bune[Math.floor(aleator(s) * bune.length)];
    s.an.folosite.push(c.id);
    if (c.mare) s.an.nrMari++;
    return c.id;
  }

  // O lună scurtă nouă: intră venitul peste banii liberi rămași (și peste minus, dacă e),
  // se plătesc fixele lunii (pe sezon), „Pus deoparte” intră în pușculiță.
  function incepeLuna(s) {
    if (s.an.luna >= s.date.luni.length - 1) return { ok: false, motiv: 'anul s-a terminat' };
    s.an.luna++;
    var nume = s.date.luni[s.an.luna];
    var f = fixeLuna(s.date, nume);
    f.faraSuma.forEach(function (id) { if (s.lipsuri.fixeFaraSuma.indexOf(id) < 0) s.lipsuri.fixeFaraSuma.push(id); });
    var pus = bani(s.date.pusDeoparte);
    s.fixe += f.total;
    s.liberi += bani(s.date.venit) - f.total - pus;
    s.pusculita += pus;
    // coșul lunii se repetă la costul din noiembrie (fără Cămară în lunile scurte)
    plateste(s, s.an.cosLuna.nevoi, 'nevoi');
    plateste(s, s.an.cosLuna.neplanificate, 'neplanificate');
    // plățile care se repetă (leasing, credit, sală, abonamente…)
    s.repetate.forEach(function (r) { plateste(s, r.suma, r.parte); s.plecateSingure += r.suma; });
    platesteScadente(s, 'luna', s.an.luna);
    // ce ai amânat luna trecută revine acum, o singură dată
    s.deIntrebat = s.amanate.filter(function (a) { return a.revineLuna === s.an.luna; });
    s.amanate = s.amanate.filter(function (a) { return a.revineLuna !== s.an.luna && a.revine === undefined; });
    var revin = s.deIntrebat.map(function (a) { return { tip: a.tip, id: a.id, cant: a.cant }; });
    var urmari = s.an.urmari.filter(function (u) { return u.luna === s.an.luna; }).map(function (u) { return u.carte; });
    var aLunii = s.date.cartiLuna && s.date.cartiLuna[nume] ? s.date.cartiLuna[nume].id : null;
    return { ok: true, luna: nume, carti: [aLunii, trageCarte(s, nume)], revin: revin, urmari: urmari };
  }

  // Oprește o plată care se repetă (unde se poate anula).
  function anuleaza(s, id) {
    var inainte = s.repetate.length;
    s.repetate = s.repetate.filter(function (r) { return r.id !== id; });
    return s.repetate.length < inainte ? { ok: true } : { ok: false, motiv: 'nu se plătește nimic lunar pentru asta' };
  }

  function totaluriAn(s) {
    return {
      luna: s.date.luni[s.an.luna],
      fixe: lei(s.fixe),
      nevoi: lei(s.cheltuieli.nevoi),
      neplanificate: lei(s.cheltuieli.neplanificate),
      neprevazute: lei(s.cheltuieli.neprevazute),
      liberi: lei(s.liberi),
      pusculita: lei(s.pusculita),
      cont: lei(s.cont),
      dobanda: lei(s.an.dobanda),
      dinCont: s.an.dinCont,
      venitPlus: lei(s.venitPlus),
      plecateSingure: lei(s.plecateSingure),
      tepe: lei(s.tepe),
      // aceleași sume în bani întregi, pentru socoteala exactă de la cartea anului
      bani: {
        venit: (s.an.luna + 1) * bani(s.date.venit),
        venitPlus: s.venitPlus,
        dobanda: s.an.dobanda,
        fixe: s.fixe,
        nevoi: s.cheltuieli.nevoi,
        neplanificate: s.cheltuieli.neplanificate,
        neprevazute: s.cheltuieli.neprevazute,
        cont: s.cont,
        pusculita: s.pusculita,
        liberi: s.liberi
      }
    };
  }

  return {
    stareNoua: stareNoua,
    adaugaInCos: adaugaInCos,
    scoateDinCos: scoateDinCos,
    neplanificate: neplanificate,
    platesteCosul: platesteCosul,
    amana: amana,
    aplicaSituatie: aplicaSituatie,
    raspundeAmanat: raspundeAmanat,
    incepeSaptamana: incepeSaptamana,
    rezerve: rezerve,
    zileDin: zileDin,
    sumarAcoperire: sumarAcoperire,
    stoc: stoc,
    limiteazaLaStoc: limiteazaLaStoc,
    cronometruNou: cronometruNou,
    cronometruPorneste: cronometruPorneste,
    cronometruOpreste: cronometruOpreste,
    cronometruRamas: cronometruRamas,
    cronometruFaza: cronometruFaza,
    totaluri: totaluri,
    lunaViitoare: lunaViitoare,
    punePusculita: punePusculita,
    PRAG_ESTIMARE: PRAG_ESTIMARE,
    indicatorEstimare: indicatorEstimare,
    indicatorPlan: indicatorPlan,
    inAfaraListei: inAfaraListei,
    indicatorRegret: indicatorRegret,
    pretColt: pretColt,
    pretSupermarket: pretSupermarket,
    puneInCont: puneInCont,
    anNou: anNou,
    inchideLuna: inchideLuna,
    incepeLuna: incepeLuna,
    anuleaza: anuleaza,
    totaluriAn: totaluriAn
  };
})();

if (typeof module !== 'undefined') module.exports = Familia;
