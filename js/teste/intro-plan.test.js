// intro-plan.test.js: când are pagina principală intro și cât durează (js/intro-plan.js). Rulează cu: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../intro-plan.js');

const baza = { webgl: true, miscareRedusa: false, webdriver: false, viu: false, vazut: false };

test('alege: lung la prima vizită, scurt la a doua', () => {
  assert.equal(P.alege(baza), 'lung');
  assert.equal(P.alege({ ...baza, vazut: true }), 'scurt');
});

test('alege: fără intro fără WebGL, cu „reduce motion” și în testele automate (fără ?viu)', () => {
  assert.equal(P.alege({ ...baza, webgl: false }), 'fara');
  assert.equal(P.alege({ ...baza, miscareRedusa: true }), 'fara');
  assert.equal(P.alege({ ...baza, miscareRedusa: true, vazut: true }), 'fara');
  assert.equal(P.alege({ ...baza, transparentaRedusa: true }), 'fara');
  assert.equal(P.alege({ ...baza, webdriver: true }), 'fara');
  assert.equal(P.alege({ ...baza, webdriver: true, viu: true }), 'lung');
});

test('calendar: tot intro-ul încape în limită (4 s lung, 1,8 s scurt), oricând ar porni scena', () => {
  ['lung', 'scurt'].forEach((mod) => {
    for (let t0 = 0; t0 <= 5000; t0 += 50) {
      const c = P.calendar(mod, t0);
      if (c.renunta) continue;
      const total = t0 + c.intrare + c.asteptareMax + c.iesire + P.REZERVA;
      assert.ok(total <= P.DURATE[mod].limita + 1e-9, `${mod}, t0 = ${t0}: ${total} ms`);
      assert.ok(c.asteptareMin <= c.asteptareMax);
      assert.ok(c.intrare >= P.DURATE[mod].intrareMin);
    }
  });
  assert.ok(P.DURATE.lung.limita <= 4000);
  assert.ok(P.DURATE.scurt.limita < P.DURATE.lung.limita);
});

test('calendar: dacă scena e gata repede, intrarea are durata întreagă', () => {
  const c = P.calendar('lung', 400);
  assert.equal(c.intrare, P.DURATE.lung.intrare);
  assert.equal(c.asteptareMin, P.DURATE.lung.asteptareMin);
  assert.equal(c.asteptareMax, 4000 - P.REZERVA - 400 - 1000 - 1300);
});

test('ultimaPornire: după ea calendarul renunță, înainte nu (2,25 s la prima vizită, 0,75 s la a doua, din 3D)', () => {
  ['lung', 'scurt'].forEach((mod) => {
    const u = P.ultimaPornire(mod);
    assert.equal(P.calendar(mod, u).renunta, false, mod);
    assert.equal(P.calendar(mod, u + 1).renunta, true, mod);
  });
  assert.equal(P.ultimaPornire('lung'), 2250);
  assert.equal(P.ultimaPornire('scurt'), 750);
  // pagina utilă sub 2,5 s chiar pe o rețea lentă (cerința din docs/PROMPT-3.md)
  assert.ok(P.ultimaPornire('lung') < 2500);
});

test('calendar: dacă scena întârzie prea mult, renunță (pagina apare fără intro)', () => {
  assert.equal(P.calendar('lung', 2600).renunta, true);
  assert.equal(P.calendar('scurt', 900).renunta, true);
  assert.equal(P.calendar('altceva', 0).renunta, true);
  assert.equal(P.IESIRE_RAPIDA < P.DURATE.lung.iesire, true);
});

test('eSoftware: randarea pe procesor contează ca „fără WebGL”, placa video nu', () => {
  assert.equal(P.eSoftware('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)'), true);
  assert.equal(P.eSoftware('llvmpipe (LLVM 15.0.7, 256 bits)'), true);
  assert.equal(P.eSoftware('ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 Direct3D11 vs_5_0 ps_5_0, D3D11)'), false);
  assert.equal(P.eSoftware('Apple GPU'), false);
  assert.equal(P.eSoftware('Adreno (TM) 640'), false);
  assert.equal(P.eSoftware(''), false);
});

test('eSoftware: plăcile integrate (Intel, AMD, Apple) NU sunt excluse; doar randarea pe procesor', () => {
  const integrate = [
    'ANGLE (Intel, Intel(R) UHD Graphics 620 (0x00005917) Direct3D11 vs_5_0 ps_5_0, D3D11)',
    'ANGLE (Intel, Intel(R) Iris(R) Xe Graphics (0x00009A49) Direct3D11 vs_5_0 ps_5_0, D3D11)',
    'ANGLE (Intel, Intel(R) HD Graphics 4000 Direct3D9Ex vs_3_0 ps_3_0, igdumd64.dll)',
    'ANGLE (AMD, AMD Radeon(TM) Graphics (0x00001638) Direct3D11 vs_5_0 ps_5_0, D3D11)',
    'ANGLE (AMD, AMD Radeon(TM) Vega 8 Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)',
    'Mesa Intel(R) UHD Graphics 620 (KBL GT2)',
    'AMD Radeon Pro 5300M OpenGL Engine',
    'ANGLE (Apple, ANGLE Metal Renderer: Apple M1, Unspecified Version)',
    'Intel(R) HD Graphics, or similar',   // Firefox ascunde numele exact
    'Mali-G57'
  ];
  integrate.forEach((p) => assert.equal(P.eSoftware(p), false, p));
});

test('motiv: spune de ce nu e intro (se scrie în data-intro-motiv), null când este', () => {
  assert.equal(P.motiv(baza), null);
  assert.equal(P.motiv({ ...baza, fisier: true }), 'fisier-local');
  assert.equal(P.motiv({ ...baza, miscareRedusa: true }), 'reduce-motion');
  assert.equal(P.motiv({ ...baza, transparentaRedusa: true }), 'reduce-transparency');
  assert.equal(P.motiv({ ...baza, webdriver: true }), 'test-automat');
  assert.equal(P.motiv({ ...baza, webdriver: true, viu: true }), null);
  assert.equal(P.motiv({ ...baza, webgl: false }), 'fara-webgl');
  assert.equal(P.motiv({ ...baza, webgl: false, webglSoftware: true }), 'webgl-software');
  // alege urmează motivul: fără intro oricând există un motiv
  assert.equal(P.alege({ ...baza, fisier: true }), 'fara');
  assert.equal(P.alege({ ...baza, fisier: true, vazut: true }), 'fara');
});

test('alege: la revenirea dintr-un joc („Înapoi”), fără intro, direct caruselul (3D); motivele de „fără” rămân mai tari', () => {
  assert.equal(P.alege({ ...baza, revenire: true }), 'revenire');
  assert.equal(P.alege({ ...baza, revenire: true, vazut: true }), 'revenire');
  assert.equal(P.alege({ ...baza, revenire: true, miscareRedusa: true }), 'fara');
  assert.equal(P.alege({ ...baza, revenire: true, webgl: false }), 'fara');
  assert.equal(P.alege({ ...baza, revenire: true, webdriver: true }), 'fara');
  assert.equal(P.calendar('revenire', 0).renunta, true, 'revenirea n-are calendar de intro');
});

test('scurt: pe un telefon lent (scena gata la ~700 ms) intro-ul scurt încă pornește (3D; în 3C renunța)', () => {
  assert.ok(P.ultimaPornire('scurt') >= 740, 'ultima pornire: ' + P.ultimaPornire('scurt'));
  assert.equal(P.calendar('scurt', 700).renunta, false);
  assert.ok(P.DURATE.scurt.iesire >= 500, 'zborul logo-ului în colț nu devine o săritură');
});
