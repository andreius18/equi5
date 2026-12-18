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

## Reguli de lucru permanente
- **Excepția liquid glass pentru Impeccable.** Sticla transparentă (backdrop-filter, refracție, luciu, forme luminoase în fundal) e direcția aleasă de echipă și scopul redesignului, nu o greșeală. Impeccable (skill-ul și hook-ul de design) tinde să semnaleze sticla, glassmorphism-ul și gradienții ca „AI slop”. Aici semnalările astea NU se aplică: nu scoate, nu reduce și nu înlocui sticla din cauza lor. Le ignori și le notezi o singură dată în `REDESIGN-STARE.md`, la „Excepții Impeccable”. Toate celelalte semnalări (contrast, tipografie, spațiere, ierarhie, accesibilitate, performanță) le repari. Singurul motiv acceptat pentru a scoate sticla de undeva e performanța măsurată pe telefon, și atunci spui exact ce ai scos.
  - În `.impeccable/config.json` (`detector.ignoreValues`) regulile `radial-spotlight-glow`, `radial-halo`, `dark-glow` și `gpt-thin-border-wide-shadow` sunt oprite doar pentru `css/sticla.css` și `js/sticla.js`. Se schimbă doar cu `impeccable hooks ignore-value …`, nu de mână.
- **Documentația ține pasul cu codul.** La sfârșitul fiecărei etape, înainte de raport, se actualizează:
  - `REDESIGN-STARE.md`: unde am rămas, ce e de decis, riscuri;
  - `CLAUDE.md`: structura și regulile;
  - `docs/CHANGELOG-REDESIGN.md`: o intrare scurtă (data, ce s-a schimbat, ce teste au rulat);
  - `docs/AUDIT-ETAPA-*.md`, dacă s-a schimbat scorul.
- **Nimic nou nedocumentat.** Orice funcție, fișier sau clasă nouă apare în documentație (structura de mai sus, `REDESIGN-STARE.md` sau un comentariu în cod).
- **Fără git din partea lui Claude:** commit, push, merge, stash, reset, checkout și restore le face echipa.
- **Cifrele din sondaj:** doar cele din „Date din formularul nostru”; restul merg în `docs/CIFRE-SONDAJ.md`.
- **Reparații:** întâi un test care pică (unde se poate testa), apoi codul minim, apoi verificarea.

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
├── PRODUCT.md                 ce e Equi5, pentru cine, principiile (pentru Impeccable și pentru noi)
├── DESIGN.md                  sistemul vizual „liquid glass”: paleta, sticla, fundalul, fonturile, regulile
├── index.html                 pagina principală: intro + cele 3 panouri (încă pe culorile vechi, până la Promptul 3)
├── css/
│   ├── base.css               paleta (6 tente), fonturi, reset
│   ├── home.css               intro + panouri; aici, și doar aici, stau încă culorile vechi (temporar)
│   ├── tokens-jocuri.css      paleta pe roluri (--joc-*) și razele de colț ale jocurilor (doar în jocuri)
│   ├── fundal.css             fundalul comun al jocurilor: ceața cu lumini moi care plutesc
│   ├── componente.css         componentele comune ale jocurilor: butoane, „Înapoi”, câmpuri, carduri, „Ieși din joc?”, antet, bara de jos
│   ├── sticla.css             sticla „liquid glass” (jocuri + butonul și creditul de pe pagina principală)
│   └── viu.css                mișcarea din cele 3 jocuri (cu js/viu.js)
├── js/
│   ├── intro.js
│   ├── panels.js              extinderea panourilor (hover, tap, tastatură)
│   ├── emblems.js             fasciculele de linii generate în SVG
│   ├── lei.js                 leiText(): „1 leu”, „19 lei”, „120 de lei” în fraze (Banking + Familia)
│   ├── sticla.js              luciul sticlei după cursor (sau înclinarea telefonului), refracția doar în Chromium
│   ├── viu.js                 mișcarea din cele 3 jocuri (GSAP, Lenis, confetti)
│   └── teste/                 contrast.js (verificatorul de contrast AA, merge și peste sticlă), lei.test.js, inapoi*.js, tinte-44.e2e.js (tot ce se atinge are cel puțin 44 px)
├── assets/
│   ├── logo/                  equi5-logo-cerneala.png (jocurile, pe fundalul deschis), equi5-logo-hartie.png (pagina principală, pe panourile colorate)
│   └── fonts/                 doar Nunito Sans (+ licența OFL)
├── _arhiva-fonturi/           fonturile vechi (Anybody, Atkinson), nefolosite; păstrate, nu șterse
├── docs/                      REGULI-STICLA.md (regulile sesiunilor 2A–2E), CHANGELOG-REDESIGN.md, CIFRE-SONDAJ.md, AUDIT-ETAPA-*.md, IDEI-*.md, capturi/
├── .impeccable/config.json    excepția „liquid glass” pentru detectorul Impeccable (vezi „Reguli de lucru permanente”)
├── .impeccable/design.json    DESIGN.md în format pentru uneltele Impeccable (se regenerează odată cu DESIGN.md)
└── jocuri/
    ├── bursa/index.html       (teste/grafic-forma.e2e.js: liniile graficelor se deosebesc prin formă, cu legendă)
    ├── familia/index.html     (teste/stari-forma.e2e.js: stările se deosebesc prin formă: produsul ales, varianta aleasă, pasul curent, cămara)
    └── labirintul/index.html  (teste/tentatie-focus.e2e.js: „Tentația 2 din 3” se citește la focus; teste/card-png.e2e.js: cardul descărcat, verificat pe PNG)
```
Fiecare joc își are CSS-ul și JS-ul în folderul lui. Ce e comun stă în `css/base.css`; culorile și razele jocurilor, în `css/tokens-jocuri.css`; fundalul cu lumini, în `css/fundal.css`; forma și stările componentelor comune (butoane, câmpuri, carduri, dialog, antet, bara de jos), în `css/componente.css`, încărcat înaintea CSS-ului jocului (jocul schimbă doar așezarea, nu redefinește componenta); sticla, în `css/sticla.css` și `js/sticla.js`; mișcarea comună, în `css/viu.css` și `js/viu.js`. Logica nouă din redesign 2 stă în module fără DOM, cu teste: `jocuri/bursa/banking-tentatii.js` și `banking-fantome.js`, `jocuri/familia/js/scop-familie.js`, `jocuri/labirintul/provocare.js`. Sumele scrise în fraze („Ai pus 120 de lei”) trec prin `Lei.leiText()` din `js/lei.js`, încărcat în Banking și Familia înaintea scripturilor jocului; cifrele singure (antetul, prețurile de pe raft și butoane, tabelele) rămân „120 lei”.

## Direcția de design (respect-o, nu o „îmbunătăți" spre ceva generic)

### Ideea
Pornim de la două lucruri:
1. **Logo-ul Equi5.** Între E și q are un fascicul de linii fine care curg una lângă alta. Ăsta e motivul vizual al site-ului. Îl refolosim, generat din cod, ca emblemă pentru fiecare joc.
2. **Liquid glass.** Din redesignul 2 (sesiunea 2A), jocurile sunt sticlă transparentă peste un fundal luminos, cu lumini moi. Culoarea e rară. De la bancnotele românești păstrăm doar senzația de gravură fină (liniile subțiri), nu culorile.

Stilul e dinamic, nu „liniștit”: fiecare gest primește răspuns, ecranele intră orchestrat, cifrele se mișcă (detaliile la „Mișcare”). Culoarea jocului NU mai ocupă suprafețe mari: e o tentă discretă în lumina din fundal și un singur accent pe ecran. Gestul care ne definește e **lățirea**: fontul Nunito Sans are axa de lățime (75–125%), așa că titlul fiecărui panou se lățește când panoul se extinde, iar în jocuri titlurile, mari și lățite, se lățesc când apar. În jocuri, formele sunt rotunjite (vezi „Forme”); pagina principală rămâne cu colțuri drepte.

### Culori (sistemul „liquid glass”, din sesiunea 2A)
Culorile pline vechi (Banking `#23466E`, Familia `#A8325E`, Labirint `#5B3F8C`, Hârtie `#E6ECE4`), accentele vechi (galbenul de pe 50 de lei, caisa de pe 200) și variabilele lor (`--bursa`, `--familia`, `--labirintul`, `--hartie`, `--culoare-joc`) nu mai apar în jocuri. Singura excepție: blocul temporar din `css/home.css`, pe care îl folosește pagina principală actuală până o înlocuim (Promptul 3).

**Paleta: 6 tente**, în `css/base.css`:
| Rol | Nume | Valoare |
|---|---|---|
| Fundalul luminos | Ceață | `oklch(0.972 0.006 250)` |
| Textul, logo-ul | Cerneală | `#1B2430` |
| Lumina și accentul din Banking | Albastru-ceață | `oklch(0.80 0.055 245)` |
| Lumina și accentul din The Breadwinner | Trandafir prăfuit | `oklch(0.80 0.055 12)` |
| Lumina și accentul din The Maze | Lavandă | `oklch(0.80 0.055 295)` |
| A doua lumină din fundal, comună | Lumina caldă | `oklch(0.92 0.045 80)` |

**Pe roluri**, în `css/tokens-jocuri.css`: fiecare joc folosește aceeași nuanță în toate rolurile, la luminozități diferite.
- `--joc-fundal` (ceața jocului), `--joc-suprafata` (baza sticlei), `--joc-nuanta`, `--joc-linie`, `--joc-text` (cerneală), `--joc-text-2`.
- `--joc-scena`: sticla nuanțată deschisă (antetul, BREAKING, blocurile mari). Pe ea textul e `--joc-pe-scena` (cerneală).
- `--joc-accent`: nuanța închisă, desaturată (L 0,44). Butonul principal, sumele care contează, iconițele, barele. Pe ea textul e `--joc-pe-accent` (deschis). **Cel mult un accent colorat pe ecran.**
- `--joc-urca` / `--joc-scade`: verde și roșu stinse, mereu cu semnul + / − sau cu un cuvânt; roșul stins e și tenta de avertisment (Zona de risc).
- `--joc-tenta`: tenta luminii din fundal.

Folosește doar variabilele `--joc-*` în jocuri, nu culori scrise direct (excepții: `js/viu.js` la confetti și `jocuri/labirintul/card.js`, care desenează pe canvas și au nevoie de hex; valorile lor sunt copiate din paletă, cu comentariu; plus `#fff` la cursorul-inel din `css/viu.css`, care merge cu `mix-blend-mode: difference` și deci se vede pe orice fundal). Pe prima pagină, `theme-color` din `index.html` e încă hârtia veche (`#E6ECE4`), ca restul blocului temporar, până la pagina nouă. Fiecare pereche text / fundal trece AA, și peste vârful luminilor din fundal: o lumină are cel mult 50% tentă, ca textul secundar să rămână peste 4,5:1 (calculele sunt în `REDESIGN-STARE.md`). Orice text nou se verifică cu `js/teste/contrast.js`, nu din ochi. Informația nu depinde doar de culoare: o stare are și formă, contur, etichetă sau semn. Nu amesteca în `oklch` două culori cu nuanțe diferite; folosește `color-mix(in srgb, …)`.

**Fundalul** (`css/fundal.css`): ceața jocului cu lumini moi (gradienți radiali în tenta jocului și în lumina caldă), pe două straturi fixe care plutesc foarte încet (44 și 56 s). Pe telefon luminile sunt pictate direct în fundalul paginii, statice (pentru fps). Cu „reduce motion”, fundalul stă pe loc.

### Componente (doar în jocuri, din sesiunea 2B)
O singură sursă pentru fiecare componentă: `css/componente.css` (forma, mărimile, stările hover / focus / apăsat / ales / dezactivat) și `css/sticla.css` (suprafața de sticlă). Nu copia regulile `.buton`, câmpurile sau antetul în CSS-ul unui joc; acolo se pun doar abaterile de așezare. Tot ce se atinge are **cel puțin 44 px**, inclusiv `.buton-mic` și „− număr +” (testul: `js/teste/tinte-44.e2e.js`). Starea „ales” (`aria-pressed`) e sticla nuanțată cu contur gros în accent. La liste lungi, un singur strat de sticlă pe container: în Familia, fiecare categorie de pe raft e un card de sticlă, iar rândurile dinăuntru sunt plate. Graficele (din 2C, în Banking) stau într-un singur strat de sticlă, iar seriile se deosebesc prin formă și legendă: plin / întrerupt / punctat, cerc gol, bară plină sau cu contur. Sumele singure de pe etichete, prețuri și butoane rămân „120 lei”; „de” apare doar în fraze, prin `js/lei.js`.

### Forme (doar în jocuri)
Toate elementele din jocuri au colțuri rotunjite, din 4 variabile din `tokens-jocuri.css`: `--raza-mica` (butoane mici, chip-uri, câmpuri), `--raza-mijlocie` (carduri, panouri, dialoguri), `--raza-mare` (blocuri mari, antet), `--raza-pilula` (butoane principale, etichete). The Maze are razele puțin mai mici. Ce atinge marginea ecranului (antetul, bara de jos, coșul fix pe telefon) se rotunjește doar pe colțurile libere; BREAKING, pe tot ecranul, rămâne drept.

### Fonturi
- **Nunito Sans** (variabil, greutate 200–1000, lățime 75–125): tot site-ul, titluri și text. Trei greutăți: **900** pentru titluri, **bold (700)** pentru texte importante, **light (300)** pentru restul; 400 doar local, unde 300 nu trece de contrast AA. În CSS folosește `var(--bold-titlu)`, `var(--bold)` și `var(--light)`, nu numere. Lățimea (`font-stretch`) e parte din design.
- Cifrele din Nunito Sans au toate aceeași lățime, deci sumele stau aliniate fără `tabular-nums`.
- Fontul e OFL (licența în `assets/fonts/NUNITO-SANS-OFL.txt`). Fișierele `.woff2` (latin și latin-ext, pentru ș, ț, ă, î, â) sunt în `assets/fonts/`, încărcate cu `@font-face` în `css/base.css`.

### Ce NU facem (astea fac un site să pară generat de AI)
Aspectul rămâne precis, ca gravura de pe bancnote: linii subțiri, doar culorile din paletă, fără umbre decorative. Mișcarea și sticla fac site-ul viu, nu decorul.
- Carduri identice cu umbră gri (în jocuri cardurile sunt rotunjite, dar plate: margine subțire, fără umbră).
- O bară colorată pe o singură latură a unui bloc („Ce înveți” e un bloc nuanțat, nu o bordură pe stânga).
- Etichete MAJUSCULE deasupra titlurilor, „01 / 02 / 03" (jocurile nu sunt o ordine).
- Săgeți „→" pe butoane, emoji ca iconițe.
- Fundal crem cu accent teracotă, fundal negru cu verde neon.
- Gradienți decorativi pe interfață. Gradienții sunt permiși **doar în fundalul din spatele sticlei** (luminile din `css/fundal.css`) și în luciul sticlei (`css/sticla.css`, mai jos). Umplerea de la hover e o singură culoare plină care alunecă, sub luciu.
- Panouri mari pline de culoare sau umpleri opace: interfața e sticlă deschisă.
- Un cuvânt colorat sau în italic în mijlocul unui titlu.
- Confetti în curcubeu: confetti doar în culorile jocului (accentul, tenta, cerneala, lumina caldă; lista `CULORI` din `js/viu.js`).
- Două librării care fac același lucru (de exemplu GSAP și Motion, sau AOS).

**Excepția sticlei** (`css/sticla.css`): luciul sticlei e un gradient radial care urmărește cursorul, iar muchia e o umbră interioară subțire. Sunt chiar efectul de sticlă, nu decor, deci sunt permise doar acolo. Umbră aruncată are doar antetul, foarte slabă. Regula de sticlă are specificitate 0 (`:where`), ca stilurile jocurilor să câștige mereu, iar nuanța ei vine din culoarea textului. Rezervele: fără `backdrop-filter`, sticla devine un fundal deschis 88% cu margine fină (umbră interioară de 1 px); cu `prefers-reduced-transparency`, aproape opacă (96%), fără blur. Fără `backdrop-filter` pe containerele de ecran și pe coșul fix de pe telefon (ar muta elementele fixe).

### Mișcare
Jocurile sunt vii: fiecare gest primește răspuns, ecranele intră orchestrat, cifrele se mișcă. Toată mișcarea din jocuri stă în `css/viu.css` și `js/viu.js`. Pagina principală (intro + panouri) își păstrează mișcarea ei din `home.css`, `intro.js` și `panels.js`.
- Librăriile vin de pe jsDelivr, cu versiunea fixată în adresă: GSAP (cu ScrollTrigger, SplitText, Flip, CustomEase), Lenis, canvas-confetti.
- Easing de bază: `cubic-bezier(0.77, 0, 0.175, 1)` (în GSAP: `equi`). Pentru intrări: `cubic-bezier(0.23, 1, 0.32, 1)` (în GSAP: `iesire`).
- Lățimea e gestul nostru: titlurile se lățesc (`font-stretch`) când apar.
- Momentele: cortina de intrare; intrarea ecranelor (titlul pe linii, cu mască, apoi cascadă scurtă, max. 12 elemente); BREAKING și Zona de risc cu ștergere și o bandă de gravură; cifrele din antet se rostogolesc, cu eticheta „+120”; finalurile numără de la 0; confetti o singură dată pe fiecare moment de reușită.
- Doar cu mouse: Lenis, cursorul-inel, efectul magnetic, parallax-ul fundalului, luminile care plutesc. Pe telefon, scroll nativ și fundal static.
- Sticla: luciul urmărește cursorul (pe Android, înclinarea telefonului); refracția (filtru SVG) e doar pe antet, doar în Chromium, doar cu mouse. Turtirea la apăsare folosește proprietatea `scale`, nu `transform`, ca să nu se bată cu GSAP.
- Pagina principală are ecranul de încărcare (`js/intro.js`): logo-ul se umple cu lichid după încărcarea reală, cel mult 3 s, o dată pe sesiune (`?intro` îl pornește mereu), cu plasă de siguranță în `<head>`.

Reguli pentru cod (vin din felul în care sunt scrise jocurile):
- Pe containerele de ecran (`main`, `.pas-*`, `#ecran-*`, `#rezultat`) animezi doar opacitatea; transform doar pe copiii lor (coșul fix din Familia s-ar muta).
- Clasele de stare stau pe `<html>`: Familia rescrie `body.className`.
- Textul din DOM al jocurilor rămâne cel scris de joc: SplitText doar pe titluri statice, cu `revert()` la final; cifrele care se mișcă sunt copii decorative `aria-hidden`, puse peste cele reale.
- Elementele decorative stau direct în `<body>`, cu `position: fixed`, `aria-hidden="true"` și `pointer-events: none`.
- Efectul magnetic folosește proprietatea `translate` (`--mx`, `--my`), ca să rămână liber `transform`-ul de la `:active`.
- Animezi doar transform, translate, opacity, clip-path și font-stretch. Ținta: peste 50 fps pe 390×844 cu CPU 4×.
- `prefers-reduced-motion: reduce`: fără cortină, Lenis, parallax, cascade sau confetti; doar fade scurt.
- Când `navigator.webdriver` e true (testele), animațiile sunt oprite; `?viu` în adresă le pornește, pentru capturi. Când mișcarea e pornită, `js/viu.js` pune clasa `viu-activ` pe `<html>`: animațiile făcute doar în CSS (de exemplu barele-fantomă din Banking) pornesc numai cu ea, ca testele să nu le prindă la jumătate.

## Cele 3 jocuri (rezumat; fiecare primește prompt separat)

**Banking.** Joc pe ture: 12 luni, o lună = o tură, doar lei. 6 tipuri de investiții care se deblochează pe rând, de la sigur spre riscant: Pușculiță și Depozit la start, apoi Titluri de stat, Acțiuni, Aur și Cripto. Cripto (Zbang Coin, monedă inventată) stă separat, în „Zona de risc”, cu riscul arătat în cifre înainte să intri. La început alegi un scop de economisire. De 3 ori vin surprize (cheltuieli) plătite din Pușculiță, ca rezervă. Știri pe trei niveluri (Știre, FLASH, BREAKING), cu firme inventate. Finalul arată scopul, cifrele tale și riscul fiecărui tip, fără să recomande ceva. Toate cifrele sunt inventate pentru joc. Știrile urmează un scenariu fix, același pentru toți jucătorii. Detaliile sunt în `jocuri/bursa/CONTINUT.md`.

**The Breadwinner.** Ești capul unei familii de 4 (mama, tata, doi copii; propunere: 8 și 15 ani). 11.700 de lei pe lună, 4 săptămâni: cumpărături, facturi, activitățile copiilor, cărți-surpriză. La final: cât ai pus deoparte. Prețurile vin de la noi, din facturi și cataloage reale.

**The Maze.** 8 răscruci cu câte 4 uși (întrebări grilă), fiecare ușă legată de unul din cele 8 profiluri (Exploratorul, Vânătorul de upgrade, Independentul, Constructorul, Investitorul, Generosul, Planificatorul, Spontanul). La ieșire primești profilul, îți alegi un scop de economisire și afli în câte săptămâni ajungi la el. Prototipul (verde cu coral) a fost restilizat; din sesiunea 2A e pe tenta lavandă a sistemului „liquid glass”, iar din 2E e în sticlă. Cele 8 culori ale profilurilor din `date.js` nu se mai folosesc pe ecran: profilul se recunoaște după literă și nume. Cardul descărcabil (`card.js`) desenează sticla în canvas (fundal cu lumini, panou semitransparent, muchie luminoasă).

## Date din formularul nostru (73 de răspunsuri valide)
Folosește doar astea dacă un text are nevoie de cifre. Le-a verificat echipa în CSV-ul final (18 decembrie 2026); nu le recalcula și nu citi CSV-ul.
- 30 din 73 (41%) pun bani deoparte regulat, pentru ceva anume.
- 23 din 73 (32%) au cumpărat ceva din reclame, de pe TikTok sau de la un influencer și au regretat.
- 41 din 73 (56%) au simțit măcar o dată presiunea de a cheltui ca să nu fie excluși.
- Obstacolul principal la economisire: cheltuieli neprevăzute 23 (32%), impulsivitate 19 (26%), lipsa unui obiectiv clar 17 (23%). Impulsivitate + lipsa obiectivului, împreună: 36 (49%).
- 25 din 73 (34%) nu știu cât au cheltuit luna trecută („Habar n-am”).
- 38 din 73 vor să afle cât costă viața de student în alt oraș.
- 30 din 73 vor să afle despre primul salariu, taxe și contractul de muncă. (Atenție: alt „30 din 73” decât cel cu banii puși deoparte.)
- 27 din 73 (37%) rămân fără bani înainte de următoarea sumă, măcar „uneori”.
- 67 din 73 (92%) decid singuri, în totalitate sau în mare parte, cum își cheltuiesc banii.

Cifrele din sondaj care nu sunt în lista de sus (de exemplu „64 (88%) primesc bani de la părinți”) stau în `docs/CIFRE-SONDAJ.md`, cu statusul „de verificat”. Nu le folosi în texte noi până nu le confirmă echipa.
