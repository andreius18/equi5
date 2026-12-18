# Jurnalul redesignului

O intrare scurtă la sfârșitul fiecărei etape: data, ce s-a schimbat, ce teste au rulat. Detaliile și deciziile sunt în `REDESIGN-STARE.md`. Cele mai noi intrări sunt sus.

Datele exacte ale etapelor 1–3 nu au fost notate atunci. Pentru ele scrie doar luna, după `REDESIGN-STARE.md`.

---

## 18 decembrie 2026: sesiunea 3D, meniul, trecerea în joc și revenirea
**Ce s-a schimbat**
- **Meniul de jos** (`index.html`, `css/acasa.css`, `css/sticla.css`, `js/carusel.js`): fără cutia din jurul jocului curent; un singur strat de sticlă discret (80% + blur); numere mici cu cifre tabulare; rândurile din spate estompate; jocul curent prin greutate și o linie care alunecă; propoziția apare cu estompare; „Intră →” mic, din sticlă albă, cu săgeată SVG. Capturi înainte / după: `docs/capturi/3d/`.
- **Trecerea în joc** (`js/carusel.js`, GSAP 3.15.1): ecranul din față se îndreaptă, umple pagina, o formă lichidă în culoarea cortinei jocului îl acoperă, jocul începe cu aceeași cortină (~1,6 s; click sau tastă o sar). Fără carusel: estompare de 0,25 s (`js/acasa.js`, `.carusel-voal`).
- **Revenirea** (`js/inapoi.js`, `js/intro-plan.js` modul „revenire”, `<head>` din `index.html`, `css/viu.css` `viu-iese`): „Înapoi” coboară cortina, pagina principală pornește fără intro, cu jocul din care vii în față, și face trecerea inversă.
- **Clipurile:** cauza sacadării găsită (doar ~4–8 cadre reale pe secundă, animațiile jocului oprite la înregistrare); textura din carusel se actualizează la fiecare cadru nou; `unelte/clipuri.js` rescris (30 de cadre egale pe secundă, bucla cu trecere, „Înapoi” ascuns); **clipurile reînregistrate: 4,16 MB** (cadre la 33 ms, saltul la buclă 2–7, mp4 și webm de aceeași durată).
- **Intro-ul scurt pe telefon lent:** caruselul compilează după ce pornește intro-ul; zborul scurt 0,55 s (era 0,7 s).
- Banking: „… doar pe dispozitivul tău” (doar textul).
- **Din testul „elevului”:** tap pe un rând din listă pe telefon (nu mergea), propoziția care urca peste titlu la Tab, focusul pe „Intră” după „Înapoi” cu tastatura (\`equi5-revenire-focus\`), indiciul pentru deget pe telefon; „Înapoi” ascuns în clipurile viitoare.

**Teste:** `node --test` 254 / 254. Toate cele 10 e2e trec (`acasa-carusel.e2e.js`: 26 de verificări; `inapoi-ecran.e2e.js` verifică și revenirea). Fps pe telefon (390×844, CPU 4×): 60,2 în rotire, 60,0 în trecere. Prima afișare utilă pe rețea lentă, telefon: cel mai mare element la 2,2–2,4 s. chrome-devtools la 1440×900 și 360×800 („reduce motion”): fără erori. Detectorul Impeccable: nicio problemă nouă.

---

## 18 decembrie 2026: sesiunea 3C, caruselul cu cele 3 jocuri și clipurile
**Ce s-a schimbat**
- **Clipurile** (`assets/clipuri/`): Banking, The Breadwinner, The Maze, câte ~7 s, 600×480, fără sunet; webm (VP9) + mp4 (H.264) + poster jpg; **2,02 MB în total**. Făcute cu `unelte/clipuri.js` (Playwright joacă jocul, Chrome-ul instalat recodează; ffmpeg nu e instalat).
- **Caruselul** (`js/carusel.js`, modul ES, Three.js 0.187.0): 6 ecrane curbate din sticlă pe un cilindru (fiecare joc de două ori), clipul jocului pe fiecare, doar cel din față merge; tenta jocului ca lumină în spate; îndoire și aberație cromatică discretă pe margini când se mișcă. Roata, tragerea, swipe-ul, săgețile, lista; click pe ecranul din față sau Enter deschid jocul. Se oprește când tab-ul e ascuns; pixelRatio cel mult 1,5 pe telefon.
- **Socotelile** (`js/carusel-plan.js`): jocul din față, inerția și „snap”-ul (în loc de Lenis), roata, aruncarea, cadrul camerei.
- Reparat: pe rețea lentă, când intro-ul renunța singur, ecranul era ~67 ms aproape gol; acum logo-ul din mijloc se stinge cât apare pagina (`css/acasa.css`, „intro-rapid”).
- `index.html`: `.carusel-scena`, numerele „01–03” din listă, posterele din clipuri (în locul fasciculului de linii; `emblems.js` nu mai e pe pagina principală), indiciul, anunțul pentru cititoare de ecran. `css/acasa.css`: secțiunea „Carusel”; focusul pe „Intră” de 3 px. `css/sticla.css`: panoul de jos și rândul curent.

**Teste:** `node --test` 249 / 249 (8 noi: `carusel-plan.test.js`). Toate cele 10 e2e trec; nou: `js/teste/acasa-carusel.e2e.js` (17 verificări). Fps pe telefon (390×844, CPU 4×, în rotire): 60,3. chrome-devtools la 1440×900, 390×844 (CPU 4×) și 360×800 (reduce motion, fără WebGL): fără erori, fără scroll orizontal. Detectorul Impeccable: nicio problemă nouă. Capturi și clip: `docs/capturi/3c/`.

---

## 18 decembrie 2026: deciziile echipei pentru 3C și 3D
- 3C: lista de la carusel e „01 Banking, 02 The Breadwinner, 03 The Maze” (excepție nouă în `CLAUDE.md`, „Ce NU facem”); pe pagină nu scrie durata jocurilor; focusul de pe „Intră” devine mai gros.
- 3D: în Banking, „doar pe telefonul tău” devine „doar pe dispozitivul tău” (doar textul).

Doar documentația (`CLAUDE.md`, `REDESIGN-STARE.md`); codul se schimbă în sesiunile respective. Teste: nu era nimic de rulat.

---

## 18 decembrie 2026: reparație după 3B, „intro-ul nu apare, ecranul e gol”
**Cauza:** deschisă cu dublu-click (`file://`), browserul blochează modulul intro-ului, iar pagina rămânea ascunsă 2,3 s. Pe linkul GitHub e încă pagina veche (3A și 3B nu sunt comise). Euristica „fără placă video” nu exclude Intel / AMD integrate (nu era cauza).
**Ce s-a schimbat**
- `js/intro-plan.js`: `motiv()` (de ce nu e intro), `testeazaWebGL()`; `file://` = fără intro. `index.html`: `data-intro="fara"` + `data-intro-motiv`; GSAP, CustomEase și RoomEnvironment preîncărcate în paralel.
- `css/acasa.css`: ecranul de încărcare arată logo-ul static în mijloc, până pornește sticla 3D.
- `js/intro-sticla.js`: repere de timp (`data-intro-modul` / `-librarii` / `-compilat`); GSAP și CustomEase descărcate deodată.

**Teste:** `node --test` 241 / 241 (+2). `acasa-intro.e2e.js`: 13 verificări (logo-ul din antet vizibil imediat fără intro, ecranul niciodată gol, `file://`). Toate cele 9 e2e trec.

---

## 18 decembrie 2026: sesiunea 3B, logo-ul Equi5 din sticlă 3D și intro-ul
**Ce s-a schimbat**
- **Logo-ul 3D** (`js/logo-traseu.js`): literele măsurate pixel cu pixel din `equi5-logo-cerneala.png` (linii de 16 px) și refăcute din linii, arce și colțuri; tuburi de sticlă cu secțiune ovală, punctul lui i ca mărgică, fasciculul de linii fine în spatele sticlei. Ales în locul textului din Nunito Sans: logo-ul nu e scris cu Nunito Sans.
- **Intro-ul** (`js/intro-sticla.js`, modul ES): Three.js 0.187.0 (`MeshPhysicalMaterial` cu transmission, ior, thickness, dispersion pe calculator) + GSAP 3.15.1 (aceleași fișiere ca jocurile). Logo-ul apare rotindu-se, stă cât se încarcă pagina, zboară în colț; pagina intră (titlul se lățește, cardurile în cascadă). Cel mult 4 s; 1,8 s la a doua vizită din sesiune; click / tastă / scroll îl sar; pe rețea lentă pagina apare fără el, sub 2,5 s.
- **Alegerea intro-ului** (`js/intro-plan.js`, în `<head>`): fără intro fără WebGL (sau WebGL pe procesor), cu „reduce motion”, cu „reduce transparency” și în teste (fără `?viu`).
- `index.html`: harta de import (Three.js minificat, cu `three.core.js` trimis spre `three.core.min.js`), planul intro-ului în `<head>`, modulul la final. `css/acasa.css`: secțiunea „Intro”.
- Telefon: pixelRatio cel mult 1,5, refracția la jumătate de rezoluție, fără dispersie, tuburi cu mai puține fețe.
- După testul „elev care intră prima oară” (8/10): liniile fine se topesc în ceață când logo-ul se micșorează (făceau o pată gri în colț), iar pagina începe să intre încă din zbor (nu mai rămâne o secundă goală).

**Teste:** `node --test` 239 / 239 (13 noi: `intro-plan.test.js`, `logo-traseu.test.js`). Toate cele 9 e2e trec; nou: `js/teste/acasa-intro.e2e.js` (12 verificări). chrome-devtools la 1440×900, 390×844 și 360×800 (CPU 4×): fără erori, fără scroll orizontal, fără cadre sărite în animație; reduce motion, fără WebGL și Slow 4G verificate. Detectorul Impeccable: nicio semnalare nouă. Capturi și clip: `docs/capturi/3b/`.

---

## 18 decembrie 2026: sesiunea 3A, prima pagină nouă: referința, arhiva, scheletul
**Ce s-a schimbat**
- `docs/PROMPT-3.md`: promptul 3, copiat cuvânt cu cuvânt, plus împărțirea pe sesiuni (3A–3D).
- `docs/PRIMA-PAGINA-REFERINTA.md`: ce am învățat din josesentis.com (mecanismul, nu codul sau imaginile).
- **Pagina veche arhivată** în `_arhiva-prima-pagina/` (`index.html`, `home.css`, `intro.js`, `panels.js`, cu `CITESTE.md`). Grep: nimic din site nu le mai cere. `emblems.js` a rămas (îl folosesc jocurile).
- **Scheletul nou** (`index.html`, `css/acasa.css`, `js/acasa.js`): colțurile cu text mic și ora României, titlul, lista reală cu cele 3 jocuri (carduri de sticlă cu poster din linii, propoziție, „Intră”). Merge fără JavaScript, fără WebGL și cu „reduce motion / transparency”.
- `css/fundal.css`: luminile paginii principale (toate trei tentele + lumina caldă, statice). `css/sticla.css` și `js/sticla.js`: sticla veche de pe panouri (`body.acasa .buton / .credit`) scoasă, cea nouă (`.joc`, `.buton-intra`) adăugată, cu rezervele ei. Culorile vechi nu mai sunt nicăieri pe site.
- „Înapoi” din jocuri duce (neschimbat) la `../../index.html`, deci acum la scheletul nou.

**Teste:** `node --test` 226 / 226. Toate cele 7 e2e trec. Nou: `js/teste/acasa-schelet.e2e.js` (la 1440, 390 și 360: lista, numele accesibile, Tab + Enter, „Înapoi” din joc, 44 px, contrast AA, fără scroll orizontal, fără erori sau 404; plus fără JS, reduce motion, reduce transparency, fără backdrop-filter): trece. chrome-devtools la 1440×900 și 360×800: fără erori, fără scroll orizontal. Detectorul Impeccable: 0 probleme. Capturi: `docs/capturi/3a/`.

---

## 18 decembrie 2026: DESIGN.md împrospătat din cod (/impeccable document)
**Ce s-a schimbat** (doar documentație, codul nu s-a atins)
- `DESIGN.md`: componentele din redesignul 2 (tentația lunii, „Același an, jucat altfel”, „Pentru ce strângeți?”, Săptămâna tentațiilor, semnele săptămânilor), sticla de pe pagina principală, luciul și straturile de blur, muchia antetului (e jos, nu sus), nivelul tipografic „Headline”, punctele de rupere.
- `.impeccable/design.json`: regenerat (umbre, sticlă, mișcare, puncte de rupere, 2 componente noi, „Regula graficelor” adăugată în narativ).

**Teste:** `impeccable design-lookup` citește tokenii noi; JSON-ul se parsează.

---

## 18 decembrie 2026: sesiunea 2E, The Maze în sticlă + verificarea finală a Promptului 2
**Ce s-a schimbat**
- **Ușile:** translucide, fără blur propriu (stau în cartea de sticlă). Se deosebesc prin literă (A–D, și pe hartă) și poziție; cea aleasă e plină, celelalte estompate.
- **Progresul din antet:** răscrucea de acum e plină și de două ori mai lată (înainte se deosebea de cele făcute doar prin culoare).
- **Cele 8 culori saturate ale profilurilor** nu se mai văd: harta drumului are plăcuțele profilului tău pline, restul cu contur; medalia e în accent, numele în cerneală; scopul ales are starea „ales” comună.
- **Cardul descărcabil (`card.js`):** sticlă desenată în canvas (fundal cu lumini, panou 50%, luciu, muchie luminoasă, rama dublă). **Reparat:** logo-ul lipsea din PNG (`r[4]` în loc de `r[3]`).
- `css/sticla.css`: `.usa` a ieșit din sticla cu blur; scopul bifat pe sticla nuanțată. `CLAUDE.md`: excepțiile `#fff` (cursorul-inel) și `theme-color` de pe prima pagină.

**Teste:**
- `node --test`: 226 / 226. Toate cele 7 e2e trec.
- Nou: `jocuri/labirintul/teste/card-png.e2e.js` verifică PNG-ul descărcat. A picat întâi (fără logo), acum trece: cerneală 11,2:1, accent 5,7:1 pe panou.
- The Maze la 1440, 390 și 360, cu „reduce motion”, „reduce transparency”, fără `backdrop-filter` și cu mișcarea pornită: contrast AA, fără scroll orizontal, fără erori (semnalările rămase sunt false, vezi `REDESIGN-STARE.md`).
- Fps pe telefon (390×844, CPU 4×): ușa aleasă 58–60, scroll pe rezultat 60. N-am scos sticlă.
- **Verificarea finală (sub-agent separat):** culori vechi doar pe prima pagină (excepția), contrast AA, informație care nu depinde doar de culoare, logica neatinsă, prima pagină nestricată. Toate trec.
- Detectorul Impeccable: 0 probleme. Capturi: `docs/capturi/2e/`.

## 18 decembrie 2026: sesiunea 2D, The Breadwinner în sticlă
**Ce s-a schimbat**
- **Raftul** (Lista, magazinul, casa): fiecare categorie e un singur card de sticlă, cu rândurile plate înăuntru. Căutarea, lipită sub antet, e sticlă deschisă (înainte: o bandă opacă). „− număr +” e translucid, cu margine în textul secundar.
- **Coșul:** pe calculator, un panou de sticlă; pe telefon, foaia e sticlă mai deasă (84%). Totalul de jos e o placă deasă cu blur mic. Înainte, rândurile care treceau pe sub total se citeau prin el.
- **Stările, prin formă:** produsul ales are contur; varianta aleasă din cărți are contur gros; pasul curent din antet e plin de cerneală (înainte, plin de accent: al doilea accent pe ecran); cămara: „ajunge” fără chenar, „se termină” chenar întrerupt, „gol” chenar plin de 2 px în roșul stins.
- **Sticlă nuanțată** pe „Câți pui în cont?” și pe pușculiță (înainte: opace). Pe final, măsurătorile, scopul și bonul sunt carduri de sticlă. Mesajul lui Matei e card de sticlă. Variantele din cărți și comutatorul coșului: translucide, fără blur propriu.
- Reparat: pe final, la 390 px, „5.754 lei” se rupea pe două rânduri în bon.
- `css/sticla.css`: secțiunea „The Breadwinner”, cu rezervele ei; `.cos-jos` a ieșit din lista sticlei comune (are regula lui).

**Teste:**
- `node --test`: 226 / 226. Toate cele 5 e2e vechi trec (`tinte-44`: 5.260 de ținte pe 92 de ecrane).
- Nou: `jocuri/familia/teste/stari-forma.e2e.js` (28 de verificări la 1440 și 390). L-am scris după schimbare, nu înainte; am verificat că pică dacă scot contururile (`STRICA=1`).
- Tot jocul (lista, magazinul, coșul, casa, plata, cele 4 săptămâni, finalul, „Ieși din joc?”) la 1440, 390 și 360: 56 de ecrane, contrast AA (`contrast.js`), fără scroll orizontal, fără erori. La fel cu „reduce motion”, „reduce transparency”, fără `backdrop-filter` și cu mișcarea pornită (semnalările rămase sunt false, vezi `REDESIGN-STARE.md`).
- Fps pe telefon (390×844, CPU 4×, 3 probe): raftul 60, lista 58,7–60, luna 60, foaia coșului plină 60. Fără blur pe categorii: tot 60. N-am scos sticlă.
- Detectorul Impeccable: 0 probleme (pe fișiere și pe pagina servită). Grep culori vechi: 0. Capturi: `docs/capturi/2d/`.

## 18 decembrie 2026: sesiunea 2C, Banking în sticlă
**Ce s-a schimbat**
- **Un singur accent pe ecran:** Totalul din antet și butonul principal (pe final, bara ta). Iconițele, etichetele știrilor și ale tentației, bara spre scop și cercurile de pe grafic sunt acum în cerneală. Cercurile iconițelor au aceeași nuanță (înainte: 6 culori, informație doar prin culoare).
- **Graficele:** fără cutie proprie (un singur strat de sticlă, cardul tipului); linie plină când urcă, întreruptă când scade, start punctat, cerc gol pentru luna în care ai pus bani; legendă desenată sub grafic (`legendaGrafic()` în `banking-ui.js`). Reparat: linia care scade rămânea plină după animație. Lista lunilor are 48 px (era 40).
- **Sticlă nuanțată** pe bara spre scop (procentul e cifra mare), pe scopul de pe final și pe BREAKING / Zona de risc (pe tot ecranul, cu blur). „Același an, jucat altfel” e un singur card de sticlă: bara ta plină, fantomele cu contur.
- **Știrile:** FLASH și BREAKING se deosebesc prin contur și etichetă, nu prin culoare.
- **The Maze, P3 din audit:** „Tentația 2 din 3” e în titlul care primește focusul, deci se aude în cititorul de ecran.
- `css/componente.css`: `<select>` își păstrează săgeata nativă. `css/sticla.css`: secțiunea „Banking”, cu rezervele ei.

**Teste:**
- `node --test`: 226 / 226.
- Noi: `jocuri/bursa/teste/grafic-forma.e2e.js` și `jocuri/labirintul/teste/tentatie-focus.e2e.js` (amândouă au picat întâi, acum trec). `tinte-44.e2e.js` deschide și graficul și firmele (a picat pe lista de 40 px, acum trece: 5.236 de ținte). Toate cele 5 e2e trec.
- Tot Banking-ul, de la întrebare la final, la 1440, 390 și 360: contrast AA, focus, fără scroll orizontal, fără erori; la fel cu „reduce transparency”, fără `backdrop-filter` și cu mișcarea pornită (doar confetti, fals).
- Fps pe telefon (390×844, CPU 4×): 58,6–60,4 cu și fără sticla nouă, inclusiv când apare BREAKING. N-am scos sticlă.
- Detectorul Impeccable: 0 probleme. Grep culori vechi: 0. Capturi: `docs/capturi/2c/`.

## 18 decembrie 2026: sesiunea 2B, componentele comune din sticlă
**Ce s-a schimbat**
- **Fișier nou: `css/componente.css`.** E singura sursă pentru focus, butoane (principal, secundar, `-linie`, `-mic`), „Înapoi”, logo-ul din antet, câmpuri, carduri, „Ieși din joc?”, antet și bara de jos. Se încarcă în cele 3 jocuri, după `fundal.css` și înaintea CSS-ului jocului.
- **Scoase duplicatele:**
  - din `banking.css`, `familia.css` și `labirint.css`: `.buton` și variantele lui, focusul, antetul, sumele din antet, câmpurile, cardurile și umbrele barei de jos;
  - din `base.css`: „Înapoi” și dialogul, folosite doar în jocuri;
  - din `tokens-jocuri.css`: colțurile pentru „Înapoi” și dialog.
- **Stări unificate:**
  - hover: umplere cu cerneală;
  - focus: contur de cerneală de 2 px;
  - apăsat: se strânge;
  - ales (`aria-pressed`): sticla nuanțată + contur gros în accent, la fel în toate jocurile. Înainte, în Familia, „ales” era umplut cu cerneală, adică arăta ca hover-ul;
  - dezactivat: 50%, cursorul „interzis”.
- **44 px:** `.buton-mic` (Pune / Scoate și celelalte), câmpurile de sumă din Banking, „− număr +” din coș, cifra din „− număr +”, titlurile categoriilor de pe Listă și logo-ul din antet. Înainte aveau 37–40 px.
- **Câmpurile** arată la fel în toate jocurile: 48 px, margine în textul secundar, roșu stins de 2,5 px când e greșit, font de cel puțin 16 px.
- **Sticla** (`sticla.css`) e acum și pe cardurile care erau opace („Cum se joacă” și tabelul din Banking, cartea de start din Familia, tentația din The Maze) și pe „Înapoi”. Pe hover, luciul scade la 12%: la 42% stătea chiar sub cursor și cobora textul deschis la 3,9:1.

**Teste:**
- `node --test`: 226 / 226.
- Ambele e2e vechi trec. E nou `js/teste/tinte-44.e2e.js`: a picat la început (1.222 de ținte sub 44 px), acum trece (3.481 de ținte pe 86 de ecrane, la 1440, 390 și 360).
- Contrast AA cu `contrast.js` pe 26 de ecrane × 3 mărimi, plus hover și focus: trece. Trece și cu „reduce transparency”, fără `backdrop-filter` (cu rezerva reală) și cu mișcarea pornită. Singura semnalare rămasă e confetti peste text (fals).
- Fără erori în consolă, fără scroll orizontal. Detectorul Impeccable pe cele 3 pagini: 0 probleme (după ce a prins un card în card, reparat).
- Fps pe telefon (390×844, CPU 4×), cu și fără sticla nouă: ~60 în toate cazurile.
- Capturi: `docs/capturi/2b/`.

## 18 decembrie 2026: sesiunea 2A, fundalul și paleta „liquid glass”
**Ce s-a schimbat**
- **Reguli:** `docs/REGULI-STICLA.md`, valabile pentru sesiunile 2A–2E.
- **Paleta nouă:** 6 tente în `css/base.css` (ceață, cerneală, albastru-ceață, trandafir prăfuit, lavandă, lumina caldă). `css/tokens-jocuri.css` e rescris pe aceleași roluri `--joc-*`: scena e acum sticlă deschisă, accentul e nuanța închisă a jocului (un singur accent pe ecran).
- **Fundal comun nou:** `css/fundal.css`, lumini moi care plutesc foarte încet. Pe telefon luminile sunt pictate și statice; cu „reduce motion” fundalul stă pe loc.
- **Sticla** (`css/sticla.css`): antet deschis, la fel în toate jocurile, plus rezervele noi (fără `backdrop-filter`: 88% cu margine fină; „reduce transparency”: 96%, fără blur).
- **Culorile vechi** sunt scoase din toate fișierele jocurilor: CSS-urile jocurilor, `viu.css`, confetti din `viu.js`, `card.js`, `theme-color`. Lista e în `REDESIGN-STARE.md`. Prima pagină arată la fel: culorile ei stau temporar doar în `css/home.css`.
- **Reparat pe drum, ca nimic să nu se strice:**
  - în Familia, 39 de locuri unde scena era folosită ca text sau linie;
  - textul deschis de pe cerneală;
  - Zona de risc are tenta de avertisment;
  - săptămâna „acum” are contur gros;
  - pe grafic, linia de sub start e întreruptă.
- **Logo-ul** în cerneală în toate jocurile.
- **Documentație nouă:** `PRODUCT.md`, `DESIGN.md` și `.impeccable/design.json`. `CLAUDE.md` e actualizat (culori, structură, „Ce NU facem”: gradienți doar în fundalul din spatele sticlei).
- **După recenzia unui sub-agent separat:** accentul, urcă și scade sunt mai închise, ca să treacă AA și unde se suprapun trei lumini.

**Teste:**
- `node --test` dă 226 trecute din 226. Ambele e2e trec.
- Contrast AA cu `js/teste/contrast.js` pe 12 ecrane × 3 mărimi (1440, 390, 360): totul trece, fără erori în consolă și fără scroll orizontal. Trece și cu „reduce transparency”, „reduce motion” și fără `backdrop-filter` (simulat).
- Fps pe telefon (390×844, CPU 4×): Banking 58–60, Labirint 59–60, raftul din Familia ~50 (la limită, ca înainte).
- Capturi: `docs/capturi/2a/`.

## 18 decembrie 2026: runda de închidere
**Ce s-a schimbat**
- **Sondajul:** totalul e 73 peste tot. Toate aparițiile foloseau deja 73, deci în jocuri n-a fost nimic de schimbat. În `CLAUDE.md`, lista de date e acum cea verificată de echipă (9 rânduri). Cifrele care nu sunt în listă sunt în `docs/CIFRE-SONDAJ.md`, cu statusul „de verificat”.
- **Familia, „12000 de luni”:** peste 60 de luni, fraza spune „mai mult de 5 ani” (`luniText` din `scop-familie.js`). Cifra exactă rămâne în `plan().luni`. Dacă ambele fraze ar spune „mai mult de 5 ani”, a doua nu mai apare.
- **Banking, butoanele de tentație:** au acum 44 px înălțime (`.tentatie-butoane .buton`), măsurat la 360, 390 și 1440 px.
- **Un singur anunț după alegere:** în Banking (tentația) și în Labirint (provocarea) focusul se mută pe rezultat, deci s-a scos `anunta()`, care repeta textul. În Familia focusul rămâne pe buton și anunțul citește rezultatul. Acolo nu era dublu, deci n-am schimbat nimic.
- **„de lei” în fraze:** fișier nou, `js/lei.js` (`Lei.leiText`), încărcat în Banking și Familia. Îl folosesc `banking-motor.js` (plata surprizelor), `banking-final.js`, `banking-tentatii.js`, frazele din `banking-ui.js`, `scop-familie.js` și frazele din `luna.js`. Cifrele singure (antet, prețuri, etichete, tabele) au rămas „120 lei”. Logica banilor n-a fost atinsă.
- **Raftul din Familia:** `content-visibility: auto` pe categoriile din `#raft-magazin`. Prima trecere de scroll pe telefon (390×844, CPU 4×) urcă de la ~55,5 la ~59,7 fps.
- **Fonturile vechi** (Anybody, Atkinson) sunt mutate în `_arhiva-fonturi/`. Niciun fișier nu le mai folosea.
- **Documentația:** ramura corectă e `banking-v2`. Există acum secțiunea „Reguli de lucru permanente” în `CLAUDE.md`, cu excepția liquid glass, acest jurnal și `docs/CIFRE-SONDAJ.md`.
- **Impeccable:** în `.impeccable/config.json`, 4 reguli ale detectorului (`radial-spotlight-glow`, `radial-halo`, `dark-glow`, `gpt-thin-border-wide-shadow`) sunt oprite doar pentru `css/sticla.css` și `js/sticla.js`.

**Teste:** `node --test` dă 226 trecute din 226 (6 noi: 3 în `js/teste/lei.test.js`, 3 în `scop-familie.test.js`; 5 aserțiuni din `banking-final.test.js` trecute pe „de lei”). Ambele e2e (`inapoi-ecran`, `sume-campuri`) trec. Am rulat Playwright la 1440×900, 390×844 și 360×800: fără erori în consolă, fără scroll orizontal. Capturile sunt în `docs/capturi/runda-inchidere/`.

## 18 decembrie 2026: cele 8 reparații din recenzia etapei 3
**Ce s-a schimbat:** săptămânile din Labirint se calculează într-un singur loc; fraza „Cu încă 10 lei” e corectă; Banking nu mai scrie „0 lei” sau „100% → 100%”; „de lei” în frazele noi; „la bicicletă / la laptop”; s-a scos un CR în plus din `bursa/index.html`; barele-fantomă cresc doar cu mișcarea pornită (`viu-activ`); „totul în Pușculiță” vine de la fantoma Pușculiță. Lista completă e la finalul `docs/AUDIT-ETAPA-3.md`.
**Teste:** 8 noi, scrise înainte de cod. `node --test` dă 220 trecute din 220, iar ambele e2e trec. Auditul impeccable: 15/20.

## Decembrie 2026: etapa 3, mecanici noi
**Ce s-a schimbat:**
- Banking: tentațiile lunii (`banking-tentatii.js`, `BankingMotor.cheltuie()`), „Același an, jucat altfel” (`banking-fantome.js`) și „Tentațiile tale” pe final.
- The Breadwinner: „Pentru ce strângeți?” (`js/scop-familie.js`).
- The Maze: „Săptămâna tentațiilor” (`provocare.js`).

**Teste:** `node --test` dă 212 trecute, iar ambele e2e trec. Jocurile au fost jucate cap-coadă cu Playwright, la 1440×900 și 390×844. Capturi: `docs/capturi/etapa-3-*`.

## Decembrie 2026: etapa 2, ecranul de încărcare și pagina principală actuală
**Ce s-a schimbat:**
- Intro-ul cu logo-ul care se umple cu „lichid” după încărcarea reală, cel mult 3 s, o dată pe sesiune, cu plasă de siguranță în `<head>`.
- Liniile emblemelor se desenează.
- Trecerea spre joc cu clip-path.
- Butoane din sticlă fumurie pe panouri.
- Reparațiile după recenzie: tap-ul care sărea intro-ul, sticla cu specificitate 0 (`:where`), turtirea cu `scale`, al doilea click.

**Verificat:** intro ~2,1 s, 57,6 fps pe telefon cu CPU 4×, contrast AA, tastatura și „fără mișcare”. Capturi: `docs/capturi/etapa-2/`.

## Decembrie 2026: etapa 1, sistemul de sticlă
**Ce s-a schimbat:** fișiere noi `css/sticla.css`, `js/sticla.js` (luciul după cursor sau înclinare, refracția doar în Chromium) și `js/teste/contrast.js` (contrastul AA peste sticlă). Antetele închise sunt 90–94% culoare, din cauza contrastului.
**Teste:** `node --test` dă 173 trecute, iar ambele e2e trec. Contrast AA pe ecranele principale. Capturi: `docs/capturi/etapa-1/`.

## 29 noiembrie 2026 și după: redesign „viu” (fazele 1–3) și faza de design
**Ce s-a schimbat:**
- `css/viu.css` și `js/viu.js`, cu GSAP 3.15.1, Lenis 1.3.29 și canvas-confetti 1.9.4: cortina, intrarea ecranelor, BREAKING, cifre vii, scroll, cursor, confetti.
- Apoi paleta jocurilor (`css/tokens-jocuri.css`) și colțurile rotunjite.

**Teste:** `node --test` dă 154 trecute, iar ambele e2e trec, și cu `?viu`.
