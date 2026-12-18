// logo-traseu.test.js: traseele logo-ului 3D (js/logo-traseu.js). Rulează cu: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../logo-traseu.js');

test('traseele stau în interiorul PNG-ului și acoperă toate literele', () => {
  const litere = new Set(L.TRASEE.map((t) => t.litera));
  assert.deepEqual([...litere].sort(), ['5', 'E', 'i', 'q', 'u']);
  L.TRASEE.forEach((t) => {
    assert.ok(t.puncte.length >= 2, t.litera);
    t.puncte.forEach(([x, y]) => {
      assert.ok(x >= 0 && x <= L.LATIME && y >= 0 && y <= L.INALTIME, `${t.litera}: ${x}, ${y}`);
    });
  });
});

test('traseele nu au puncte dublate (tuburile ar avea inele turtite)', () => {
  L.TRASEE.forEach((t) => {
    for (let i = 1; i < t.puncte.length; i++) {
      const [a, b] = [t.puncte[i - 1], t.puncte[i]];
      assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.01, `${t.litera}, punctul ${i}`);
    }
  });
});

test('fasciculul: 30 de linii, toate pornesc de sub bara de sus a lui E și se termină pe coada lui q', () => {
  const f = L.fascicul(30);
  assert.equal(f.length, 30);
  f.forEach((c) => {
    assert.equal(c.length, 4);
    assert.ok(c[0][1] > 40 && c[0][1] < 50);        // sub bara de sus (y 28–43)
    assert.ok(Math.abs(c[3][0] - 459) < 0.001);      // pe coada lui q (x 459)
  });
  // segmentele: 30 de linii × 48 de pași × 2 puncte × 3 coordonate
  assert.equal(L.segmenteFascicul(30, 48).length, 30 * 48 * 6);
});

test('in3D: mijlocul PNG-ului e originea, y crește în sus, 100 px = 1 unitate', () => {
  assert.deepEqual(L.in3D(L.CENTRU), [0, -0]);
  assert.deepEqual(L.in3D([622, 126.5]), [1, 1]);
});

function verificaTub(g, nume) {
  const nv = g.pozitii.length / 3;
  assert.equal(g.normale.length, g.pozitii.length, nume);
  assert.equal(g.indici.length % 3, 0, nume);
  g.indici.forEach((i) => assert.ok(i >= 0 && i < nv, `${nume}: indice ${i}`));
  for (let i = 0; i < nv; i++) {
    const m = Math.hypot(g.normale[i * 3], g.normale[i * 3 + 1], g.normale[i * 3 + 2]);
    assert.ok(Math.abs(m - 1) < 1e-6, `${nume}: normala ${i} nu are lungimea 1`);
  }
  // Fețele se văd din afară: normala triunghiului (după ordinea vârfurilor) merge în același sens cu normalele vârfurilor
  let gresite = 0;
  for (let t = 0; t < g.indici.length; t += 3) {
    const [a, b, c] = [g.indici[t], g.indici[t + 1], g.indici[t + 2]].map((i) => g.pozitii.slice(i * 3, i * 3 + 3));
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    if (Math.hypot(...n) < 1e-12) continue;   // triunghi degenerat
    const ia = g.indici[t];
    const d = n[0] * g.normale[ia * 3] + n[1] * g.normale[ia * 3 + 1] + n[2] * g.normale[ia * 3 + 2];
    if (d < 0) gresite++;
  }
  assert.equal(gresite, 0, `${nume}: ${gresite} triunghiuri întoarse spre interior`);
}

test('tub: vârfuri, normale de lungime 1 și fețe întoarse spre exterior, la toate literele', () => {
  L.TRASEE.forEach((t, i) => verificaTub(L.tub(t.puncte, { inchis: t.inchis, segmente: 12, adancime: 1.3 }), `${t.litera} #${i}`));
});

test('tub: traseul închis (cercul lui q) nu are capete, cel deschis are două', () => {
  const S = 12;
  const q = L.TRASEE.find((t) => t.inchis);
  const g = L.tub(q.puncte, { inchis: true, segmente: S });
  assert.equal(g.pozitii.length / 3, q.puncte.length * S);
  const bara = L.tub([[40, 179], [208, 179]], { segmente: S });
  assert.equal(bara.pozitii.length / 3, 2 * S + 2 * (S + 1));
  // raza: 8 px = 0,08 unități (grosimea liniei e 16 px)
  assert.ok(Math.abs(bara.pozitii[1] - (-(179 - 226.5) / 100 + 0.08)) < 1e-9);
});
