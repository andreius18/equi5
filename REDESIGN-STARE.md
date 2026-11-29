# Redesign „viu”: unde am rămas

Specificația e în `REDESIGN.md`. Aici e ce s-a făcut, ce s-a hotărât pe drum și ce urmează.

## Pe scurt
Branch: `redesign-viu`. Fazele 1–3 din specificație sunt gata, fiecare cu commitul ei:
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
- **BREAKING și Zona de risc.** Eticheta trece pe Anybody, ca să se poată lăți. Tot aici e stilul benzii de gravură.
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
- **Eticheta BREAKING / FLASH e scrisă cu Anybody.** Atkinson nu are axa de lățime, deci altfel n-ar fi avut ce să se lățească. Schimbarea e făcută doar în `viu.css`.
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

### Paleta aleasă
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
