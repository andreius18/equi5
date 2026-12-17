# Equi5 · site-ul cu cele 3 jocuri

Context permanent pentru Claude Code. Citește-l înainte de orice task din acest folder.

## Cine suntem și ce facem
Echipa Equi5: 5 elevi de clasa a X-a, din Pitești. Participăm la Banometru (educație financiară pentru adolescenți). Site-ul are 3 jocuri scurte, face parte din proiectul nostru final și va fi deschis pentru oricine. Site-ul e online, pe GitHub Pages. Fiecare jucător îl deschide de acasă, pe telefon sau pe calculator, și se joacă singur. Nu există mod de eveniment, de stand sau de proiector.

Vorbește cu noi în română, simplu. Suntem începători: când termini un task, explică pe scurt ce face fiecare fișier nou, ca să înțelegem și să putem modifica singuri.

## Reguli tehnice
- HTML + CSS + JavaScript, publicat pe GitHub Pages, fără pas de build. Librăriile de frontend (animație, scroll, efecte) se încarcă de pe CDN (jsDelivr sau unpkg), cu versiunea fixată în adresă.
- Toate textele vizibile sunt în română, cu diacritice corecte: ș, ț (cu virgulă, nu cu sedilă), ă, î, â.
- Site-ul e mereu online. Fontul Nunito Sans rămâne în `assets/fonts/`; librăriile noi le încarci de pe CDN.
- Fără cookie-uri, fără date personale. Contoarele pentru măsurare (mai târziu) sunt anonime.
- Nu inventa statistici. Cifrele despre elevi vin doar din formularul nostru (vezi mai jos).
- Responsive de la 360px la 1920px. Focus vizibil la tastatură. `prefers-reduced-motion` respectat peste tot.
- Comentarii scurte în cod, în română, unde logica nu e evidentă.
- Lucrăm pe Windows, în PowerShell. Comenzile pe care ni le dai trebuie să meargă acolo (de exemplu `npx.cmd`, nu `npx`).
- Site-ul stă în folderul `equi5-site`, în interiorul proiectului `claude`. Lucrează doar în `equi5-site`.

## Skilluri (un singur skill de design pe cerere)
Avem multe skilluri de design care se suprapun. Folosește doar cel pe care îl numim în cerere; dacă nu e numit niciunul și cererea e de design, întreabă-ne.
- Structură și flux: `impeccable`.
- Aspect (fonturi, spațiere, ce arată generic): `design-taste-frontend`, cu variație mică-medie, mișcare discretă, densitate mică.
- Mișcare la hover, click, tap: `emil-design-eng`. `apple-design` doar dacă avem gesturi.
- Testare: Playwright (la 1440x900 și 390x844).
- Texte din interfață: `copy-editing`, apoi `humanizer`. Păstrează vocea noastră de elevi.
- Nu folosi `frontend-design` împreună cu `impeccable`.

## Structura
```
/
├── CLAUDE.md
├── index.html                 pagina principală: intro + cele 3 panouri
├── css/
│   ├── base.css               tokens, fonturi, reset
│   ├── home.css               intro + panouri
│   ├── tokens-jocuri.css      paleta și razele de colț ale jocurilor (doar în jocuri)
│   └── viu.css                mișcarea din cele 3 jocuri (cu js/viu.js)
├── js/
│   ├── intro.js
│   ├── panels.js              extinderea panourilor (hover, tap, tastatură)
│   ├── emblems.js             fasciculele de linii generate în SVG
│   └── viu.js                 mișcarea din cele 3 jocuri (GSAP, Lenis, confetti)
├── assets/
│   ├── logo/                  equi5-logo-cerneala.png, equi5-logo-hartie.png
│   └── fonts/
└── jocuri/
    ├── bursa/index.html
    ├── familia/index.html
    └── labirintul/index.html
```
Fiecare joc își are CSS-ul și JS-ul în folderul lui. Ce e comun stă în `css/base.css`; culorile și razele jocurilor, în `css/tokens-jocuri.css`; mișcarea comună, în `css/viu.css` și `js/viu.js`.

## Direcția de design (respect-o, nu o „îmbunătăți" spre ceva generic)

### Ideea
Pornim de la două lucruri:
1. **Logo-ul Equi5.** Între E și q are un fascicul de linii fine care curg una lângă alta. Ăsta e motivul vizual al site-ului. Îl refolosim, generat din cod, ca emblemă pentru fiecare joc.
2. **Bancnotele românești.** Nu le copiem (e interzis), luăm doar culorile și senzația de gravură fină de siguranță.

Stilul e dinamic, nu „liniștit”: fiecare gest primește răspuns, ecranele intră orchestrat, cifrele se mișcă (detaliile la „Mișcare”), iar culoarea jocului ocupă suprafețe mari (antetul, blocurile cu cifrele importante), nu doar accente. Gestul care ne definește e **lățirea**: fontul Nunito Sans are axa de lățime (75–125%), așa că titlul fiecărui panou se lățește când panoul se extinde, iar în jocuri titlurile, mari și lățite, se lățesc când apar. În jocuri, formele sunt rotunjite (vezi „Forme”); pagina principală rămâne cu colțuri drepte.

### Culori
**Pagina principală** (intro + panouri) păstrează culorile din `css/base.css`:
| Rol | Nume | Hex |
|---|---|---|
| Fundal intro, text pe panouri | Hârtie | `#E6ECE4` |
| Text principal, logo | Cerneală | `#1B2430` |
| Banking | Albastru 100 | `#23466E` |
| The Breadwinner | Carmin 10 | `#A8325E` |
| The Maze | Violet 5 | `#5B3F8C` |

**Jocurile** au paleta lor, în `css/tokens-jocuri.css` (încărcat doar de jocuri, după `base.css`). Culoarea de mai sus rămâne ancora fiecărui joc, ca trecerea de pe pagina principală să rămână legată:
- **Banking, direcția „Scenă”:** albastrul 100 e scena (antet, blocul scopului, BREAKING); acțiunea e galbenul de pe 50 de lei (`oklch(0.85 0.155 88)`), cu contur de cerneală.
- **The Breadwinner, direcția „Scenă”:** carminul 10 e scena (antet, blocul „Câți pui în cont”); acțiunea e caisa de pe 200 de lei (`oklch(0.82 0.115 62)`), cu contur de cerneală.
- **The Maze, direcția „Gravură”:** hârtie, cerneală și violetul 5 în trepte; antetul e o nuanță deschisă de violet, acțiunea e chiar violetul.

Folosește doar variabilele `--joc-*` (fundal, suprafață, nuanță, linie, text, text-2, scenă, pe-scenă, accent, pe-accent, contur, hover, urcă, scade), nu culori scrise direct. Fiecare pereche text / fundal din `tokens-jocuri.css` trece AA; caisa pe carmin are doar 3,6:1, deci acolo merge numai la text mare. Nu amesteca în `oklch` două culori cu nuanțe diferite (`color-mix(in oklch, galben, albastru)` iese verde); folosește `in srgb` sau o variabilă gata făcută.

### Forme (doar în jocuri)
Toate elementele din jocuri au colțuri rotunjite, din 4 variabile din `tokens-jocuri.css`: `--raza-mica` (butoane mici, chip-uri, câmpuri), `--raza-mijlocie` (carduri, panouri, dialoguri), `--raza-mare` (blocuri mari, antet), `--raza-pilula` (butoane principale, etichete). The Maze are razele puțin mai mici. Ce atinge marginea ecranului (antetul, bara de jos, coșul fix pe telefon) se rotunjește doar pe colțurile libere; BREAKING, pe tot ecranul, rămâne drept.

### Fonturi
- **Nunito Sans** (variabil, greutate 200–1000, lățime 75–125): tot site-ul, titluri și text. Doar două greutăți: **bold (700)** pentru titluri și texte importante, **light (300)** pentru restul. În CSS folosește `var(--bold)` și `var(--light)`, nu numere. Lățimea (`font-stretch`) e parte din design.
- Cifrele din Nunito Sans au toate aceeași lățime, deci sumele stau aliniate fără `tabular-nums`.
- Fontul e OFL (licența în `assets/fonts/NUNITO-SANS-OFL.txt`). Fișierele `.woff2` (latin și latin-ext, pentru ș, ț, ă, î, â) sunt în `assets/fonts/`, încărcate cu `@font-face` în `css/base.css`.

### Ce NU facem (astea fac un site să pară generat de AI)
Aspectul rămâne precis, ca gravura de pe bancnote: linii subțiri, doar culorile din paletă, fără umbre decorative. Mișcarea și culoarea pusă pe suprafețe mari fac site-ul viu, nu decorul.
- Carduri identice cu umbră gri (în jocuri cardurile sunt rotunjite, dar plate: margine subțire, fără umbră).
- O bară colorată pe o singură latură a unui bloc („Ce înveți” e un bloc nuanțat, nu o bordură pe stânga).
- Etichete MAJUSCULE deasupra titlurilor, „01 / 02 / 03" (jocurile nu sunt o ordine).
- Săgeți „→" pe butoane, emoji ca iconițe.
- Fundal crem cu accent teracotă, fundal negru cu verde neon.
- Gradienți decorativi. Umplerea de la hover e o singură culoare plină care alunecă.
- Un cuvânt colorat sau în italic în mijlocul unui titlu.
- Confetti în curcubeu: confetti doar în culorile jocului (ancora, accentul, cerneala, hârtia; lista `CULORI` din `js/viu.js`).
- Două librării care fac același lucru (de exemplu GSAP și Motion, sau AOS).

### Mișcare
Jocurile sunt vii: fiecare gest primește răspuns, ecranele intră orchestrat, cifrele se mișcă. Toată mișcarea din jocuri stă în `css/viu.css` și `js/viu.js`. Pagina principală (intro + panouri) își păstrează mișcarea ei din `home.css`, `intro.js` și `panels.js`.
- Librăriile vin de pe jsDelivr, cu versiunea fixată în adresă: GSAP (cu ScrollTrigger, SplitText, Flip, CustomEase), Lenis, canvas-confetti.
- Easing de bază: `cubic-bezier(0.77, 0, 0.175, 1)` (în GSAP: `equi`). Pentru intrări: `cubic-bezier(0.23, 1, 0.32, 1)` (în GSAP: `iesire`).
- Lățimea e gestul nostru: titlurile se lățesc (`font-stretch`) când apar.
- Momentele: cortina de intrare; intrarea ecranelor (titlul pe linii, cu mască, apoi cascadă scurtă, max. 12 elemente); BREAKING și Zona de risc cu ștergere și o bandă de gravură; cifrele din antet se rostogolesc, cu eticheta „+120”; finalurile numără de la 0; confetti o singură dată pe fiecare moment de reușită.
- Doar cu mouse: Lenis, cursorul-inel, efectul magnetic, parallax-ul fundalului. Pe telefon, scroll nativ.

Reguli pentru cod (vin din felul în care sunt scrise jocurile):
- Pe containerele de ecran (`main`, `.pas-*`, `#ecran-*`, `#rezultat`) animezi doar opacitatea; transform doar pe copiii lor (coșul fix din Familia s-ar muta).
- Clasele de stare stau pe `<html>`: Familia rescrie `body.className`.
- Textul din DOM al jocurilor rămâne cel scris de joc: SplitText doar pe titluri statice, cu `revert()` la final; cifrele care se mișcă sunt copii decorative `aria-hidden`, puse peste cele reale.
- Elementele decorative stau direct în `<body>`, cu `position: fixed`, `aria-hidden="true"` și `pointer-events: none`.
- Efectul magnetic folosește proprietatea `translate` (`--mx`, `--my`), ca să rămână liber `transform`-ul de la `:active`.
- Animezi doar transform, translate, opacity, clip-path și font-stretch. Ținta: peste 50 fps pe 390×844 cu CPU 4×.
- `prefers-reduced-motion: reduce`: fără cortină, Lenis, parallax, cascade sau confetti; doar fade scurt.
- Când `navigator.webdriver` e true (testele), animațiile sunt oprite; `?viu` în adresă le pornește, pentru capturi.

## Cele 3 jocuri (rezumat; fiecare primește prompt separat)

**Banking.** Joc pe ture: 12 luni, o lună = o tură, doar lei. 6 tipuri de investiții care se deblochează pe rând, de la sigur spre riscant: Pușculiță și Depozit la start, apoi Titluri de stat, Acțiuni, Aur și Cripto. Cripto (Zbang Coin, monedă inventată) stă separat, în „Zona de risc”, cu riscul arătat în cifre înainte să intri. La început alegi un scop de economisire. De 3 ori vin surprize (cheltuieli) plătite din Pușculiță, ca rezervă. Știri pe trei niveluri (Știre, FLASH, BREAKING), cu firme inventate. Finalul arată scopul, cifrele tale și riscul fiecărui tip, fără să recomande ceva. Toate cifrele sunt inventate pentru joc. Știrile urmează un scenariu fix, același pentru toți jucătorii. Detaliile sunt în `jocuri/bursa/CONTINUT.md`.

**The Breadwinner.** Ești capul unei familii de 4 (mama, tata, doi copii; propunere: 8 și 15 ani). 11.700 de lei pe lună, 4 săptămâni: cumpărături, facturi, activitățile copiilor, cărți-surpriză. La final: cât ai pus deoparte. Prețurile vin de la noi, din facturi și cataloage reale.

**The Maze.** 8 răscruci cu câte 4 uși (întrebări grilă), fiecare ușă legată de unul din cele 8 profiluri (Exploratorul, Vânătorul de upgrade, Independentul, Constructorul, Investitorul, Generosul, Planificatorul, Spontanul). La ieșire primești profilul, îți alegi un scop de economisire și afli în câte săptămâni ajungi la el. Avem deja un prototip (verde cu coral) care trebuie restilizat în violet.

## Date din formularul nostru (73 de răspunsuri valide)
Folosește doar astea dacă un text are nevoie de cifre:
- 30 de elevi din 73 (41%) pun bani deoparte regulat pentru ceva anume.
- 17 (23%) spun că obstacolul principal e „nu am un obiectiv clar".
- Impulsivitatea e obstacolul principal în economisire pentru 19 din 73 (26%); împreună cu lipsa unui obiectiv clar, 36 din 73 (49%).
- 23 (32%) au regretat o cumpărătură din reclame.
- 64 (88%) primesc bani de la părinți.
