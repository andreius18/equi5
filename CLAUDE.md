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
├── index.html                 pagina principală nouă (Promptul 3, docs/PROMPT-3.md); din 3A: scheletul accesibil (colțuri cu text mic, lista reală cu cele 3 jocuri, carduri de sticlă). Locul scenei 3D: <div class="scena">. Din 3B: harta de import pentru Three.js (CDN, versiune fixată) și, în <head>, alegerea intro-ului (js/intro-plan.js). Din 3C: <div class="carusel-scena"> (caruselul), numerele „01–03” din listă (.joc-nr), posterele din clipuri, indiciul „Trage, folosește roata sau săgețile” (din 3D, pe ecran tactil: „Trage cu degetul sau atinge un joc din listă”); data-carusel="pornire" în <head> când pagina are intro. Din 3D: propoziția și „Intră” stau în .joc-detalii (rândul se deschide lin în carusel), săgeata din „Intră” e un SVG fără text; în <head>, modul „revenire” (data-revenire, clasa revenire-tenta)
├── css/
│   ├── base.css               paleta (6 tente), fonturi, reset
│   ├── acasa.css              pagina principală: valorile ei (--acasa-*, razele), colțurile, titlul, cardurile jocurilor, „Intră”; din 3B, „Intro” (clasele .intro / .intro-iese / .intro-intrare / .intro-rapid pe <html>); din 3C, „Carusel” (clasa .carusel pe <html>: pagina nu derulează, panoul de jos cu lista numerotată; din 3D fără cutii: indicatorul care alunecă, --ind-y / --ind-h); din 3D, „Trecerea în joc și revenirea” (.carusel-voal, html.revenire-tenta / revenire-stinge)
│   ├── tokens-jocuri.css      paleta pe roluri (--joc-*) și razele de colț ale jocurilor (doar în jocuri)
│   ├── fundal.css             ceața cu lumini moi: a jocurilor (plutesc) și a paginii principale (statică, toate trei tentele)
│   ├── componente.css         componentele comune ale jocurilor: butoane, „Înapoi”, câmpuri, carduri, „Ieși din joc?”, antet, bara de jos
│   ├── sticla.css             sticla „liquid glass” (jocuri + cardurile și „Intră” de pe pagina principală; din 3C, panoul de jos al caruselului; din 3D, „Intră →” din sticlă albă pe rândul curent)
│   └── viu.css                mișcarea din cele 3 jocuri (cu js/viu.js)
├── js/
│   ├── acasa.js               pagina principală: ora din colț (Europe/Bucharest); din 3D, fără carusel: cardul jocului din care vii e adus în ecran, iar „Intră” are trecerea simplă (voalul în tenta jocului)
│   ├── intro-plan.js          (3B) are pagina intro? „lung” / „scurt” (a doua vizită din sesiune) / „revenire” (din 3D: venim din joc cu „Înapoi”, revenire() citește și șterge sessionStorage „equi5-revenire”) / „fara”, cu motivul (motiv()); calendarul (cel mult 4 s / 1,8 s; din 3D zborul scurt e 0,55 s), ultimul moment de pornire; fără DOM în partea testată
│   ├── logo-traseu.js         (3B) logo-ul Equi5 ca trasee măsurate din PNG + tuburile 3D și fasciculul de linii, doar numere (fără Three.js)
│   ├── carusel-plan.js        (3C) socotelile caruselului, fără DOM: 6 ecrane pe cilindru (fiecare joc de două ori), jocul din față, inerția și „snap”-ul (în loc de Lenis), roata, aruncarea la tragere, cadrul camerei
│   ├── carusel.js             (3C, modul ES) caruselul: ecranele curbate din sticlă (Three.js, shadere proprii: îndoire și aberație după viteză, luciu, tenta ca lumină în spate), clipurile (doar cel din față merge; VideoTexture, actualizată la fiecare cadru prin requestVideoFrameCallback), roata / tragerea / săgețile / lista, oprirea când tab-ul e ascuns; window.equi5Carusel pentru teste. Din 3D: indicatorul listei (indicator()), trecerea în joc (intra(): GSAP, uniformele uDepart / uPlat / uUmple / uTranz / uLichid, sărită cu click sau tastă; trecerea simplă pe telefon lent), trecerea inversă (revino(): la revenire și când pagina vine din cache), compilarea abia după ce a pornit intro-ul (pornireaIntro())
│   ├── intro-sticla.js        (3B, modul ES) intro-ul: scena Three.js (logo-ul din sticlă), animația GSAP, sărirea, curățenia; la final trimite „equi5:intro-gata”
│   ├── emblems.js             fasciculele de linii generate în SVG (fundalul jocurilor; din 3C nu mai e pe pagina principală)
│   ├── lei.js                 leiText(): „1 leu”, „19 lei”, „120 de lei” în fraze (Banking + Familia)
│   ├── sticla.js              luciul sticlei după cursor (sau înclinarea telefonului), refracția doar în Chromium
│   ├── viu.js                 mișcarea din cele 3 jocuri (GSAP, Lenis, confetti); din 3D, cortina merge de 1,35 ori mai repede când vii din carusel (sessionStorage „equi5-din-carusel”)
│   ├── inapoi.js              butonul „Înapoi” din jocuri; din 3D lasă jocul în sessionStorage („equi5-revenire”; plus „equi5-revenire-focus” dacă ieșirea a fost cu tastatura: pagina principală pune focusul pe „Intră” al jocului) și, cu mișcarea pornită, coboară cortina (html.viu-iese, css/viu.css) înainte să plece
│   └── teste/                 contrast.js (verificatorul de contrast AA, merge și peste sticlă), lei.test.js, inapoi*.js, tinte-44.e2e.js (tot ce se atinge are cel puțin 44 px), acasa-schelet.e2e.js (pagina principală: lista, tastatura, fără JS, fallback-urile), intro-plan.test.js și logo-traseu.test.js (3B), acasa-intro.e2e.js (3B: intro-ul cu ?viu: durata, sărirea, a doua vizită, telefonul, rețea lentă, fără WebGL / reduce motion / reduce transparency / file://; fără intro, logo-ul din antet se vede imediat și ecranul nu e gol nicio clipă; are nevoie de placa video), carusel-plan.test.js (3C), acasa-carusel.e2e.js (3C: clipurile sub 6 MB, roata, săgețile, tragerea, lista, click pe ecrane, Tab, contrast, tab ascuns, telefon, fps, fallback-urile; cu ?viu și placa video; din 3D: cadrele clipului ajung în textură, trecerea în joc și sărirea ei, revenirea cu jocul în față, fps în trecere pe telefon, trecerea simplă); inapoi-ecran.e2e.js verifică din 3D și revenirea (data-revenire, cardul în ecran)
├── assets/
│   ├── clipuri/               (3C) bursa / familia / labirintul: .webm (VP9), .mp4 (H.264, pentru Safari), .jpg (posterul, și în cardurile de rezervă); 600×480, fără sunet; se refac cu unelte/clipuri.js
│   ├── logo/                  equi5-logo-cerneala.png (jocurile și pagina principală), equi5-logo-hartie.png (logo-ul deschis; nefolosit din 3A)
│   └── fonts/                 doar Nunito Sans (+ licența OFL)
├── _arhiva-fonturi/           fonturile vechi (Anybody, Atkinson), nefolosite; păstrate, nu șterse
├── _arhiva-prima-pagina/      pagina principală veche (index.html, home.css, intro.js, panels.js), nefolosită din 3A; CITESTE.md spune cum o aduci înapoi
├── unelte/clipuri.js          (3C, refăcut în 3D) înregistrează clipurile din jocuri: Playwright cu ceasul paginii ținut de unealtă (30 de cadre egale pe secundă, animațiile jocului pornite, cursorul se mișcă lin), bucla cu trecere, codarea în Chrome (WebCodecs prin Mediabunny de pe jsDelivr, doar în unealtă); nu face parte din site
├── docs/                      PROMPT-3.md (prima pagină nouă, sesiunile 3A–3D), PRIMA-PAGINA-REFERINTA.md (ce am învățat din referință), REGULI-STICLA.md (regulile sesiunilor 2A–2E), CHANGELOG-REDESIGN.md, CIFRE-SONDAJ.md, AUDIT-ETAPA-*.md, IDEI-*.md, capturi/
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

Stilul e dinamic, nu „liniștit”: fiecare gest primește răspuns, ecranele intră orchestrat, cifrele se mișcă (detaliile la „Mișcare”). Culoarea jocului NU mai ocupă suprafețe mari: e o tentă discretă în lumina din fundal și un singur accent pe ecran. Gestul care ne definește e **lățirea**: fontul Nunito Sans are axa de lățime (75–125%), așa că titlurile, mari și lățite, se lățesc când apar (în jocuri) sau când alegi un joc (pe pagina principală). Formele sunt rotunjite (vezi „Forme”), și pe pagina principală nouă.

### Culori (sistemul „liquid glass”, din sesiunea 2A)
Culorile pline vechi (Banking `#23466E`, Familia `#A8325E`, Labirint `#5B3F8C`, Hârtie `#E6ECE4`), accentele vechi (galbenul de pe 50 de lei, caisa de pe 200) și variabilele lor (`--bursa`, `--familia`, `--labirintul`, `--hartie`, `--culoare-joc`) nu mai apar nicăieri pe site. Din sesiunea 3A, pagina principală veche (singura care le mai folosea) stă în `_arhiva-prima-pagina/`.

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

Folosește doar variabilele `--joc-*` în jocuri, nu culori scrise direct (excepții: `js/viu.js` la confetti și `jocuri/labirintul/card.js`, care desenează pe canvas și au nevoie de hex; valorile lor sunt copiate din paletă, cu comentariu; plus `#fff` la cursorul-inel din `css/viu.css`, care merge cu `mix-blend-mode: difference` și deci se vede pe orice fundal). Pe prima pagină, `theme-color` din `index.html` e ceața în hex (`#F3F6FA`), pentru că bara browserului nu citește variabile. Pagina principală nu încarcă `tokens-jocuri.css`: are valorile ei (`--acasa-*`) în `css/acasa.css`, copiate din aceeași paletă. Fiecare pereche text / fundal trece AA, și peste vârful luminilor din fundal: o lumină are cel mult 50% tentă, ca textul secundar să rămână peste 4,5:1 (calculele sunt în `REDESIGN-STARE.md`). Orice text nou se verifică cu `js/teste/contrast.js`, nu din ochi. Informația nu depinde doar de culoare: o stare are și formă, contur, etichetă sau semn. Nu amesteca în `oklch` două culori cu nuanțe diferite; folosește `color-mix(in srgb, …)`.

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
- Etichete MAJUSCULE deasupra titlurilor, „01 / 02 / 03" (jocurile nu sunt o ordine). Singura excepție, decisă de echipă: lista de la caruselul de pe pagina principală (3C) e „01 Banking, 02 The Breadwinner, 03 The Maze”.
- Săgeți „→" pe butoane, emoji ca iconițe. Singura excepție, cerută de echipă în 3D: „Intră →” de pe pagina principală (săgeata e un SVG fără text, deci numele linkului rămâne „Intră în …”).
- Fundal crem cu accent teracotă, fundal negru cu verde neon.
- Gradienți decorativi pe interfață. Gradienții sunt permiși **doar în fundalul din spatele sticlei** (luminile din `css/fundal.css`) și în luciul sticlei (`css/sticla.css`, mai jos). Umplerea de la hover e o singură culoare plină care alunecă, sub luciu.
- Panouri mari pline de culoare sau umpleri opace: interfața e sticlă deschisă.
- Un cuvânt colorat sau în italic în mijlocul unui titlu.
- Confetti în curcubeu: confetti doar în culorile jocului (accentul, tenta, cerneala, lumina caldă; lista `CULORI` din `js/viu.js`).
- Două librării care fac același lucru (de exemplu GSAP și Motion, sau AOS).

**Excepția sticlei** (`css/sticla.css`): luciul sticlei e un gradient radial care urmărește cursorul, iar muchia e o umbră interioară subțire. Sunt chiar efectul de sticlă, nu decor, deci sunt permise doar acolo. Umbră aruncată are doar antetul, foarte slabă. Regula de sticlă are specificitate 0 (`:where`), ca stilurile jocurilor să câștige mereu, iar nuanța ei vine din culoarea textului. Rezervele: fără `backdrop-filter`, sticla devine un fundal deschis 88% cu margine fină (umbră interioară de 1 px); cu `prefers-reduced-transparency`, aproape opacă (96%), fără blur. Fără `backdrop-filter` pe containerele de ecran și pe coșul fix de pe telefon (ar muta elementele fixe).

### Mișcare
Jocurile sunt vii: fiecare gest primește răspuns, ecranele intră orchestrat, cifrele se mișcă. Toată mișcarea din jocuri stă în `css/viu.css` și `js/viu.js`. Pagina principală nouă (Promptul 3) își are mișcarea separat: lățirea titlului și a liniilor la hover / focus (`css/acasa.css`), iar din 3B intro-ul cu logo-ul de sticlă 3D (`js/intro-sticla.js`, Three.js + GSAP, doar cât rulează intro-ul; pe pagina asta GSAP are `lagSmoothing(0)`, ca intro-ul să-și țină limita de timp). Caruselul (3C) și trecerea în joc (3D) sunt în `js/carusel.js`: ecranul din față se îndreaptă, umple pagina, apoi o formă lichidă în culoarea cortinei jocului îl acoperă (~1,5 s, sărită cu un click sau o tastă); jocul începe cu aceeași cortină, care se ridică. „Înapoi” din joc coboară cortina, iar pagina principală face trecerea inversă, cu jocul din care vii în față (modul „revenire”, fără intro). Fără carusel: o estompare de 0,25 s în aceeași culoare.
- Librăriile vin de pe jsDelivr, cu versiunea fixată în adresă: GSAP 3.15.1 (cu ScrollTrigger, SplitText, Flip, CustomEase), Lenis, canvas-confetti; pe pagina principală (din 3B) și Three.js 0.187.0, prin harta de import din `index.html` (varianta minificată, ~160 KB comprimat).
- Easing de bază: `cubic-bezier(0.77, 0, 0.175, 1)` (în GSAP: `equi`). Pentru intrări: `cubic-bezier(0.23, 1, 0.32, 1)` (în GSAP: `iesire`).
- Lățimea e gestul nostru: titlurile se lățesc (`font-stretch`) când apar.
- Momentele: cortina de intrare; intrarea ecranelor (titlul pe linii, cu mască, apoi cascadă scurtă, max. 12 elemente); BREAKING și Zona de risc cu ștergere și o bandă de gravură; cifrele din antet se rostogolesc, cu eticheta „+120”; finalurile numără de la 0; confetti o singură dată pe fiecare moment de reușită.
- Doar cu mouse: Lenis, cursorul-inel, efectul magnetic, parallax-ul fundalului, luminile care plutesc. Pe telefon, scroll nativ și fundal static.
- Sticla: luciul urmărește cursorul (pe Android, înclinarea telefonului); refracția (filtru SVG) e doar pe antet, doar în Chromium, doar cu mouse. Turtirea la apăsare folosește proprietatea `scale`, nu `transform`, ca să nu se bată cu GSAP.
- Pagina principală: ecranul de încărcare vechi (logo-ul care se umplea cu lichid, `js/intro.js`) e arhivat. Cel nou (din 3B): logo-ul Equi5 din sticlă 3D apare rotindu-se, stă cât se încarcă pagina și zboară în colț. Cel mult 4 s de la începutul încărcării (1,8 s la a doua vizită din sesiune, `sessionStorage`); click, tastă sau scroll îl sar; dacă librăriile nu sosesc la timp (2,25 s), pagina apare fără el. Cât se descarcă Three.js, logo-ul static stă în mijloc (ecranul de încărcare). Fără intro (pagina și logo-ul din colț se văd de la primul cadru): deschisă cu dublu-click (`file://`, browserul blochează modulele), fără WebGL (sau WebGL pe procesor, SwiftShader; plăcile integrate Intel / AMD au intro), cu „reduce motion” (și „Efecte de animație” oprite în Windows), cu „reduce transparency” și în teste (`navigator.webdriver` fără `?viu`). Starea e pe `<html>`: `data-intro` (lung / scurt / gata / renuntat / fara), `data-intro-motiv` (de ce nu e intro), reperele `data-intro-modul` / `-librarii` / `-compilat` / `-pornire` / `-sfarsit` (ms). Intro-ul se vede doar printr-un server (local sau GitHub Pages).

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
