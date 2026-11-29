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

## Ce urmează: faza de design
Faza de mișcare e gata. Următoarea e faza de design, pe același branch:
1. **Analiza capturilor din `inspiratie/`.** Ce au în comun site-urile alese (tipografie, spațiere, compoziție, cum folosesc culoarea) și ce se potrivește cu identitatea Equi5 (fasciculul de linii, gravura de bancnotă, titlul care se lățește). Folderul e în `.gitignore`, deci capturile nu ajung pe site.
2. **Paleta.** Pornind de la cele 5 culori din CLAUDE.md, cu nuanțe doar prin `color-mix`, nu culori noi. Contrastul AA se verifică din nou pentru fiecare pereche text / fundal.
3. **Aplicarea designului** în `banking.css`, `familia.css` și `labirint.css`, fără să schimbi clase sau ID-uri folosite de JS. Skillul de design îl numiți voi în cerere (regula din CLAUDE.md). La final: Playwright la 1440×900 și 390×844, testele din proiect și fps pe telefon.
