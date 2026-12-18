// intro-sticla.js: intro-ul paginii principale (Promptul 3, sesiunea 3B). Modul ES, încărcat la sfârșitul lui index.html.
//
// Ce face: logo-ul Equi5, din sticlă 3D (Three.js, MeshPhysicalMaterial cu transmission), apare rotindu-se peste
// ceața cu lumini a paginii, stă cât se încarcă pagina, apoi zboară în colțul de sus, unde îl înlocuiește logo-ul
// obișnuit, și pagina intră (lățirea titlului, cardurile). Totul durează cel mult 4 s (1,8 s la a doua vizită din sesiune)
// și se poate sări cu click, tastă sau scroll.
//
// Cine hotărăște dacă rulează: js/intro-plan.js, în <head> (pune data-intro="lung" / "scurt" și clasa „intro” pe <html>).
// Fără WebGL, cu „reduce motion” sau în teste (navigator.webdriver fără ?viu), pagina apare direct, fără nimic de aici.
// Geometria logo-ului (tuburile, fasciculul de linii): js/logo-traseu.js. Stilurile: css/acasa.css, „Intro”.
//
// Librăriile vin de pe CDN, cu versiunea fixată: Three.js prin harta de import din index.html, GSAP (dist/*.min.js,
// aceleași fișiere ca în jocuri) doar când chiar rulează intro-ul.
// Pentru 3C: cine mai are ceva de încărcat înainte ca logo-ul să plece pune un Promise în window.equi5Resurse.
// La final se trimite evenimentul „equi5:intro-gata” pe document (și când intro-ul e sărit sau abandonat).

const html = document.documentElement;
const mod = html.dataset.intro;
const scenaEl = document.querySelector('.scena');
const GSAP = 'https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/';

let stare = 'incarca';      // incarca → intrare → asteapta → iese → gata
let sarit = false;
let iesi = null;            // pornește ieșirea (există din momentul în care scena e gata)
let deblocheaza = null;     // oprește așteptarea, când omul sare intro-ul
const EVENIMENTE = ['pointerdown', 'keydown', 'wheel', 'touchmove'];

function sari() {
  if (sarit || stare === 'iese' || stare === 'gata') return;
  sarit = true;
  if (iesi) iesi(window.IntroPlan.IESIRE_RAPIDA / 1000);
  else renunta('sarit-inainte');
}

// Pagina intră: logo-ul obișnuit, colțurile, titlul care se lățește, cardurile (animațiile sunt în css/acasa.css)
// rapid: intro-ul nu s-a văzut deloc (rețea lentă, sărit înainte să apară): pagina apare imediat, fără coregrafie
let terminat = false;
function termina(rapid) {
  if (terminat) return;
  terminat = true;
  window.IntroPlan.marcheazaVazut();
  // Plasa din <head> a arătat deja pagina (rețea foarte lentă): fără nicio animație, ca să nu clipească
  const dejaVizibila = !html.classList.contains('intro') && !html.classList.contains('intro-iese');
  html.classList.remove('intro');
  if (!dejaVizibila) html.classList.add(rapid === true ? 'intro-rapid' : 'intro-intrare');
  EVENIMENTE.forEach((e) => removeEventListener(e, sari, { capture: true }));
  setTimeout(() => html.classList.remove('intro-intrare', 'intro-rapid'), 1600);
  document.dispatchEvent(new CustomEvent('equi5:intro-gata', { detail: { mod, sarit } }));
}

// Fără scenă 3D (librăria nu s-a încărcat, a durat prea mult, sau omul a sărit înainte): pagina apare direct
// motiv: de ce (rămâne în data-intro-motiv pe <html>, pentru teste și depanare)
function renunta(motiv) {
  if (stare === 'gata') return;
  stare = 'gata';
  html.dataset.introMotiv = String(motiv || 'necunoscut').slice(0, 120);
  html.classList.remove('intro-iese');
  html.dataset.intro = 'renuntat';
  termina(true);
}

function pauza(ms) { return new Promise((ok) => setTimeout(ok, ms)); }

function incarcaScript(src) {
  return new Promise((ok, nu) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = false;
    s.onload = ok;
    s.onerror = nu;
    document.head.appendChild(s);
  });
}

async function incarcaGsap() {
  // Amândouă se descarcă deodată (preîncărcate din <head>); async = false le rulează în ordine (CustomEase cere GSAP)
  const lipsa = [];
  if (!window.gsap) lipsa.push(incarcaScript(GSAP + 'gsap.min.js'));
  if (!window.CustomEase) lipsa.push(incarcaScript(GSAP + 'CustomEase.min.js'));
  await Promise.all(lipsa);
  const gsap = window.gsap;
  gsap.registerPlugin(window.CustomEase);
  // Pe pagina principală, GSAP urmează timpul real: dacă un cadru întârzie, animația sare înainte în loc să se
  // lungească (intro-ul are o limită de timp). În jocuri, js/viu.js nu schimbă asta.
  gsap.ticker.lagSmoothing(0);
  // Easing-urile din DESIGN.md („equi” de bază, „iesire” pentru intrări), ca în js/viu.js
  window.CustomEase.create('equi', '0.77,0,0.175,1');
  window.CustomEase.create('iesire', '0.23,1,0.32,1');
  return gsap;
}

// Cât se încarcă pagina: fonturile, imaginile, plus ce adaugă alte module în window.equi5Resurse
function resurse() {
  const incarcat = document.readyState === 'complete'
    ? Promise.resolve()
    : new Promise((ok) => addEventListener('load', ok, { once: true }));
  const fonturi = document.fonts ? document.fonts.ready : Promise.resolve();
  return Promise.all([incarcat, fonturi].concat(window.equi5Resurse || [])).catch(() => {});
}

// Fundalul scenei: aceeași ceață cu lumini ca pagina (css/fundal.css, „Pagina principală”), desenată într-un canvas.
// Culorile sunt cele din paletă (css/base.css), trecute din oklch în hex pentru canvas:
// ceață #f3f6fa, Banking #a1c2df, The Breadwinner #dfb0b4, The Maze #c0b7de, lumina caldă #f5e2c4.
const CEATA = '#f3f6fa';
const LUMINI_CALCULATOR = [
  // [x %, y %, raza x în vmax, raza y în vmax, culoarea, cât de puternică]
  [12, 30, 42, 32, '161,194,223', 0.50],
  [55, 92, 40, 30, '223,176,180', 0.45],
  [92, 36, 42, 32, '192,183,222', 0.50],
  [62, 6, 34, 26, '245,226,196', 0.55]
];
const LUMINI_TELEFON = [
  [8, 14, 60, 44, '161,194,223', 0.50],
  [95, 10, 50, 40, '245,226,196', 0.55],
  [92, 60, 58, 44, '192,183,222', 0.45],
  [6, 92, 58, 44, '223,176,180', 0.45]
];

function deseneazaFundal(canvas, latime, inaltime, telefon) {
  const w = 512, h = Math.max(64, Math.min(1400, Math.round(512 * inaltime / latime)));
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d');
  c.fillStyle = CEATA;
  c.fillRect(0, 0, w, h);
  const vmax = Math.max(w, h) / 100;
  (telefon ? LUMINI_TELEFON : LUMINI_CALCULATOR).forEach(([x, y, rx, ry, rgb, a]) => {
    c.save();
    c.translate(x / 100 * w, y / 100 * h);
    c.scale(1, ry / rx);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, rx * vmax);
    g.addColorStop(0, `rgba(${rgb},${a})`);
    g.addColorStop(0.7, `rgba(${rgb},0)`);
    c.fillStyle = g;
    c.fillRect(-rx * vmax, -rx * vmax, rx * vmax * 2, rx * vmax * 2);
    c.restore();
  });
}

// Repere de timp pe <html> (ms de la începutul încărcării), ca să se vadă de ce intro-ul a pornit sau nu:
// data-intro-modul (a pornit modulul), data-intro-librarii (au sosit Three.js și GSAP), data-intro-compilat (shaderele)
function reper(nume) { html.dataset[nume] = String(Math.round(performance.now())); }

async function porneste() {
  reper('introModul');
  const [THREE, { RoomEnvironment }, gsap] = await Promise.all([
    import('three'),
    import('three/addons/environments/RoomEnvironment.js'),
    incarcaGsap()
  ]);
  reper('introLibrarii');
  if (sarit || stare === 'gata' || document.hidden) return renunta(sarit ? 'sarit-inainte' : 'ascuns');

  const L = window.LogoTraseu;

  // ---------- Scena ----------
  const telefon = matchMedia('(pointer: coarse)').matches || innerWidth < 700;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, telefon ? 1.5 : 2));   // pe telefon: cel mult 1,5
  renderer.toneMapping = THREE.NeutralToneMapping;
  if (telefon) renderer.transmissionResolutionScale = 0.5;   // pe telefon, refracția la jumătate de rezoluție
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  scenaEl.appendChild(canvas);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const mediu = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;   // reflexiile din sticlă
  scene.environment = mediu;
  scene.environmentIntensity = 0.9;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  const TAN = Math.tan(THREE.MathUtils.degToRad(15));

  const canvasFundal = document.createElement('canvas');
  const texturaFundal = new THREE.CanvasTexture(canvasFundal);
  texturaFundal.colorSpace = THREE.SRGBColorSpace;
  const fundal = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: texturaFundal, toneMapped: false, depthWrite: false })
  );
  fundal.renderOrder = -1;
  scene.add(fundal);

  // ---------- Logo-ul ----------
  const ADANCIME = 1.35;   // tuburile sunt puțin mai groase spre privitor decât în lățime (mai multă sticlă de străbătut)
  const RAZA = 9.5;        // px; linia din PNG are 16 px (raza 8): puțin mai groasă, ca sticla să aibă ce să arate
  const sticla = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0.02,
    transmission: 1,
    thickness: 0.4,
    ior: 1.5,
    dispersion: telefon ? 0 : 2.5,          // aberația cromatică (pe telefon oprită: triplează citirile din textură)
    attenuationColor: new THREE.Color('#7a8fa8'),
    attenuationDistance: 0.8,               // sticla se închide puțin la culoare unde e mai groasă, ca să se vadă pe ceață
    specularIntensity: 1,
    clearcoat: 1,
    clearcoatRoughness: 0.06
  });
  const logo = new THREE.Group();
  scene.add(logo);
  const geometrii = [];
  L.TRASEE.forEach((t) => {
    const d = L.tub(t.puncte, { inchis: t.inchis, raza: RAZA, segmente: telefon ? 12 : 20, adancime: ADANCIME });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(d.pozitii, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(d.normale, 3));
    g.setIndex(d.indici);
    geometrii.push(g);
    logo.add(new THREE.Mesh(g, sticla));
  });
  const gPunct = new THREE.SphereGeometry(L.PUNCT.r / 100, 28, 18);
  geometrii.push(gPunct);
  const punct = new THREE.Mesh(gPunct, sticla);
  const pp = L.in3D([L.PUNCT.cx, L.PUNCT.cy]);
  punct.position.set(pp[0], pp[1], 0);
  punct.scale.z = ADANCIME;
  logo.add(punct);

  // Fasciculul de linii fine, în spatele sticlei: cerneală amestecată cu ceața (70% cerneală), opac,
  // ca sticla să-l vadă și să-l îndoaie (obiectele transparente nu intră în refracție)
  const segmente = L.segmenteFascicul(30, 48);
  const gFir = new THREE.BufferGeometry();
  gFir.setAttribute('position', new THREE.Float32BufferAttribute(segmente, 3));
  geometrii.push(gFir);
  const CULOARE_FIR = new THREE.Color('#1B2430').lerp(new THREE.Color(CEATA), 0.3);
  const matFir = new THREE.LineBasicMaterial({ color: CULOARE_FIR.clone(), toneMapped: false });
  const fir = new THREE.LineSegments(gFir, matFir);
  fir.position.z = -0.13;
  logo.add(fir);
  const VARFURI_FIR = segmente.length / 3;
  const desen = { p: 0 };
  function deseneazaFir() { gFir.setDrawRange(0, Math.round(desen.p * VARFURI_FIR / 2) * 2); }
  deseneazaFir();

  // ---------- Mărimi ----------
  let D = 30;   // distanța camerei
  function potriveste() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Logo-ul ocupă ~62% din lățime pe calculator (cel mult 820 px), 84% pe telefon
    const parte = telefon ? 0.84 : Math.min(0.62, 820 / w);
    D = (L.LATIME / 100) / (parte * 2 * TAN * camera.aspect);
    camera.position.set(0, 0, D);
    camera.far = D + 50;
    camera.updateProjectionMatrix();
    const dist = D + 6;
    fundal.position.z = -6;
    fundal.scale.set(2 * dist * TAN * camera.aspect, 2 * dist * TAN, 1);
    deseneazaFundal(canvasFundal, w, h, telefon);
    texturaFundal.needsUpdate = true;
  }
  potriveste();
  addEventListener('resize', potriveste);

  // Unde ajunge logo-ul la final: exact peste logo-ul din colțul de sus (aceeași mărime, același loc)
  function tintaColt() {
    const img = document.querySelector('.marca img');
    const r = img && img.getBoundingClientRect();
    const pePx = 2 * D * TAN / innerHeight;           // unități 3D pe pixel, în planul logo-ului
    if (!r || !r.width) return { x: 0, y: 2 * D * TAN, s: 0.2 };
    return {
      x: (r.left + r.width / 2 - innerWidth / 2) * pePx,
      y: -(r.top + r.height / 2 - innerHeight / 2) * pePx,
      s: r.width / ((L.LATIME / 100) / pePx)
    };
  }

  // Shaderele sticlei se compilează acum (pot dura câteva sute de ms), ca să nu se mănânce din animație;
  // abia după asta știm cât timp a rămas până la limită
  canvas.style.opacity = '0';
  await renderer.compileAsync(scene, camera);
  renderer.render(scene, camera);
  reper('introCompilat');
  if (sarit || stare === 'gata' || document.hidden) { curataScena(); return renunta(sarit ? 'sarit-inainte' : 'ascuns'); }
  html.dataset.introPornire = String(Math.round(performance.now()));   // pentru teste: când a pornit animația
  const plan = window.IntroPlan.calendar(mod, performance.now());
  if (plan.renunta) { curataScena(); return renunta('prea-tarziu'); }

  function randeaza() { renderer.render(scene, camera); }
  gsap.ticker.add(randeaza);

  // Ceasul de siguranță: la limită (4 s / 1,8 s de la începutul încărcării), intro-ul se închide oricum.
  // Pornește cu 150 ms mai devreme: scoaterea scenei (curata) are nevoie de câteva cadre pe un calculator lent.
  const limita = window.IntroPlan.DURATE[mod].limita;
  setTimeout(() => {
    if (stare === 'gata') return;
    gsap.killTweensOf([logo.rotation, logo.position, logo.scale, desen, canvas]);
    termina();
    curata();
  }, Math.max(0, limita - 150 - performance.now()));

  // ---------- Curățenia: după intro, scena dispare de tot (caruselul din 3C își face scena lui) ----------
  function curata() {
    stare = 'gata';
    gsap.ticker.remove(randeaza);
    document.removeEventListener('visibilitychange', laAscundere);
    curataScena();
    html.classList.remove('intro-iese');
    html.dataset.introSfarsit = String(Math.round(performance.now()));   // pentru teste: când a dispărut scena
    if (html.dataset.intro !== 'renuntat') html.dataset.intro = 'gata';
  }
  function curataScena() {
    removeEventListener('resize', potriveste);
    geometrii.forEach((g) => g.dispose());
    [sticla, matFir, fundal.material].forEach((m) => m.dispose());
    fundal.geometry.dispose();
    texturaFundal.dispose();
    mediu.dispose();
    pmrem.dispose();
    renderer.dispose();
    canvas.remove();
  }

  // Tab ascuns în timpul intro-ului: nu mai are rost; pagina e gata când omul revine
  function laAscundere() {
    if (!document.hidden || stare === 'gata') return;
    termina();
    curata();
  }
  document.addEventListener('visibilitychange', laAscundere);

  // ---------- Ieșirea: logo-ul zboară în colț, iar pagina intră ----------
  let legana = null, tl = null;
  iesi = (d) => {
    if (stare === 'iese' || stare === 'gata') return;
    stare = 'iese';
    if (deblocheaza) deblocheaza();
    html.classList.add('intro-iese');
    if (tl) tl.kill();
    if (legana) legana.kill();
    const t = tintaColt();
    const zbor = d * 0.78;
    const s0 = logo.scale.x;
    const ceata = new THREE.Color(CEATA);
    // Liniile fine au mereu 1 px: când logo-ul se micșorează, s-ar strânge într-o pată gri. Se topesc în ceață.
    function stingeFir() {
      const k = Math.min(1, Math.max(0, (logo.scale.x - t.s) / Math.max(1e-6, s0 - t.s)));
      matFir.color.copy(ceata).lerp(CULOARE_FIR, k * k);
    }
    // Logo-ul de cerneală din colț apare abia când ajunge cel de sticlă (css/acasa.css, --intro-marca)
    html.style.setProperty('--intro-marca', (zbor * 0.55).toFixed(2) + 's');
    gsap.timeline({ onComplete: curata })
      .to(desen, { p: 1, duration: d * 0.4, ease: 'iesire', onUpdate: deseneazaFir }, 0)
      .to(logo.rotation, { x: 0, y: 0, z: 0, duration: zbor, ease: 'equi' }, 0)
      .to(logo.position, { x: t.x, y: t.y, z: 0, duration: zbor, ease: 'equi' }, 0)
      .to(logo.scale, { x: t.s, y: t.s, z: t.s, duration: zbor, ease: 'equi', onUpdate: stingeFir }, 0)
      // Pagina începe să intre încă din zbor (ecranul nu rămâne gol); scena se stinge din a doua jumătate,
      // iar logo-ul de cerneală din colț îl preia pe cel de sticlă
      .add(termina, zbor * 0.25)
      .to(canvas, { opacity: 0, duration: d - zbor * 0.55, ease: 'power1.in' }, zbor * 0.55);
  };
  if (sarit) return iesi(window.IntroPlan.IESIRE_RAPIDA / 1000);

  // ---------- Intrarea: logo-ul apare rotindu-se, iar liniile fine curg de la E spre q ----------
  stare = 'intrare';
  const lung = mod === 'lung';
  const I = plan.intrare / 1000;
  logo.rotation.set(lung ? 0.38 : 0.12, lung ? -1.45 : -0.55, lung ? 0.06 : 0);
  logo.position.set(0, 0, lung ? -2.4 : -0.8);
  logo.scale.setScalar(lung ? 0.9 : 0.97);
  desen.p = lung ? 0 : 0.35;
  deseneazaFir();

  tl = gsap.timeline({ defaults: { duration: I, ease: 'iesire' } })
    .to(canvas, { opacity: 1, duration: Math.min(0.3, I * 0.4), ease: 'none' }, 0)
    .to(logo.rotation, { x: 0, y: 0, z: 0 }, 0)
    .to(logo.position, { z: 0 }, 0)
    .to(logo.scale, { x: 1, y: 1, z: 1 }, 0)
    .to(desen, { p: 1, duration: I * 0.85, ease: 'equi', onUpdate: deseneazaFir }, I * 0.15);
  await tl.then();
  if (stare !== 'intrare') return;

  // ---------- Așteptarea: logo-ul se leagănă ușor cât se încarcă pagina (cel mult cât permite calendarul) ----------
  stare = 'asteapta';
  legana = gsap.to(logo.rotation, { y: 0.16, x: -0.04, duration: 1.3, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  const oprit = new Promise((ok) => { deblocheaza = ok; });
  await Promise.race([
    oprit,
    Promise.all([pauza(plan.asteptareMin), Promise.race([resurse(), pauza(plan.asteptareMax)])])
  ]);
  if (stare === 'asteapta') iesi(plan.iesire / 1000);
}

// ---------- Pornirea (la sfârșit, după ce toate cele de mai sus există) ----------
if ((mod === 'lung' || mod === 'scurt') && scenaEl && window.IntroPlan && window.LogoTraseu) {
  EVENIMENTE.forEach((e) => addEventListener(e, sari, { passive: true, capture: true }));
  // Rețea lentă: dacă animația n-a pornit până la ultimul moment util, pagina apare fără intro (nu așteptăm librăriile)
  setTimeout(() => { if (stare === 'incarca') renunta('prea-tarziu'); },
    Math.max(0, window.IntroPlan.ultimaPornire(mod) - performance.now()));
  porneste().catch((e) => renunta('eroare: ' + (e && e.message)));
}
