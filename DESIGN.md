---
name: Equi5 · trei jocuri despre bani
description: Sticlă deschisă peste o ceață luminoasă; cerneală pentru text, o singură tentă discretă pe joc.
colors:
  ceata: "oklch(0.972 0.006 250)"
  cerneala: "#1B2430"
  tenta-bursa: "oklch(0.80 0.055 245)"
  tenta-familia: "oklch(0.80 0.055 12)"
  tenta-labirint: "oklch(0.80 0.055 295)"
  tenta-calda: "oklch(0.92 0.045 80)"
  bursa-fundal: "oklch(0.968 0.008 245)"
  bursa-scena: "oklch(0.925 0.022 245)"
  bursa-accent: "oklch(0.44 0.085 245)"
  familia-fundal: "oklch(0.968 0.008 12)"
  familia-scena: "oklch(0.925 0.022 12)"
  familia-accent: "oklch(0.44 0.085 12)"
  labirint-fundal: "oklch(0.968 0.008 295)"
  labirint-scena: "oklch(0.925 0.022 295)"
  labirint-accent: "oklch(0.44 0.085 295)"
  text: "oklch(0.25 0.03 250)"
  urca: "oklch(0.43 0.08 160)"
  scade: "oklch(0.46 0.13 28)"
typography:
  display:
    fontFamily: "Nunito Sans, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 6.2vw, 4.25rem)"
    fontWeight: 900
    lineHeight: 0.95
    letterSpacing: "-0.025em"
    fontVariation: "'wdth' 125"
  headline:
    fontFamily: "Nunito Sans, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 5.5vw, 3rem)"
    fontWeight: 900
    lineHeight: 1.08
    letterSpacing: "-0.015em"
    fontVariation: "'wdth' 110"
  title:
    fontFamily: "Nunito Sans, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 900
    lineHeight: 1.1
    fontVariation: "'wdth' 112"
  body:
    fontFamily: "Nunito Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 300
    lineHeight: 1.5
  label:
    fontFamily: "Nunito Sans, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.5
    letterSpacing: "0.04em"
rounded:
  mica: "10px"
  mijlocie: "16px"
  mare: "26px"
  pilula: "999px"
components:
  buton-principal:
    backgroundColor: "{colors.bursa-accent}"
    textColor: "{colors.ceata}"
    rounded: "{rounded.pilula}"
    padding: "0.7em 1.45em"
    height: "48px"
  buton-principal-hover:
    backgroundColor: "{colors.text}"
    textColor: "{colors.ceata}"
  buton:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    rounded: "{rounded.pilula}"
    padding: "0.7em 1.45em"
    height: "48px"
  buton-ales:
    backgroundColor: "{colors.bursa-scena}"
    textColor: "{colors.text}"
    rounded: "{rounded.pilula}"
    padding: "0.7em 1.45em"
    height: "48px"
  buton-mic:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    rounded: "{rounded.mica}"
    padding: "0.4em 0.95em"
    height: "44px"
  camp:
    backgroundColor: "{colors.ceata}"
    textColor: "{colors.text}"
    rounded: "{rounded.mica}"
    padding: "0.5rem 0.85rem"
    height: "48px"
  card-sticla:
    backgroundColor: "{colors.ceata}"
    textColor: "{colors.text}"
    rounded: "{rounded.mijlocie}"
    padding: "1.1rem 1.25rem"
  antet:
    backgroundColor: "{colors.bursa-scena}"
    textColor: "{colors.text}"
    rounded: "{rounded.mare}"
---

# Design System: Equi5

<!-- Sesiunea 2A (18 decembrie 2026): scris după sistemul NOU („liquid glass”), din codul livrat.
     Exemplele din frontmatter folosesc Banking; Familia și Labirint au aceleași roluri, cu nuanța lor
     (vezi css/tokens-jocuri.css). Din sesiunea 3A, și pagina principală urmează sistemul (valorile ei: css/acasa.css).
     Împrospătat pe 18 decembrie 2026 (după redesignul 2), tot din cod: componentele noi (tentații, „Același an,
     jucat altfel”, „Pentru ce strângeți?”), luciul, straturile de blur, muchia antetului și punctele de rupere. -->

## Overview
**Creative North Star: „Sticlă peste ceață”**

Jocurile stau pe un fundal luminos, ca o dimineață cu ceață, în care plutesc încet câteva lumini moi. Tot ce atingi (antetul, cardurile, butoanele, dialogurile, coșul) e sticlă deschisă: lasă să se vadă, încețoșat, ce e dedesubt, are o muchie luminoasă sus și o reflexie care urmărește cursorul sau înclinarea telefonului. Textul e cerneală, deci se citește la fel de ușor ca pe hârtie.

Culoarea e rară. Fiecare joc are o singură tentă, discretă și desaturată: albastru-ceață (Banking), trandafir prăfuit (The Breadwinner), lavandă (The Maze). Foarte deschisă, tenta colorează luminile din fundal și sticla; închisă, e singurul accent de pe ecran (butonul principal, o sumă, o bară). Identitatea Equi5 rămâne în fasciculul de linii fine din logo, desenat în fundal, și în titlurile lățite din Nunito Sans.

Respingem: panourile mari pline de culoare (vechea direcție „Scenă”), umbrele decorative, gradienții pe interfață, neonul și fundalurile închise.

**Key Characteristics:**
- Fundal luminos cu lumini moi care plutesc foarte încet (static pe telefon și cu „reduce motion”).
- Toată interfața e sticlă deschisă, cu blur și saturare; fără umpleri opace.
- Cerneală pe sticlă, contrast AA verificat cu `js/teste/contrast.js` peste orice zonă a fundalului.
- O tentă pe joc; cel mult un accent colorat pe ecran.
- Titluri mari, 900, lățite (`font-stretch` până la 125%).

## Colors
Ceață și cerneală, plus o tentă discretă pe joc și o lumină caldă comună: 6 tente în total (`css/base.css`), puse pe roluri în `css/tokens-jocuri.css`.

### Primary
- **Accentul jocului** (`--joc-accent`, L 0,44, C 0,085, nuanța jocului): butonul principal, sumele care contează, iconițele, barele de progres. Text deschis pe el (`--joc-pe-accent`), peste 7:1.

### Secondary
- **Sticla nuanțată** (`--joc-scena`, L 0,925): antetul, BREAKING, blocul scopului, blocul „Câți pui în cont”. Text de cerneală pe ea.
- **Tenta luminii** (`--joc-tenta`, L 0,80, C 0,055): doar în fundal, cel mult 50% peste ceață.
- **Lumina caldă** (`--tenta-calda`, L 0,92): a doua lumină din fundal, comună tuturor jocurilor.

### Neutral
- **Ceața** (`--ceata` / `--joc-fundal`): fundalul paginii.
- **Suprafața** (`--joc-suprafata`, aproape albă): baza sticlei, folosită translucidă (68–80%).
- **Cerneala** (`--joc-text`) și **textul secundar** (`--joc-text-2`, L 0,45).
- **Urcă / scade** (`--joc-urca`, `--joc-scade`): verde și roșu stinse, mereu împreună cu semnul + / − sau un cuvânt.

### Named Rules
**Regula unui singur accent.** Pe un ecran, culoarea închisă a jocului apare pe un singur lucru important (butonul principal, o sumă sau un avertisment). Restul e cerneală pe sticlă.

**Regula luminii la 50%.** O lumină din fundal nu trece de 50% tentă peste ceață. La intensitatea asta, chiar și textul secundar pus direct pe fundal rămâne peste 4,5:1.

**Regula formei.** Nicio stare nu se citește doar din culoare: alesul are contur, săptămâna curentă are contur gros, creșterea are „+”, avertismentul are cuvântul lui. În The Breadwinner (testul `jocuri/familia/teste/stari-forma.e2e.js`): produsul ales de pe raft are contur, varianta aleasă dintr-o carte are contur gros (celelalte se estompează), pasul curent din antet e plin de cerneală și îngroșat, iar în cămară „ajunge” n-are chenar, „se termină” are chenar întrerupt și „gol” chenar plin de 2 px în roșul stins, fiecare cu cuvântul lui. În The Maze: ușile se deosebesc prin literă (A–D, aceeași și pe hartă) și prin poziție; ușa aleasă e plină, celelalte se estompează; în progresul din antet, răscrucea de acum e plină în accent și de două ori mai lată, cele făcute sunt pline de cerneală, cele care urmează doar contur; pe harta drumului, plăcuțele profilului tău sunt pline, restul au contur, toate cu litera ușii și a profilului. Cele 8 culori ale profilurilor nu se mai folosesc pe ecran.

**Regula graficelor.** Un grafic stă într-un singur strat de sticlă (cardul în care apare); graficul și barele dinăuntru nu au sticlă proprie. Seriile se deosebesc prin formă și etichetă: în graficele din Banking, linia care urcă e plină, cea care scade e întreruptă, startul e punctat, iar luna în care ai pus bani e un cerc gol; sub grafic e o legendă desenată cu aceleași forme. La bare, a ta e plină (în accent), celelalte sunt cu contur, fiecare cu numele scris.

## Typography
**Font:** Nunito Sans (variabil: greutate 200–1000, lățime 75–125%), local, în `assets/fonts/`. Un singur font pentru tot; ierarhia vine din greutate și lățime.

### Hierarchy
- **Display** (900, `clamp(2.25rem, 6.2vw, 4.25rem)`, 0,95, lățime 125%): titlul ecranului; se lățește când apare. În The Breadwinner, puțin mai mic (`clamp(2.25rem, 6vw, 4rem)`).
- **Headline** (900, `clamp(1.75rem, 5.5vw, 3rem)`, 1,08, lățime 110%): textul din BREAKING; titlul de pe final e o treaptă mai jos (`clamp(1.5rem, 3.6vw, 2.25rem)`, lățime 115%). Cifra mare a unui bloc (procentul spre scop) e tot 900, lățită la 120%.
- **Title** (900, 1,375rem, lățime 112%): titlurile de secțiune.
- **Body** (300, 1rem, 1,5): textul obișnuit; 400 doar local, unde 300 n-ar trece AA.
- **Important** (700): sume, etichete, butoane.
- **Label** (700, 0,75rem, spațiere 0,04em): etichetele-pastilă (Știre, FLASH, BREAKING).
- **Pe pagina principală** (sesiunea 3A), trei trepte proprii: textul din colțuri (0,8125rem, 400 / 700, cifre tabulare, ca ora să nu tremure), propoziția de sub titlu (`clamp(1.0625rem, 1.6vw, 1.25rem)`, 400) și numele jocului din card (900, `clamp(1.5rem, 2.4vw, 1.875rem)`, lățit 112%, 125% la hover / focus). Textul secundar de aici e la 400, nu 300.

## Layout
O coloană centrală (Banking până la 54rem), margini `--pad: clamp(1rem, 2.4vw, 2.5rem)`, iar ecranele încep cu `clamp(1.75rem, 4vw, 3rem)` spațiu sus. Textul lung stă sub 60ch, frazele mari sub 34–40rem. Antetul e lipit sus. Responsive de la 360 la 1920 px, fără scroll orizontal.

Punctele de rupere folosite în jocuri: 400 px (telefon mic), 480 / 500 px (telefon), 700 / 760 px (tabletă, două coloane), 960 px (Familia: coșul devine panou lateral, în loc de bara de jos). „Telefon” pentru sticlă și mișcare nu înseamnă o lățime, ci `pointer: coarse`: blur mai mic, lumini statice, fără Lenis și cursor.

## Elevation & Depth
Adâncimea vine din sticlă, nu din umbre: blur 16 px (10 px pe telefon, `pointer: coarse`) și saturare 165% (150%), din variabilele `--sticla-blur` și `--sticla-sat` din `css/sticla.css`. Muchia sticlei e o umbră interioară de 1 px, albă.

Straturile, de la cel mai încețoșat la cel mai clar: antetul (blur + 4 px; cu mouse, în Chromium, și refracția `#sticla-refractie`), cardurile și blocurile mari (blur-ul de bază), dialogul „Ieși din joc?” și BREAKING (14 px peste joc), caseta din BREAKING (10 px), butoanele secundare și totalul coșului (8 px). Ușile din The Maze, rândurile de pe raft, „− număr +” și câmpurile n-au blur propriu: stau deja pe un strat de sticlă.

**Luciul** e un gradient radial alb (`--sticla-luciu`) care urmărește cursorul (`--lx`, `--ly`, din `js/sticla.js`). Puterea lui, `--sticla-luciu-a`: 0,42 pe sticla deschisă, 0,12 pe butonul principal și pe butoanele la hover (ca textul deschis să rămână AA), 0,16–0,18 pe pastilele de pe pagina principală.

**Shadow Vocabulary:**
- `inset 0 1px 0 rgb(255 255 255 / 0.7)` (`--sticla-muchie`): muchia luminoasă de sus a sticlei, pe carduri și blocuri.
- `inset 0 -1px 0 rgb(255 255 255 / 0.6)`: muchia antetului și a căutării din Familia, jos (sus ating marginea ecranului).
- `inset 0 1px 0 rgb(255 255 255 / 0.4)`: muchia butonului principal.
- `inset 0 0 0 1.5px` accent: conturul gros al stării „ales” (nu e umbră, e forma stării).
- `0 10px 30px -24px` cerneală 40%: doar sub antet, foarte slabă.

**Regula fără umbre aruncate.** În afară de antet, nimic nu aruncă umbră.

**Sticla 3D (din sesiunea 3B, doar pe pagina principală).** Logo-ul Equi5 din intro e sticlă adevărată, în WebGL (Three.js, `MeshPhysicalMaterial`): transmission 1, ior 1,5, thickness 0,4, roughness 0,02, clearcoat 1, dispersion 2,5 pe calculator (0 pe telefon), o nuanță rece abia vizibilă unde sticla e groasă (`attenuationColor` #7a8fa8, distanța 0,8), ca literele să se vadă pe ceață. Literele sunt tuburi cu secțiune ovală (1,35× mai adânci decât late, raza 9,5 px față de 8 px în PNG) pe traseele măsurate din logo; punctul lui i e o mărgică. Fasciculul de linii fine stă în spatele sticlei, în cerneală amestecată 70% cu ceața, iar sticla îl îndoaie (refracția se vede în cercul lui q și în bara din mijloc a lui E). Reflexiile vin dintr-o cameră neutră (`RoomEnvironment`), fără lumini colorate. Fundalul scenei e aceeași ceață cu cele patru lumini ca pagina, desenată în canvas.

**Ecranele caruselului (din sesiunea 3C, doar pe pagina principală).** Sticlă desenată în shader (nu `MeshPhysicalMaterial`: șase ecrane cu clipuri ar costa prea mult pe telefon): clipul stă într-o ramă de sticlă de ~2,4% din înălțime, ceață nuanțată 35% cu tenta jocului, la 62% opacitate, cu muchia de sus luminoasă și o umbră fină pe marginea interioară. Un luciu moale alunecă peste ecran când se rotește. Ecranele din lateral se topesc 35% în ceață. Când caruselul se mișcă: ecranele se îndoaie (sus și jos devin arcuri, banda se înclină puțin), iar spre marginile ferestrei clipul se colorează discret (aberație cromatică: roșu și albastru despărțite cu cel mult ~0,9% din lățime) și se întinde puțin. În repaus, aberația e abia vizibilă. Culorile clipului sunt exact cele din joc (fără conversii de culoare în shader). În spatele fiecărui ecran, tenta jocului e o pată moale de lumină (30–60%), mai puternică la ecranul din față: lumină, nu umplere.

**Trecerea în joc (din sesiunea 3D, tot în shaderul ecranelor).** Click pe ecranul din față, Enter sau „Intră”: celelalte ecrane se îndepărtează și se estompează (0,6 s), textele de pe pagină se sting (0,3 s), ecranul din față se îndreaptă (curbura scade la 0, 0,5 s), apoi crește până umple fereastra (0,65 s, fără ramă și colțuri; clipul se taie „cover”, cu antetul jocului sus); cât se mișcă, aberația și o mică întindere apar pe toate marginile. Apoi, din mijloc, o formă lichidă (cerc cu marginea unduită) crește în **culoarea cortinei jocului** (`--joc-scena`), cu o muchie albă subțire și o bandă unde clipul de dedesubt se îndoaie ca printr-o lentilă (0,62 s). Total ~1,5 s; jocul începe chiar în culoarea asta (cortina din `css/viu.css`), care se ridică: trecerea e continuă, fără ecran alb. Un click sau o tastă în timpul ei sare în joc. **Revenirea** („Înapoi” din joc): cortina jocului coboară (0,22 s), pagina principală pornește în aceeași culoare, iar trecerea se derulează invers (~1 s), cu jocul din care vii în față. **Trecerea simplă** (fără carusel, fără GSAP sau pe un telefon care nu ține 45 de cadre pe secundă): cortina jocului apare peste pagină în 0,25 s, apoi jocul.

## Shapes
Colțuri rotunjite în jocuri: mică 10 px (butoane mici, câmpuri), mijlocie 16 px (carduri, dialoguri), mare 26 px (blocuri mari, antet), pilulă (butoane principale, etichete). The Maze: 6 / 10 / 16 px. Ce atinge marginea ecranului se rotunjește doar pe colțurile libere; BREAKING, pe tot ecranul, rămâne drept.

## Components
O singură sursă: `css/componente.css` (forma, mărimile, stările), încărcat înaintea CSS-ului fiecărui joc. Suprafața de sticlă vine separat, din `css/sticla.css`. Jocurile schimbă doar așezarea (lățimi, margini). Tot ce se atinge are cel puțin 44 px (testul `js/teste/tinte-44.e2e.js`).
- **Butonul principal** (`.buton.buton-plin`): pastilă plină în accent, text deschis, luciu slab (12%). La hover se umple cu cerneală, care alunecă de la stânga; la apăsare se strânge și se turtește ușor (`scale`). Cel mult unul pe ecran.
- **Butonul secundar** (`.buton`): pastilă de sticlă cu contur de cerneală. La hover se umple cu cerneală și textul devine deschis; luciul scade la 12%, ca textul să rămână AA. `.buton-linie` e varianta mai discretă (contur subțire în textul secundar). `.buton-mic` e pentru rânduri dese (Pune / Scoate): colț mic, tot 44 px.
- **Starea „ales”** (`aria-pressed="true"`): sticla nuanțată (`--joc-scena`) și un contur gros în accent, deci se recunoaște după contur, nu doar după culoare. Rămâne așa și dacă butonul devine dezactivat.
- **Dezactivat:** opacitate 50% și cursorul „interzis”; fără hover și fără apăsare.
- **„Înapoi”** (`.inapoi`): butonul secundar, puțin mai mic, în culoarea antetului. Logo-ul din antet (`.marca`) e link cu țintă de 44 px.
- **Câmpul de text:** 48 px, colț mic, sticlă deschisă fără blur (stă deja pe un card de sticlă), margine în textul secundar (peste 3:1). La hover și în câmp, marginea devine cerneală. Când e greșit: marginea în roșul stins, de 2,5 px, plus mesajul de eroare. Fontul are cel puțin 16 px (pe iPhone, altfel pagina se mărește). Căutarea din Familia e același câmp, ca pastilă.
- **Cardul de sticlă** (știri, tipuri de investiții, cărți, tentații, „Cum se joacă” din Banking, tabelul, cartea de start din Familia): colț mijlociu, margine fină, fără umbră; suprafață 68% + blur, cu muchie albă. Nu se pune card în card. La liste lungi, un singur strat de sticlă pe container.
- **Antetul:** sticlă nuanțată 78%, rotunjită jos, cu muchia luminoasă jos; lipită sus în Banking și Familia, pe loc în The Maze. Are „Înapoi”, logo-ul în cerneală, numele jocului și sumele (eticheta mică deasupra, cifra îngroșată). Doar antetul are umbră aruncată, foarte slabă.
- **Bara de jos** (Familia: bara Listei și bara coșului pe telefon): sticlă, lipită jos, rotunjită doar sus, fără umbră.
- **Dialogul „Ieși din joc?”:** sticlă 80%, colț mijlociu; dedesubt, jocul se încețoșează. Butonul principal „Ieși”, iar „Rămân” e secundar și primește focusul.
- **Focus:** contur de cerneală de 2 px, la 3 px de element (la 2 px pe câmpuri și în dialog).
- **Lista (`<select>`):** câmpul comun, cu săgeata nativă a browserului (ca să se vadă că e o listă).
- **Raftul din Familia** (Lista, magazinul, casa): fiecare categorie e un card de sticlă (70% + blur, colț mijlociu), cu rândurile de produs plate înăuntru; „− număr +” e translucid, fără blur. Căutarea, lipită sub antet, e sticlă deschisă rotunjită jos. Categoriile din afara ecranului nu se desenează (`content-visibility`), deci pe ecran sunt cel mult 2–3 straturi de blur.
- **Coșul din Familia:** pe calculator, un singur panou de sticlă (72% + blur); pe telefon, sticla stă pe bara de jos și pe foaia care urcă (84%, mai deasă, pentru că acoperă raftul). Totalul de jos e o placă deasă (90%) cu blur mic, ca rândurile care trec pe sub ea să nu se citească prin ea.
- **Blocurile mari din Familia** („Câți pui în cont?”, pușculița de pe final): sticlă nuanțată 78%, ca antetul. Pe final, măsurătorile, scopul și bonul sunt carduri de sticlă.
- **The Maze:** cartea cu întrebarea și cardul cu scopul sunt sticlă (74% + blur), cu rama dublă fină (două linii înăuntru, ca marginea unei bancnote). Ușile sunt translucide (70%), fără blur propriu: stau în carte. Scopurile sunt carduri de sticlă; cel ales are starea „ales” comună. Medalia de pe rezultat e în accent; numele profilului, în cerneală.
- **Cardul descărcabil (The Maze, `card.js`, PNG 1080×1920):** în canvas nu există `backdrop-filter`, deci „sticla” e desenată: fundal de ceață cu lumini difuze (lavanda și lumina caldă, cel mult 50%), un panou alb 50% rotunjit, luciu în colțul de sus, muchie albă mai puternică sus, contur fin și rama dublă în lavanda închisă. Text: cerneală 11:1, lavanda închisă 5,7:1 pe cel mai închis pixel al panoului (testul `card-png.e2e.js`).
- **Tentația lunii (Banking, `banking-tentatii.js`):** o carte în lista de știri, cu contur de cerneală de 1,5 px și eticheta plină de cerneală (e o decizie, nu o știre), apoi două butoane secundare. După alegere, rezultatul apare îngroșat sub ele.
- **„Același an, jucat altfel” (Banking, `banking-fantome.js`):** un singur card de sticlă cu câte un rând pe jucător: numele și suma, dedesubt o pistă de 16 px. Barele celorlalți sunt „goale” (contur de 1,5 px în textul secundar, umplere de cerneală 12%), bara ta e plină în accent, cu „Tu” scris lângă. O linie subțire de cerneală pe pistă marchează scopul. Barele cresc cu `scaleX` doar când mișcarea e pornită (`html.viu-activ`).
- **„Pentru ce strângeți?” (Familia, `scop-familie.js`):** scopurile sunt butoane secundare mari (52 px, colț mijlociu, text la stânga, prețul îngroșat la dreapta), pe două coloane când e loc; cel ales are starea „ales” comună.
- **Săptămâna tentațiilor (The Maze, `provocare.js`):** cardul comun, cu chenar în accent, ca o carte de gravură. „Tentația 2 din 3” stă în titlu (se aude la focus), dar arată ca un rând mic, îngroșat, deasupra. Prețul e îngroșat în fraza light. Rezultatul e un titlu 900 în accent.
- **Semnele săptămânilor (Familia):** pastile de 40×12 px: făcută = plină în accent, acum = deschisă cu contur gros de cerneală, de făcut = doar contur.
- **Blocurile mari din Banking** (bara spre scop, scopul de pe final): sticlă nuanțată 78%, ca antetul; procentul spre scop e cifra mare a blocului. BREAKING și Zona de risc acoperă ecranul cu sticlă nuanțată 84%, prin care luna se vede încețoșată.

- **Pagina principală (Promptul 3; în sesiunea 3A, scheletul):** aceeași ceață, dar cu toate cele trei tente plus lumina caldă, fiecare cel mult 50% (`css/fundal.css`, static). Sus, colțurile cu text mic (logo-ul în cerneală, „Banometru”, „Echipa Equi5, Pitești”, ora României), jos creditul. Titlul paginii e Display (900, lățit 125%). Cele 3 jocuri sunt o listă reală (`<ul>`), fiecare un card de sticlă (62% + blur, colț mare, muchie albă) cu un „poster” (până la capturile din 3C: fasciculul de linii al jocului în accentul lui, peste lumina tentei), numele, o propoziție și „Intră” (butonul secundar al jocurilor, pastilă cu contur de cerneală; tot cardul e clicabil, cu un singur link). La hover sau focus, numele jocului se lățește la 125% și „Intră” se umple cu cerneală. Valorile paginii sunt în `css/acasa.css` (`--acasa-*`), copiate din paletă. Din 3B, la intrare: cât se descarcă Three.js, logo-ul static în cerneală stă în mijlocul ceții (ecranul nu e gol nicio clipă); apoi logo-ul Equi5 din sticlă 3D apare rotindu-se peste ceață (1,3 s), liniile fine curg de la E spre q, logo-ul se leagănă ușor cât se încarcă pagina, apoi zboară în colțul de sus și se topește în logo-ul de cerneală; titlul se lățește de la 75% la 125%, cardurile urcă în cascadă (0,08 s între ele). Cel mult 4 s (1,8 s la a doua vizită din sesiune); click, tastă sau scroll îl sar. Fără WebGL, cu „reduce motion” sau „reduce transparency”, sau deschisă din fișier (dublu-click), pagina apare direct, cu logo-ul static în colț. Din 3C, deasupra listei vine caruselul; lista rămâne pentru tastatură, cititoare de ecran și ca fallback.

- **Caruselul (pagina principală, din sesiunea 3C, `js/carusel.js`):** 6 ecrane curbate pe un cilindru, camera în mijloc (fiecare joc de două ori, ca cercul să nu fie gol); ecranul din față ocupă ~56% din înălțime pe calculator, ~84% din lățime pe telefon, puțin deasupra mijlocului. Pagina nu derulează: roata, tragerea, săgețile și lista învârt caruselul, cu inerție și „snap” pe un ecran. Jos în stânga, **panoul** (refăcut în 3D, după feedback-ul echipei): un singur strat de sticlă, discret (80% + blur mare, +12 px, ca textul să treacă AA peste orice clip; colț mare, muchie albă fină), mai aerisit (1,5rem sus, titlul Title 1,375rem cu propoziția la 0,5rem sub el, 0,8125rem, doar pe calculator). **Lista numerotată**: „01 Banking”, „02 The Breadwinner”, „03 The Maze”, fără cutii: numerele mici (0,8125rem, 400, cifre tabulare), numele 1rem. Rândurile care nu sunt în față sunt estompate (textul secundar, 400). **Jocul curent** se vede prin greutate (numele 900 și numărul 700, în cerneală), prin propoziția și „Intră” de sub el și printr-un **indicator**: o linie de cerneală de 2 px, cât rândul cu numele, care alunecă pe o șină de 1 px (linia paginii) din stânga numerelor (forma, nu doar culoarea). Când se schimbă jocul, rândul se deschide lin (0,5 s) și propoziția apare cu o estompare și o deplasare de 6 px; culoarea numelor trece în 0,3 s (greutatea se schimbă pe loc: o tranziție pe greutate costa ~15 fps pe telefon). **„Intră →”** e mic (0,875rem, 700, 44 px înălțime), o pastilă de sticlă albă (55%) cu contur fin de cerneală (22%) și o săgeată desenată (SVG, 1,6 px); la hover și focus sticla se nuanțează cu tenta jocului, conturul devine cerneală plină, iar săgeata alunecă 0,2em. Celelalte rânduri: cel puțin 44 px, cu focusul (3 px) pe tot rândul. Pe telefon panoul ocupă toată lățimea, propoziția de sub titlu și creditul de jos pleacă. Sub ecran, indiciul „Trage, folosește roata sau săgețile” (0,8125rem, textul secundar); pe ecran tactil, „Trage cu degetul sau atinge un joc din listă”.
- **Focusul pe „Intră”** (pagina principală, din 3C): 3 px în loc de 2 (decis de echipă), ca să se vadă și peste sticla nuanțată.

## Do's and Don'ts
### Do:
- **Do** folosește doar variabilele `--joc-*` în jocuri; culorile noi intră întâi în `css/base.css` sau `css/tokens-jocuri.css`.
- **Do** verifică orice text nou cu `js/teste/contrast.js`, și deasupra luminilor din fundal.
- **Do** păstrează rezervele: fără `backdrop-filter`, sticla devine 88% deschisă cu margine fină; cu „reduce transparency”, 96%; cu „reduce motion”, fundalul stă pe loc.
- **Do** amestecă culori cu `color-mix(in srgb, …)`.

### Don't:
- **Don't** folosi culorile vechi (#23466E, #A8325E, #5B3F8C, #E6ECE4) sau variabilele `--bursa`, `--familia`, `--labirintul`, `--hartie` în jocuri.
- **Don't** pune panouri mari pline de culoare; „scena” e sticlă deschisă.
- **Don't** pune `backdrop-filter` pe containerele de ecran sau pe coșul fix de pe telefon (ar muta elementele fixe).
- **Don't** pune gradienți pe interfață; singurele gradienți sunt luminile din fundal (`css/fundal.css`) și luciul sticlei (`css/sticla.css`).
- **Don't** arăta o stare doar prin culoare.
