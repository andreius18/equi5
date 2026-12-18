// carusel.js: caruselul cu cele 3 jocuri de pe pagina principală (Promptul 3, sesiunea 3C). Modul ES.
//
// Ce face: 6 ecrane curbate din sticlă (fiecare joc de două ori), pe un cilindru, cu camera în mijloc (Three.js).
// Pe fiecare ecran rulează clipul jocului (assets/clipuri/), în buclă, fără sunet; doar clipul din față merge,
// celelalte stau pe ultimul cadru (sau pe poster). În spatele fiecărui ecran, tenta jocului, ca lumină.
// Se rotește cu roata, cu tragerea (mouse sau deget), cu săgețile și din lista de jos; inerția și „snap”-ul
// sunt în js/carusel-plan.js. Când se mișcă, ecranele se îndoaie și marginile ferestrei se colorează puțin
// (aberație cromatică), totul în shader.
//
// Lista HTML reală (<ul class="jocuri"> din index.html) rămâne: în modul carusel e lista numerotată de jos
// (01 Banking, 02 The Breadwinner, 03 The Maze), cu jocul curent evidențiat, propoziția și „Intră”.
// Tastatura și cititoarele de ecran folosesc doar lista; canvasul e decor (aria-hidden).
//
// Când pornește: doar când pagina are și intro (aceleași motive, vezi js/intro-plan.js și data-carusel din <head>):
// fără WebGL, cu „reduce motion” / „reduce transparency”, din fișier sau în teste, rămân cardurile de sticlă.
// Cât rulează intro-ul, caruselul se pregătește (scena, posterele) și pune un Promise în window.equi5Resurse,
// ca logo-ul să plece abia când caruselul e gata. Clipurile pornesc după intro.
// Stilurile: css/acasa.css („Carusel”) și css/sticla.css (panoul de jos).
//
// Ce NU face încă (sesiunea 3D): mărirea ecranului până umple pagina la „Intră”, selecția jocului la „Înapoi”.
// Acum „Intră” (click pe ecranul din față, Enter) deschide jocul direct.

const html = document.documentElement;
const P = window.CaruselPlan;
const loc = document.querySelector('.carusel-scena');
const randuri = [...document.querySelectorAll('.jocuri > .joc')];
const anunt = document.querySelector('[data-carusel-anunt]');

// Tentele din paletă (css/base.css), în hex pentru WebGL: Banking, The Breadwinner, The Maze
const TENTE = { bursa: '#a1c2df', familia: '#dfb0b4', labirintul: '#c0b7de' };
const CEATA = '#f3f6fa';

let gataOk;
const gata = new Promise((ok) => { gataOk = ok; });

function pauza(ms) { return new Promise((ok) => setTimeout(ok, ms)); }

// Intro-ul s-a terminat (sau n-a rulat deloc)?
function dupaIntro() {
  const m = html.dataset.intro;
  if (m === 'fara' || m === 'renuntat' || m === 'gata' || !html.classList.contains('intro')) return Promise.resolve();
  return new Promise((ok) => document.addEventListener('equi5:intro-gata', ok, { once: true }));
}

// ---------- Shaderele ecranelor ----------
const VERTEX = /* glsl */`
  uniform float uUnghi;     // unde e mijlocul ecranului față de cameră (radiani)
  uniform float uLatime;    // cât unghi ocupă ecranul
  uniform float uInalt;     // înălțimea (raza cilindrului = 1)
  uniform float uViteza;    // pași pe secundă
  varying vec2 vUv;
  varying float vRel;
  void main() {
    vUv = uv;
    float a = uUnghi + (uv.x - 0.5) * uLatime;
    float y = (uv.y - 0.5) * uInalt;
    // Îndoirea după viteză: sus și jos devin arcuri mai adânci, iar banda se înclină puțin în sensul mișcării
    float v = clamp(uViteza, -4.0, 4.0);
    y *= 1.0 + abs(v) * 0.16 * a * a;
    y += v * 0.025 * a;
    vRel = a;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(sin(a), y, -cos(a), 1.0);
  }
`;

const FRAGMENT = /* glsl */`
  uniform sampler2D uTex;
  uniform vec3 uTenta;
  uniform vec3 uCeata;
  uniform float uViteza;
  uniform float uUnghi;
  uniform float uRaport;
  uniform vec2 uRez;
  varying vec2 vUv;
  varying float vRel;

  // Dreptunghi cu colțuri rotunjite: distanța până la margine (negativă înăuntru)
  float dreptunghi(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 m = vec2(uRaport * 0.5, 0.5);
    vec2 p = (vUv - 0.5) * vec2(uRaport, 1.0);
    float d = dreptunghi(p, m, 0.05);
    float aa = fwidth(d) * 0.75;
    float forma = 1.0 - smoothstep(-aa, aa, d);
    if (forma <= 0.001) discard;

    // Rama de sticlă din jurul clipului
    float RAMA = 0.024;
    float interior = 1.0 - smoothstep(-RAMA - aa, -RAMA + aa, d);
    vec2 q = p / (m - RAMA) * 0.5 + 0.5;

    // Marginile ferestrei: aberație cromatică și o mică întindere, mai tari când caruselul se mișcă
    float sx = gl_FragCoord.x / uRez.x * 2.0 - 1.0;
    float margine = smoothstep(0.4, 1.0, abs(sx));
    float miscare = min(abs(uViteza), 4.0);
    float ab = margine * (0.002 + 0.007 * miscare);
    vec2 dir = vec2(sign(sx), 0.0);
    q.x += sign(sx) * margine * margine * 0.012 * miscare;
    vec3 c = vec3(
      texture2D(uTex, q + dir * ab).r,
      texture2D(uTex, q).g,
      texture2D(uTex, q - dir * ab).b
    );

    // Umbra fină pe marginea interioară a ramei (sticla are grosime)
    float umbra = smoothstep(-RAMA - 0.03, -RAMA, d);
    c *= 1.0 - 0.10 * umbra;

    // Luciul: o dungă moale care alunecă peste ecran când acesta se rotește
    float banda = vUv.x + vUv.y * 0.55 - (0.62 - uUnghi * 0.9);
    float luciu = exp(-banda * banda * 55.0) * 0.07 + exp(-banda * banda * 6.0) * 0.015;

    // Rama: ceață albă, nuanțată cu tenta jocului; muchia de sus prinde lumina
    vec3 rama = mix(uCeata, uTenta, 0.35);
    float muchie = 1.0 - smoothstep(0.0, 2.5 * aa + 0.004, abs(d + aa));
    float sus = smoothstep(0.1, 0.5, vUv.y);
    vec3 culoare = mix(rama, c, interior);
    culoare += luciu + muchie * (0.18 + 0.22 * sus);

    // Ecranele din lateral se topesc puțin în ceață (adâncimea)
    culoare = mix(culoare, uCeata, smoothstep(0.55, 1.4, abs(vRel)) * 0.35);

    float alfa = forma * mix(0.62, 1.0, interior);
    gl_FragColor = vec4(culoare, alfa);
  }
`;

// Lumina din spatele ecranului: tenta jocului, o pată moale, mai mare decât ecranul
const VERTEX_LUMINA = /* glsl */`
  uniform float uUnghi;
  uniform float uLatime;
  uniform float uInalt;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    float a = uUnghi + (uv.x - 0.5) * uLatime;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(sin(a) * 1.6, (uv.y - 0.5) * uInalt, -cos(a) * 1.6, 1.0);
  }
`;
const FRAGMENT_LUMINA = /* glsl */`
  uniform vec3 uTenta;
  uniform float uPutere;
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float l = 1.0 - smoothstep(0.0, 1.0, length(p));
    gl_FragColor = vec4(uTenta, l * l * uPutere);
  }
`;

async function porneste() {
  const THREE = await import('three');
  const telefon = matchMedia('(pointer: coarse)').matches || innerWidth < 700;

  // ---------- Randarea ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, telefon ? 1.5 : 2));   // pe telefon: cel mult 1,5
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  loc.appendChild(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.05, 10);

  // ---------- Clipurile și posterele ----------
  const forme = randuri.map((li) => li.dataset.forma);
  const proba = document.createElement('video');
  const ext = proba.canPlayType('video/webm; codecs="vp9"') ? 'webm' : 'mp4';
  const incarcator = new THREE.TextureLoader();
  const jocuri = await Promise.all(forme.map(async (forma) => {
    const poster = await incarcator.loadAsync(`assets/clipuri/${forma}.jpg`);
    const v = document.createElement('video');
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.preload = 'none';
    v.setAttribute('aria-hidden', 'true');
    return { forma, poster, video: v, textura: null, pornit: false };
  }));

  // ---------- Ecranele și luminile ----------
  const geometrie = new THREE.PlaneGeometry(1, 1, 48, 12);
  const geometrieLumina = new THREE.PlaneGeometry(1, 1, 24, 1);
  const inalt = P.LATIME_ECRAN / P.RAPORT;
  // Culorile merg direct, în sRGB, ca pixelii din clipuri: shaderele nu fac conversii de culoare
  // (texturile rămân „NoColorSpace”), deci clipul arată exact ca jocul
  const rgb = (hex) => new THREE.Vector3(parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255);
  const ceata = rgb(CEATA);
  const ecrane = [];
  for (let i = 0; i < P.ECRANE; i++) {
    const joc = jocuri[P.jocEcran(i)];
    const tenta = rgb(TENTE[joc.forma] || CEATA);
    const lumina = new THREE.Mesh(geometrieLumina, new THREE.ShaderMaterial({
      vertexShader: VERTEX_LUMINA, fragmentShader: FRAGMENT_LUMINA,
      uniforms: { uUnghi: { value: 0 }, uLatime: { value: P.LATIME_ECRAN * 1.5 }, uInalt: { value: inalt * 2.1 },
        uTenta: { value: tenta }, uPutere: { value: 0.55 } },
      transparent: true, depthWrite: false, depthTest: false
    }));
    lumina.renderOrder = -1;
    lumina.frustumCulled = false;
    scene.add(lumina);
    const ecran = new THREE.Mesh(geometrie, new THREE.ShaderMaterial({
      vertexShader: VERTEX, fragmentShader: FRAGMENT,
      uniforms: {
        uTex: { value: joc.poster }, uTenta: { value: tenta }, uCeata: { value: ceata },
        uUnghi: { value: 0 }, uLatime: { value: P.LATIME_ECRAN }, uInalt: { value: inalt },
        uViteza: { value: 0 }, uRaport: { value: P.RAPORT }, uRez: { value: new THREE.Vector2(1, 1) }
      },
      transparent: true, depthWrite: false, side: THREE.DoubleSide
    }));
    ecran.frustumCulled = false;   // forma vine din shader: Three.js nu știe unde e
    scene.add(ecran);
    ecrane.push({ ecran, lumina, joc });
  }

  // ---------- Mărimi ----------
  let jumFov = 1;
  const marime = new THREE.Vector2();
  function potriveste() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    const c = P.camera(w, h);
    camera.fov = c.fov;
    camera.aspect = w / h;
    jumFov = c.jumatateFovOrizontal;
    // Ecranul din față stă puțin mai sus de mijloc (sub el e lista); pe telefon, mai sus (lista e mai înaltă)
    const centru = w / h < 0.9 ? 0.36 : 0.45;
    camera.setViewOffset(w, h, 0, (0.5 - centru) * h, w, h);
    camera.updateProjectionMatrix();
    renderer.getDrawingBufferSize(marime);
    ecrane.forEach((e) => e.ecran.material.uniforms.uRez.value.copy(marime));
  }
  potriveste();
  addEventListener('resize', potriveste);

  // ---------- Starea și desenarea ----------
  let pozitie = 0, tinta = 0, viteza = 0, curent = -1;
  let ultim = performance.now(), cadru = 0, pornit = false, desenate = 0;

  function actualizeaza() {
    ecrane.forEach((e, i) => {
      const a = P.unghiEcran(i, pozitie);
      const u = e.ecran.material.uniforms;
      u.uUnghi.value = a;
      u.uViteza.value = viteza;
      e.lumina.material.uniforms.uUnghi.value = a;
      // lumina celui din față e mai puternică
      e.lumina.material.uniforms.uPutere.value = 0.3 + 0.3 * Math.max(0, 1 - Math.abs(a) / P.PAS);
      e.ecran.visible = e.lumina.visible = P.eVizibil(i, pozitie, jumFov + 0.35);
    });
  }

  function pas(acum) {
    cadru = requestAnimationFrame(pas);
    const dt = (acum - ultim) / 1000;
    ultim = acum;
    const s = P.urmeaza(pozitie, tinta, dt);
    pozitie = s.pozitie;
    viteza += (s.viteza - viteza) * 0.25;   // viteza netezită: îndoirea nu tremură
    if (Math.abs(viteza) < 1e-3) viteza = 0;
    actualizeaza();
    alegeCurent();
    renderer.render(scene, camera);
    desenate++;
  }

  function pornesteBucla() {
    if (cadru || document.hidden) return;
    ultim = performance.now();
    cadru = requestAnimationFrame(pas);
  }
  function opresteBucla() {
    cancelAnimationFrame(cadru);
    cadru = 0;
  }

  // ---------- Jocul curent: lista de jos și clipurile ----------
  function alegeCurent() {
    const j = P.jocLa(pozitie);
    if (j === curent) return;
    const inLista = randuri.some((li) => li.contains(document.activeElement));
    curent = j;
    randuri.forEach((li, k) => {
      li.classList.toggle('curent', k === j);
      if (k === j) li.setAttribute('aria-current', 'true'); else li.removeAttribute('aria-current');
    });
    html.dataset.caruselCurent = forme[j];
    if (inLista) {
      // focusul merge pe „Intră” al jocului nou (săgețile din listă)
      const a = randuri[j].querySelector('.buton-intra');
      if (a && document.activeElement !== a) a.focus({ preventScroll: true });
    } else if (anunt && pornit) {
      anunt.textContent = `${randuri[j].querySelector('.joc-titlu').textContent}, ${j + 1} din ${P.JOCURI}`;
    }
    if (pornit) clipuri();
  }

  // Doar clipul jocului din față merge; celelalte stau pe ultimul cadru
  function clipuri() {
    jocuri.forEach((joc, k) => {
      const v = joc.video;
      if (k !== curent || document.hidden) { if (!v.paused) v.pause(); return; }
      if (!joc.pornit) {
        joc.pornit = true;
        v.preload = 'auto';
        v.src = `assets/clipuri/${joc.forma}.${ext}`;
        v.addEventListener('playing', () => {
          if (joc.textura) return;
          joc.textura = new THREE.VideoTexture(v);
          ecrane.forEach((e) => { if (e.joc === joc) e.ecran.material.uniforms.uTex.value = joc.textura; });
        });
      }
      const p = v.play();
      if (p) p.catch(() => {});   // redarea automată refuzată: rămâne posterul
    });
  }

  // ---------- Gesturile ----------
  function muta(d) { tinta = Math.round(tinta) + d; }
  function alegeJoc(j) { tinta = P.tintaPentru(j, tinta); }
  function intra() {
    const a = randuri[curent] && randuri[curent].querySelector('.buton-intra');
    if (a) location.href = a.href;   // 3D: aici vine mărirea ecranului până umple pagina
  }
  // Ținta nu fuge mai mult de un ecran și ceva înaintea poziției (roata rapidă nu învârte tot cercul)
  function limiteaza() { tinta = Math.max(pozitie - 1.3, Math.min(pozitie + 1.3, tinta)); }

  let snap = 0;
  addEventListener('wheel', (e) => {
    if (!html.classList.contains('carusel') || e.ctrlKey) return;
    e.preventDefault();
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    tinta += P.pasiRoata(d, e.deltaMode);
    limiteaza();
    clearTimeout(snap);
    snap = setTimeout(() => { tinta = Math.round(tinta); }, P.SNAP_DUPA);
  }, { passive: false });

  // Tragerea (mouse sau deget) pe canvas. Un click scurt fără mișcare = alege ecranul atins (sau intră, dacă e cel din față)
  let trag = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    trag = { x: e.clientX, y: e.clientY, t0: tinta, start: Math.round(pozitie), mutat: false, probe: [[performance.now(), tinta]] };
    html.classList.add('carusel-trage');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!trag) return;
    const dx = e.clientX - trag.x, dy = e.clientY - trag.y;
    const d = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
    if (!trag.mutat && Math.abs(d) < 6) return;
    trag.mutat = true;
    // un ecran = cam cât lățimea ecranului din față pe ecran
    const pxPas = Math.max(160, Math.min(innerWidth * 0.55, 700));
    tinta = trag.t0 - d / pxPas;
    pozitie += (tinta - pozitie) * 0.6;   // sub deget, caruselul urmează aproape direct
    const t = performance.now();
    trag.probe.push([t, tinta]);
    while (trag.probe.length > 2 && t - trag.probe[0][0] > 100) trag.probe.shift();
  });
  function gataTras(e) {
    if (!trag) return;
    const t = trag;
    trag = null;
    html.classList.remove('carusel-trage');
    if (!t.mutat) {
      if (e.type === 'pointerup') atingere(e.clientX, e.clientY);
      return;
    }
    const [a, b] = [t.probe[0], t.probe[t.probe.length - 1]];
    const v = b[0] > a[0] ? (b[1] - a[1]) / ((b[0] - a[0]) / 1000) : 0;
    tinta = P.aruncare(tinta, v, t.start);
  }
  canvas.addEventListener('pointerup', gataTras);
  canvas.addEventListener('pointercancel', gataTras);

  // Ce ecran e sub punctul (x, y) din fereastră? null dacă niciunul
  const raza = new THREE.Vector3();
  function ecranSub(x, y) {
    raza.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1, 0.5).unproject(camera);
    const k = 1 / Math.hypot(raza.x, raza.z);
    const a = Math.atan2(raza.x * k, -raza.z * k), yy = raza.y * k;
    for (let i = 0; i < P.ECRANE; i++) {
      const rel = a - P.unghiEcran(i, pozitie);
      const relN = rel - 2 * Math.PI * Math.round(rel / (2 * Math.PI));
      if (Math.abs(relN) < P.LATIME_ECRAN / 2 && Math.abs(yy) < inalt / 2) return i;
    }
    return null;
  }
  function atingere(x, y) {
    const i = ecranSub(x, y);
    if (i === null) return;
    const a = P.unghiEcran(i, pozitie);
    if (Math.abs(a) < P.PAS / 2) intra();
    else tinta = Math.round(pozitie) + Math.round(a / P.PAS);
  }
  canvas.addEventListener('pointermove', (e) => {
    if (trag) return;
    canvas.classList.toggle('peste-ecran', ecranSub(e.clientX, e.clientY) !== null);
  });

  // Tastatura: săgețile rotesc; Enter pe pagină (nu pe un link) intră în jocul din față
  document.addEventListener('keydown', (e) => {
    if (!html.classList.contains('carusel') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
    const inainte = e.key === 'ArrowRight' || e.key === 'ArrowDown';
    const inapoi = e.key === 'ArrowLeft' || e.key === 'ArrowUp';
    if (inainte || inapoi) { e.preventDefault(); muta(inainte ? 1 : -1); return; }
    if (e.key === 'Enter' && (e.target === document.body || e.target === canvas)) intra();
  });

  // Lista: focusul pe „Intră” al altui joc îl aduce în față; un click pe un rând care nu e în față îl alege
  randuri.forEach((li, k) => {
    const a = li.querySelector('.buton-intra');
    a.addEventListener('focus', () => { if (html.classList.contains('carusel') && k !== curent) alegeJoc(k); });
    a.addEventListener('click', (e) => {
      if (!html.classList.contains('carusel') || k === curent) return;
      e.preventDefault();
      alegeJoc(k);
    });
  });

  // Tab ascuns: totul stă (desenarea și clipul)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { opresteBucla(); clipuri(); html.dataset.caruselOprit = '1'; }
    else { delete html.dataset.caruselOprit; pornesteBucla(); if (pornit) clipuri(); }
  });

  // ---------- Gata: shaderele compilate, primul cadru desenat ----------
  actualizeaza();
  await renderer.compileAsync(scene, camera);
  renderer.render(scene, camera);
  alegeCurent();
  html.classList.add('carusel');
  html.dataset.carusel = 'activ';
  potriveste();
  pornesteBucla();
  // Pentru teste și depanare
  window.equi5Carusel = {
    stare: () => ({ pozitie, tinta, viteza, curent: forme[curent], desenate,
      clipuri: jocuri.map((j) => ({ forma: j.forma, merge: !j.video.paused, src: j.video.currentSrc })) }),
    pixelRatio: () => renderer.getPixelRatio()
  };
  gataOk();

  await dupaIntro();
  pornit = true;
  clipuri();
}

if (loc && P && html.dataset.carusel === 'pornire') {
  (window.equi5Resurse = window.equi5Resurse || []).push(Promise.race([gata, pauza(2500)]));
  porneste().catch((e) => {
    html.dataset.carusel = 'eroare';
    html.dataset.caruselMotiv = String(e && e.message).slice(0, 120);
    html.classList.remove('carusel');
    gataOk();
  });
}
