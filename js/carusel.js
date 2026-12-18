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
// Din 3D: trecerea în joc (intra(): ecranul se îndreaptă, umple pagina, apoi forma lichidă în tenta jocului) și
// trecerea inversă la revenirea din joc (revino(), cu jocul din care vii în față; data-revenire din <head>).

const html = document.documentElement;
const P = window.CaruselPlan;
const loc = document.querySelector('.carusel-scena');
const randuri = [...document.querySelectorAll('.jocuri > .joc')];
const anunt = document.querySelector('[data-carusel-anunt]');
const lista = document.querySelector('.jocuri');

// Tentele din paletă (css/base.css), în hex pentru WebGL: Banking, The Breadwinner, The Maze
const TENTE = { bursa: '#a1c2df', familia: '#dfb0b4', labirintul: '#c0b7de' };
const CEATA = '#f3f6fa';
// Cortina fiecărui joc (--joc-scena din css/tokens-jocuri.css, oklch 0.925 0.022 în nuanța jocului), în hex:
// trecerea în joc se termină exact în culoarea asta, iar jocul începe cu aceeași cortină, care se ridică (css/viu.css)
const CORTINE = { bursa: '#dbe8f4', familia: '#f5e1e2', labirintul: '#e7e4f4' };
const GSAP = 'https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js';
// GSAP e deja pe pagină dacă a rulat intro-ul; altfel îl aducem noi (același fișier, din cache)
function incarcaGsap() {
  if (window.gsap) return Promise.resolve(window.gsap);
  return new Promise((ok, nu) => {
    const sc = document.createElement('script');
    sc.src = GSAP; sc.async = true;
    sc.onload = () => (window.gsap ? ok(window.gsap) : nu(new Error('gsap')));
    sc.onerror = () => nu(new Error('gsap'));
    document.head.appendChild(sc);
  });
}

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
// Pe lângă rotire, același shader face și trecerea în joc (3D), cu patru valori de la 0 la 1:
//  uDepart: ecranele din lateral se îndepărtează și se estompează;
//  uPlat:   ecranul din față se îndreaptă (cilindru → plan);
//  uUmple:  planul crește până acoperă toată fereastra (fără ramă, cu colțuri drepte, clipul „cover”);
//  uLichid: o formă organică în tenta jocului crește din mijloc, cu o margine care refractă clipul, până acoperă tot.
// uTranz (0 → 1 → 0) întărește distorsiunea și aberația de pe margini cât timp ecranul se mișcă.
const VERTEX = /* glsl */`
  uniform float uUnghi;     // unde e mijlocul ecranului față de cameră (radiani)
  uniform float uLatime;    // cât unghi ocupă ecranul
  uniform float uInalt;     // înălțimea (raza cilindrului = 1)
  uniform float uViteza;    // pași pe secundă
  uniform float uPlat;
  uniform float uUmple;
  uniform float uDepart;
  varying vec2 vUv;
  varying float vRel;
  void main() {
    vUv = uv;
    float a = uUnghi + (uv.x - 0.5) * uLatime;
    float y = (uv.y - 0.5) * uInalt;
    // Îndoirea după viteză: sus și jos devin arcuri mai adânci, iar banda se înclină puțin în sensul mișcării
    float v = clamp(uViteza, -4.0, 4.0);
    float yc = y * (1.0 + abs(v) * 0.16 * a * a) + v * 0.025 * a;
    vRel = a;
    vec3 cilindru = vec3(sin(a), yc, -cos(a));
    // Același ecran, întins pe planul tangent la cilindru în mijlocul lui (lățimea = lungimea arcului)
    vec3 plan = vec3(sin(uUnghi), y, -cos(uUnghi)) + vec3(cos(uUnghi), 0.0, sin(uUnghi)) * (uv.x - 0.5) * uLatime;
    vec3 p = mix(cilindru, plan, uPlat) * (1.0 + uDepart * 0.45);
    vec4 pe = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    // Toată fereastra: dreptunghiul de la -1 la 1 (direct în coordonatele ecranului)
    gl_Position = mix(pe, vec4(uv * 2.0 - 1.0, 0.0, 1.0), uUmple);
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
  uniform float uUmple;
  uniform float uDepart;
  uniform float uTranz;
  uniform float uLichid;
  uniform float uTimp;
  uniform vec2 uCover;      // cât din clip se vede când ecranul acoperă fereastra (x, y; 1 = tot)
  uniform vec3 uCortina;    // tenta în care se termină trecerea (cortina jocului, css/viu.css)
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
    float d = dreptunghi(p, m, 0.05 * (1.0 - uUmple));
    float aa = fwidth(d) * 0.75;
    float forma = 1.0 - smoothstep(-aa, aa, d);
    if (forma <= 0.001) discard;

    // Rama de sticlă din jurul clipului (dispare când ecranul umple fereastra)
    float RAMA = 0.024 * (1.0 - uUmple);
    float interior = 1.0 - smoothstep(-RAMA - aa, -RAMA + aa, d);
    vec2 q = p / (m - RAMA) * 0.5 + 0.5;
    // „cover”: când acoperă fereastra, clipul se taie pe o latură (antetul jocului rămâne sus)
    vec2 sc = mix(vec2(1.0), uCover, uUmple);
    q = vec2(0.5 + (q.x - 0.5) * sc.x, 1.0 - (1.0 - q.y) * sc.y);

    // Marginile ferestrei: aberație cromatică și o mică întindere, mai tari când caruselul se mișcă
    vec2 sf = gl_FragCoord.xy / uRez * 2.0 - 1.0;
    float margine = max(smoothstep(0.4, 1.0, abs(sf.x)), uTranz * smoothstep(0.5, 1.0, abs(sf.y)));
    float miscare = min(abs(uViteza), 4.0) + uTranz * 1.3;
    float ab = margine * (0.002 + 0.007 * miscare);
    vec2 dir = normalize(sf + 1e-4) * vec2(1.0, uTranz);
    dir.x = sign(sf.x) * max(abs(dir.x), 1.0 - uTranz);
    q += dir * margine * margine * 0.012 * miscare;

    // Forma lichidă (în pixeli de fereastră, cu raport corect): un cerc cu marginea unduită, care crește
    vec2 asp = vec2(uRez.x / uRez.y, 1.0);
    vec2 s = (gl_FragCoord.xy / uRez - 0.5) * asp;
    float ung = atan(s.y, s.x);
    float unda = sin(ung * 3.0 + uTimp * 2.1) * 0.055 + sin(ung * 5.0 - uTimp * 2.9) * 0.03 + sin(ung * 2.0 + 1.3 + uTimp) * 0.045;
    float raza = uLichid * (length(asp) * 0.5 + 0.2) * (1.0 + unda * (1.0 - uLichid * 0.6));
    float dd = length(s) - raza;                    // negativ înăuntrul formei
    float lichid = step(0.0001, uLichid);
    // Lângă margine, clipul de dedesubt se îndoaie (ca printr-o lentilă de sticlă)
    float lentila = exp(-dd * dd / 0.0036) * lichid;
    q -= normalize(s + 1e-4) / asp * lentila * 0.035;

    vec3 c = vec3(
      texture2D(uTex, q + dir * ab).r,
      texture2D(uTex, q).g,
      texture2D(uTex, q - dir * ab).b
    );

    // Umbra fină pe marginea interioară a ramei (sticla are grosime)
    float umbra = smoothstep(-RAMA - 0.03, -RAMA, d) * (1.0 - uUmple);
    c *= 1.0 - 0.10 * umbra;

    // Luciul: o dungă moale care alunecă peste ecran când acesta se rotește
    float banda = vUv.x + vUv.y * 0.55 - (0.62 - uUnghi * 0.9);
    float luciu = (exp(-banda * banda * 55.0) * 0.07 + exp(-banda * banda * 6.0) * 0.015) * (1.0 - uUmple);

    // Rama: ceață albă, nuanțată cu tenta jocului; muchia de sus prinde lumina
    vec3 rama = mix(uCeata, uTenta, 0.35);
    float muchie = (1.0 - smoothstep(0.0, 2.5 * aa + 0.004, abs(d + aa))) * (1.0 - uUmple);
    float sus = smoothstep(0.1, 0.5, vUv.y);
    vec3 culoare = mix(rama, c, interior);
    culoare += luciu + muchie * (0.18 + 0.22 * sus);

    // Ecranele din lateral se topesc puțin în ceață (adâncimea)
    culoare = mix(culoare, uCeata, smoothstep(0.55, 1.4, abs(vRel)) * 0.35);

    // Înăuntrul formei: tenta cortinei, cu o margine luminoasă subțire (muchia de sticlă) și o lumină moale spre ea
    float inauntru = (1.0 - smoothstep(-0.003, 0.003, dd)) * lichid;
    float muchieLichid = exp(-dd * dd / 0.00012) * lichid;
    vec3 sticla = uCortina + vec3(0.06) * smoothstep(-0.25, 0.0, dd) * (1.0 - uLichid);
    culoare = mix(culoare, sticla, inauntru) + muchieLichid * 0.22 * (1.0 - smoothstep(0.85, 1.0, uLichid));

    float alfa = forma * mix(0.62, 1.0, max(interior, uUmple)) * (1.0 - uDepart);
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

// Intro-ul a pornit animația (data-intro-pornire), s-a terminat sau nu există? Atunci caruselul își poate compila shaderele.
function pornireaIntro() {
  const liber = () => !html.classList.contains('intro') || html.dataset.introPornire || ['gata', 'renuntat', 'fara'].includes(html.dataset.intro);
  if (liber()) return Promise.resolve();
  return new Promise((ok) => {
    const o = new MutationObserver(() => { if (liber()) { o.disconnect(); ok(); } });
    o.observe(html, { attributes: true, attributeFilter: ['class', 'data-intro', 'data-intro-pornire'] });
  });
}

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
    return { forma, poster, video: v, textura: null, pornit: false, cadreVideo: 0, rvfc: 'requestVideoFrameCallback' in v };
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
        uViteza: { value: 0 }, uRaport: { value: P.RAPORT }, uRez: { value: new THREE.Vector2(1, 1) },
        uPlat: { value: 0 }, uUmple: { value: 0 }, uDepart: { value: 0 }, uTranz: { value: 0 }, uLichid: { value: 0 },
        uTimp: { value: 0 }, uCover: { value: new THREE.Vector2(1, 1) }, uCortina: { value: rgb(CORTINE[joc.forma] || CEATA) }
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
    // „cover”: cât din clip (5:4) încape când ecranul acoperă fereastra
    const r = w / h, rc = P.RAPORT;
    ecrane.forEach((e) => {
      e.ecran.material.uniforms.uRez.value.copy(marime);
      e.ecran.material.uniforms.uCover.value.set(r < rc ? r / rc : 1, r > rc ? rc / r : 1);
    });
  }
  potriveste();
  addEventListener('resize', potriveste);

  // ---------- Starea și desenarea ----------
  // Revenirea din joc („Înapoi”): jocul din care vii e în față de la început (data-revenire, pus în <head>)
  const deLa = forme.indexOf(html.dataset.revenire);
  let pozitie = deLa > 0 ? deLa : 0, tinta = pozitie, viteza = 0, curent = -1;
  let dtMediu = 1 / 60;   // cât durează un cadru, în medie (telefon lent → trecere simplă)
  let ultim = performance.now(), cadru = 0, pornit = false, desenate = 0;

  function actualizeaza() {
    ecrane.forEach((e, i) => {
      const a = P.unghiEcran(i, pozitie);
      const u = e.ecran.material.uniforms;
      u.uUnghi.value = a;
      u.uViteza.value = viteza;
      e.lumina.material.uniforms.uUnghi.value = a;
      // lumina celui din față e mai puternică
      e.lumina.material.uniforms.uPutere.value = (0.3 + 0.3 * Math.max(0, 1 - Math.abs(a) / P.PAS)) * (1 - Math.max(T.depart, T.umple));
      e.ecran.visible = e.lumina.visible = P.eVizibil(i, pozitie, jumFov + 0.35);
    });
  }

  function pas(acum) {
    cadru = requestAnimationFrame(pas);
    const dt = (acum - ultim) / 1000;
    ultim = acum;
    if (dt > 0 && dt < 0.25) dtMediu += (dt - dtMediu) * 0.08;
    const s = P.urmeaza(pozitie, tinta, dt);
    pozitie = s.pozitie;
    viteza += (s.viteza - viteza) * 0.25;   // viteza netezită: îndoirea nu tremură
    if (Math.abs(viteza) < 1e-3) viteza = 0;
    actualizeaza();
    alegeCurent();
    indicator(dt);
    renderer.render(scene, camera);
    desenate++;
  }

  // Indicatorul din lista de jos (linia de cerneală din stânga, css/acasa.css): urmează rândul cu numele jocului
  // curent. Se citește poziția la fiecare cadru, pentru că rândurile se deschid și se închid lin (CSS);
  // se scrie doar când chiar se mișcă.
  let indY = null, indH = 0;
  function indicator(dt) {
    if (curent < 0 || !lista) return;
    const titlu = randuri[curent].querySelector('.joc-titlu');
    const y = randuri[curent].offsetTop + titlu.offsetTop, h = titlu.offsetHeight;
    if (indY === null) { indY = y; indH = h; }
    else {
      const k = 1 - Math.exp(-Math.min(dt, 0.1) * 16);
      indY += (y - indY) * k;
      indH += (h - indH) * k;
      if (Math.abs(y - indY) < 0.05) indY = y;
    }
    const ty = indY.toFixed(2) + 'px', th = indH.toFixed(2) + 'px';
    if (lista.style.getPropertyValue('--ind-y') !== ty) lista.style.setProperty('--ind-y', ty);
    if (lista.style.getPropertyValue('--ind-h') !== th) lista.style.setProperty('--ind-h', th);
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

  // Textura clipului se trimite la placa video exact la fiecare cadru nou al clipului: THREE.VideoTexture (0.187)
  // folosește requestVideoFrameCallback acolo unde există (Chrome, Safari, Firefox noi) și, fără el, verifică la
  // fiecare desenare. Alături numărăm și noi cadrele clipului (equi5Carusel.stare(), pentru teste).
  function texturaVideo(joc) {
    const t = new THREE.VideoTexture(joc.video);
    if (joc.rvfc) {
      const cadruNou = () => { joc.cadreVideo++; joc.video.requestVideoFrameCallback(cadruNou); };
      joc.video.requestVideoFrameCallback(cadruNou);
    }
    return t;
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
          joc.textura = texturaVideo(joc);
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
  // ---------- Trecerea în joc (3D) ----------
  // Click pe ecranul din față, Enter sau „Intră”: celelalte ecrane se îndepărtează, cel din față se îndreaptă,
  // crește până umple pagina, apoi o formă lichidă în tenta jocului îl acoperă și se deschide jocul (~1,5 s).
  // Un click sau o tastă în timpul ei sare direct în joc. Fără GSAP sau pe un telefon care nu ține pasul: doar
  // o estompare scurtă în aceeași tentă. Starea trecerii e în T; aplica() o pune în shadere.
  const T = { depart: 0, plat: 0, umple: 0, tranz: 0, lichid: 0, timp: 0 };
  const ui = [...document.querySelectorAll('.colt-sus, .colt-jos, .acasa-main, .carusel-indiciu')];
  let tranzitie = null, iese = false;
  function fata() {
    let k = 0;
    for (let i = 1; i < P.ECRANE; i++) if (Math.abs(P.unghiEcran(i, pozitie)) < Math.abs(P.unghiEcran(k, pozitie))) k = i;
    return k;
  }
  function aplica() {
    const f = fata();
    ecrane.forEach((e, i) => {
      const u = e.ecran.material.uniforms;
      const eF = i === f;
      u.uDepart.value = eF ? 0 : T.depart;
      u.uPlat.value = eF ? T.plat : 0;
      u.uUmple.value = eF ? T.umple : 0;
      u.uTranz.value = eF ? T.tranz : 0;
      u.uLichid.value = eF ? T.lichid : 0;
      u.uTimp.value = T.timp;
      e.ecran.renderOrder = eF ? 2 : 0;
    });
    html.dataset.caruselTranzitie = T.umple > 0 || T.depart > 0 ? 'da' : '';
  }
  function marcheaza(forma) {
    try { sessionStorage.setItem('equi5-din-carusel', forma + ':' + Date.now()); } catch { /* mod privat */ }
  }
  function sariPeste(e) {
    if (!tranzitie || (e.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key))) return;
    e.preventDefault();
    e.stopPropagation();
    tranzitie.progress(1);
  }
  function asculta(da) {
    ['pointerdown', 'keydown'].forEach((t) => (da ? addEventListener : removeEventListener)(t, sariPeste, { capture: true }));
  }
  function simplu(href, culoare) {
    iese = true;
    const v = document.createElement('div');
    v.className = 'carusel-voal';
    v.setAttribute('aria-hidden', 'true');
    v.style.background = culoare;
    document.body.appendChild(v);
    html.dataset.caruselTrecere = 'simpla';
    setTimeout(() => { location.href = href; }, 260);
  }
  function intra() {
    if (tranzitie) { tranzitie.progress(1); return; }
    if (iese) return;
    const a = randuri[curent] && randuri[curent].querySelector('.buton-intra');
    if (!a) return;
    const href = a.href, forma = forme[curent];
    marcheaza(forma);
    tinta = Math.round(pozitie);
    const gsap = window.gsap;
    // telefon care nu ține pasul (sub ~45 de cadre pe secundă, măsurat pe ultimele cadre) sau fără GSAP: estompare
    if (!gsap || (telefon && dtMediu > 1 / 45)) return simplu(href, CORTINE[forma]);
    iese = true;
    html.dataset.caruselTrecere = 'lichida';
    asculta(true);
    tranzitie = gsap.timeline({
      onUpdate: aplica,
      onComplete: () => { aplica(); asculta(false); location.href = href; }
    })
      .to(T, { depart: 1, duration: 0.6, ease: 'power2.in' }, 0)
      .to(ui, { opacity: 0, duration: 0.3, ease: 'power1.out' }, 0)
      .to(T, { plat: 1, duration: 0.5, ease: 'power2.inOut' }, 0.05)
      .to(T, { tranz: 1, duration: 0.45, ease: 'sine.out' }, 0.15)
      .to(T, { umple: 1, duration: 0.65, ease: 'power3.inOut' }, 0.4)
      .to(T, { tranz: 0, duration: 0.5, ease: 'sine.in' }, 0.6)
      .to(T, { lichid: 1, duration: 0.62, ease: 'power2.in' }, 0.86)
      .to(T, { timp: 3, duration: 1.48, ease: 'none' }, 0);
  }

  // Trecerea inversă: venim din joc („Înapoi”, data-revenire) sau browserul readuce pagina din cache după ce am intrat
  // într-un joc. Pornim de la tenta jocului pe tot ecranul: forma lichidă se retrage, ecranul se micșorează și se
  // curbează la loc, celelalte ecrane și textele revin (~1 s).
  function revino() {
    Object.assign(T, { depart: 1, plat: 1, umple: 1, tranz: 0, lichid: 1, timp: 0 });
    aplica();
    ui.forEach((el) => { el.style.opacity = '0'; });
    const gata = () => {
      Object.assign(T, { depart: 0, plat: 0, umple: 0, tranz: 0, lichid: 0 });
      aplica();
      ui.forEach((el) => { el.style.opacity = ''; });
      tranzitie = null;
      asculta(false);
      delete html.dataset.caruselTrecere;
      focusLaRevenire();
    };
    iese = false;
    html.dataset.caruselTrecere = 'inapoi';
    return incarcaGsap().then((gsap) => {
      asculta(true);
      tranzitie = gsap.timeline({ onUpdate: aplica, onComplete: gata })
        .to(T, { lichid: 0, duration: 0.5, ease: 'power2.out' }, 0)
        .to(T, { timp: 2, duration: 1.05, ease: 'none' }, 0)
        .to(T, { tranz: 1, duration: 0.3, ease: 'sine.out' }, 0.2)
        .to(T, { umple: 0, duration: 0.6, ease: 'power3.inOut' }, 0.22)
        .to(T, { tranz: 0, duration: 0.4, ease: 'sine.in' }, 0.5)
        .to(T, { plat: 0, duration: 0.45, ease: 'power2.inOut' }, 0.55)
        .to(T, { depart: 0, duration: 0.5, ease: 'power2.out' }, 0.5)
        .to(ui, { opacity: 1, duration: 0.4, ease: 'power1.out', clearProps: 'opacity' }, 0.65);
    }, gata);
  }
  // Ieșit din joc cu tastatura (js/inapoi.js lasă „equi5-revenire-focus”): focusul pe „Intră” al jocului din față
  function focusLaRevenire() {
    try {
      if (sessionStorage.getItem('equi5-revenire-focus') !== '1') return;
      sessionStorage.removeItem('equi5-revenire-focus');
    } catch (e) { return; }
    const a = randuri[curent] && randuri[curent].querySelector('.buton-intra');
    if (a) a.focus({ preventScroll: true });
  }
  // Ținta nu fuge mai mult de un ecran și ceva înaintea poziției (roata rapidă nu învârte tot cercul)
  function limiteaza() { tinta = Math.max(pozitie - 1.3, Math.min(pozitie + 1.3, tinta)); }

  let snap = 0;
  addEventListener('wheel', (e) => {
    if (!html.classList.contains('carusel') || e.ctrlKey) return;
    e.preventDefault();
    if (iese || tranzitie) return;
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    tinta += P.pasiRoata(d, e.deltaMode);
    limiteaza();
    clearTimeout(snap);
    snap = setTimeout(() => { tinta = Math.round(tinta); }, P.SNAP_DUPA);
  }, { passive: false });

  // Tragerea (mouse sau deget) pe canvas. Un click scurt fără mișcare = alege ecranul atins (sau intră, dacă e cel din față)
  let trag = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || iese || tranzitie) return;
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
    if (!html.classList.contains('carusel') || e.altKey || e.ctrlKey || e.metaKey || iese || tranzitie) return;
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
      if (!html.classList.contains('carusel') || e.ctrlKey || e.metaKey || e.shiftKey || e.button > 0) return;
      e.preventDefault();
      if (k === curent) intra(); else alegeJoc(k);
    });
    // La tap (deget), Chrome trimite click-ul titlului, nu linkului de mărime 0 care acoperă rândul (::after):
    // rândul ascultă și el (găsit de testul „elevului”, 3D)
    li.addEventListener('click', (e) => {
      if (!html.classList.contains('carusel') || e.target.closest('.buton-intra') || k === curent) return;
      alegeJoc(k);
    });
  });

  // Pagina readusă din cache (butonul „înapoi” al browserului, după ce am intrat într-un joc): trecerea inversă
  addEventListener('pageshow', (e) => {
    if (!e.persisted || !(iese || T.umple > 0)) return;
    if (tranzitie) { tranzitie.kill(); tranzitie = null; }
    document.querySelectorAll('.carusel-voal').forEach((v) => v.remove());
    revino();
  });

  // Tab ascuns: totul stă (desenarea și clipul)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { opresteBucla(); clipuri(); html.dataset.caruselOprit = '1'; }
    else { delete html.dataset.caruselOprit; pornesteBucla(); if (pornit) clipuri(); }
  });

  // ---------- Gata: shaderele compilate, primul cadru desenat ----------
  actualizeaza();
  // Cât intro-ul își pregătește logo-ul, nu-i luăm procesorul: compilăm abia după ce a pornit animația lui
  // (pe un telefon lent, compilarea în paralel îi întârzia pornirea și intro-ul scurt renunța; 3D)
  await pornireaIntro();
  await renderer.compileAsync(scene, camera);
  renderer.render(scene, camera);
  alegeCurent();
  html.classList.add('carusel');
  html.dataset.carusel = 'activ';
  potriveste();
  if (html.classList.contains('revenire-tenta')) {
    // primul cadru e deja tenta jocului pe tot ecranul, deci voalul din <head> pleacă fără să se vadă
    Object.assign(T, { depart: 1, plat: 1, umple: 1, lichid: 1 });
    aplica();
    renderer.render(scene, camera);
    html.classList.remove('revenire-tenta');
    revino();
  } else incarcaGsap().catch(() => {});   // pentru trecerea în joc
  pornesteBucla();
  // Pentru teste și depanare
  window.equi5Carusel = {
    stare: () => ({ pozitie, tinta, viteza, curent: forme[curent], desenate, trecere: { ...T }, fpsMediu: 1 / dtMediu,
      clipuri: jocuri.map((j) => ({ forma: j.forma, merge: !j.video.paused, src: j.video.currentSrc,
        cadreVideo: j.cadreVideo, actualizari: j.textura ? j.textura.version : 0 })) }),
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
    html.classList.remove('carusel', 'revenire-tenta');
    gataOk();
  });
}
