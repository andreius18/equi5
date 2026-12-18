// carusel-plan.test.js: socotelile caruselului (js/carusel-plan.js). Rulează cu: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../carusel-plan.js');

test('jocLa: 3 jocuri pe 6 ecrane, în cerc, și cu poziții negative', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(P.jocLa), [0, 1, 2, 0, 1, 2, 0]);
  assert.deepEqual([-1, -2, -3].map(P.jocLa), [2, 1, 0]);
  assert.equal(P.jocLa(0.49), 0);
  assert.equal(P.jocLa(0.51), 1);
});

test('tintaPentru: drumul cel mai scurt (cel mult un pas)', () => {
  assert.equal(P.tintaPentru(0, 0), 0);
  assert.equal(P.tintaPentru(1, 0), 1);
  assert.equal(P.tintaPentru(2, 0), -1);   // The Maze e la un pas înapoi
  assert.equal(P.tintaPentru(0, 2), 3);    // din The Maze, Banking e înainte
  assert.equal(P.tintaPentru(1, -4), -5);
  for (let p = -7; p <= 7; p++) for (let j = 0; j < 3; j++) {
    const t = P.tintaPentru(j, p);
    assert.equal(P.jocLa(t), j);
    assert.ok(Math.abs(t - p) <= 1);
  }
});

test('urmeaza: se apropie lin, fără să treacă de țintă, și ajunge', () => {
  let s = { pozitie: 0, viteza: 0 };
  let maxV = 0;
  for (let i = 0; i < 120; i++) {
    const n = P.urmeaza(s.pozitie, 1, 1 / 60);
    assert.ok(n.pozitie >= s.pozitie && n.pozitie <= 1, 'monoton, sub țintă');
    maxV = Math.max(maxV, n.viteza);
    s = n;
  }
  assert.equal(s.pozitie, 1, 'ajunge exact (snap la sfârșit)');
  assert.ok(maxV > 3 && maxV < 10, 'viteza de vârf, pași/s: ' + maxV);
  // după o pauză lungă (tab ascuns), un singur cadru nu teleportează
  assert.ok(P.urmeaza(0, 1, 5).pozitie < 0.6);
  assert.equal(P.urmeaza(0, 1, 0).viteza, 0);
});

test('pasiRoata: pixeli, rânduri, pagini și limita pe un eveniment', () => {
  assert.equal(P.pasiRoata(0, 0), 0);
  assert.ok(Math.abs(P.pasiRoata(100, 0) - 100 / 420) < 1e-9);
  assert.equal(P.pasiRoata(3, 1), P.pasiRoata(96, 0));
  assert.equal(P.pasiRoata(1, 2), P.pasiRoata(240, 0), 'o pagină = limita');
  assert.equal(P.pasiRoata(-5000, 0), -240 / 420);
});

test('aruncare: rotunjește, duce cu viteza, dar cel mult un ecran de la start', () => {
  assert.equal(P.aruncare(0.2, 0), 0);
  assert.equal(P.aruncare(0.6, 0), 1);
  assert.equal(P.aruncare(0.2, 3), 1);
  assert.equal(P.aruncare(0.2, 40, 0), 1, 'nu mai mult de un ecran');
  assert.equal(P.aruncare(-0.2, -40, 0), -1);
  assert.equal(P.aruncare(0.1, 1.5, 0), 1, 'un swipe scurt și hotărât schimbă ecranul');
  assert.equal(P.aruncare(0.1, 0.5, 0), 0, 'o atingere lentă nu');
});

test('unghiEcran: în față 0, între -π și π, simetric', () => {
  assert.equal(P.unghiEcran(0, 0), 0);
  assert.ok(Math.abs(P.unghiEcran(1, 0) - P.PAS) < 1e-12);
  assert.ok(Math.abs(P.unghiEcran(5, 0) + P.PAS) < 1e-12, 'ecranul 5 e la stânga lui 0');
  for (let i = 0; i < 6; i++) for (const p of [-3.3, 0, 0.5, 2.7, 11]) {
    const a = P.unghiEcran(i, p);
    assert.ok(a >= -Math.PI - 1e-9 && a < Math.PI + 1e-9);
  }
  assert.equal(P.jocEcran(4), 1);
});

test('eVizibil: pe telefon doar ecranul din față, pe calculator și vecinii', () => {
  const tel = P.camera(390, 844), pc = P.camera(1440, 900);
  const vizibile = (c, p) => [0, 1, 2, 3, 4, 5].filter((i) => P.eVizibil(i, p, c.jumatateFovOrizontal));
  assert.deepEqual(vizibile(tel, 0), [0]);
  assert.deepEqual(vizibile(pc, 0), [0, 1, 5]);
  assert.deepEqual(vizibile(tel, 0.5).sort(), [0, 1]);
});

test('camera: ecranul din față are mărimea dorită', () => {
  const cadru = (w, h) => {
    const c = P.camera(w, h), tanV = Math.tan(c.fov * Math.PI / 360);
    return {
      inaltime: (P.LATIME_ECRAN / P.RAPORT / 2) / tanV,                 // parte din înălțimea ferestrei
      latime: Math.tan(P.LATIME_ECRAN / 2) / (tanV * w / h)              // parte din lățimea ferestrei
    };
  };
  const pc = cadru(1440, 900);
  assert.ok(Math.abs(pc.inaltime - 0.56) < 0.01, 'calculator: ' + pc.inaltime);
  assert.ok(pc.latime < 0.62);
  const tel = cadru(390, 844);
  assert.ok(Math.abs(tel.latime - 0.84) < 0.01, 'telefon: ' + tel.latime);
  const mic = cadru(360, 800);
  assert.ok(Math.abs(mic.latime - 0.84) < 0.01);
  const lat = cadru(1920, 700);   // fereastră foarte lată: ecranul nu iese din înălțime
  assert.ok(lat.inaltime <= 0.57 && lat.latime <= 0.62);
});
