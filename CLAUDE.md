# Equi5 · site-ul cu cele 3 jocuri

Context permanent pentru Claude Code. Citește-l înainte de orice task din acest folder.

## Cine suntem și ce facem
Echipa Equi5: 5 elevi de clasa a X-a, din Pitești. Participăm la Banometru (educație financiară pentru adolescenți). Site-ul are 3 jocuri scurte, face parte din proiectul nostru final și va fi deschis pentru oricine. Site-ul e online, pe GitHub Pages. Fiecare jucător îl deschide de acasă, pe telefon sau pe calculator, și se joacă singur. Nu există mod de eveniment, de stand sau de proiector.

Vorbește cu noi în română, simplu. Suntem începători: când termini un task, explică pe scurt ce face fiecare fișier nou, ca să înțelegem și să putem modifica singuri.

## Reguli tehnice
- HTML + CSS + JavaScript, publicat pe GitHub Pages, fără pas de build. Librăriile de frontend (animație, scroll, efecte) se încarcă de pe CDN (jsDelivr sau unpkg), cu versiunea fixată în adresă.
- Toate textele vizibile sunt în română, cu diacritice corecte: ș, ț (cu virgulă, nu cu sedilă), ă, î, â.
- Site-ul e mereu online. Fonturile Anybody și Atkinson rămân în `assets/fonts/`; librăriile noi le încarci de pe CDN.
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
│   └── home.css               intro + panouri
├── js/
│   ├── intro.js
│   ├── panels.js              extinderea panourilor (hover, tap, tastatură)
│   └── emblems.js             fasciculele de linii generate în SVG
├── assets/
│   ├── logo/                  equi5-logo-cerneala.png, equi5-logo-hartie.png
│   └── fonts/
└── jocuri/
    ├── bursa/index.html
    ├── familia/index.html
    └── labirintul/index.html
```
Fiecare joc își are CSS-ul și JS-ul în folderul lui. Ce e comun stă în `css/base.css`.

## Direcția de design (respect-o, nu o „îmbunătăți" spre ceva generic)

### Ideea
Pornim de la două lucruri:
1. **Logo-ul Equi5.** Între E și q are un fascicul de linii fine care curg una lângă alta. Ăsta e motivul vizual al site-ului. Îl refolosim, generat din cod, ca emblemă pentru fiecare joc.
2. **Bancnotele românești.** Nu le copiem (e interzis), luăm doar culorile și senzația de gravură fină de siguranță.

Un singur lucru e „îndrăzneț": **titlul fiecărui panou se lățește când panoul se extinde** (fontul Anybody are axa de lățime). Restul paginii e liniștit.

### Culori
| Rol | Nume | Hex |
|---|---|---|
| Fundal intro, text pe panouri | Hârtie | `#E6ECE4` |
| Text principal, logo | Cerneală | `#1B2430` |
| Banking | Albastru 100 | `#23466E` |
| The Breadwinner | Carmin 10 | `#A8325E` |
| The Maze | Violet 5 | `#5B3F8C` |

Contrast verificat pentru textul Hârtie pe fiecare culoare: 8.0 / 5.3 / 6.9 (toate trec AA).
Pentru nuanțe (linii de emblemă, stări de hover) folosește amestecuri ale acestor culori (`color-mix`), nu culori noi.

### Fonturi
- **Anybody** (variabil, lățime 50–150, greutate 100–900): titluri. Lățimea e parte din design.
- **Atkinson Hyperlegible Next** (variabil): text, butoane, cifre (`font-variant-numeric: tabular-nums` unde sunt sume).
- Ambele sunt OFL. Descarcă-le de pe GitHub / Google Fonts ca `.woff2` în `assets/fonts/` și încarcă-le cu `@font-face`.

### Ce NU facem (astea fac un site să pară generat de AI)
- Carduri rotunjite identice cu umbră gri.
- Etichete MAJUSCULE deasupra titlurilor, „01 / 02 / 03" (jocurile nu sunt o ordine).
- Săgeți „→" pe butoane, emoji ca iconițe.
- Fundal crem cu accent teracotă, fundal negru cu verde neon.
- Gradienți decorativi, animații de tip „fade-up" pe fiecare element.
- Un cuvânt colorat sau în italic în mijlocul unui titlu.

### Mișcare
Un singur moment orchestrat: intro-ul. În rest, mișcarea doar răspunde la ce face utilizatorul (hover, tap, click). Easing de bază: `cubic-bezier(0.77, 0, 0.175, 1)`.

## Cele 3 jocuri (rezumat; fiecare primește prompt separat)

**Banking.** Joc pe ture: 12 luni, o lună = o tură, doar lei. 6 tipuri de investiții care se deblochează pe rând, de la sigur spre riscant: Pușculiță și Depozit la start, apoi Titluri de stat, Acțiuni, Aur și Cripto. Cripto (Zbang Coin, monedă inventată) stă separat, în „Zona de risc”, cu riscul arătat în cifre înainte să intri. La început alegi un scop de economisire. De 3 ori vin surprize (cheltuieli) plătite din Pușculiță, ca rezervă. Știri pe trei niveluri (Știre, FLASH, BREAKING), cu firme inventate. Finalul arată scopul, cifrele tale și riscul fiecărui tip, fără să recomande ceva. Toate cifrele sunt inventate pentru joc. Știrile urmează un scenariu fix, același pentru toți jucătorii. Detaliile sunt în `jocuri/bursa/CONTINUT.md`.

**The Breadwinner.** Ești capul unei familii de 4 (mama, tata, doi copii; propunere: 8 și 15 ani). 11.700 de lei pe lună, 4 săptămâni: cumpărături, facturi, activitățile copiilor, cărți-surpriză. La final: cât ai pus deoparte. Prețurile vin de la noi, din facturi și cataloage reale.

**The Maze.** 6 răscruci cu câte 4 uși (întrebări grilă), fiecare ușă legată de un profil (Exploratorul, Vânătorul de upgrade, Independentul, Constructorul, Investitorul, Generosul). La ieșire primești profilul, îți alegi un scop de economisire și afli în câte săptămâni ajungi la el. Avem deja un prototip (verde cu coral) care trebuie restilizat în violet.

## Date din formularul nostru (72 de răspunsuri valide)
Folosește doar astea dacă un text are nevoie de cifre:
- 30 de elevi din 72 (42%) pun bani deoparte regulat pentru ceva anume.
- 16 (22%) spun că obstacolul principal e „nu am un obiectiv clar".
- Impulsivitatea e obstacolul principal în economisire pentru 19 din 72 (26%); împreună cu lipsa unui obiectiv clar, 35 din 72 (49%).
- 23 (32%) au regretat o cumpărătură din reclame.
- 63 (88%) primesc bani de la părinți.
