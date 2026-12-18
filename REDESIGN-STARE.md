# Redesign „viu”: unde am rămas

Specificația e în `REDESIGN.md`. Aici e ce s-a făcut, ce s-a hotărât pe drum și ce urmează.

## Pe scurt
Branch: lucrul curent e pe `banking-v2` (la faza 1–3 s-a lucrat pe `redesign-viu`, apoi s-a revenit pe `banking-v2`). Fazele 1–3 din specificație sunt gata, fiecare cu commitul ei:
- `aa800c2` faza 1: cortina, intrarea ecranelor, fundalul cu linii;
- `16b5492` faza 2: BREAKING, cifre vii, cascade, butoane;
- `f996e9f` faza 3: scroll, cursor, confetti, CLAUDE.md.

Nu s-a făcut push și nici merge.

Fișiere schimbate față de `banking-v2`:
- noi: `css/viu.css`, `js/viu.js`;
- modificate: cele 3 `jocuri/*/index.html` și `CLAUDE.md`.

Restul a rămas neatins: pagina principală, logica jocurilor, fișierele de interfață (`banking-ui.js`, `cos.js`, `joc.js` etc.) și testele.

## Ce face `css/viu.css`, pe secțiuni
- **Culoarea jocului.** Pentru fiecare joc stabilește culoarea și cât de tare se văd liniile din fundal (`--viu-fundal`: 0.12 la Banking și Familia, 0.045 la Labirint). Ca liniile să se vadă mai tare sau mai slab, schimbi numărul de acolo.
- **Cortina.** Mărimea numelui jocului și forma curbată. Mai e o cortină de rezervă (`html.viu-start::after`) care dispare singură după 2,5 s dacă librăriile nu se încarcă.
- **Fundalul viu.** Grosimea și poziția liniilor.
- **BREAKING și Zona de risc.** Eticheta trece pe Anybody, ca să se poată lăți. Tot aici e stilul benzii de gravură. (Istoric: acum tot site-ul e pe Nunito Sans, care are axa de lățime; Anybody stă în `_arhiva-fonturi/`.)
- **Cifre vii.** Odometrul (cifrele care se rostogolesc) și eticheta „+120”, pe culoarea jocului.
- **Butoane.** Ecoul de la apăsare, efectul magnetic (prin `translate`) și umplerea care alunecă la hover. Umplerea apare doar cu mouse și fără „fără mișcare”.
- **Scroll.** Regulile Lenis, bara de progres de 2 px și antetul care se strânge (logo-ul și numele jocului se micșorează la 86%).
- **Cursorul.** Inelul și bara de pe câmpurile de text.
- **Confetti.** Pânza pe care se desenează.
- **Fără mișcare.** Ascunde cortina când e cerută „fără mișcare”.

## Ce face `js/viu.js`, pe secțiuni
- **Început.** Dacă GSAP nu s-a încărcat sau rulează testele automate (fără `?viu`), iese imediat și jocul merge normal.
- **2. Intrarea ecranelor.**
  - Listele `ECRANE`, `MICI` și `CASCADA` spun ce se animă; aici adaugi un ecran nou.
  - `TITLURI_VII` sunt titlurile care își schimbă textul și nu se taie pe linii.
- **7. Fundalul viu.** Desenarea liniilor, mișcarea după mouse și unduirea la scroll.
- **3. BREAKING.** Ștergerea orizontală, banda de gravură și tremurul etichetei.
- **4. Cifre vii.** Odometrul, eticheta „+/−” și numărătoarea de pe finaluri. Elementele care numără sunt în `NUMARATORI`.
- **5. Conținut nou.** Cascada pentru știri și cărți, iar în Labirint cartea care se întoarce și ușile.
- **6. Butoane.** Ecoul, pop-ul cifrei la + și −, stampila pe ușa aleasă și efectul magnetic.
- **8. Scroll.** Lenis și momentele în care se oprește, bara de progres, antetul, lățirea titlurilor h2 și secțiunile finalurilor, care intră pe rând.
- **9. Cursorul.**
- **10. Confetti.** Culorile sunt în `CULORI`.
- **1. Cortina** și **Pornirea.** Ce se întâmplă când se deschide pagina.

Toate duratele sunt scrise ca `duration: 0.55` (în secunde). Dacă ceva pare prea lent, micșorezi numărul.

## Decizii luate pe drum (abateri de la specificație, cu motiv)
- **Ecranele apar prin `opacity`, nu prin `autoAlpha`.** `autoAlpha` ascunde cu `visibility`, iar jocurile pun focusul pe titlu chiar în momentul acela, așa că focusul de la tastatură s-ar fi pierdut. Arată la fel.
- **Cartea din Labirint se întoarce cu `rotateX`, nu cu Flip.** Cartea își înlocuiește tot conținutul, deci n-are ce „urmări” Flip. Pluginul Flip e încărcat și înregistrat, dar nefolosit; poate fi scos din cele 3 `index.html` dacă nu-l vreți pentru faza de design.
- **Literele din cortină se lățesc în trepte de 5%, nu continuu.** Lățirea continuă recalcula fontul la fiecare cadru și cobora cortina Familiei la 42 fps pe telefonul încetinit. În trepte face 55 fps și arată la fel.
- **Eticheta BREAKING / FLASH e scrisă cu Anybody.** Atkinson nu are axa de lățime, deci altfel n-ar fi avut ce să se lățească. Schimbarea e făcută doar în `viu.css`. (Istoric: din decembrie 2026 eticheta e pe Nunito Sans.)
- **Rostogolirea și numărătoarea sunt doar pentru acțiunile omului.** Prima afișare a sumelor („–” → „1 din 12”) nu se animă. Confetti la Banking apare doar când bara *urcă* la 100%, nu dacă scopul e atins de la început.
- **Ecoul de la apăsare apare doar la mouse sau deget,** nu la tastatură (o acțiune de la tastatură nu primește animație).
- **Hover-ul din BREAKING își păstrează stilul lui.** Acolo butonul e pe dos (Hârtie pe albastru), iar umplerea ar fi ascuns textul cât alunecă.
- **`?prezentare` a rămas în teste,** ca adresă de pornire. Codul nu-l mai citește, deci nu face nimic. Testele nu se ating, după regulă.
- **Fundalul WebGL (OGL / Three.js) nu s-a încercat:** fundalul e în SVG cu GSAP.

## Contradicția rămasă în CLAUDE.md
Secțiunea „Ideea” spunea încă „un singur lucru e îndrăzneț, restul paginii e liniștit”, deși „Mișcare” descria deja stilul viu. A fost actualizată la predare, în același commit cu acest fișier.

## Verificări și fps măsurate
- **Testele:** cele 154 cu `node --test`, `inapoi-ecran.e2e.js` și `sume-campuri.e2e.js` trec toate.
- **Aceleași două teste e2e, rulate cu `?viu` (animațiile pornite),** trec și ele, la 1440×900 și 390×844. Copiile cu `?viu` au stat doar în scratchpad, deci testele din proiect au rămas neschimbate. Ele acoperă:
  - „Înapoi” și „Ieși din joc?”;
  - coșul din Familia pe telefon;
  - BREAKING;
  - Zona de risc.
- **Descărcarea cardului din Labirint** merge la ambele dimensiuni.
- **Consola** nu arată nicio eroare și niciun avertisment.
- **„Fără mișcare” emulat:** nicio animație activă, toate ecranele se văd, fără cortină, Lenis sau cursor.
- **`git diff banking-v2` pe pagina principală** e gol.

Fps pe telefon (390×844, CPU încetinit de 4 ori, măsurat cu requestAnimationFrame):

| Moment | fps |
|---|---|
| Cortina Banking | 59 |
| Cortina Familia | 55 (înainte de treptele de 5%: 42) |
| Cortina Labirint | 58 |
| Intrarea unui ecran (Banking, scopul) | 58 |
| BREAKING + luna următoare | 59 |
| Cartea din Labirint care se întoarce | 60 |

## Faza de design (gata)
Commituri, în ordine:
- `263b95e` analiza inspirației (`docs/ANALIZA-INSPIRATIE.md`; capturile rămân doar local, în `inspiratie/`);
- `d3db0c6` și `14887dd` cifrele din formular, numărate din nou (73 de răspunsuri), în CLAUDE.md, în The Maze și în documentație;
- `3e1f512` Banking, `3cf4d22` The Breadwinner, `aa706d4` The Maze, apoi corectura de contrast pentru The Breadwinner;
- plus două commituri mici în `.gitignore` (`.claude/settings.json`, `.playwright-mcp/`).

### Paleta aleasă (istoric: înlocuită în sesiunea 2A, vezi „Sesiunea 2A” mai jos)
Pagina principală nu s-a schimbat. Jocurile au paleta în `css/tokens-jocuri.css` (variabilele `--joc-*`). Ancora fiecărui joc e culoarea lui de pe pagina principală.

| Rol | Banking („Scenă”) | The Breadwinner („Scenă”) | The Maze („Gravură”) |
|---|---|---|---|
| Fundal | `oklch(0.955 0.014 253)` | `oklch(0.955 0.013 2)` | `oklch(0.965 0.008 298)` |
| Suprafață (carduri) | `oklch(0.985 0.005 253)` | `oklch(0.985 0.005 2)` | `oklch(0.988 0.004 298)` |
| Text | `oklch(0.25 0.04 253)` | `oklch(0.25 0.04 2)` | `oklch(0.24 0.035 298)` |
| Text secundar | `oklch(0.44 0.05 253)` | `oklch(0.45 0.07 2)` | `oklch(0.45 0.06 298)` |
| Scenă (antet, blocuri mari) | `#23466E` | `#A8325E` | `oklch(0.90 0.04 298)` |
| Accent (butonul principal) | `oklch(0.85 0.155 88)` galben 50 lei | `oklch(0.82 0.115 62)` caisă 200 lei | `#5B3F8C` |
| Urcare / scădere | `oklch(0.50 0.105 158)` / `oklch(0.53 0.18 30)` | `oklch(0.48 0.10 165)` / `oklch(0.36 0.11 25)` | pastile deschise cu text închis |

Razele de colț: `--raza-mica` 10 px, `--raza-mijlocie` 16 px, `--raza-mare` 26 px, `--raza-pilula` 999 px. La The Maze sunt 6 / 10 / 16 px.

### Ce s-a schimbat la fiecare joc
- **Comun:**
  - `css/tokens-jocuri.css` e nou. Are paleta, razele de colț, pastila pentru „Înapoi” și dialogul „Ieși din joc?” rotunjit. Le pune fără să atingă `base.css`.
  - `viu.css`: hover-ul folosește tokenurile (butonul principal se umple cu `--joc-hover`). Eticheta „+120 / −45” e o pastilă verde sau roșie.
  - `viu.js`: ecoul de la apăsare copiază rotunjirea butonului, eticheta „+/−” primește clasa `urca` sau `scade`, iar confetti are culorile din paletă.
- **Banking:**
  - antet albastru rotunjit jos, cu totalul în galben;
  - titluri mari și lățite (125%);
  - răspunsurile ca plăci;
  - scopul ca bloc mare albastru, cu bară galbenă;
  - la tipurile de investiții, iconița stă într-un cerc care se încălzește de la Pușculiță spre Cripto;
  - știrile au etichete-pastilă (FLASH pe albastru, BREAKING pe galben);
  - Zona de risc are chenar roșu întrerupt, iar avertizarea ei e pe cerneală;
  - pe final: scopul în bloc albastru, cifrele tale mari, tabelul într-un panou.
  - În `index.html`, „s-a” din „Anul s-a terminat” stă într-un `<span class="fara-rupere">`, ca să nu se rupă la cratimă. Textul a rămas același.
- **The Breadwinner:**
  - antet carmin, cu pașii ca pastile (pasul curent în caisă);
  - lista e un panou mare, cu titlu uriaș;
  - „− număr +” e o singură pastilă;
  - pe ecran lat, coșul e un panou rotunjit desprins de margini;
  - pe telefon, bara coșului și foaia lui se rotunjesc doar sus;
  - săptămânile sunt pastile;
  - blocul „Câți pui în cont” și pușculița stau pe carmin plin, cu suma rămasă mare, în caisă;
  - cărțile sunt carduri, iar neprevăzutul are chenar carmin.
- **The Maze:**
  - antet violet deschis;
  - rama dublă a cărții e păstrată, dar rotunjită;
  - litera fiecărei uși stă într-un cerc, ca un sigiliu, iar ușa aleasă e violet plin;
  - progresul e pe pastile;
  - pe rezultat: numele profilului foarte mare, iar „Ce spun colegii” e un bloc nuanțat;
  - cardul scopului are cifra „În X săptămâni” mare, în violet.
  - Pe telefon, numele zonei are rândul lui. Coloana grilei e fixată la lățimea ecranului, pentru că numele lung („Coridorul viitorului”) lățea toată pagina la 476 px.

### Verificat
- **Testele:** cele 154 cu `node --test`, plus `inapoi-ecran.e2e.js` și `sume-campuri.e2e.js`, trec toate.
- **Playwright cu `?viu`, la 1440×900 și 390×844:** fiecare joc a fost jucat cap-coadă, cu capturi în `.playwright-mcp/design/` (folder ignorat de git). Am verificat:
  - BREAKING și Zona de risc;
  - coșul din Familia pe telefon;
  - descărcarea cardului din Labirint;
  - consola, fără erori și fără avertismente.
- **Contrast AA:** măsurat automat pe tot textul vizibil din fiecare captură. Trece peste tot.
- **„Fără mișcare” emulat:** nicio animație, nicio cortină, fără Lenis, iar totul se vede.
- **`git diff banking-v2`** pe `index.html`, `css/home.css`, `css/base.css`, `js/intro.js` și `js/panels.js` e gol.

### Ce mai rămâne
- **Zona de risc, pre-existent:** când se deschide avertizarea, ea acoperă și antetul, deci „Înapoi” nu se vede. BREAKING ridică antetul deasupra (`cu-breaking`), avertizarea nu. Asta ține de `banking-ui.js` / `banking-zona-ui.js`, așa că nu l-am atins.
- **Fps** nu s-a remăsurat după faza de design. S-au schimbat doar culori, colțuri și mărimi, nu animațiile, deci cifrele din tabelul de mai sus ar trebui să rămână valabile.
- **Cardul descărcat din Labirint** (`card.js`) e desenat cu culorile vechi: hârtie, cerneală, violet. E fișier de logică, deci a rămas neatins.
- **`paleta.html`** (cele 3 direcții) e în rădăcină și nu e în git. Se poate șterge sau păstra pentru documentație.

---

# Redesign 2: liquid glass, ecran de încărcare, mecanici noi

Cererea echipei (decembrie 2026): jocurile și pagina principală devin mai complexe, mai vii și mai frumoase, cu sticlă „liquid glass” peste identitatea actuală. Lucrul se face pe etape. Nimic nu se commit-uiește: verifică echipa.

## Skill-uri alese
- Proces: superpowers (planuri, TDD pentru logică, sub-agent separat care verifică, verificare înainte de „gata”).
- Design: doar `impeccable` (cel din `.claude/skills`), la toate etapele, ca să nu se amestece stilurile. Scriptul lui de context nu există în proiect, deci contextul de design vine din CLAUDE.md și din acest fișier.
- Mișcare: GSAP, cu documentația verificată prin Context7. Texte: `humanizer`.

## Etapa 1: sistemul comun de sticlă (gata)
Fișiere noi:
- `css/sticla.css`: sticla pe antet, carduri, cărți și știri, butoane, bara de jos, coș, dialoguri, caseta din BREAKING; pe pagina principală, pe buton și pe credit. Reglajele (blur, saturație, cât de tare e luciul) sunt sus, în `:root`.
- `js/sticla.js`: luciul (reflexia) urmărește cursorul; pe Android, înclinarea telefonului; pune filtrul SVG de refracție doar în Chromium, cu mouse.
- `js/teste/contrast.js`: verificatorul de contrast AA. Ascunde textul, face o captură doar cu fundalul și compară fiecare text cu pixelii reali de sub el, deci merge și peste sticlă.

Modificări: `css/viu.css` (umplerea de la hover are acum două straturi: luciul și culoarea care alunecă; turtirea la apăsare are aceleași proprietăți de tranziție ca în sticla.css), `jocuri/familia/familia.css` (eticheta „pe listă” are fundal deschis), legăturile din cele 4 `index.html`.

Decizii:
- **Antetul închis e 90% culoare (Banking) și 94% (Familia), nu mai translucid.** Cu mai puțin, etichetele mici din antet scădeau sub 4,5:1 când pe sub antet trecea conținut deschis. Etichetele „Luna / Pușculiță / Total” din antet sunt acum în `--joc-pe-scena` (mai deschis), tot din cauza contrastului. Sticla se vede totuși: titlul care trece pe sub antet apare încețoșat.
- **Caseta din BREAKING e sticlă fumurie (întunecă puțin), nu albă.** Albul translucid ducea eticheta BREAKING la 3:1.
- **Nu e nevoie de greutatea 400 nicăieri:** textul light (300) trece AA peste toate suprafețele de sticlă măsurate.
- **Fără `backdrop-filter` pe containerele de ecran și pe `.cos` de pe telefon:** ar fi mutat elementele fixe (ca `transform`).
- **CLAUDE.md interzice gradienții și umbrele decorative.** Luciul de pe sticlă e un gradient radial, iar muchia e o umbră interioară. Le-am păstrat pentru că sunt chiar efectul cerut (reflexia sticlei), nu decor. Umbre aruncate are doar antetul, foarte slabă.
- **Refracția (feDisplacementMap) e doar pe antet, doar în Chromium cu mouse.** Pe telefon ar costa prea mult.

Verificat (Playwright, 1440×900 și 390×844, cu `?viu`): contrast AA pe primele ecrane, luna, BREAKING, finalul Banking, magazinul și coșul din Familia, ușile și rezultatul din Labirint. Fără scroll orizontal, fără erori în consolă. „Fără mișcare” emulat: se vede tot. Testele: 173 cu `node --test` și ambele e2e trec.
Fps pe telefon (CPU 4×): scroll în Banking 60, luna următoare 59, ușa din Labirint 60. **Raftul din Familia, la scroll: 49–51, la fel cu și fără sticlă**, deci nu vine de la sticlă. E la limită și dinainte (risc rămas).

Capturi: `docs/capturi/etapa-1/`.

## Neconcordanță de date
Rezolvat (18 decembrie 2026): echipa a verificat CSV-ul final. Sunt **73 de răspunsuri valide**, iar cifrele bune sunt în `CLAUDE.md`, la „Date din formularul nostru”. Cifrele care nu sunt în listă: `docs/CIFRE-SONDAJ.md`.

## Inspirație
`docs/INSPIRATIE-ANIMATII.md` (josesentis.com și eugenetkv.com, cu capturi în `docs/capturi/inspiratie/`), făcut de un sub-agent.

## Etapa 2: ecranul de încărcare și pagina principală (gata)
- **Intro-ul** (`js/intro.js`, `css/home.css`, markup în `index.html`). Logo-ul Equi5 se umple cu „lichid” de jos în sus: o mască cu chiar PNG-ul logo-ului și un val SVG. Apoi trece o lumină peste el, cele 3 benzi urcă în culorile jocurilor și logo-ul zboară în colț. Totul durează cel mult 3 s. Rulează o dată pe sesiune (`?intro` îl pornește mereu), se sare cu click, tap sau orice tastă și nu rulează cu „fără mișcare” sau în testele automate (fără `?viu`).
- **Procentul chiar urmărește încărcarea.** Scriptul numără 3 feluri de „sarcini”: fonturile Nunito Sans (900, 700, 300, cu ș și ț), decodarea imaginilor logo-ului și evenimentul `load` al paginii. Nivelul lichidului urmărește câte sarcini s-au terminat, dar crește lin și nu mai repede de 0,9 s. Dacă ceva întârzie, după 1,9 s de la deschidere se umple oricum, ca animația să încapă în 3 s.
- **Plasa de siguranță:** scriptul mic din `<head>` scoate intro-ul după 3,2 s chiar dacă `intro.js` nu se încarcă. Intro-ul nu poate bloca site-ul.
- **Liniile emblemelor se desenează** după intro și se reiau la panoul extins (`js/panels.js`, `pathLength`).
- **Trecerea spre joc:** la click pe „Intră în joc”, culoarea panoului crește peste tot ecranul (clip-path), apoi se deschide jocul. Fără mișcare, cu Ctrl/Cmd+click sau în teste se deschide direct.
- **Butoanele de pe panouri** sunt sticlă fumurie, fără saturație. Cu saturație, carminul din spate se aprindea și textul scădea la 3:1.
- **Reparat din vechi:** pe telefon, titlul „The Breadwinner” era tăiat.

Verificat: intro ~2,1 s la ambele mărimi, 57,6 fps pe telefon cu CPU 4×, contrast AA, tastatura (primul Tab sare intro-ul și extinde panoul), fără mișcare. Capturi: `docs/capturi/etapa-2/`.

### Reparat după recenzia etapelor 1–2 (sub-agent separat)
- Pe telefon, un tap ca să sari intro-ul deschidea și jocul de dedesubt. Acum click-ul acelui tap e oprit.
- Sticla butoanelor (55% alb) bătea stilurile jocurilor: pe carmin („Nimic / Jumătate / Tot”) și în Zona de risc textul deschis era pe fond deschis, iar la hover cu „fără mișcare” textul dispărea. Acum regula de sticlă are specificitate 0 (`:where`), deci stilurile jocurilor câștigă mereu. Nuanța sticlei vine din culoarea textului (`currentColor` 7%), deci merge pe orice fond.
- Turtirea la apăsare folosește proprietatea `scale`, nu `transform`, ca să nu se bată cu GSAP (care mută butoanele la intrare).
- Intro: plasa de siguranță e armată prima; timpii se socotesc de la deschiderea paginii; viteza umplerii nu mai depinde de frecvența ecranului (60/120 Hz); logo-ul nu mai zboară greșit dacă imaginea din colț nu e încă desenată.
- Un al doilea click în timpul trecerii spre joc nu mai pornește alt joc. Luciul de sub cursor se stinge când cursorul iese din fereastră.

## Etapa 3: mecanici noi în jocuri (gata)
Ideile, cu ce învață jucătorul și de ce le-am ales: `docs/IDEI-bursa.md`, `docs/IDEI-familia.md`, `docs/IDEI-labirintul.md`. Toate sumele noi sunt inventate pentru joc. Nu am adăugat statistici.

### Banking
- **Tentațiile lunii** (`banking-tentatii.js`). În 4 luni din 12 (trase cu seed, la întâmplare la fiecare joc) apare o tentație cu preț: o iei sau treci peste. Banii ies doar din Pușculiță, prin noua funcție `BankingMotor.cheltuie()`, singurul loc prin care banii pleacă din joc la alegerea ta. Cartea arată cât te îndepărtează de scop (procentul înainte și după). Dacă n-ai bani în Pușculiță, „O iau” e dezactivat și scrie cât ar trebui să scoți dintr-o investiție.
- **„Același an, jucat altfel”** (`banking-fantome.js`). Pe final apar bare pentru tine și pentru 3 jucători-fantomă care au trecut prin exact același an, cu motorul real: totul în Pușculiță, totul în Depozit, totul în acțiuni. Linia scopului e pe aceeași scară. Nicio fantomă nu e „cea mai bună”.
- **„Tentațiile tale”** pe final: ce ai luat și ce ai lăsat, plus cât ar fi ajuns banii în Depozit.
- „Înapoi” merge singur: tentațiile stau în starea jocului, care se copiază deja.
- Teste: 20 în `teste/banking-tentatii.test.js`, printre care invariantul pe tot anul (total final = total fără tentații − prețurile luate, pe 4 seed-uri × 3 strategii) și „fantoma Pușculiță = cifra de pe final”.

### The Breadwinner
- **„Pentru ce strângeți?”** (`js/scop-familie.js`), pe final. Alegi un scop al familiei (mare, laptop, bicicletă, urgențe) și vezi în câte luni ajungeți dacă fiecare lună ar fi ca asta. Dedesubt vezi cât ai dat în afara listei, cât ar face asta într-un an, și cât mai repede ați ajunge fără cumpărăturile pe care ai spus că le-ai regreta (legat de măsurătoarea 3). Doar citește starea, nu schimbă bani. 10 teste.

### The Maze
- **„Săptămâna tentațiilor”** (`provocare.js`), sub card. Vin 3 tentații pe rând. La final vezi cu câte săptămâni s-a mutat scopul tău și în câte ai ajunge cu încă 10 lei pe săptămână. Folosește cifrele scrise de jucător și se recalculează când le schimbi. 9 teste.

Verificat cu Playwright (1440×900 și 390×844, `?viu`): jocurile jucate cap-coadă cu mecanicile noi. Contrast AA, fără scroll orizontal, fără erori în consolă, focusul trece la rezultat după fiecare alegere. Testele: 212 cu `node --test` și ambele e2e trec. Capturi: `docs/capturi/etapa-3-bursa/`, `etapa-3-familia/`, `etapa-3-labirint/`.

## Runda de închidere (18 decembrie 2026, seara)
Nu s-a schimbat designul și nu s-au adăugat mecanici. Logica banilor n-a fost atinsă: în `banking-motor.js` am schimbat doar `leiText` (text), încărcarea lui `js/lei.js` și un comentariu, iar `familia/js/logica.js` e neatins. Jurnalul: `docs/CHANGELOG-REDESIGN.md`.

### Ce s-a rezolvat
1. **Sondajul: 73 peste tot.** Toate aparițiile foloseau deja 73, deci în jocuri n-a fost nimic de schimbat. `CLAUDE.md` are acum lista verificată de echipă. Cifrele care nu sunt în listă (19 „investiții”, 25 „să economisească”, 36% „buget”, 64 „de la părinți”, plus folosirea lui 36 din 73 la estimare) sunt în `docs/CIFRE-SONDAJ.md`, cu statusul „de verificat”. Două dintre ele apar pe ecran, în The Maze.
2. **„12000 de luni” în Familia.** `luniText(n)` scrie „mai mult de 5 ani” peste 60 de luni (`LIMITA_LUNI`). `plan().luni` păstrează cifra exactă. Teste pentru economii 0, 1 leu, 50 de lei și 1.000 de lei, pentru limita 60/61 și pentru fraza „Fără cumpărăturile…”, care nu se mai repetă.
3. **44 px pe butoanele de tentație.** Regula nouă e `.tentatie-butoane .buton { min-height: 44px; }` în `banking.css`. Celelalte `buton-mic` (Pune / Scoate) au rămas atunci la 40 px, pentru că cererea a fost doar despre tentații. (Rezolvat în sesiunea 2B: toate au 44 px, regula separată pentru tentații s-a scos.) Măsurat: 40 px înainte, 44 px după, la 360, 390 și 1440 px, fără scroll orizontal.
4. **Anunțul dublu.** Cauza: focus pe textul rezultatului + același text în `#anunt` (aria-live). Am scos `anunta()` în `banking-ui.js` (`alegeTentatia`) și în `labirintul/joc.js` (provocarea). Familia nu avea problema: focusul rămâne pe butonul scopului, deci rezultatul vine doar din anunț. Verificat în DOM: după alegere, focusul e pe `#tentatie-rezultat`, `#tentatie-lab-titlu` sau `#provocare-rezultat`, iar `#anunt` rămâne gol.
5. **„de lei” peste tot în fraze.** E un fișier nou, `js/lei.js` (`Lei.leiText`), cu 3 teste în `js/teste/lei.test.js`. Îl folosesc:
   - `banking-motor.js` (`leiText`, textul plății surprizelor), `banking-final.js` (toate frazele, plus „Îți mai lipsesc…”, care acum scrie corect și „15 lei”);
   - `banking-tentatii.js` și `scop-familie.js` (au trecut pe funcția comună);
   - `banking-ui.js` (`leiFraza`: surpriza, anunțul „Ai pus…”, descrierea graficului);
   - `familia/js/luna.js` (`leiFraza`: toate frazele cu sume).

   Cifrele singure (antet, prețuri pe raft, butoanele „500 lei”, tabele, chip-urile scopurilor) au rămas „120 lei”: unele sunt citite de teste și nu sunt fraze. 5 aserțiuni din `banking-final.test.js` au trecut pe „de lei”.
6. **Raftul din Familia.** Am încercat, pe rând (390×844, CPU 4×, `?viu`, scroll de sus până jos în 3 s, măsurat cu rAF și raportat ca fps la 60 Hz):
   - **Baza:** trecerea „rece” (prima, imediat după ce intri în magazin) a dat 55,3 și 55,9 fps, cu 29–39 de cadre peste 20 ms. Trecerile următoare: ~60 fps.
   - **`content-visibility: auto`** pe `#raft-magazin .categorie` (`contain-intrinsic-size: auto 440px`): 59,9, 59,6 și 59,6 fps, cu 2–7 cadre lente. **Păstrat.**
   - **Mai puține elemente cu backdrop-filter pe raft și `will-change`:** n-au mai avut ce urca, scroll-ul era deja la plafonul de 60. Nu le-am păstrat, deci n-am scos sticlă de nicăieri.
   - **Diferența față de vechiul 48–51:** măsurătoarea veche s-a făcut cu Playwright, iar asta cu chrome-devtools, pe ecranul real (180 Hz). Cifrele nu se compară 1:1. Comparația de mai sus (baza / cu schimbarea) e făcută în aceleași condiții.
7. **Fonturile vechi** (`anybody-*`, `atkinson-next-*`) sunt mutate în `_arhiva-fonturi/`, după ce grep-ul a arătat că nimic nu le mai folosește.
8. **Ramura:** `REDESIGN-STARE.md` și `REDESIGN.md` spun acum `banking-v2`.

## Sesiunea 2A: fundalul și paleta „liquid glass” (gata, 18 decembrie 2026)
Regulile tuturor sesiunilor 2A–2E sunt în `docs/REGULI-STICLA.md`. Skill de design folosit în sesiune: doar `impeccable` (pentru `PRODUCT.md` și `DESIGN.md`).

### Paleta 2A: valorile și de ce
6 tente, în `css/base.css`:
| Tentă | Valoare | Hex aproximativ | De ce |
|---|---|---|---|
| Ceață | `oklch(0.972 0.006 250)` | `#F2F5F9` | fundal luminos, foarte puțin rece, ca textul de cerneală să aibă 14,5:1 |
| Cerneală | `#1B2430` | `#1B2430` | rămâne: e culoarea logo-ului și a textului |
| Albastru-ceață (Banking) | `oklch(0.80 0.055 245)` | `#A1C2DF` | albastrul vechi, dar desaturat și deschis: doar tentă de lumină |
| Trandafir prăfuit (The Breadwinner) | `oklch(0.80 0.055 12)` | `#DFB0B4` | carminul vechi, stins |
| Lavandă (The Maze) | `oklch(0.80 0.055 295)` | `#C0B7DE` | violetul vechi, stins |
| Lumina caldă | `oklch(0.92 0.045 80)` | `#F5E2C4` | a doua lumină, comună; fără ea fundalul arăta rece și plat |

Toate trei tentele de joc au aceeași luminozitate și aceeași saturație (L 0,80, C 0,055): doar nuanța diferă, deci niciun joc nu „strigă” mai tare.

Pe roluri (`css/tokens-jocuri.css`), cu nuanța fiecărui joc (245 / 12 / 295):
| Rol | Valoare | Hex Banking | Folosit pentru |
|---|---|---|---|
| `--joc-fundal` | `oklch(0.968 0.008 h)` | `#F0F5FA` | ceața paginii |
| `--joc-suprafata` | `oklch(0.99 0.004 h)` | `#FAFCFE` | baza sticlei (68–80%) |
| `--joc-nuanta` | `oklch(0.935 0.018 h)` | `#E0EBF5` | piste de bare, etichete |
| `--joc-scena` | `oklch(0.925 0.022 h)` | `#DBE8F4` | sticla nuanțată: antet, BREAKING, blocuri mari |
| `--joc-text` | `oklch(0.25 0.03 250)` | `#162330` | cerneala (aceeași în toate jocurile) |
| `--joc-text-2` | `oklch(0.45 0.035 h)` | `#455868` | text secundar |
| `--joc-accent` | `oklch(0.44 0.085 h)` | `#24577E` | singurul accent: butonul principal, sume, bare, iconițe |
| `--joc-pe-accent` | `oklch(0.985 0.004 h)` | `#F8FAFD` | textul de pe accent |
| `--joc-urca` / `--joc-scade` | `oklch(0.43 0.08 160)` / `oklch(0.46 0.13 28)` | `#1F5D40` / `#93342C` | stări, mereu cu + / − sau cuvânt |

Contrast calculat (script Node, OKLCH → sRGB, WCAG), cel mai slab caz din cele 3 jocuri:
- cerneală pe ceață 14,5:1; text secundar pe ceață 6,75:1, pe scenă 5,95:1;
- accent pe ceață 7,03:1, pe scenă 6,19:1; text deschis pe accent 7,38:1;
- urcă / scade pe scenă 6,18 / 6,05:1; cerneală pe tenta de avertisment (Zona de risc) 12:1;
- **peste vârful luminilor** (tentă 50% peste ceață): text secundar 5,11:1. De aceea o lumină nu trece de 50% tentă: la 65%, accentul de atunci cobora la 4,43:1.
- **cazul extrem, trei lumini de tentă suprapuse** (găsit de recenzie): accent 4,69:1, urcă 4,62:1, scade 4,52:1, text secundar 4,50:1. Pentru asta accentul a coborât de la L 0,47 la 0,44, urcă de la 0,48 la 0,43, scade de la 0,50 la 0,46.
- **luciul de pe butonul principal:** la 22% (cât era) textul deschis cobora la 3,9:1 în punctul cel mai luminos; acum e 12% (peste 5,4:1).

Măsurat apoi în pagină cu `js/teste/contrast.js` (pixelii reali de sub text): vezi „Verificat” mai jos.

### Fundalul comun (`css/fundal.css`, nou)
- Două straturi fixe sub tot conținutul: `html::before` (3 lumini mai mici) și `body::before` (2 lumini mari, slabe). Fiecare lumină e un gradient radial: tenta jocului sau lumina caldă, cel mult 50%, care se stinge spre margini. Fără `filter: blur` (costă mult; gradienții sunt deja moi), fără poze.
- Mișcarea: straturile plutesc în sensuri opuse (deplasare, rotire 4–5°, mărire 5–8%), în 44 și 56 de secunde, dus-întors. Doar `transform`.
- `body` devine transparent în jocuri (`html[data-joc] body`), ca luminile să se vadă; fundalul e pus pe `html`.
- Fasciculul de linii din logo (`.fundal-viu`) rămâne deasupra luminilor, în accentul jocului.
- **Telefon (`pointer: coarse`):** fără straturi fixe și fără mișcare. Luminile sunt pictate direct în fundalul lui `html`, repetate o dată pe înălțimea ecranului. Motivul e în „Fps” mai jos.
- **„Reduce motion”:** fundal static. **„Reduce transparency”:** fundalul rămâne, sticla devine aproape opacă.

### Sticla (`css/sticla.css`, actualizat)
- Antetul e aceeași sticlă deschisă în toate cele 3 jocuri (`--joc-scena` 78% + blur), cu text de cerneală. Înainte, Banking și Familia aveau antet închis (90–94% culoare).
- Caseta din BREAKING e sticlă deschisă (suprafață 55%), nu fumurie.
- Butonul principal: luciul coborât la 12% (contrast, vezi mai sus).
- S-a scos regula care stingea luciul pe suprafețele închise (nu mai există suprafețe închise).
- **Rezerve noi:** fără `backdrop-filter`, sticla devine fundal deschis 88% cu margine fină (umbră interioară de 1 px, ca dimensiunile să nu se schimbe); cu `prefers-reduced-transparency`, 96% și fără blur. Înainte, ambele treceau pe culori opace.
- Dialogul „Ieși din joc?”: umbra de sub el e cerneala jocului 30%.
- Pe pagina principală, hover-ul butonului citește `--acasa-umplere` (definit în `home.css`), nu `--hartie`.

### Unde erau culorile vechi (și cu ce le-am înlocuit)
Căutare: `#23466E`, `#A8325E`, `#5B3F8C`, `#E6ECE4`, galbenul și caisa, `--bursa`, `--familia`, `--labirintul`, `--hartie`, `--culoare-joc`.
| Fișier | Ce era | Acum |
|---|---|---|
| `css/base.css` | cele 4 culori în `:root`; `body`, `::selection`, focusul, dialogul „Ieși din joc?” pe `--hartie`; `--culoare-joc` pe `body.banking/familia/labirint`; blocul nefolosit `.pagina-joc` | paleta nouă (6 tente); ceață și cerneală; `.pagina-joc` scos (niciun HTML nu-l folosea) |
| `css/tokens-jocuri.css` | `--joc-scena` = `#23466E` / `#A8325E`; accentele galben și caisă; `--joc-hover` și accentul Labirint = `#5B3F8C` | rescris: aceleași nume de roluri, valori noi (tabelul de mai sus) |
| `css/viu.css` | `--viu-culoare` = `--bursa/--familia/--labirintul`; cortina, eticheta „+120”, banda de gravură și bara de progres pe `--hartie`; bara pe `--labirintul` | `--viu-culoare` = accentul; cortina = sticla nuanțată cu text de cerneală (`--viu-cortina`, `--viu-pe-cortina`) |
| `css/sticla.css` | antete pe scena închisă; `--hartie` și `--cerneala` în rezerve și pe pagina principală | vezi „Sticla” |
| `jocuri/bursa/banking.css` | doar prin tokenuri; plus 9 locuri unde scena închisă era folosită ca text, iconiță, linie, sau unde textul deschis stătea pe fond închis | iconițe, cursor, FLASH, „ales” pe accent; hover-ul din BREAKING cu text deschis; Zona de risc pe tenta de avertisment (înainte, cerneală plină); barele-fantomă gri-albastre |
| `jocuri/familia/familia.css` | `--familia` (3 locuri: bara de acoperire, segmentele, pulsul) și `--hartie` (1); `--joc-scena` folosit ca text, linie, contur sau bară în 39 de declarații | toate pe `--joc-accent`; textul deschis de pe cerneală pe `--joc-fundal` (4 reguli); săptămâna „acum” are contur gros de cerneală (înainte, doar altă culoare decât „făcută”) |
| `jocuri/labirintul/labirint.css` | `--labirintul` (4 locuri: liniile hărții, rama dublă, cardul profilului) | `--joc-accent` |
| `js/viu.js` | confetti în hex vechi (`CULORI`) | hex din paleta nouă (accent, tentă, cerneală, lumina caldă) |
| `js/emblems.js` | nicio culoare (desenează doar forma; culoarea vine din CSS) | neschimbat |
| `jocuri/labirintul/card.js` | `HARTIE`, `VIOLET` | `CEATA` `#F5F3F9`, `LAVANDA` `#56487C` (cerneala rămâne) |
| `jocuri/*/index.html` | `theme-color` `#23466E` / `#A8325E` / `#E6ECE4`; logo-ul „hârtie” în Banking și Familia | `theme-color` = ceața jocului; logo-ul în cerneală; `css/fundal.css` legat după `tokens-jocuri.css` |
| `css/home.css`, `index.html` | prima pagină | **neschimbată ca aspect.** Culorile vechi s-au mutat din `base.css` într-un bloc temporar din `home.css`, pe `body.acasa` (singurul loc unde mai apar). Verificat: panourile, focusul și hover-ul au exact culorile de dinainte. |
| graficele din Banking | culorile vin din tokenuri (`--urca`, `--scade`, accentul) | linia de sub start e acum și întreruptă (`stroke-dasharray`), nu doar roșie; semnul + / − rămâne în text |

### Recenzia paletei (sub-agent separat, care n-a văzut munca)
- **Culori vechi:** zero în jocuri. Singurele rămase sunt pe prima pagină (blocul temporar din `css/home.css` și `--culoare-joc` în `js/panels.js:57`, JS-ul paginii principale). **Variabile rupte:** niciuna.
- **Contrast, calculat independent:** totul trece pe sticlă, pe antet, pe BREAKING, pe avertizare și pe butonul principal. A găsit două puncte la limită: urcă / scade puse direct pe vârful unei lumini (4,37–4,45:1) și accentul acolo unde se suprapun trei lumini (4,12–4,25:1). Acum nu stau acolo, dar am reparat oricum: valorile noi trec și în cazul extrem (vezi „Paleta 2A”).
- **În browser,** `contrast.js` pe ecranele de start, la 1440 și 390, cu scroll la 0, 400 și 1200: 0 probleme.
- **Alte observații:**
  - pe grafic, urcă și scade aveau aceeași luminozitate, deci se deosebeau doar prin roșu / verde. **Reparat:** linia de sub start e întreruptă;
  - cele 8 culori ale profilurilor din The Maze (`jocuri/labirintul/date.js`) sunt saturate; nu sunt culori vechi, dar țin de 2E;
  - `--joc-linie` are 1,7:1 pe fundal: merge pentru linii decorative, nu pentru marginea unui câmp (acolo trebuie 3:1). De urmărit în 2C–2E; câmpurile actuale au marginea în `--joc-text-2`.

### Logo
Din `assets/logo/`, varianta **în cerneală** (`equi5-logo-cerneala.png`) se vede pe fundalul deschis. Acum o folosesc toate cele 3 jocuri (Labirint o folosea deja). N-a fost nevoie de un logo nou. Varianta „hârtie” rămâne doar pe pagina principală.

### Fps (390×844, CPU 4×, Playwright cu GPU pornit)
Playwright fără GPU calculează sticla pe procesor și dădea cifre false (29 fps pe calculator, cu fundalul în mișcare). Chrome-ul real prin chrome-devtools n-a mers: fereastra lui reda 1 cadru pe secundă, probabil minimizată. Deci am măsurat cu Playwright, cu GPU-ul pornit.
| Moment | fps |
|---|---|
| Calculator 1440×900, fundalul în mișcare (CPU 1× și 4×) | 60 / 60 |
| Banking, scroll pe luna 1 | 58,5–60 |
| The Maze, ușa aleasă + cartea următoare | 59–60 |
| Raftul din Familia, scroll: 2 straturi fixe statice | 49,8 (min 45,3) |
| Raftul din Familia, scroll: luminile pictate în `html` (păstrat) | **50,4** (min 49,4) |
| Raftul din Familia, scroll: fără fundal deloc | 51,3–52,4 |

Pe raft, diferențele sunt la nivelul zgomotului (6 măsurători la fiecare). Raftul era la limită și înainte (48–51 cu Playwright, în etapa 1). **Nu am scos sticlă de nicăieri.** Pentru telefon, am renunțat doar la straturile fixe și la mișcarea fundalului.

### Verificat
- `node --test`: 226 / 226. Ambele e2e (`inapoi-ecran`, `sume-campuri`) trec.
- Contrast AA cu `js/teste/contrast.js`, la 1440×900, 390×844 și 360×800, pe 11 ecrane: Banking (luna, BREAKING, Zona de risc, finalul), Familia (lista, magazinul cu coșul, luna cu „Câți pui în cont”, finalul cu scopul), Labirint (startul, ușile, rezultatul cu provocarea). Toate 33 de capturi trec, fără erori în consolă și fără scroll orizontal. Am verificat și că detectorul prinde o greșeală pusă intenționat (text gri pe fundal: 1,8:1, semnalat).
- „Reduce transparency” (emulat prin CDP): antetul și sticla la 96%, fără blur; contrastul trece.
- „Reduce motion”: fundalul static (`animation: none` pe ambele straturi); contrastul trece.
- Fără `backdrop-filter` (simulat: blocul `@supports not` forțat, blur oprit): sticla 88% cu margine fină; contrastul trece.
- Detectorul Impeccable pe fișiere și pe cele 3 pagini servite: 0 probleme. Doar avertismente vechi (`bounce-easing`; în Labirint, un cuvânt singur pe ultimul rând).
- Capturi: `docs/capturi/2a/` (câte una per mărime, plus BREAKING, luna din Familia, rezultatul din Labirint și pagina principală neschimbată).

## Sesiunea 2B: componentele comune din sticlă (gata, 18 decembrie 2026)
Skill de design folosit: doar `impeccable` (fluxul „extract”: adunat ce se repeta într-o singură sursă).

### Unde stă fiecare componentă
| Componentă | Forma și stările | Suprafața (sticla) |
|---|---|---|
| Focus | `css/componente.css` (1) | – |
| Butoane: `.buton`, `.buton-plin`, `.buton-linie`, `.buton-mic` | `css/componente.css` (2) | `css/sticla.css` (nuanța din `currentColor`, luciul) + `css/viu.css` (umplerea care alunecă) |
| „Înapoi” (`.inapoi`) și logo-ul (`.marca`) | `css/componente.css` (3) | `css/sticla.css` |
| Câmpuri de text | `css/componente.css` (4) | în componente.css: sticlă fără blur (82%) |
| Carduri | `css/componente.css` (5) | `css/sticla.css` (aceeași listă de clase) |
| „Ieși din joc?” | `css/componente.css` (6) | `css/sticla.css` |
| Antet | `css/componente.css` (7) | `css/sticla.css` |
| Bara de jos | `css/componente.css` (8) | `css/sticla.css` |

`componente.css` se încarcă după `fundal.css` și înaintea CSS-ului jocului. Specificitatea e mică (o clasă sau `:where`), deci jocul își poate schimba așezarea (lățimea câmpului, padding-ul unui card mare, antetul de pe loc din The Maze), dar nu mai are voie să redefinească componenta.

### Ce s-a scos (duplicate)
- `banking.css`, `familia.css`, `labirint.css`: `.buton` și variantele lui, hover / apăsat / dezactivat / ales, focusul, antetul (forma, `.marca`, `.nume-joc`, `.sume-antet`), stilul câmpurilor, forma cardurilor, umbrele barei de jos (oricum le acoperea sticla), regulile pentru „Câți pui în cont” și Zona de risc care repetau culorile normale (din 2A, `--joc-pe-scena` e chiar cerneala).
- `base.css`: „Înapoi”, logo-ul-link și dialogul (prima pagină nu le folosește).
- `tokens-jocuri.css`: colțurile pentru „Înapoi” și dialog.

### Decizii
- **Starea „ales” e aceeași în toate jocurile:** sticla nuanțată (`--joc-scena`) și un contur gros în accent. În Familia, „Joc fără timer”, regretele și scopul ales se umpleau cu cerneală, adică arătau exact ca hover-ul. Acum se deosebesc de hover și se recunosc după contur, nu doar după culoare.
- **Dezactivat: 50% și cursorul „interzis”** (The Maze avea 45%, Banking și Familia aveau cursorul normal).
- **Câmpurile au marginea în textul secundar,** nu în accent (Familia) sau în `--joc-linie` (1,7:1, prea slabă). Așa trec de 3:1, iar accentul rămâne pentru butonul principal. Când e greșit: roșul stins, de 2,5 px; mesajul de lângă câmp spune ce e greșit.
- **Câmpurile nu au blur,** doar fundal translucid de 82%: stau deja pe carduri de sticlă, iar blur peste blur costă fără să se vadă.
- **Câmpul de sumă din Banking are 44 px,** nu 48 ca restul câmpurilor, ca să stea pe același rând cu „Pune / Scoate”.
- **„Înapoi” se umple cu cerneală la hover,** ca butonul secundar (înainte era o nuanță de 16%).
- **Bara de jos nu are umbră aruncată.** Umbra din CSS-ul Familiei era oricum acoperită de muchia sticlei, deci n-a dispărut nimic de pe ecran; regula rămâne „umbră aruncată doar pe antet”.
- **Luciul pe hover: 12%** (era 42%). Pe hover, butonul secundar e umplut cu cerneală; luciul stă chiar sub cursor și cobora textul deschis la 3,9–4,0:1. Asta exista și înainte de 2B, dar ținea de starea „hover” a butoanelor.
- **„Cum se joacă” e card doar în Banking.** În Familia stă în cartea de start; detectorul Impeccable a prins card în card după prima variantă, și am reparat.
- **Ce n-a intrat în componente** (sunt ale unui singur joc și țin de 2C–2E): `.scop` și graficele din Banking; `.varianta`, „− număr +”, `.cos-comutator` din Familia; `.usa` și `.scop` din The Maze. „− număr +” a primit totuși 44 px.
- **Textul n-a fost atins.** Sumele singure (antet, prețuri, butoane) rămân „120 lei”; „de” rămâne doar în fraze, prin `js/lei.js`.

### 44 px
Testul nou `js/teste/tinte-44.e2e.js` măsoară tot ce se atinge (butoane, câmpuri, linkuri, `<summary>`, etichetele cu bifă) pe 86 de ecrane din cele 3 jocuri, la 1440, 390 și 360. La început a picat, cu 1.222 de ținte sub 44 px:
| Ce | Înainte | Acum |
|---|---|---|
| `.buton-mic` (Pune, Scoate, Pune tot, Vezi firmele, Intră în Zona de risc, Joc fără timer, Amână, Lasă-l…) | 40 px | 44 px |
| câmpurile de sumă din Banking | 40 px | 44 px |
| „− număr +” din coș (`.pas-cant-mic`) | 40 px | 44 px |
| cifra din „− număr +” | 40 px lățime | 44 px |
| titlurile categoriilor de pe Listă (Casa, Facturi…) | 37 px | 44 px |
| logo-ul din antet (link) | 20–24 px | 44 px (imaginea are aceeași mărime) |
Acum trece: 3.481 de ținte, toate cel puțin 44 × 44 px.

### Verificat
- `node --test`: 226 / 226. `inapoi-ecran.e2e.js`, `sume-campuri.e2e.js` și `tinte-44.e2e.js` trec.
- Script Playwright (în scratchpad, nu în proiect), pe 26 de ecrane × 3 mărimi (1440×900, 390×844, 360×800): Banking (întrebarea, luna, câmpul greșit, BREAKING, tentația, Zona de risc, finalul, „Ieși din joc?”), Familia (lista, starea „ales”, magazinul cu căutarea, foaia coșului, „Câți pui în cont”, cărțile, finalul), The Maze (start, ușile, cardul). Plus hover (cu mouse) și focus de la tastatură pe butonul secundar, butonul principal și un câmp.
  - contrast AA cu `js/teste/contrast.js`: 0 probleme;
  - focus vizibil peste tot: contur continuu de 2 px;
  - fără scroll orizontal, fără erori în consolă;
  - „reduce transparency” (emulat prin CDP): 0 probleme;
  - fără `backdrop-filter`, cu blocul real de rezervă din `sticla.css`: 0 probleme;
  - cu mișcarea pornită (`?viu`): o singură semnalare, confetti peste eticheta „Cât pui deoparte” din The Maze (falsă, se vede în captură).
- Fps pe telefon (390×844, CPU 4×, Playwright cu GPU, scroll de sus până jos în 3 s, 3 probe), cu sticla nouă / fără ea: lista din Familia 58,8–60,1 / 59,6–60,4; startul din Banking 60,1–60,2 / 60,2–60,3; luna 1 din Banking 60,2–60,3 / 60,1–60,2. **N-am scos sticlă de nicăieri.**
- Detectorul Impeccable: pe fișiere, 0 probleme (doar notițe vechi despre mărimile de font din jocuri, pentru 2C–2E); pe cele 3 pagini servite, 0 probleme.
- grep pentru culorile vechi în fișierele atinse: 0.
- Prima pagină: arată la fel, fără erori, fără scroll orizontal (`docs/capturi/2b/2b-acasa-neschimbata-*.png`).
- Capturi: `docs/capturi/2b/`, câte una per mărime pentru luna din Banking, „Ieși din joc?”, lista și magazinul din Familia, ușile și cardul din The Maze, plus BREAKING, tentația, câmpul greșit, starea „ales”, coșul și „Câți pui în cont”.

## Sesiunea 2C: Banking în sticlă (gata, 18 decembrie 2026)
Banking folosește componentele din 2B; în `banking.css` au rămas doar așezarea și ce ține numai de joc.

### Ce s-a schimbat
- **Un singur accent pe ecran:** Totalul din antet (suma care contează) și butonul principal. Pe final, bara ta din „Același an, jucat altfel”. Iconițele, etichetele FLASH / BREAKING / Tentație, bara spre scop și cercurile de pe grafic au trecut în cerneală.
- **Iconițele tipurilor:** cercul din spate are aceeași nuanță la toate (`--joc-nuanta`). Înainte avea 6 culori, de la sigur la riscant, adică informație doar prin culoare; riscul se citește din textul fiecărui tip și din tabelul de pe final.
- **Graficele** (`blocGrafic()` în `banking-ui.js`):
  - un singur strat de sticlă: graficul nu mai are cutia lui, stă direct în cardul tipului, sub o linie fină;
  - seriile se deosebesc prin formă: linia care urcă e plină, cea care scade e întreruptă (8 / 5), startul e punctat cu puncte rotunde, luna în care ai pus bani e un cerc gol;
  - legendă desenată sub grafic (funcția nouă `legendaGrafic()`), cu aceleași forme mici și text; a înlocuit nota din paranteză;
  - reparat: după animația de la „Luna următoare”, linia care scade rămânea plină (JS-ul lăsa `stroke-dasharray` scris pe ea). Acum stilul se șterge la finalul animației;
  - graficul are cel mult 28rem lățime: textul din SVG crește cu graficul și ajungea la ~24 px pe calculator;
  - lista lunilor e câmpul comun (48 px, săgeata nativă). Înainte avea 40 px.
- **Bara spre scop:** sticlă nuanțată (ca antetul), procentul e acum cifra mare din dreapta (`.scop-procent`), bara e o linie fină de cerneală. `#scop-text` rămâne (îl citește `js/viu.js` pentru confetti).
- **Știrile:** nivelurile se deosebesc prin contur și etichetă: Știre (margine fină), FLASH (contur de cerneală, etichetă cu contur), BREAKING (contur, etichetă plină de cerneală).
- **BREAKING și Zona de risc, pe tot ecranul:** sticlă nuanțată 84% cu blur, prin care se vede luna încețoșată; eticheta e o pastilă (plină de cerneală la BREAKING, roșul stins la Zona de risc).
- **Finalul:** scopul în sticlă nuanțată; „Același an, jucat altfel” e un singur card de sticlă, cu barele plate: a ta plină, în accent, fantomele cu contur.
- **Întrebările** de la început și de la final: sticlă (72%) în loc de alb opac.
- **P3 din audit (The Maze):** „Tentația 2 din 3” e acum în titlul care primește focusul, deci cititorul de ecran îl spune. Arată la fel ca înainte (rând mic deasupra titlului).

### Sticla adăugată (în `css/sticla.css`, secțiunea „Banking”)
`.scop-bara`, `.final-scop`, `.fantome` și fundalul `.breaking`, cu rezervele lor (fără `backdrop-filter`: 88–92%; „reduce transparency”: opac).

### Teste noi
- `jocuri/bursa/teste/grafic-forma.e2e.js`: joacă 12 luni, deschide graficele și verifică linia plină / întreruptă / punctată și legenda. A picat întâi (fără legendă), acum trece.
- `jocuri/labirintul/teste/tentatie-focus.e2e.js`: după „O iau”, focusul e pe titlul care conține „Tentația 2 din 3”. A picat întâi, acum trece.
- `js/teste/tinte-44.e2e.js` deschide acum și graficul și firmele; a picat pe lista lunilor (40 px), acum trece.

### Verificat
- `node --test`: 226 / 226. Toate cele 5 e2e trec (`tinte-44`: 5.236 de ținte pe 92 de ecrane).
- Tot jocul, de la întrebare la final, la 1440×900, 390×844 și 360×800 (97 de verificări pe mod): scopul greșit, luna 1, câmpul greșit, graficele cu cursorul pe ele, firmele, tentația, Zona de risc, avertizarea, monedele, BREAKING, finalul, fantomele, tabelul, răspunsul de pe final, „Ieși din joc?”. Contrast AA (`contrast.js`), focus, scroll orizontal, consolă: 0 probleme. La fel cu „reduce transparency”, fără `backdrop-filter` și cu mișcarea pornită (singura semnalare: confetti peste titlul din The Maze, falsă, ca în 2B).
- Fps pe telefon (390×844, CPU 4×, 3 probe), cu sticla nouă / fără ea: scroll în luna 4 cu grafic 60,1–60,2 / 60,2–60,3; scroll pe final 58,8–60,4 / 60,1–60,3; apariția BREAKING 59,1–59,2 / 58,6–59,2. **N-am scos sticlă de nicăieri.**
- Detectorul Impeccable: 0 probleme pe fișiere și pe paginile Banking și The Maze. Grep pentru culorile vechi: 0.
- Capturi: `docs/capturi/2c/` (Banking pe toate ecranele de mai sus + tentația din The Maze, câte una per mărime).

## Sesiunea 2D: The Breadwinner în sticlă (gata, 18 decembrie 2026)
Skill de design folosit: doar `impeccable` (fluxul „polish”). Logica jocului și textele n-au fost atinse; nicio clasă sau ID citit de teste nu s-a schimbat.

### Ce s-a schimbat
- **Raftul: un singur strat de sticlă pe container.** Containerul e categoria (`.categorie`, pe Listă, în magazin și la casă): card de sticlă 70% + blur, cu titlul și rândurile dinăuntru plate. Am ales categoria, nu tot raftul, pentru că:
  - categoriile din afara ecranului nu se desenează (`content-visibility: auto` din Promptul 1, păstrat neatins), deci pe ecran sunt cel mult 2–3 straturi de blur;
  - un singur card cât tot raftul ar fi avut mii de pixeli înălțime, cu blur calculat pe tot ce se vede.
- **Căutarea** (lipită sub antet) e sticlă deschisă, rotunjită jos. Înainte era o bandă opacă.
- **„− număr +”**: translucid (82%), fără blur, cu margine în textul secundar (peste 3:1). Butonul dezactivat e la 50%, ca restul.
- **Coșul:**
  - pe calculator, un singur panou de sticlă (72%);
  - pe telefon, `.cos` rămâne fără sticlă (e fix, regula din `sticla.css`), iar sticla stă pe bară și pe foaie (84%, mai deasă, pentru că acoperă tot raftul);
  - totalul de jos (`.cos-jos`) e o placă deasă (90%) cu blur mic (8 px). Înainte, rândurile care treceau pe sub el se citeau prin el.
- **Stările se disting prin formă** (testul nou, mai jos):
  - **produsul ales:** rândul nuanțat are și contur (umbră interioară, deci nu se mișcă nimic la primul „+”), iar cifra e îngroșată, în accent;
  - **varianta aleasă din cărți:** starea „ales” comună (sticla nuanțată, contur gros în accent); celelalte se estompează și rămân subțiri;
  - **pașii din antet:** pasul curent e plin de cerneală și îngroșat. Înainte era plin de accent, adică al doilea accent pe ecran, lângă butonul principal;
  - **cămara:** „ajunge” n-are chenar, „se termină” are chenar întrerupt, „gol” are chenar plin de 2 px în roșul stins (tenta de avertisment) și cuvântul colorat. Cuvintele erau și înainte; culoarea „gol” era o umplere opacă;
  - **ceasul magazinului la 30 de secunde:** chenar de 2 px (era 1 px, doar altă culoare).
- **„Câți pui în cont?” și pușculița:** sticla nuanțată (78% + blur), ca antetul. Înainte, umplere opacă.
- **Finalul:** măsurătorile, scopul („Pentru ce strângeți?”) și bonul sunt carduri de sticlă; „Ce s-a întâmplat la tine” rămâne listă simplă (card în card, sau prea multe carduri la rând, ar fi greșit).
- **Mesajul lui Matei:** card de sticlă, cu conturul gros în accent.
- **Variantele din cărți și comutatorul coșului:** translucide (70%), fără blur propriu (stau deja pe sticlă).
- **Reparat:** în bon, suma nu se mai rupe pe două rânduri („5.754 / lei”, la 390 px pe final).

### Sticla adăugată (în `css/sticla.css`, secțiunea „The Breadwinner (sesiunea 2D)”)
`.categorie`, `.cautare`, `.cos` (doar pe calculator), `.cos-foaie` (84%), `.cos-jos` (placă cu blur mic), `.bloc-cont` (nuanțată); în lista cardurilor comune: `.matei`, `.bon-mare`, `.masuratori`, `.bloc-scop`. Toate au rezervele lor (fără `backdrop-filter`: 88–92%; „reduce transparency”: 96% sau opac). `.cos-jos` a ieșit din lista sticlei comune: e folosit doar în Familia și are regula lui.

### Fps (390×844, CPU 4×, Playwright cu GPU, scroll de sus până jos în 3 s, 3 probe)
| Moment | Înainte de 2D | Cu sticla din 2D | Cu 2D, dar fără blur pe categorii și căutare |
|---|---|---|---|
| Raftul, prima trecere | 60 / 60 / 60 | 60 / 60 / 60 | 60 / 60 / 60 |
| Lista cu 20 de produse | 60 / 52,2* / 60 | 60 / 60 / 58,7* | 60 / 60 / 60 |
| Luna, săptămâna 1 | 60 / 60 / 60 | 60 / 60 / 60 | – |
| Foaia coșului, plină (40 de produse), scroll în foaie | – | 60 / 60 / 60 | – |
\* o singură sacadare într-o probă (o dată și înainte de 2D), la nivelul zgomotului. **N-am scos sticlă de nicăieri.** `content-visibility` de pe categorii (Promptul 1) a rămas neatins.

### Teste noi
`jocuri/familia/teste/stari-forma.e2e.js`: la 1440 și 390, joacă până în cămară și verifică forma fiecărei stări (produs ales, pas curent, varianta aleasă, cele 3 stări din cămară, cu cuvântul lor): 28 de verificări. **L-am scris după schimbarea de CSS, nu înainte.** Ca dovadă că prinde o greșeală: cu `$env:STRICA="1"` scoate contururile și pică.

### Verificat
- `node --test`: 226 / 226. Toate cele 6 e2e trec (`tinte-44`: 5.260 de ținte pe 92 de ecrane).
- Tot jocul, la 1440×900, 390×844 și 360×800 (56 de ecrane pe mod): lista, lista cu produse, magazinul, magazinul derulat cu coșul plin, foaia coșului, casa, plata, cele 4 săptămâni (înainte și după cărți), finalul înainte și după răspunsuri, „Ieși din joc?”. Contrast AA (`contrast.js`, la 4 poziții de scroll pe ecranele lungi), fără scroll orizontal, fără erori în consolă: 0 probleme. La fel cu „reduce motion”: 0.
- **Semnalări false, verificate:**
  - „reduce transparency” și fără `backdrop-filter`, la 360 și 390: 2 texte cu 4,0:1, exact când un rând intră sub antet. „Fundalul” măsurat e `--joc-linie`, marginea de 1 px a antetului, care taie primul pixel al rândului. Textul e pe jumătate sub antet (riscul era deja la „Riscuri”);
  - cu mișcarea pornită (`?viu`): semnalări doar în prima secundă a unui ecran (cifrele din antet în rostogolire, titlul care intră). Repetat după 1,5 s: 0;
  - în primele rulări, butoane fără text și contrast mic pe butoane: erau tranziții prinse la jumătate de scriptul meu (verificarea de contrast ascunde textul și îl pune la loc; butoanele au tranziție de culoare). Cu tranzițiile oprite doar în script: 0.
- Capturile din Playwright cu GPU pornit nu desenează textul de pe butoanele cu blur. De aceea, capturile și contrastul se fac fără GPU, iar fps-ul cu GPU.
- Detectorul Impeccable: 0 probleme pe `familia.css`, `sticla.css`, `index.html` și pe pagina servită (doar notițele vechi despre culori nedocumentate). Grep pentru culorile vechi: 0.
- Capturi: `docs/capturi/2d/` (26: lista, magazinul, casa, plata, săptămâna 2 cu cămara, săptămâna 4 cu cărțile, finalul, „Ieși din joc?”, la 1440, 390 și 360; foaia coșului la 390 și 360).

## Sesiunea 2E: The Maze în sticlă (gata, 18 decembrie 2026)
Skill de design folosit: doar `impeccable` (fluxul „polish”). Logica jocului n-a fost atinsă; în `joc.js` s-a adăugat doar clasa `.principal` pe harta drumului (afișare).

### Ce s-a schimbat
- **Ușile** stau în cartea de sticlă și nu mai au blur propriu: sunt translucide (70%), cu margine în textul secundar amestecat cu linia (un singur strat de sticlă pe container). Se deosebesc prin literă (A–D, aceeași și pe hartă, lângă deschiderea din perete) și prin poziție (grila 2 × 2 pe calculator, lista de sus în jos pe telefon). Ușa aleasă e plină în accent, celelalte se estompează.
- **Progresul din antet:** răscrucea de acum e plină în accent ȘI de două ori mai lată; cele făcute sunt pline de cerneală, cele care urmează doar contur. Înainte, „făcută” și „acum” erau amândouă pastile pline, diferite doar prin culoare.
- **Cele 8 culori ale profilurilor** (verde, albastru, ocru, roșu… din `date.js`) nu se mai folosesc pe ecran și nici pe card. Erau saturate și în afara paletei, iar harta drumului avea 8 plăcuțe pline colorate:
  - harta drumului: plăcuțele profilului tău sunt pline în accent, restul sunt translucide, cu contur; toate au litera ușii și a profilului;
  - medalia: inelele și discul în accent; numele profilului în cerneală (un singur accent sus);
  - scopul ales: starea „ales” comună (sticla nuanțată, contur gros în accent), bulina radio în accent;
  - cardul cu scopul: sticla comună, fără nuanța profilului.
- **Cartea, cardul cu scopul și scopurile** erau deja sticlă (din sticla.css); s-au scos fundalurile opace din `labirint.css`, care erau oricum acoperite.

### Cardul descărcabil (`card.js`, PNG 1080×1920)
- **Reparat: logo-ul lipsea din PNG.** `descarca()` citea `r[4]` dintr-o listă cu 4 elemente (0–3), deci logo-ul era mereu `undefined`. Acum `r[3]`. Testul nou a picat întâi pe asta (0 pixeli de logo), apoi a trecut.
- **Sticla desenată** (în canvas nu există `backdrop-filter`):
  - fundal de ceață cu 3 lumini difuze (lavanda și lumina caldă, cel mult 50%);
  - un panou alb 50%, rotunjit, prin care luminile se văd;
  - luciu în colțul de sus, muchie albă mai puternică sus, contur fin;
  - rama dublă în lavanda închisă (ca pe ecran).
- Medalia și numele profilului în lavanda închisă, restul în cerneală. Contrast pe cel mai închis pixel al panoului: cerneală 11,2:1, lavanda 5,7:1.
- **Verificat pe PNG-ul salvat** (descărcat prin butonul „Descarcă cardul” și citit înapoi pixel cu pixel), nu pe ecran: `jocuri/labirintul/teste/card-png.e2e.js`. Capturi: `docs/capturi/2e/2e-labirint-card-descarcat-*.png`.

### Sticla schimbată (în `css/sticla.css`)
- `.usa` a ieșit din lista sticlei cu blur și din rezerve (ușile sunt translucide, în `labirint.css`).
- Scopul bifat: sticla nuanțată (`--joc-scena` 88%), nu nuanța profilului.

### Fps (390×844, CPU 4×, Playwright cu GPU, 3 probe)
| Moment | fps |
|---|---|
| Alegi o ușă: jetonul merge pe hartă, vine cartea următoare (3 s) | 58,0* / 60 / 60 |
| Scroll pe rezultat, de sus până jos | 60 / 60 / 60 |
\* o singură sacadare la prima ușă dintr-o probă. **N-am scos sticlă; ușile au pierdut blur-ul propriu** (stau într-o carte de sticlă, deci nu se vedea).

### Teste noi
`jocuri/labirintul/teste/card-png.e2e.js`: joacă până la rezultat, descarcă cardul și verifică PNG-ul (1080×1920, logo, lumini în fundal, panou mai deschis decât fundalul, muchie luminoasă, contrastul celor 2 culori de text pe panou).

### Verificat
- `node --test`: 226 / 226. Toate cele 7 e2e trec.
- The Maze la 1440, 390 și 360 (start, ușile la răscrucea 1 și 5, ușa aleasă, rezultatul, rezultatul completat, „Ieși din joc?”): contrast AA, fără scroll orizontal, fără erori. La fel cu „reduce motion” și „reduce transparency”.
- **Semnalări false, verificate:**
  - fără `backdrop-filter` și cu mișcarea pornită: texte aproape în întregime deasupra ferestrei (se vedea o fâșie de 2–5 px), unde unealta măsoară marginea ecranului;
  - cu mișcarea pornită: bara de progres de 2 px din `viu.css`, fixă sus, în accent. Unealta n-o vede ca strat care acoperă (nu primește click-uri). Cu bara ascunsă doar în script: 0;
  - imediat după alegerea unei uși: scriptul prindea schimbarea cărții (replica → întrebarea). Verificat pe replică stabilă: 0.
- Detectorul Impeccable: 0 probleme pe fișiere și pe pagina servită. Grep culori vechi în fișierele atinse: 0.
- Capturi: `docs/capturi/2e/` (21).

## Verificarea finală a Promptului 2 (sub-agent separat, 18 decembrie 2026)
Un sub-agent care n-a văzut munca a trecut prin tot site-ul cu scripturile lui. N-a modificat nimic. Verdicte:
1. **Culori vechi: trece.** Apar doar pe prima pagină (`css/home.css`, atributele `style` ale panourilor din `index.html`, `js/panels.js:57`, `theme-color` din `index.html:7`), adică în excepția documentată. În CSS-ul jocurilor, doar `--joc-*`. A găsit nedocumentat `#fff` la cursorul-inel din `viu.css` (decorativ, cu `mix-blend-mode`); acum e trecut în CLAUDE.md, ca și `theme-color`.
2. **Contrast AA: trece.** Banking și Familia: 0 semnalări la cele 3 mărimi. The Maze: o semnalare, verificată de el ca falsă (text aproape tot deasupra ferestrei). Limită: interiorul Zonei de risc nu l-a prins scriptul lui (a fost verificat în 2C).
3. **Informația nu depinde doar de culoare: trece.** Graficele, știrile, stările din Familia, ușile, progresul și harta drumului au formă sau etichetă.
4. **Logica neatinsă: trece.** 226 / 226 și toate cele 7 e2e. În `git diff`, schimbările de logică sunt toate cele documentate la „Etapa 3”, „Decizii luate în etapa 3” și „Runda de închidere”.
5. **Prima pagină: trece.** Fără erori, fără scroll orizontal, panourile se deschid (hover, tap, tastatură), linkurile merg, ecranul de încărcare se termină în ~2 s.

Mărunțișuri rămase (nu blochează): cod mort `--culoare-profil` în `joc.js`; o sumă cu zecimale pe finalul Familiei, mai veche (vezi „De decis”).

## Sesiunea 3A: prima pagină nouă, etapele 1 și 2 (gata, 18 decembrie 2026)
Promptul e în `docs/PROMPT-3.md` (copiat cuvânt cu cuvânt, cu împărțirea pe sesiuni 3A–3D). Skill de design folosit: doar `impeccable` (etapa 2, structura).

### Etapa 1: referința
Studiată cu chrome-devtools la 1440×900 și 390×844; observațiile sunt în `docs/PRIMA-PAGINA-REFERINTA.md`. Pe scurt: cilindru de ecrane văzut din interior, margini încețoșate și colorate (aberație), îndoire după viteză, inerție cu snap, pagina nu derulează (roata învârte caruselul), pixelRatio 1,5 pe telefon, lista numerotată pe un arc, ora locală sus în dreapta. Capturile referinței NU sunt în proiect.

### Etapa 2: arhiva și scheletul
- **Arhivat** (mutat, nu șters) în `_arhiva-prima-pagina/`: `index.html` (copie), `css/home.css`, `js/intro.js`, `js/panels.js`, plus `CITESTE.md`. Grep pe tot site-ul (fără arhivă și docs): nimic nu le mai cere. `js/emblems.js` rămâne (fundalul jocurilor + posterele noi). `assets/logo/equi5-logo-hartie.png` a rămas în `assets/`, nefolosit.
- **Scheletul** (`index.html`):
  - colțul de sus: logo-ul în cerneală (link spre pagină, 44 px), „Banometru / Echipa Equi5, Pitești”, „Ora la noi” (ora României, din `js/acasa.js`; fără JavaScript rămâne ascunsă);
  - `<div class="scena" aria-hidden="true">`: locul scenei WebGL, gol și ascuns până în 3B;
  - `<main>`: titlul „Trei jocuri despre bani” (h1, 900, lățit 125%), o propoziție, apoi lista `<ul class="jocuri">` cu 3 `<li class="joc">`: poster (fasciculul de linii al jocului peste lumina tentei, până la capturile din 3C), `<h2>` cu numele, propoziția „ce afli” și un singur link „Intră” (nume accesibil „Intră în Banking” etc., propoziția ca descriere). Linkul se întinde peste tot cardul, deci tot cardul e clicabil, cu o singură oprire la Tab;
  - jos: „Un proiect Equi5 pentru Banometru”.
- **Fallback-ul** e chiar scheletul: carduri de sticlă cu poster, totul funcțional fără WebGL, fără JS, cu „reduce motion” și „reduce transparency” (96%, fără blur), fără `backdrop-filter` (88% cu margine fină).
- **Sticla** paginii e în `css/sticla.css` (secțiunea „Pagina principală (Promptul 3, sesiunea 3A)”); regulile vechi pentru panouri (`body.acasa .buton`, `.credit`) au fost scoase. `js/sticla.js` urmărește acum `.joc` și `.buton-intra`.
- **Luminile** sunt în `css/fundal.css` (secțiunea „Pagina principală”): toate trei tentele + lumina caldă, statice, cel mult 50% (55% lumina caldă, ca în jocuri). Pe telefon, pictate direct în fundal.
- **„Înapoi” din jocuri:** neschimbat (`../../index.html`), deci duce acum la scheletul nou. Selecția jocului din care vii și intrarea directă la carusel vin în 3D.
- **Propozițiile „ce afli”** de pe carduri sunt noi (scrise după `PRODUCT.md`, fără cifre din sondaj): „12 luni, șase feluri de a-ți ține banii, de la pușculiță la cripto. Afli cât risc îți asumi pentru un câștig.”, „O familie de patru, 11.700 de lei și o lună de cumpărături, facturi și surprize. Afli cât rămâne deoparte.”, „Opt răscruci, câte patru uși. Afli ce fel de economisitor ești și în câte săptămâni ajungi la ce-ți dorești.” Se pot trece prin `copy-editing` + `humanizer` în 3C.

### Teste noi
`js/teste/acasa-schelet.e2e.js` (Playwright, ca celelalte e2e): la 1440×900, 390×844 și 360×800 verifică lista (3 `<li>`, titlu, propoziție, un singur link, numele accesibil), ora, ținte de 44 px, contrast AA (cu `contrast.js`, pe toată pagina), Tab în ordine cu focus vizibil, Enter care deschide jocul, „Înapoi” din The Maze care revine pe pagină, fără scroll orizontal, fără erori, fără 404 și fără cereri spre fișierele arhivate; apoi, la 390×844: fără JavaScript, reduce motion, reduce transparency (fără blur) și fără `backdrop-filter` (blocul de rezervă forțat).

### Verificat
- `node --test`: 226 / 226. Toate cele 7 e2e de dinainte trec, plus cel nou (8 în total).
- chrome-devtools: 1440×900 și 360×800 (DPR 2, touch): fără erori în consolă, fără scroll orizontal, titlul lățit la 125%, ora scrisă.
- Detectorul Impeccable pe fișierele noi: 0 probleme. Recomandările rămase: trei mărimi de text noi (trecute în `DESIGN.md`, la Typography) și culorile albe ale muchiei sticlei (excepția sticlei).
- „Fără WebGL” și fps: încă nu se aplică (nu există WebGL pe pagină). Clipul scurt din `docs/capturi/`: nu l-am făcut, pagina n-are încă mișcare de arătat în afară de hover. `ffmpeg` nu e instalat (contează pentru clipurile din 3C).
- Capturi: `docs/capturi/3a/` (1440, 360, focusul la 390, cele 4 fallback-uri la 390).

## Sesiunea 3B: logo-ul Equi5 din sticlă 3D și intro-ul (gata, 18 decembrie 2026)
Etapa 3 din `docs/PROMPT-3.md`. Skilluri: `gsap-timeline` (coregrafia), fără skill de design (n-a fost nevoie de unul; regula „unul pe etapă” e respectată). Documentația Three.js: Context7 (`MeshPhysicalMaterial`: transmission, thickness, ior, dispersion; `transmissionResolutionScale`).

### Ce am ales la logo: vectorizarea (refăcut după măsurători), nu textul din Nunito Sans
Logo-ul nu e scris cu Nunito Sans (literele sunt linii subțiri de aceeași grosime, alt desen), deci un „Equi5” din Nunito Sans n-ar fi fost logo-ul nostru. N-aveam unelte de vectorizare automată (potrace, Python), așa că am măsurat PNG-ul pixel cu pixel, în browser (unde trece fiecare linie groasă, grosimea ~16 px din 1044), și am refăcut literele din linii drepte, arce de cerc și colțuri rotunjite; burta lui 5 e netezită prin puncte măsurate. Desenul refăcut se suprapune peste PNG (verificat cu o captură, peste imagine). Fasciculul de linii fine e aproximat (30 de curbe între o margine exterioară și una interioară): se recunoaște, nu e linie cu linie.

Forma 3D: fiecare traseu e un **tub de sticlă** cu secțiune ovală (raza 9,5 px față de 8 px în PNG, de 1,35 ori mai adânc decât lat), punctul lui i e o mărgică. Am ales tuburile în locul literelor plate extrudate: o placă plată de sticlă aproape nu refractă (lumina trece drept), iar tubul rotunjit îndoaie ce e în spate și prinde reflexii pe margini. Fasciculul stă în spatele literelor, în cerneală (70%), și se vede îndoit prin cercul lui q și prin bara din mijloc a lui E.

### Cum merge intro-ul
- `js/intro-plan.js` (în `<head>`, înainte de prima afișare): „lung” la prima vizită, „scurt” la a doua din sesiune (`sessionStorage`, cheia `equi5-intro-vazut`), „fara” fără WebGL / cu WebGL pe procesor / cu „reduce motion” / cu „reduce transparency” / în teste. Pune `data-intro` și clasa `intro` pe `<html>`; conținutul stă la opacitate 0,001 (pictat, dar nevăzut).
- `js/intro-sticla.js` încarcă Three.js și GSAP doar atunci, construiește scena (fundalul = aceeași ceață cu lumini, desenată în canvas; logo-ul; reflexii din `RoomEnvironment`), compilează shaderele, apoi socotește calendarul: intrare 1,3 s (rotire de la −83° la 0, liniile curg de la E spre q), așteptare cât se încarcă pagina (leagăn ușor), ieșire 1 s (zbor în colț, peste logo-ul de cerneală; din a doua jumătate a zborului pagina intră și scena se stinge). Scurt: 0,45 s + 0,7 s.
- Limitele: 4 s de la începutul încărcării (1,8 s scurt), cu 250 ms rezervă și un ceas de siguranță care închide intro-ul la limită. Dacă animația n-a pornit până la 2,25 s (0,6 s scurt), pagina apare fără intro, în 0,2 s (rețea lentă).
- Sărit cu click (pe scenă, deci nu deschide jocul de dedesubt), tastă, roată sau atingere: ieșire de 0,45 s.
- După intro, scena e scoasă de tot (geometrii, texturi, renderer). Caruselul din 3C își face scena lui; pentru resursele lui, poate pune un `Promise` în `window.equi5Resurse` (logo-ul așteaptă și după el).

### Decizii (mici, ale mele)
- **WebGL pe procesor (SwiftShader, llvmpipe) = fără intro.** Acolo un cadru durează până la 185 ms; mai bine pagina direct.
- **„Reduce transparency” = fără intro.** Logo-ul e sticlă transparentă; cine a cerut mai puțină transparență primește logo-ul static.
- **Tuburile sunt cu ~19% mai groase decât liniile din PNG**, ca sticla să aibă ce arăta. În colț, la final, rămâne logo-ul original.
- **GSAP `lagSmoothing(0)` pe pagina principală:** animația urmează timpul real, ca să nu depășească limita când un cadru întârzie.

### Verificat
- `node --test`: 239 / 239 (13 noi). Toate cele 9 e2e trec, inclusiv cel nou, `js/teste/acasa-intro.e2e.js` (12 verificări: durata lung / scurt, sărirea cu tastă și cu click, telefonul cu pixelRatio 1,5, rețea lentă sub 2,5 s, fără intro cu reduce motion / reduce transparency / fără WebGL / fără `?viu`, fără erori). Testul are nevoie de placa video (pornește Chromium cu `--use-angle=d3d11`).
- Durate măsurate (Playwright, placa video): lung, scena dispare la ~3,0–3,5 s; scurt, la ~1,25 s; sărit cu tasta: pagina intră după ~0,2 s. În Chrome-ul real (chrome-devtools): 1440×900, 3,68 s; 390×844 cu CPU 4×, 3,43 s; 360×800 cu CPU 4×, 3,27 s.
- **Fps** (390×844, CPU 4×, Playwright cu placa video): în animație, p95 16,8 ms; după ultima schimbare (pagina intră din zbor) un singur cadru de 50 ms, primul cadru vizibil (prima trecere de refracție), și unul de 33 ms când intră pagina. 360×800: niciunul. 1440×900: 59 fps. Singurele cadre lungi (200–380 ms) sunt la compilarea shaderelor, înainte să apară logo-ul (nu se văd). Prima variantă avea și un cadru de 167 ms când intra pagina (cardurile de sticlă pictate prima oară); reparat cu opacitatea 0,001 în timpul intro-ului.
- chrome-devtools: fără erori în consolă și fără scroll orizontal la 1440×900, 390×844, 360×800; „reduce motion” și „fără WebGL”: fără scenă, fără Three.js descărcat, conținutul vizibil imediat. **Slow 4G**: Three.js ajunge abia la ~4 s, deci intro-ul renunță și pagina apare la 2,25 s (fără intro, pagina ar apărea la 1,6 s).
- Contrastul paginii nu s-a schimbat (intro-ul nu are text); `acasa-schelet.e2e.js` trece.
- Detectorul Impeccable pe fișierele atinse: 5 recomandări, toate vechi din 3A (textul mic, două culori); niciuna nouă.
- Capturi și un clip (`intro-1440.mp4`, din Chrome-ul real, înregistrat înainte de reparațiile de după elev): `docs/capturi/3b/` (`zbor-*`: ieșirea după reparație).

### Elevul care intră prima oară (sub-agent separat, la sfârșitul sesiunii)
Notă pentru prima impresie: 8/10. A mers: intro-ul se înțelege și „arată fain”, a doua vizită e mai scurtă, sărirea (tastă, click) e imediată și click-ul nu deschide jocul de dedesubt, pe telefon încape tot, fără scroll orizontal, Tab în ordine cu focus vizibil, Enter deschide jocurile, „Înapoi” revine, 0 erori. Ce l-a încurcat și ce am făcut:
- **„O pată gri” peste „Eq” când logo-ul ajunge în colț** (calculator după sărire, telefon): erau cele 30 de linii fine, care rămân de 1 px și se strâng într-o pată când logo-ul e mic. **Reparat:** liniile se topesc în ceață pe măsură ce logo-ul se micșorează.
- **„O secundă goală” în timpul zborului:** pagina începea să intre abia la jumătatea zborului. **Reparat:** intră de la un sfert din zbor; logo-ul de cerneală din colț apare abia când ajunge cel de sticlă (`--intro-marca`).
- Neschimbate (nu țin de 3B; vezi „De decis”): focusul de pe „Intră” e subțire (contur de 2 px, cerneală); pe telefon, în primul ecran se vede doar Banking (caruselul din 3C schimbă asta); numele jocurilor sunt în engleză; nu scrie cât durează un joc; în Banking scrie „Răspunsul rămâne doar pe telefonul tău” și pe calculator.

## Sesiunea 3C: caruselul cu cele 3 jocuri și clipurile (gata, 18 decembrie 2026)
Etapa 4 din `docs/PROMPT-3.md`. Fără skill de design (n-a fost nevoie; regula „unul pe etapă” e respectată). Documentația Three.js: Context7 (`VideoTexture`, `ShaderMaterial` și culorile). Lenis nu l-am folosit (vezi „Decizii”).

### Clipurile (`assets/clipuri/`, făcute cu `unelte/clipuri.js`)
- **Mărimea totală: 2,02 MB** pentru toate trei (limita era 6 MB): Banking 441 KB webm + 164 KB mp4 + 28 KB jpg; The Breadwinner 468 + 254 + 34 KB; The Maze 476 + 183 + 23 KB.
- 600×480 (5:4), fără sunet, ~7 s fiecare, în buclă. webm VP9 (Chrome, Firefox, Android) și mp4 H.264 (Safari / iPhone); posterul jpg e un cadru din mijlocul clipului.
- Ce se vede: **Banking**: pui 300 de lei în Depozit, apoi trec patru luni (cifrele din antet se schimbă, știri, tentația). **The Breadwinner**: lista, apoi magazinul (Matei strecoară ceva în coș, coșul se umple, raftul derulează). **The Maze**: întrebarea, alegi o ușă, drumul se desenează pe hartă, a doua răscruce.
- **Cum le-am făcut:** `ffmpeg` nu e instalat, iar cel din Playwright știe doar VP9 (nu citește VP8, nu scrie mp4). Deci: Playwright joacă singur fiecare joc la 720×576 și păstrează cadrele ecranului cu ora lor (CDP screencast; înregistrarea video a Playwright n-are timpul exact al cadrelor, prima încercare a tăiat alături); apoi Chrome-ul instalat le redă pe un canvas și le înregistrează cu MediaRecorder, în webm și mp4. Pentru clipuri noi: `node unelte/clipuri.js` (scenariul fiecărui joc e în `SCENARII`).

### Cum merge caruselul
- `js/carusel-plan.js` (socotelile, testate) + `js/carusel.js` (scena). 6 ecrane pe un cilindru, camera în mijloc: fiecare joc de două ori, ca cercul să nu rămână gol (întrebarea „mai strâns sau repetat?” din referință).
- Pornește doar când pagina are intro (`data-carusel="pornire"` în `<head>`); se pregătește în timpul intro-ului (Three.js e deja descărcat de intro, posterele sunt mici) și pune un `Promise` în `window.equi5Resurse`, deci logo-ul pleacă abia când caruselul e gata. Clasa `.carusel` pe `<html>` schimbă așezarea (sub intro, nevăzut). Clipurile pornesc după intro; doar cel din față merge, celelalte nici nu se descarcă până nu ajung în față.
- **Gesturi:** roata (orizontal sau vertical), tragerea cu mouse-ul sau cu degetul (în orice direcție; spre stânga / în sus = următorul), săgețile, click pe un rând din listă, click pe un ecran din lateral. Click pe ecranul din față sau Enter pe „Intră” deschid jocul (direct; mărirea până umple pagina vine în 3D).
- **Lista de jos** e chiar lista reală `<ul class="jocuri">`: rândul curent are `aria-current="true"`, propoziția și „Intră”. Pe celelalte, linkul „Intră în …” nu se vede, dar acoperă rândul: Tab pe el aduce jocul în față, iar săgețile din listă mută focusul pe „Intră” al jocului nou. Cine rotește cu săgețile fără focus în listă aude „The Maze, 3 din 3” (`aria-live`).
- **Tab ascuns:** desenarea și clipul se opresc. **Telefon:** pixelRatio cel mult 1,5.
- **Fallback-ul** (fără WebGL, „reduce motion”, „reduce transparency”, din fișier, teste): cardurile din 3A, acum cu posterul din clip (în loc de fasciculul de linii), fără numere.

### Decizii (ale mele)
- **Fără Lenis.** Pagina nu derulează, iar Lenis netezește derularea paginii. Inerția e în `js/carusel-plan.js` (~20 de rânduri, testată): ținta se mută cu fiecare gest, poziția o urmează exponențial, apoi „snap” pe un ecran. O singură librărie nouă pe pagină, nu două care fac același lucru.
- **Sticla ecranelor e desenată în shader**, nu cu `MeshPhysicalMaterial` (refracția adevărată de pe 6 ecrane cu video ar fi costat prea mult pe telefon). Vezi `DESIGN.md`, „Ecranele caruselului”.
- **Clipurile 5:4, aceleași pe calculator și pe telefon.** Pe telefon, ecranul are ~330 px: textul din clip e mic, dar mișcarea se vede.
- **„Reduce transparency” = fără carusel**, ca la intro (ecranele și panoul sunt sticlă).
- **Textele de pe carusel** stau pe treptele existente din `DESIGN.md` (0,8125rem, 1rem, 1,375rem), după detector.
- **Lista numerotată:** decizia echipei (excepția din `CLAUDE.md`). Durata jocurilor nu apare. Focusul pe „Intră”: 3 px.
- Propozițiile „ce afli” nu le-am trecut prin `copy-editing` / `humanizer` (au rămas cele din 3A).

### Verificat
- `node --test`: **249 / 249** (8 noi, `js/teste/carusel-plan.test.js`). **Toate cele 10 e2e trec**, inclusiv cel nou, `js/teste/acasa-carusel.e2e.js` (17 verificări: clipurile sub 6 MB; roata, săgețile, tragerea, lista, click pe ecrane, Tab și focusul de 3 px; contrast AA peste carusel; tab ascuns; click pe ecranul din față și Enter deschid jocul; 390×844 și 360×800 cu swipe, 44 px, pixelRatio 1,5; fps; fallback-urile). Ca `acasa-intro.e2e.js`, cere placa video.
- **Fps pe telefon** (390×844, CPU 4×, Playwright cu placa video, carusel rotit de 9 ori în 4 s): **60,3 fps**, p95 16,8 ms, niciun cadru peste 16,8 ms.
- chrome-devtools (Chrome-ul real): 1440×900 fără erori, caruselul pornește după intro; 390×844 cu CPU 4×, prima vizită: intro complet (gata la 3,4 s), apoi caruselul, pixelRatio 1,5, panoul de jos încape; 360×800 cu „reduce motion” și fără WebGL: fără carusel, fără Three.js descărcat, posterele încărcate, fără erori. Fps-ul nu se poate măsura acolo (fereastra din fundal desenează 1 cadru pe secundă, ca în 2A).
- Detectorul Impeccable pe fișierele atinse: nicio problemă, doar recomandări (mărimile de text, aduse pe treptele existente; muchia albă a sticlei, care intră în excepție).
- **Reparat pe drum (test care pica intermitent):** în `acasa-intro.e2e.js`, „rețea lentă” pica 3 din 4 rulări după carusel: când intro-ul renunța singur (nu prin plasa din `<head>`), logo-ul din mijloc dispărea dintr-odată, iar pagina apărea în 0,2 s, deci ~67 ms ecranul era aproape gol. Cursa exista și în 3B, dar caruselul o face mai des. Acum logo-ul din mijloc se stinge cât apare pagina (`html.intro-rapid .scena::before` în `css/acasa.css`): ecran gol 0 ms, 4 / 4 rulări trec.
- Capturi și clip: `docs/capturi/3c/` (`carusel-1440.webm`: roata și tragerea; `1440-*`, `390-*`, `360-*`, `chrome-*`).

## Sesiunea 3D: meniul, trecerea în joc, revenirea și finisarea (18 decembrie 2026)
Feedback-ul echipei după 3C a avut prioritate (în ordine: meniul, clipurile, trecerea, restul etapelor 5–6).

**1. Meniul de jos (panoul).** Fără cutia groasă în jurul jocului curent. Acum: un singur strat de sticlă discret (80% + blur mai mare), titlu și subtitlu mai aerisite, numere mici „01 / 02 / 03” cu cifre tabulare (fără pastilă plină), rândurile care nu sunt în față estompate, iar jocul curent se vede prin greutate și printr-o linie de 2 px care alunecă pe o șină fină (`indicator()` în `js/carusel.js`, `--ind-y` / `--ind-h`). Propoziția apare cu estompare și o deplasare mică (rândul se deschide lin: grid 0fr → 1fr, `.joc-detalii` în `index.html`). „Intră →” mai mic, din sticlă albă, cu săgeată SVG; focusul de 3 px a rămas. Capturi înainte / după: `docs/capturi/3d/inainte-*`, `dupa-*` (și `dupa-schimbare-120/300/700ms.png`: schimbarea jocului pe parcurs).
- Probleme găsite pe drum și reparate: la 66% sticlă textul secundar avea 3,12:1 peste un clip deschis, la 76% 4,08:1; la 80% + blur trece AA (`contrast.js`). Tranziția pe greutatea fontului (900 ↔ 400) scădea fps-ul pe telefon la ~43 (măsurat: blur-ul nu era cauza); acum se tranziționează doar culoarea, greutatea se schimbă pe loc: 56–59 fps.

**2. Clipurile sacadate: cauza.** Am analizat cadrele clipurilor din 3C: mișcarea reală era doar ~4–8 cadre pe secundă (de exemplu Banking: 175 din 200 de cadre webm erau dubluri), cu pauze până la 166 ms; animațiile jocurilor erau oprite la înregistrare (browserul de test fără `?viu`), bucla sărea vizibil, iar mp4-ul avea altă durată (3,4 s față de ~7 s). Pe partea caruselului: textura video se actualiza acum la fiecare cadru nou al clipului (`requestVideoFrameCallback`, verificat în test: 57 de cadre noi în 2 s, textura actualizată de 57 de ori). **`unelte/clipuri.js` e rescris** (ceasul paginii ținut de unealtă, 30 de cadre egale pe secundă, `?viu`, cursorul se mișcă lin, bucla cu trecere de 0,5 s, codare VP9 / H.264 cu WebCodecs prin Mediabunny), apoi **clipurile au fost reînregistrate** (la sfârșitul sesiunii, după ce echipa a aprobat comanda). Măsurat pe clipurile noi: cadre la distanțe egale de 33 ms (înainte până la 166 ms), mp4 și webm de aceeași durată (Banking 9,1 s, The Breadwinner 10,1 s, The Maze 8,8 s), saltul la buclă 2–7 (înainte 19–39), „Înapoi” nu mai apare. **Total: 4,16 MB** (sub 6 MB; era 2,02 MB: mai multe cadre reale costă). Cadrele identice rămase sunt momentele în care jocul stă (citire, pauză), nu sacadare. The Maze a avut nevoie de două reparații în scenariu: ușile răscrucii a doua se pot apăsa abia după ce intră (filmăm cadru cu cadru până atunci), iar clipul se termină pe un ecran liniștit (altfel bucla sărea cu 37).

**3. Trecerea în joc (etapa 5).** Click pe ecranul din față, Enter sau „Intră”: celelalte ecrane se îndepărtează și se estompează, ecranul din față se îndreaptă (curbura la 0), crește până umple pagina cu aberație discretă pe margini, apoi o formă lichidă în culoarea cortinei jocului îl acoperă; jocul pornește cu aceeași cortină, care se ridică (mai repede cu 1,35×, cheia `equi5-din-carusel`), deci fără ecran alb. GSAP 3.15.1 (Context7: timeline, `progress(1)` pentru sărire). Măsurat: ecranul umple pagina la ~0,93 s, jocul se deschide la ~1,57 s; un click în timpul trecerii sare în joc (~0,2 s). **Telefon 390×844, CPU 4×: 60,0 fps în trecere** (60,2 în rotire), deci n-a trebuit simplificată unda. „Reduce motion”, fără WebGL, fără GSAP sau un telefon care nu ține 45 fps: trecerea simplă (cortina jocului apare în 0,25 s).
- Clipuri ale trecerii: `docs/capturi/3d/trecere-1440.webm` (4 MB) și `trecere-390.webm` (1,2 MB): intrarea în The Breadwinner și „Înapoi”. Sunt doar pentru noi, nu se încarcă pe site.

**4. Restul etapelor 5 și 6.**
- **„Înapoi” din joc:** `js/inapoi.js` lasă jocul în `sessionStorage` („equi5-revenire”) și coboară cortina (0,22 s); pagina principală pornește în modul „revenire” (`js/intro-plan.js`): fără intro, sub cortina jocului (`revenire-tenta`), apoi trecerea inversă (~1 s), cu jocul din care vii în față. Fără carusel, cardul lui e adus în ecran. O plasă de siguranță scoate cortina după 2,6 s dacă ceva nu pornește. `inapoi-ecran.e2e.js` verifică revenirea în toate cele 3 jocuri.
- **Intro-ul scurt pe un telefon lent (riscul din 3C):** reprodus (390×844, CPU 4×, a doua vizită): intro-ul renunța în 3 din 6 încercări. Cauza: caruselul își compila shaderele în același timp cu intro-ul. Reparat: caruselul compilează abia după ce a pornit animația intro-ului (`pornireaIntro()`), iar zborul scurt al logo-ului în colț e 0,55 s (era 0,7 s), deci ultimul moment de pornire e 0,75 s (era 0,6 s). Acum: 22 din 24 de încercări au intro-ul întreg (pornire la 0,55–0,76 s); cele 2 ratate sunt prima încercare după ce procesorul e încetinit.
- **Banking:** „Răspunsul rămâne doar pe dispozitivul tău, fără nume.” (doar textul).
- **Prima afișare utilă** (prima vizită, cache gol, telefon CPU 4×, rețea 1,6 Mbps / 150 ms, comprimat ca pe GitHub Pages): primul text la 0,76–1,0 s, cel mai mare element la 2,2–2,4 s (sub 2,5 s). Pe rețeaua asta intro-ul lung renunță (cum era și în 3B) și pagina apare direct, cu caruselul după.
- **chrome-devtools** (Chrome real): 1440×900 cu `?viu`: intro, carusel, Enter → joc, fără erori sau avertismente în consolă, fără scroll orizontal; 360×800 cu „reduce motion”: cardurile, fără Three.js, fără erori (`docs/capturi/3d/chrome-360-reduce-motion.png`).

**5. Testul „elevului care intră prima oară”** (sub-agent, Playwright cu placa video, capturile lui în folderul temporar al sesiunii, nu în proiect). Jocurile se înțeleg: **da** (trecerea „arată tare”, fără ecran alb, „Înapoi” duce la jocul din care vine). Telefonul: **parțial**. Doar tastatura: **da, cu o problemă**. „Reduce motion”: **da**. Ce a găsit și ce am făcut:
- **Reparat: tap pe un rând din listă (telefon) nu schimba jocul.** Cauza: la deget, Chrome trimite click-ul titlului, nu linkului de mărime 0 care acoperă rândul. Acum ascultă și rândul (`js/carusel.js`). Test întâi (pica), apoi reparația.
- **Reparat: la Tab, propoziția urca un moment peste titlu.** Cauza: focusul pe „Intră” derula cutia ascunsă a propoziției (86 px). Acum `overflow: clip` (`css/acasa.css`). Test întâi (pica cu 86 px).
- **Reparat: după „Înapoi” cu tastatura, focusul era la începutul paginii.** Acum `js/inapoi.js` ține minte dacă ieșirea a fost cu tastatura (click cu `detail` 0) și lasă `sessionStorage` „equi5-revenire-focus”; pagina principală pune focusul pe „Intră” al jocului (`focusLaRevenire()` în carusel, `js/acasa.js` fără carusel). Cu mouse-ul, nimic nu se schimbă (fără contur care să apară din senin). 3 teste noi în `inapoi.test.js`.
- **Reparat: pe telefon scria „Trage, folosește roata sau săgețile”.** Pe ecrane tactile scrie acum „Trage cu degetul sau atinge un joc din listă” (`pointer: coarse`).
- **Pregătit: în clipuri se vede butonul „Înapoi” al jocului** (elevul a vrut să-l apese). `unelte/clipuri.js` îl ascunde la înregistrare; se vede în clipuri după ce se reînregistrează.
- **De decis de echipă:** pe telefon, între antet și ecranul din față rămâne un gol (~120–340 px, după telefon). Ecranul e așezat puțin deasupra mijlocului, ca panoul de jos să nu-l acopere.

**Teste:** `node --test` 254 / 254 (noi: 2 în `intro-plan.test.js`, modul „revenire” și intro-ul scurt pe telefon lent; 3 în `inapoi.test.js`, jocul și focusul la ieșire; unul vechi, care fixa ultima pornire la 600 ms, e acum 750 ms). Toate cele 10 e2e trec. `acasa-carusel.e2e.js`: 26 de verificări (noi: cadrele clipului în textură, trecerea, sărirea, revenirea cu focusul, fps în trecere, trecerea simplă, tap pe rând la 390 și 360, propoziția nu urcă la Tab). Detectorul Impeccable: nicio problemă, doar note despre muchia albă a sticlei (excepția existentă).

## Excepții Impeccable
- **Sesiunea 3D:** nicio excepție nouă. Detectorul n-a semnalat forma lichidă, aberația sau sticla albă a lui „Intră →”; notele „design-system-color” despre `rgb(255 255 255 / …)` sunt muchia și baza sticlei (excepția existentă).
- **Sesiunea 3C:** nicio excepție nouă. Detectorul n-a semnalat ecranele de sticlă, aberația sau luminile din spatele lor.
- **Sesiunea 3B:** nicio excepție nouă. Detectorul n-a semnalat logo-ul de sticlă, WebGL-ul sau fundalul scenei.
- **Sesiunea 3A:** nicio excepție nouă. Detectorul n-a semnalat sticla cardurilor sau luminile paginii principale (0 anti-patterns); recomandările „design-system-color” despre `rgb(255 255 255 / …)` sunt muchia sticlei, deci intră în excepția existentă.
- **Sticla (liquid glass)** e direcția aleasă, deci semnalările despre sticlă, glassmorphism și gradienții luciului nu se aplică (regula e în `CLAUDE.md`, la „Reguli de lucru permanente”). În `.impeccable/config.json` sunt oprite `radial-spotlight-glow`, `radial-halo`, `dark-glow` și `gpt-thin-border-wide-shadow`, doar pentru `css/sticla.css` și `js/sticla.js`. Impeccable n-are o regulă separată pentru „glassmorphism”; acestea 4 sunt cele care prind luciul și muchia sticlei.
- **`bounce-easing` în `sticla.css`** (revenirea elastică a butoanelor): e doar o recomandare și e în audit ca P3. N-am schimbat-o în runda asta, nu era în listă.
- **Contrast mic la hover pe `.buton-plin`** (Banking, Familia): semnalare falsă în etapa 3 (atunci textul era cerneală pe caisă). Din sesiunea 2A butonul e accentul închis cu text deschis, iar detectorul nu l-a mai semnalat.
- **Sesiunea 2E:** nicio excepție nouă (ușile au pierdut blur-ul propriu din motiv de structură, nu din cauza unei semnalări).
- **Sesiunea 2D:** nicio excepție nouă. Detectorul n-a semnalat sticla nouă din Familia (categoriile, coșul, blocurile nuanțate).
- **Sesiunea 2C:** nicio excepție nouă. Gradienții din fișierele atinse sunt doar luciul sticlei (`sticla.css`).
- **Sesiunea 2B:** nicio excepție nouă. Detectorul n-a semnalat sticla din `componente.css` sau de pe cardurile noi; singura lui semnalare (card în card în Familia) era reală și a fost reparată.
- **Sesiunea 2A:** detectorul n-a semnalat nimic despre sticlă, gradienți sau luminile din fundal (nici în `css/fundal.css`), deci n-a fost nevoie de excepții noi în `.impeccable/config.json`.

## Unde am rămas (sesiunea 3D, 18 decembrie 2026: Promptul 3 gata)

### Sesiunea 3D
- **Gata:** feedback-ul echipei după 3C și etapele 5–6: meniul de jos refăcut, clipurile reînregistrate (30 de cadre egale pe secundă, 4,16 MB), trecerea în joc (lichidă, ~1,6 s, sărită cu click / tastă; simplă fără carusel), revenirea cu „Înapoi” (fără intro, jocul în față, trecerea inversă), intro-ul scurt pe telefon lent, textul din Banking, prima afișare utilă măsurată, testul „elevului” și cele 4 reparații din el. Detaliile: „Sesiunea 3D”, mai sus. Tot ce s-a făcut în 3A–3D e **local, necomis** (pe GitHub e încă pagina veche).
- **Început și neterminat:** nimic pe jumătate.
- **Următorul pas exact:** uitați-vă la cele 3 clipuri noi (`assets/clipuri/*.webm`, deschise direct în browser): sunt momentele bune, merg lin? Dacă vreți alte momente, scenariile sunt la începutul lui `unelte/clipuri.js` (în PowerShell, din `equi5-site`: `$env:PLAYWRIGHT="<cale spre node_modules\playwright>"; node unelte/clipuri.js`, sau doar un joc: `node unelte/clipuri.js labirintul`; cere Chrome-ul instalat și internet). Apoi „Ce urmează”.
- **Ce urmează:**
  1. **Verificarea manuală**, pe un telefon și un calculator adevărate, printr-un server local (`npx.cmd serve` în `equi5-site`): intro-ul, caruselul (roata, degetul, lista, tastatura), trecerea în fiecare joc și „Înapoi”, „reduce motion” (Windows: „Efecte de animație” oprite). Un iPhone, dacă aveți: mp4-ul și trecerea nu au fost încercate pe Safari.
  2. **Commit și push** (le faceți voi; Claude nu face git). Abia atunci apare pagina nouă pe GitHub Pages.
  3. **Curățenia:** `_arhiva-fonturi/` și `_arhiva-prima-pagina/` nu se mai folosesc; decideți dacă le ștergeți (sunt în git, deci se pot recupera) și scoateți-le din `CLAUDE.md`.
  4. **Prezentarea pentru jurizare.**
- **De decis de echipă (din 3D):**
  - Golul de pe telefon dintre antet și ecranul din față (~120–340 px): îl lăsăm (ecranul stă deasupra panoului) sau mutăm ecranul mai sus?
  - Trecerea durează ~1,6 s până se deschide jocul: vi se pare prea lungă după ce ați văzut-o de câteva ori? (`intra()` din `js/carusel.js`; o tastă sau un click o sar oricum.)
  - „Intră →” are săgeată (excepția cerută de voi, trecută în `CLAUDE.md`).
  - Dintre cele de la 3C rămân deschise: clipuri separate pentru telefon, 6 ecrane sau 3.
- **Riscuri:**
  - Dacă un joc se schimbă (un buton redenumit, o animație mai lungă), scenariul lui din `unelte/clipuri.js` se poate opri cu eroare; clipurile vechi rămân atunci neatinse (se scriu doar la final).
  - Pe un telefon foarte lent (sub 45 de cadre pe secundă) trecerea devine cea simplă; pragul e ghicit, nu măsurat pe un telefon real.
  - Pe rețea lentă (prima vizită) intro-ul lung renunță și pagina apare direct (cum era și în 3B).
  - iPhone / Safari: neîncercat (mp4-ul, `requestVideoFrameCallback`, `overflow: clip` cere Safari 16+; pe unul mai vechi doar Tab-ul poate urca propoziția un moment).

### Sesiunea 3C
- **Gata:** etapa 4, caruselul și clipurile (`js/carusel-plan.js`, `js/carusel.js`, `assets/clipuri/`, `unelte/clipuri.js`, „Carusel” în `css/acasa.css`, panoul în `css/sticla.css`), cu teste (`carusel-plan.test.js`, `acasa-carusel.e2e.js`). Pagina merge: jocurile se deschid (click pe ecran, Enter, „Intră”), „Înapoi” revine pe ea, toate testele trec. Detaliile: „Sesiunea 3C”, mai sus. **Clipurile: 2,02 MB în total.**
- **Început și neterminat:** nimic pe jumătate. „Intră” deschide jocul direct; mărirea ecranului nu e începută.
- **Următorul pas exact (sesiunea 3D, etapele 5 și 6):** (5) „Intră” / click / Enter: ecranul din față se mărește până umple pagina (în `intra()` din `js/carusel.js`), apoi se deschide jocul; „Înapoi” din jocuri duce la carusel fără intro lung, cu jocul din care vii în față (de exemplu `index.html#banking` sau `sessionStorage`, citit de `js/carusel.js` ca poziție de start), și actualizarea `js/teste/inapoi-ecran.e2e.js`; verificarea fallback-urilor. În Banking, „Răspunsul rămâne doar pe telefonul tău” devine „… pe dispozitivul tău” (doar textul). (6) Performanța: vezi riscul de mai jos (caruselul întârzie pornirea intro-ului cu ~0,3 s pe CPU 4×); prima afișare utilă pe rețea medie; finisarea. La final: sub-agentul „elev care intră prima oară” și raportul final pentru tot Promptul 3.
- **De decis de echipă (din 3C):**
  - Uitați-vă la clipuri (`assets/clipuri/*.webm`): sunt momentele bune? Se refac cu `node unelte/clipuri.js` (scenariile sunt la începutul fișierului).
  - Pe telefon, textul din clipuri e mic (ecranul are ~330 px). Vreți clipuri separate pentru telefon (înguste, înregistrate la 390 px)? Ar adăuga ~1,5 MB.
  - Fiecare joc apare de două ori pe cerc (6 ecrane). Alternativa: doar 3 ecrane, mai strânse.
- **Riscuri:**
  - **A doua vizită pe un telefon lent:** intro-ul scurt (limita 1,8 s) renunță pe CPU 4× și pagina apare direct. Așa era și în 3B (verificat cu caruselul oprit), dar caruselul, care se pregătește în același timp, mută pornirea intro-ului cu ~0,3 s mai târziu (compilarea shaderelor la 941 ms față de 604 ms).
  - Dacă intro-ul renunță (rețea lentă) și caruselul e gata după, pagina trece de la carduri la carusel sub ochii omului (cu estompare). Nu l-am văzut în probe.
  - mp4-ul e scris de Chrome (MediaRecorder): merge în Chrome, dar pe un iPhone real nu l-am încercat.

### Bug raportat după 3B: „intro-ul nu apare, ecran gol, apoi jocurile statice, fără logo”
**Reprodus** (Playwright pe placa video și chrome-devtools, fără să schimb nimic întâi):
- Server local, fără WebGL / cu „reduce motion” / cu „reduce transparency”: pagina și logo-ul din colț se văd de la primul cadru, nu era bug aici.
- **Deschisă cu dublu-click (`file://`): bug real.** Browserul blochează modulele ES pe `file://` (CORS, origine „null”), deci `intro-sticla.js` nu rulează deloc; pagina rămânea ascunsă (fără logo, fără conținut) până la plasa din `<head>`, la 2,27 s, apoi apărea fără intro. Și fontul e blocat pe `file://`.
- **Linkul GitHub arată pagina veche:** tot ce s-a făcut în 3A și 3B e doar local, necomis (`git status`: `index.html` modificat, `js/intro-*.js`, `css/acasa.css` netrimise). Pe GitHub Pages e încă pagina veche: 3 panouri colorate, „statice” cu „reduce motion”, cu logo-ul mic și deschis la culoare.
- **Euristica „fără placă video” nu era cauza.** `eSoftware()` exclude doar numele de randare pe procesor (SwiftShader, llvmpipe, softpipe, „software”); Intel UHD / Iris Xe / HD, AMD Radeon / Vega, Apple M1, Mali trec (test nou cu 10 nume reale). Exclus rămâne doar ce `chrome://gpu` arată ca „Software only”.
- Pe Windows, „Efecte de animație” oprite = `prefers-reduced-motion: reduce` în Chrome: atunci intro-ul nu rulează intenționat (pagina apare direct, cu logo-ul în colț).
- Încă un gol găsit: cât se descarcă Three.js (~0,4 s pe rețea bună, ~1,3 s pe Fast 4G cu CPU 4×), ecranul era doar ceață.

**Reparat:**
- Fără intro, pagina nu mai e ascunsă nicio clipă: `motiv()` din `js/intro-plan.js` hotărăște în `<head>`, înainte de prima afișare; `file://` e acum un motiv („fisier-local”).
- `data-intro="fara"` și `data-intro-motiv` (fisier-local / reduce-motion / reduce-transparency / test-automat / fara-webgl / webgl-software) apar pe `<html>` și când nu e intro: pe orice PC, în consolă, `document.documentElement.dataset` spune de ce.
- Ecranul de încărcare: cât se descarcă Three.js, logo-ul static (cerneală) stă în mijloc, la mărimea logo-ului de sticlă (`.scena::before` în `css/acasa.css`); pleacă în 0,15 s când pornește animația 3D (`data-intro-pornire`), ca să nu se vadă două logo-uri.
- GSAP, CustomEase și `RoomEnvironment.js` se preîncarcă din `<head>`, în paralel cu Three.js (înainte veneau unul după altul). Fast 4G + CPU 4×: librăriile la 1,06 s (erau 1,26 s), animația pornește la 1,33 s (era 1,56 s).
- Repere de timp pe `<html>`: `data-intro-modul`, `data-intro-librarii`, `data-intro-compilat` (ms).

**Teste:** `intro-plan.test.js` (+2: motivele; plăcile integrate nu sunt excluse); `acasa-intro.e2e.js` are acum 13 verificări: în toate cazurile fără intro, logo-ul static din antet e încărcat, opac, în ecran și de mărime normală imediat după încărcare, iar un paznic pe fiecare cadru arată că ecranul n-a fost gol nicio clipă (și pe rețea lentă); cazul nou `file://`. `node --test` 241/241, toate cele 9 e2e trec.

**Pentru echipă:** ca să vedeți intro-ul acasă, deschideți pagina printr-un server local (de exemplu `npx.cmd serve` în `equi5-site`), nu cu dublu-click; pe GitHub apare abia după ce faceți commit și push.

### Sesiunea 3B
- **Gata:** etapa 3, logo-ul Equi5 din sticlă 3D și intro-ul (`js/logo-traseu.js`, `js/intro-plan.js`, `js/intro-sticla.js`, secțiunea „Intro” din `css/acasa.css`, harta de import din `index.html`), cu teste (`intro-plan.test.js`, `logo-traseu.test.js`, `acasa-intro.e2e.js`). Pagina merge: jocurile se deschid, „Înapoi” revine pe ea (cu intro-ul scurt), toate testele trec. Detaliile: „Sesiunea 3B”, mai sus.
- **Început și neterminat:** nimic pe jumătate. Caruselul nu e început. După intro, scena 3D e scoasă de tot; `.scena` e din nou goală și ascunsă.
- **Următorul pas exact (sesiunea 3C, etapa 4):** caruselul cu cele 3 jocuri. Întâi Context7 pentru Three.js (shader pentru ecranele curbate) și Lenis. Clipurile: Playwright are un ffmpeg propriu (`%LOCALAPPDATA%\ms-playwright\ffmpeg-1013`), `ffmpeg` de sistem nu e instalat. Caruselul pornește la evenimentul `equi5:intro-gata` (vine și când intro-ul e sărit sau n-a rulat deloc: atunci ascultă și `data-intro` = `fara` / `renuntat` / `gata`); resursele lui (posterul primului ecran) le pune în `window.equi5Resurse`, ca logo-ul să plece abia când sunt gata. Harta de import pentru `three` e deja în `index.html`. **Decis de echipă (18 decembrie 2026) pentru 3C:** lista de la carusel e „01 Banking, 02 The Breadwinner, 03 The Maze” (excepția e trecută în `CLAUDE.md`, „Ce NU facem”); pe pagină nu scrie cât durează jocurile; focusul de pe „Intră” e mai gros decât conturul de acum (2 px). **Pentru 3D:** în Banking (`jocuri/bursa/index.html`), „Răspunsul rămâne doar pe telefonul tău” devine „Răspunsul rămâne doar pe dispozitivul tău” (doar textul, logica nu se schimbă).
- **De decis de echipă (din 3B):**
  - **Logo-ul 3D e refăcut după măsurători**, nu vectorizat automat; fasciculul de linii fine e aproximat. Uitați-vă la `docs/capturi/3b/intro-1440-1800ms.png` și spuneți dacă seamănă destul cu logo-ul.
  - **Tuburile sunt cu ~19% mai groase** decât liniile din logo (ca sticla să se vadă). Se schimbă cu `RAZA` din `js/intro-sticla.js` (8 = exact ca în PNG).
  - La prima vizită, cât se descarcă Three.js, se vede logo-ul static în mijloc (din reparația de după 3B; înainte era doar ceață).
  - Fără intro și când browserul desenează WebGL pe procesor (calculatoare fără placă video), și cu „reduce transparency”.
  - Din testul elevului (durata jocurilor, focusul pe „Intră”, textul din Banking): **decis**, vezi „Următorul pas exact”, mai sus.

### Sesiunea 3A
- **Gata:** etapa 1 (referința, `docs/PRIMA-PAGINA-REFERINTA.md`) și etapa 2 (pagina veche arhivată în `_arhiva-prima-pagina/`, scheletul accesibil în `index.html` + `css/acasa.css` + `js/acasa.js`, testul `js/teste/acasa-schelet.e2e.js`). Pagina merge: jocurile se deschid, „Înapoi” revine pe ea, toate testele trec. Detaliile: „Sesiunea 3A”, mai sus.
- **Început și neterminat:** nimic pe jumătate. `.scena` e un loc gol, ascuns, pregătit pentru 3B.
- **Următorul pas exact (sesiunea 3B, etapa 3):** logo-ul Equi5 din sticlă 3D. Întâi Context7 pentru Three.js (versiunea actuală, `MeshPhysicalMaterial`: transmission, ior, thickness, dispersion), apoi: încerci vectorizarea `assets/logo/equi5-logo-cerneala.png` și extrudarea (SVG → `ExtrudeGeometry`); dacă iese prost, refaci „Equi5” din text Nunito Sans (`TextGeometry` / font convertit). Scena în `.scena` (canvas fix, `aria-hidden`), lumina refractată = ceața cu cele trei tente; pornire din `js/acasa.js` (sau un modul nou documentat). Intro ≤ 3–4 s, sărit cu click / tastă / scroll, scurt la a doua vizită în sesiune (`sessionStorage`). Fără WebGL sau cu „reduce motion”: logo static (imaginea de acum). La final: sub-agentul „elev care intră prima oară”.
- **De decis de echipă (din 3A):**
  - **Lista numerotată „01 / 02 / 03” și numele din listă: decis (18 decembrie 2026):** „01 Banking, 02 The Breadwinner, 03 The Maze”, cu excepția trecută în `CLAUDE.md`.
  - **Textele de pe pagină** („Trei jocuri despre bani”, „Scurte, fără cont, pe telefon sau pe calculator. Alege unul.”, cele trei propoziții, „Ora la noi”) sunt noi; verificați-le.
  - `.impeccable/design.json` trebuie regenerat după `DESIGN.md` (`/impeccable document` sau `doctor`).

### Promptul 2 (sesiunea 2E, 18 decembrie 2026: gata)

### Gata
- Etapele 1, 2, 3, runda de închidere și sesiunea 2A (vezi mai sus).
- **Sesiunea 2E, toată:** The Maze în sticlă (vezi „Sesiunea 2E”): ușile translucide în cartea de sticlă, progresul și harta drumului prin formă, cele 8 culori saturate scoase de pe ecran, cardul descărcabil cu sticlă desenată în canvas și cu logo-ul reparat (test nou: `jocuri/labirintul/teste/card-png.e2e.js`). Plus verificarea finală pe tot site-ul, făcută de un sub-agent separat (vezi „Verificarea finală a Promptului 2”).
- **Sesiunea 2D, toată:** The Breadwinner în sticlă (vezi „Sesiunea 2D”): raftul cu un singur strat de sticlă pe fiecare categorie, coșul, căutarea, cărțile, „Câți pui în cont?”, finalul; stările se deosebesc prin formă (test nou: `jocuri/familia/teste/stari-forma.e2e.js`); fps-ul de pe raft a rămas 60. Documentația: `DESIGN.md` („Regula formei”, Components), `CLAUDE.md` (structura), `docs/CHANGELOG-REDESIGN.md`.
- **Sesiunea 2C, toată:** Banking în sticlă (vezi „Sesiunea 2C”): un singur accent, graficele cu forme și legendă, blocurile mari în sticlă nuanțată, P3 din The Maze. Documentația: `DESIGN.md` („Regula graficelor”, Components), `CLAUDE.md` (structura), `docs/CHANGELOG-REDESIGN.md`, `docs/AUDIT-ETAPA-3.md` (P3 marcat rezolvat).
- **Sesiunea 2B, toată:** componentele comune într-o singură sursă (`css/componente.css`, legat în cele 3 jocuri), duplicatele scoase din cele 3 CSS-uri ale jocurilor, din `base.css` și din `tokens-jocuri.css`. Stările (hover, focus, apăsat, ales, dezactivat) sunt aceleași în toate jocurile; tot ce se atinge are cel puțin 44 px (test nou: `js/teste/tinte-44.e2e.js`). Documentația: `DESIGN.md` (Components), `CLAUDE.md` (structura + „Componente”), `docs/CHANGELOG-REDESIGN.md`.

### Început și neterminat
Nimic pe jumătate. Promptul 2 (sesiunile 2A–2E) e terminat.

### Ce urma
**Prima pagină nouă (Promptul 3):** începută în sesiunea 3A (vezi „Unde am rămas”, mai sus). Culorile vechi de pe pagina principală au plecat odată cu ea, în `_arhiva-prima-pagina/`; `theme-color` e acum `#F3F6FA` (ceața).

### De decis de echipă
- **Starea „ales” din Familia s-a schimbat:** era umplută cu cerneală, acum e sticla nuanțată cu contur gros în accent, ca în Banking (vezi „Sesiunea 2B”, „Decizii”). Dacă vreți altfel, se schimbă într-un singur loc (`componente.css`, secțiunea 2).
- `.impeccable/design.json` trebuie regenerat după `DESIGN.md` (`/impeccable doctor`); nu l-am regenerat eu.
- Fundalul pe telefon e static (luminile se văd, dar nu se mișcă). Pe calculator se mișcă.
- Cifrele „de verificat” din `docs/CIFRE-SONDAJ.md` (două apar pe ecran, în The Maze).
- **Iconițele din Banking au acum aceeași nuanță** (înainte, 6 culori de la sigur la riscant). Dacă vreți scara înapoi, trebuie să aibă și altceva decât culoarea (de exemplu un cuvânt: „sigur”, „riscant”).
- **Bara spre scop e în cerneală**, nu în accent (accentul a rămas pentru Total și butonul principal). Pe final, bara ta e în accent.
- Mărunțiș P3: revenirea elastică a butoanelor din `sticla.css`.
- **Familia, sesiunea 2D:** pasul curent din antet e acum plin de cerneală (era plin de accent, al doilea accent pe ecran); „gol” din cămară e pe roșul stins, cu chenar (era o umplere nuanțată). Bani liberi din antet rămân în accent pe calculator. Dacă vreți altfel, totul e în `familia.css`.
- **The Maze, sesiunea 2E:** cele 8 culori ale profilurilor nu se mai văd (nici pe card). Profilul se recunoaște după literă și nume; medalia e în lavanda închisă. Câmpurile `culoare` din `date.js` și `--culoare-profil` din `joc.js` au rămas, nefolosite: le puteți șterge sau le pot pune înapoi pe ecran (dar ar fi 8 culori pe un ecran, în afara paletei).
- **Suma cu zecimale din finalul Familiei** („Din nevoi, 508,64 lei în plus…”): era așa și înainte (`Cos.bani` arată zecimalele). Celelalte sume din fraze sunt întregi. Dacă vreți rotunjit, e o schimbare de text în `luna.js`.
- **Fps doar în Playwright:** pe un telefon real, o probă de mână pe raft și pe foaia coșului tot ajută.
- Dacă vreți „de lei” și pe cifrele singure (antet, prețuri, butoanele „500 lei”). Acum rămân „120 lei”, cum s-a cerut.

## Decizii luate în etapa 3
- **Tentațiile se plătesc doar din Pușculiță** (Banking). Banii investiți nu sunt „la îndemână” pentru un impuls. Dacă nu ajung, butonul e dezactivat și jocul spune cât ar trebui scos dintr-o investiție.
- **Ce nu ai hotărât contează ca „lăsat”** (Banking). Dacă treci la luna următoare fără să alegi, tentația a trecut.
- **Fantomele folosesc chiar motorul jocului**, nu calcule separate. Dacă se schimbă motorul, se schimbă odată cu el. Nu iau tentații și nu intră în Zona de risc. Nicio fantomă nu e numită „cea mai bună”.
- **În Familia, scopul e pe final, nu la început.** Așa nu se schimbă nimic din luna deja reglată (~2.000 de lei pușculiță pentru jucătorul atent). Economiile = cont + pușculiță; banii liberi rămași nu se socotesc.
- **În Labirint, provocarea folosește cifrele jucătorului** și aceeași regulă ca pe card (rotunjit în sus, cel puțin 1 săptămână). „Încearcă alte tentații” trage altele.
- **Sumele de bani în text:** frazele noi din toate cele 3 jocuri au „de” după regula din limbă („160 de lei”, „110 lei”, „1 leu”). Prețurile de pe butoane și etichete și textele vechi rămân cum erau („60 lei”). (Schimbat în runda de închidere: acum și textele vechi din Banking și Familia au „de”, prin `js/lei.js`; doar cifrele singure rămân „60 lei”.)
- **„Totul în Pușculiță” vine de la fantomă**, nu dintr-o formulă separată. Testul o compară cu un calcul făcut de mână.
- **Când scopul din Banking rămâne atins** chiar dacă iei tentația, cartea spune asta, în loc de „100% → 100%”.
- **Tentațiile sunt trase la întâmplare la fiecare joc** (seed din `crypto`), iar testele folosesc seed-uri fixe.
- **Prețurile tentațiilor și ale scopurilor sunt inventate**, rotunde.

## Riscuri rămase
- **Raftul din Familia pe telefon:** în 2A era ~50 fps; după `content-visibility` (Promptul 1) și după 2D, 60 fps (390×844, CPU 4×, Playwright cu GPU), cu un card de sticlă pe fiecare categorie. Pe un telefon real, merită o probă de mână.
- **Fps măsurat doar în Playwright** (cu GPU): Chrome-ul real prin chrome-devtools reda 1 cadru pe secundă (fereastra era probabil minimizată), deci n-a putut fi folosit pentru fps în sesiunea 2A.
- **Fără `backdrop-filter`:** rezerva e verificată prin simulare (bloc forțat), nu într-un browser vechi real.
- Raftul din Familia: prima trecere de scroll e acum ~59,6 fps (390×844, CPU 4×), după ce s-a pus `content-visibility`. Pe un telefon slab real merită o probă de mână.
- `content-visibility` pe categorii: în browserele vechi (Safari sub 18) regula e ignorată și totul merge ca înainte, doar fără câștigul de viteză.
- Refracția SVG există doar în Chromium. În Safari și Firefox antetul e sticlă simplă, fără deformare.
- Contrastul l-am verificat cu `js/teste/contrast.js`. Unele semnalări au fost false: confetti peste text, tranziții de hover în desfășurare, text pe jumătate sub antetul lipicios. Detectorul impeccable semnalează contrast mic la hover pe `.buton-plin`. E fals, verificat din nou în runda de închidere (vezi „Excepții Impeccable”). Un ochi uman pe ecranele noi tot ajută.
- Două cifre de pe ecran, din The Maze (19 „investiții”, 25 „să economisească”), nu sunt în lista verificată. Vezi `docs/CIFRE-SONDAJ.md`.

## Teste: ce rulează și ce nu
- **`node --test`** (din `equi5-site`): **254 trec, 0 pică** (ultima rulare: sesiunea 3D, 2 noi în `intro-plan.test.js`, 3 în `inapoi.test.js`; în 3C, 8 noi în `carusel-plan.test.js`; înainte, în 3B, 13 noi în `intro-plan.test.js` și `logo-traseu.test.js`). Sunt 220 de dinainte plus 6 noi: 3 în `js/teste/lei.test.js` și 3 în `scop-familie.test.js` (limita de 5 ani).
- **e2e: zece, toate trec după sesiunea 3D** (în 3D, `acasa-carusel.e2e.js` are 26 de verificări și `inapoi-ecran.e2e.js` verifică revenirea; în 3C nou: `js/teste/acasa-carusel.e2e.js`, cere placa video, ca `acasa-intro.e2e.js`). Lista de dinainte: (din 3B și `js/teste/acasa-intro.e2e.js`, care cere placa video; toate nouă trec după sesiunea 3B) (`jocuri/bursa/teste/sume-campuri.e2e.js`, `js/teste/inapoi-ecran.e2e.js` din 2B `js/teste/tinte-44.e2e.js`, din 2C `jocuri/bursa/teste/grafic-forma.e2e.js` și `jocuri/labirintul/teste/tentatie-focus.e2e.js`, din 2D `jocuri/familia/teste/stari-forma.e2e.js`, din 2E `jocuri/labirintul/teste/card-png.e2e.js`, din 3A `js/teste/acasa-schelet.e2e.js`): **toate opt trec** după sesiunea 3A. Rulare (PowerShell): `$env:PLAYWRIGHT="<cale spre node_modules\playwright>"; node js/teste/inapoi-ecran.e2e.js`.
- **Playwright, runda de închidere:**
  - la 1440×900, 390×844 și 360×800: pagina principală, Banking (tentația), Familia (raftul) și Labirint (provocarea);
  - fără erori în consolă, fără scroll orizontal, butoanele de tentație au 44 px;
  - capturi în `docs/capturi/runda-inchidere/`.
- **chrome-devtools:** fps pe raft (390×844, CPU 4×), anunțul unic în DOM, hover-ul pe `.buton-plin`.

## DESIGN.md împrospătat (18 decembrie 2026)
`DESIGN.md` și `.impeccable/design.json` descriu acum codul de după redesignul 2 (vezi intrarea din `docs/CHANGELOG-REDESIGN.md`). De decis: în `jocuri/bursa/banking.css`, comentariul de la `.carte-tentatie` spune „contur în accent”, dar codul pune cerneală (`--joc-text`). `DESIGN.md` descrie codul (cerneală). Alegeți care rămâne și corectăm celălalt.
