// logica.js: toată matematica Familiei, fără nimic de desen (fără DOM), ca s-o putem testa cu Node.
// Datele (prețuri, sume, rezerve) vin din date.js, ca parametru. Aici nu e scrisă nicio cifră din joc.
//
// Banii: venitul se împarte în trei la începutul lunii:
//   cheltuielile fixe · „Pus deoparte” (o pușculiță separată) · banii liberi.
// La final: fixe + nevoi + neplanificate + neprevăzute + rămași = venitul, mereu.
// „Rămași” = banii liberi + ce a mai rămas în pușculiță (poate fi negativ).
var Familia = (function () {
  // null (sumă necunoscută încă) se socotește 0, dar se ține minte ca lipsă
  function suma(x) { return typeof x === 'number' ? x : 0; }

  function stareNoua(date, lista) {
    var fixe = 0;
    var fixeFaraSuma = [];
    date.fixe.forEach(function (f) {
      if (typeof f.suma !== 'number') fixeFaraSuma.push(f.id);
      fixe += suma(f.suma);
    });
    var pus = suma(date.pusDeoparte);
    var rezerve = {};
    date.rezerve.forEach(function (r) { rezerve[r.id] = 0; }); // încep de la 0
    return {
      date: date,
      fixe: fixe,
      liberi: date.venit - fixe - pus,
      pusculita: pus,
      // lista scrisă de jucător, { idProdus: cantitate }. Scade pe măsură ce cumperi ce e pe ea.
      listaRamasa: Object.assign({}, lista),
      cos: {},
      cheltuieli: { nevoi: 0, neplanificate: 0, neprevazute: 0 },
      rezerve: rezerve,      // câte zile mai ajunge fiecare rezervă, pentru 4 persoane
      // ce lipsește din date (prețuri, zile, sume încă „?”), ca să se vadă clar
      lipsuri: {
        fixeFaraSuma: fixeFaraSuma,
        pusDeoparteLipsa: typeof date.pusDeoparte !== 'number',
        produseFaraPret: [], zileLipsa: [], coltLipsa: [], coltFaraPret: [], situatiiFaraCost: [] },
      dinPusculita: [],      // { saptamana, suma }: cât s-a luat din „Pus deoparte”
      extraColt: 0,          // cât ai dat în plus la colț, față de prețul normal
      saptamana: 0,          // 0 = cumpărăturile lunii, apoi 1..4
      amanate: [],           // ce așteaptă să revină: { tip, id, cant, revine }
      deIntrebat: [],        // ce a revenit săptămâna asta („Mai vrei X?”)
      nrAmanate: 0,
      nrAmanateCumparate: 0
    };
  }

  function produs(s, id) {
    for (var i = 0; i < s.date.produse.length; i++) if (s.date.produse[i].id === id) return s.date.produse[i];
    return null;
  }

  function noteazaLipsa(s, tip, id) {
    if (s.lipsuri[tip].indexOf(id) < 0) s.lipsuri[tip].push(id);
  }

  function adaugaInCos(s, id, cant) {
    var p = produs(s, id);
    if (!p) return { ok: false, motiv: 'produs necunoscut' };
    s.cos[id] = (s.cos[id] || 0) + cant;
    if (p.pret === null) { noteazaLipsa(s, 'produseFaraPret', id); return { ok: true, pretLipsa: true }; }
    return { ok: true, pretLipsa: false };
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

  // Plătește din banii liberi. Când nu mai ajung, ia automat din „Pus deoparte”.
  // Când se termină și pușculița, banii liberi trec pe minus (jocul nu se oprește).
  function plateste(s, bani, parte) {
    s.cheltuieli[parte] += bani;
    s.liberi -= bani;
    if (s.liberi >= 0 || s.pusculita <= 0) return;
    var luat = Math.min(s.pusculita, -s.liberi);
    s.pusculita -= luat;
    s.liberi += luat;
    var ultim = s.dinPusculita[s.dinPusculita.length - 1];
    if (ultim && ultim.saptamana === s.saptamana) ultim.suma += luat;
    else s.dinPusculita.push({ saptamana: s.saptamana, suma: luat });
  }

  // Cumpără un produs: ce mai era pe listă → nevoi, restul → neplanificate.
  function cumparaProdus(s, id, cant) {
    var pret = suma(produs(s, id).pret);
    var peLista = Math.min(cant, s.listaRamasa[id] || 0);
    s.listaRamasa[id] = (s.listaRamasa[id] || 0) - peLista;
    plateste(s, peLista * pret, 'nevoi');
    plateste(s, (cant - peLista) * pret, 'neplanificate');
    umpleRezerva(s, id, cant);
  }

  // Un produs „de nevoie” umple rezerva lui cu (zile pe bucată × bucăți).
  function umpleRezerva(s, id, cant) {
    var p = produs(s, id);
    if (!p.rezerva) return;
    if (p.tine === null || p.tine === undefined) { noteazaLipsa(s, 'zileLipsa', id); return; }
    s.rezerve[p.rezerva] += p.tine * cant;
  }

  function rezerve(s) { return Object.assign({}, s.rezerve); }

  // Rezervă goală → cumpărare forțată de la magazinul din colț, cât să ajungă 7 zile.
  // Intră la nevoi (era nevoie), dar la prețul de la colț. Dacă nu știm câte zile ține: 1 bucată.
  function cumparaDeLaColt(s, idRezerva) {
    var idProdus = s.date.coltPerRezerva[idRezerva];
    if (!idProdus) { noteazaLipsa(s, 'coltLipsa', idRezerva); return null; }
    var p = produs(s, idProdus);
    var cant = 1;
    if (p.tine) cant = Math.ceil(7 / p.tine);
    else noteazaLipsa(s, 'zileLipsa', idProdus);
    var pretColt = s.date.colt[idProdus];
    if (pretColt === null || pretColt === undefined) noteazaLipsa(s, 'coltFaraPret', idProdus);
    var cost = cant * suma(pretColt);
    plateste(s, cost, 'nevoi');
    if (typeof pretColt === 'number' && typeof p.pret === 'number') s.extraColt += cant * (pretColt - p.pret);
    umpleRezerva(s, idProdus, cant);
    return { rezerva: idRezerva, produs: idProdus, cant: cant, cost: cost };
  }

  // Plătește tot ce e în coș, apoi îl golește. (La cronometru expirat, interfața cheamă direct asta.)
  function platesteCosul(s) {
    Object.keys(s.cos).forEach(function (id) { cumparaProdus(s, id, s.cos[id]); });
    s.cos = {};
  }

  // „Amână o săptămână”: produsul iese din coș și revine săptămâna următoare, o singură dată.
  function amana(s, id) {
    if (!s.cos[id]) return { ok: false, motiv: 'nu e în coș' };
    s.amanate.push({ tip: 'produs', id: id, cant: s.cos[id], revine: s.saptamana + 1 });
    delete s.cos[id];
    s.nrAmanate++;
    return { ok: true };
  }

  function situatie(s, id) {
    for (var i = 0; i < s.date.situatii.length; i++) if (s.date.situatii[i].id === id) return s.date.situatii[i];
    return null;
  }

  // Plătește varianta aleasă dintr-o situație. Tentația → neplanificate. Neprevăzutul → neprevăzute reale.
  function platesteVarianta(s, sit, v) {
    var costLipsa = v.cost === null || v.cost === undefined;
    if (costLipsa) noteazaLipsa(s, 'situatiiFaraCost', sit.id + '/' + v.id);
    var cost = suma(v.cost);
    var parte = sit.tip === 'neprevazut' ? 'neprevazute' : 'neplanificate';
    if (cost === 0 && !costLipsa) parte = null; // „nu” nu costă nimic
    if (parte) plateste(s, cost, parte);
    return { ok: true, cost: cost, parte: parte, costLipsa: costLipsa };
  }

  // Jucătorul alege o variantă. „amana” e „Amână o săptămână” și merge doar la tentații.
  // Neprevăzutele n-au refuz și nu se amână: ai doar variante, toate cu cost.
  function aplicaSituatie(s, idSituatie, idVarianta) {
    var sit = situatie(s, idSituatie);
    if (!sit) return { ok: false, motiv: 'situație necunoscută' };
    if (idVarianta === 'amana') {
      if (sit.tip !== 'tentatie' || !sit.seAmana) return { ok: false, motiv: 'nu se poate amâna' };
      s.amanate.push({ tip: 'situatie', id: sit.id, cant: 1, revine: s.saptamana + 1 });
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

  // Începutul unei săptămâni: amânatele de săptămâna trecută revin.
  // Ce n-a primit răspuns săptămâna trecută dispare (revine o singură dată).
  function incepeSaptamana(s) {
    s.saptamana++;
    // familia consumă o săptămână: 7 zile din fiecare rezervă, fără să coboare sub 0
    Object.keys(s.rezerve).forEach(function (r) { s.rezerve[r] = Math.max(0, s.rezerve[r] - 7); });
    var colt = [];
    Object.keys(s.rezerve).forEach(function (r) {
      if (s.rezerve[r] > 0) return;
      var c = cumparaDeLaColt(s, r);
      if (c) colt.push(c);
    });
    s.deIntrebat = s.amanate.filter(function (a) { return a.revine === s.saptamana; });
    s.amanate = s.amanate.filter(function (a) { return a.revine !== s.saptamana; });
    return {
      saptamana: s.saptamana,
      colt: colt,
      revin: s.deIntrebat.map(function (a) { return { tip: a.tip, id: a.id, cant: a.cant }; })
    };
  }

  function totaluri(s) {
    return {
      fixe: s.fixe,
      nevoi: s.cheltuieli.nevoi,
      neplanificate: s.cheltuieli.neplanificate,
      neprevazute: s.cheltuieli.neprevazute,
      ramasi: s.liberi + s.pusculita,
      liberi: s.liberi,
      pusculita: s.pusculita,
      dinPusculita: s.dinPusculita,
      extraColt: s.extraColt,
      amanate: s.nrAmanate,
      amanateCumparate: s.nrAmanateCumparate,
      lipsuri: s.lipsuri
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
    totaluri: totaluri
  };
})();

if (typeof module !== 'undefined') module.exports = Familia;
