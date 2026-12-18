// carusel-plan.js: socotelile caruselului de pe pagina principală (Promptul 3, sesiunea 3C), fără DOM și fără Three.js.
// Le folosește js/carusel.js; sunt testate cu `node --test` (js/teste/carusel-plan.test.js).
//
// Cum e făcut caruselul: ecranele stau pe un cilindru, iar camera e în mijlocul lui. Sunt 3 jocuri, dar 6 ecrane
// (fiecare joc de două ori, față în față), ca cercul să nu rămână gol. Poziția caruselului e un număr de „pași”:
// 0 = Banking în față, 1 = The Breadwinner, 2 = The Maze, 3 = iar Banking (al doilea ecran al lui), și tot așa.
// Poziția nu se oprește niciodată la capăt: după The Maze vine Banking.
//
// Inerția (în loc de Lenis: pagina nu derulează, roata și degetul învârt doar caruselul):
// - fiecare gest mută „ținta”; poziția o urmează lin (se apropie exponențial, ca un arc fără să treacă de ea);
// - când gestul se oprește, ținta se rotunjește la cel mai apropiat ecran (snap);
// - viteza (pași pe secundă) e cea care îndoaie ecranele și colorează marginile în shader.
var CaruselPlan = (function () {
  'use strict';

  var JOCURI = 3;
  var ECRANE = 6;                         // fiecare joc de două ori pe cerc
  var PAS = 2 * Math.PI / ECRANE;         // unghiul dintre două ecrane (60°)
  var LATIME_ECRAN = PAS * 0.84;          // cât din pas ocupă ecranul (restul e spațiul dintre ecrane)
  var RAPORT = 1.25;                      // lățime / înălțime, ca în clipuri (600×480)

  var RAPID = 7.5;           // cât de repede urmează poziția ținta (1/s); mai mare = mai sec
  var ROATA_PX = 420;        // câți pixeli de roată înseamnă un ecran
  var SNAP_DUPA = 140;       // ms fără roată, apoi ținta se rotunjește
  var ARUNCARE = 0.22;       // la sfârșitul tragerii, cât de departe duce viteza (s)

  // Restul împărțirii, mereu pozitiv (-1 mod 3 = 2)
  function mod(a, n) { return ((a % n) + n) % n; }

  // Ce joc e în față la poziția dată (0, 1 sau 2)
  function jocLa(pozitie) { return mod(Math.round(pozitie), JOCURI); }

  // Ținta cea mai apropiată de poziție la care jocul ales e în față (merge cel mult un pas, în orice direcție)
  function tintaPentru(joc, pozitie) {
    var baza = Math.round(pozitie);
    var d = mod(joc - baza, JOCURI);       // 0, 1 sau 2
    if (d === 2) d = -1;                   // mai scurt înapoi
    return baza + d;
  }

  // Un cadru: poziția se apropie de țintă. dt în secunde. Întoarce { pozitie, viteza }.
  function urmeaza(pozitie, tinta, dt) {
    dt = Math.min(Math.max(dt, 0), 0.1);   // după o pauză lungă (tab ascuns) nu sare
    var k = 1 - Math.exp(-RAPID * dt);
    var noua = pozitie + (tinta - pozitie) * k;
    if (Math.abs(tinta - noua) < 1e-4) noua = tinta;
    return { pozitie: noua, viteza: dt > 0 ? (noua - pozitie) / dt : 0 };
  }

  // Roata: câți pași adaugă un eveniment (deltaY sau deltaX, în pixeli; deltaMode 1 = rânduri)
  function pasiRoata(delta, deltaMode) {
    var px = deltaMode === 1 ? delta * 32 : deltaMode === 2 ? delta * 800 : delta;
    px = Math.max(-240, Math.min(240, px));   // un singur „clic” mare de roată nu sare peste mai multe ecrane
    return px / ROATA_PX;
  }

  // Sfârșitul tragerii: ținta merge mai departe cu viteza degetului, apoi se rotunjește.
  // Cel mult un ecran mai departe de unde a început tragerea (start), ca un swipe să nu „arunce” peste tot cercul.
  function aruncare(tinta, viteza, start) {
    var t = Math.round(tinta + viteza * ARUNCARE);
    if (typeof start === 'number') {
      var s = Math.round(start);
      t = Math.max(s - 1, Math.min(s + 1, t));
      // un gest scurt, dar hotărât, tot schimbă ecranul
      if (t === s && Math.abs(viteza) > 1.2) t = s + (viteza > 0 ? 1 : -1);
    }
    return t;
  }

  // Unde e ecranul i față de cameră, în radiani (0 = drept în față, pozitiv = spre dreapta), între -π și π
  function unghiEcran(i, pozitie) {
    var a = (i - pozitie) * PAS;
    return a - 2 * Math.PI * Math.floor((a + Math.PI) / (2 * Math.PI));
  }

  // Jocul de pe ecranul i
  function jocEcran(i) { return mod(i, JOCURI); }

  // Se vede ecranul i? (o parte din el intră în câmpul vizual orizontal, jumătate din unghi = jumatateFov)
  function eVizibil(i, pozitie, jumatateFov) {
    return Math.abs(unghiEcran(i, pozitie)) - LATIME_ECRAN / 2 < jumatateFov;
  }

  // Cadrul camerei: ce unghi vertical (grade) trebuie ca ecranul din față să aibă înălțimea dorită pe ecran.
  // latime / inaltime = mărimea ferestrei. Pe calculator: ecranul ocupă ~56% din înălțime;
  // pe telefon (fereastră îngustă): ~84% din lățime. Întoarce { fov, jumatateFovOrizontal }.
  function camera(latime, inaltime) {
    var aspect = latime / inaltime;
    var jumL = Math.tan(LATIME_ECRAN / 2);              // marginea ecranului, proiectată (raza = 1)
    var jumH = (LATIME_ECRAN / RAPORT) / 2;             // jumătate din înălțime (raza = 1)
    var tanV = aspect < 0.9
      ? jumL / 0.84 / aspect                            // telefon: lățimea decide
      : Math.max(jumH / 0.56, jumL / 0.62 / aspect);    // calculator: înălțimea decide, dar ecranul nu iese din lățime
    return {
      fov: 2 * Math.atan(tanV) * 180 / Math.PI,
      jumatateFovOrizontal: Math.atan(tanV * aspect)
    };
  }

  return {
    JOCURI: JOCURI, ECRANE: ECRANE, PAS: PAS, LATIME_ECRAN: LATIME_ECRAN, RAPORT: RAPORT, SNAP_DUPA: SNAP_DUPA,
    mod: mod, jocLa: jocLa, tintaPentru: tintaPentru, urmeaza: urmeaza, pasiRoata: pasiRoata, aruncare: aruncare,
    unghiEcran: unghiEcran, jocEcran: jocEcran, eVizibil: eVizibil, camera: camera
  };
})();

if (typeof module !== 'undefined') module.exports = CaruselPlan;
