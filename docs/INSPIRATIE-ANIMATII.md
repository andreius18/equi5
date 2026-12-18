# Inspirație pentru animații: josesentis.com și eugenetkv.com

Am deschis cele două site-uri în Playwright (1440×900 și 390×844), am dat scroll, hover și click pe proiecte și ne-am uitat în consolă ce librării folosesc. Nu le copiem codul și nici aspectul. Am scos doar principiile, ca să vedem ce se potrivește cu Equi5: fasciculul de linii, lățirea titlurilor, culorile jocurilor și stratul nou de liquid glass.

Capturile sunt în `capturi/inspiratie/`.

## 1. josesentis.com

Ce e sub capotă: un singur bundle propriu. În consolă apar `gsapVersions` și `__THREE__`, deci GSAP și Three.js sunt incluse în el. Pagina are fix 900px înălțime: scroll-ul nu mișcă pagina, ci învârte un carusel WebGL2 desenat pe un `<canvas>` fix. Antetul are `mix-blend-mode: multiply`. Fontul e un monospace, totul cu majuscule mici.

### Loader / intro
Prima dată apar trei rânduri de text mic în centru ([josesentis-01-loader](capturi/inspiratie/josesentis-01-loader.png)). Pe pagina About logo-ul JSCD apare ca literă de sticlă 3D, groasă, care refractă ce e în spate ([josesentis-11-about](capturi/inspiratie/josesentis-11-about.png)). Pe telefon, logo-ul de sticlă stă peste carusel și deformează imaginile de dedesubt ([josesentis-14-mobil](capturi/inspiratie/josesentis-14-mobil.png)), apoi se mută în colț și rămâne acolo ca logo. Intro-ul durează ~4 s, adică mai mult decât ne permitem noi.

**Cum am adapta la noi:** logo-ul nostru rămâne PNG-ul din `assets/logo/`, nu îl transformăm în 3D. Luăm doar ideea că **logo-ul din loader devine logo-ul din colț**: după ce liniile fasciculului se umplu (progresul), logo-ul se micșorează și se mută la locul lui din pagină (Flip, doar `transform`). Sticla o punem pe o placă în spatele logo-ului (`backdrop-filter`), nu pe litere. Totul în cel mult 3 s.

### Scroll și „tranziția” spre proiect
Scroll-ul rotește o bandă de imagini curbate ca un tub ([josesentis-02-hero](capturi/inspiratie/josesentis-02-hero.png)). Cât timp se mișcă, marginile au aberație cromatică și blur puternic ([josesentis-03-scroll-miscare](capturi/inspiratie/josesentis-03-scroll-miscare.png)); când te oprești, imaginea se limpezește ([josesentis-04-scroll-oprit](capturi/inspiratie/josesentis-04-scroll-oprit.png)). Efectul depinde de **viteză**, nu de poziție. La click, planul curbat se îndreaptă într-un dreptunghi în centru, restul interfeței se estompează, iar adresa se schimbă în `/munnoz/` fără reîncărcare ([josesentis-07](capturi/inspiratie/josesentis-07-proiect-deschidere.png), [josesentis-08](capturi/inspiratie/josesentis-08-proiect-deschis.png)). Back întoarce totul în carusel ([josesentis-09-inapoi](capturi/inspiratie/josesentis-09-inapoi.png)).

**Cum am adapta la noi:** reacția la viteză e ușor de făcut fără WebGL. La panourile de pe prima pagină, viteza mouse-ului poate lăți puțin titlul (`font-stretch` +5–10%), care revine cu `iesire` când mouse-ul se oprește. Tranziția „elementul pe care ai dat click devine ecranul următor” o avem deja în spirit: panoul se extinde și culoarea lui devine antetul jocului. O putem lega mai strâns, cu un `clip-path: inset()` care pornește din dreptunghiul panoului și acoperă ecranul în culoarea jocului înainte de navigare.

### Hover, cursor, tipografie
- Lista de proiecte din stânga e așezată pe o curbă: rândurile se deplasează orizontal în funcție de distanța față de cel activ ([josesentis-05-cursor](capturi/inspiratie/josesentis-05-cursor.png)).
- Hover pe link: fundal galben plin, literă cu literă (fiecare literă e un `span.char`), plus parantezele `[ ]` care sar la secțiunea activă ([josesentis-06-hover-link](capturi/inspiratie/josesentis-06-hover-link.png)).
- Cursorul e o etichetă mică, `[VIEW]` sau `[CLOSE]`, care urmărește mouse-ul; textul ei se schimbă după ce e sub el (`data-cursor`).
- Pe About, textul apare rând cu rând, ca la mașina de scris, de la stânga la dreapta ([josesentis-12-about-scroll](capturi/inspiratie/josesentis-12-about-scroll.png)).

**Cum am adapta la noi:** umplerea literă cu literă e prea „tech” pentru noi. Păstrăm umplerea noastră, o culoare plină care alunecă, dar o facem să ajungă puțin întârziat pe fiecare rând de text (stagger 30–40 ms), ca să se simtă că „curge”. Eticheta-cursor are sens în jocuri doar pe desktop și doar unde ajută: „Investește”, „Cumpără”, „Deschide ușa”. Cursorul-inel pe care îl avem primește textul ca `aria-hidden`, iar butonul își păstrează textul real.

## 2. eugenetkv.com

Ce e sub capotă: GSAP 3.12.5 global și Three.js încărcat separat (`__loadThree`, `__threeReady`), deci 3D-ul vine după conținut. Nu are Lenis. Cursorul de sistem e ascuns (`cursor: none`), iar în locul lui e un pătrățel de 10px cu `mix-blend-mode: difference`. Meniul de telefon folosește `backdrop-filter: blur(22px) saturate(0.85)`. Easing-urile sunt aproape toate „ease-out” lungi: `cubic-bezier(0.16, 1, 0.3, 1)`, `(0.25, 1, 0.5, 1)`, `(0.65, 0, 0.35, 1)`, cu durate de 0,25–0,9 s.

### Loader / intro
Un contor `011 / 100` în stânga, două colțuri de ramă în centru care se depărtează pe măsură ce crește, și numele unui proiect cu literele amestecate în dreapta ([eugenetkv-01-loader](capturi/inspiratie/eugenetkv-01-loader.png)). La final, rama devine chiar rama proiectului din centru, iar caruselul apare în jurul ei ([eugenetkv-02-loader-final](capturi/inspiratie/eugenetkv-02-loader-final.png)). Loader-ul rulează și cu `prefers-reduced-motion: reduce` ([eugenetkv-13](capturi/inspiratie/eugenetkv-13-mobil-reduced-loader.png)), deci aici e un exemplu de evitat.

**Cum am adapta la noi:** ideea bună e că **elementul din loader nu dispare, ci se transformă în primul element al paginii**. La noi, fasciculul de linii din logo se poate desena ca progres (`clip-path` sau `stroke-dashoffset` pe SVG-ul din `emblems.js`), iar la 100% liniile se despart în trei mănunchiuri care devin emblemele celor 3 panouri. Contorul numeric nu îl luăm, pentru că arată a site de agenție. Progresul poate urmări încărcarea reală: `document.fonts.ready` plus `load`, cu un minim de 0,8 s și un maxim de 3 s.

### Scroll
Proiectele stau pe o coloană verticală de carduri. La scroll, cardurile se curbează și se înclină după viteză, iar titlul uriaș din spate are dedublare RGB ([eugenetkv-04-scroll-miscare](capturi/inspiratie/eugenetkv-04-scroll-miscare.png)). Când te oprești, coloana se fixează pe cel mai apropiat proiect (snap), iar etichetele se „decodează” din litere amestecate (`WDE B` → `WEB DESIGN`) ([eugenetkv-05-scroll-oprit](capturi/inspiratie/eugenetkv-05-scroll-oprit.png)). Pe telefon totul devine un carusel orizontal simplu, cu lista sub el ([eugenetkv-14-mobil-reduced](capturi/inspiratie/eugenetkv-14-mobil-reduced.png)).

**Cum am adapta la noi:** în Bursa, la trecerea de la o lună la alta, cifrele din antet se pot „așeza” după mișcare. Avem deja rostogolirea cifrelor, iar snap-ul la final e același principiu: mișcare rapidă, apoi oprire clară pe valoarea corectă. Decodarea din litere amestecate n-o folosim pe text în română: diacriticele ar apărea și ar dispărea și ar arăta a greșeală. Lecția importantă e că **pe telefon au simplificat de tot**, nu au micșorat varianta de desktop. Asta facem și noi.

### Tranziția spre proiect
La click, cardul din centru crește, rama se lărgește și apare o grilă de panouri ușor bombată (distorsiune de lentilă), care trece de la alb-negru la culoare ([eugenetkv-08](capturi/inspiratie/eugenetkv-08-tranzitie-proiect.png), [eugenetkv-09](capturi/inspiratie/eugenetkv-09-proiect.png)). Restul interfeței se retrage și rămân doar numele și data. În proiect, scroll-ul mișcă grila, iar cursorul scrie „CLICK TO CLOSE” ([eugenetkv-10](capturi/inspiratie/eugenetkv-10-proiect-scroll.png), [eugenetkv-11](capturi/inspiratie/eugenetkv-11-inchidere.png)).

**Cum am adapta la noi:** „interfața se retrage când intri în ceva” se potrivește cu dialogurile din jocuri, de exemplu BREAKING sau Zona de risc: antetul și bara de jos scad la `opacity: 0.35`, iar dialogul de sticlă vine în față. Distorsiunea de lentilă nu o luăm.

### Hover și cursor
Hover pe un rând din listă: rândul se inversează (fundal deschis, text închis), apare o bandă ca un cod de bare, iar cursorul primește eticheta „PLAY” ([eugenetkv-06](capturi/inspiratie/eugenetkv-06-hover-lista.png), [eugenetkv-07](capturi/inspiratie/eugenetkv-07-hover-lista-dupa.png)). Pe meniu, linkul activ e mereu inversat ([eugenetkv-12](capturi/inspiratie/eugenetkv-12-hover-meniu.png)). Scena 3D se înclină puțin după poziția mouse-ului.

**Cum am adapta la noi:** banda de tip cod de bare seamănă cu fasciculul nostru de linii. La hover pe o opțiune din Labirint (o ușă), un mănunchi scurt de linii fine poate trece prin spatele textului, în violetul jocului, cu `clip-path` de la stânga la dreapta, o singură dată. Înclinarea după mouse o folosim pentru reflexia de pe sticlă (highlight-ul care urmărește cursorul), nu pentru a roti panouri întregi.

## Ce luăm / ce lăsăm

### Ce luăm (în ordinea priorității)
1. **Loader-ul se transformă în pagină.** Logo-ul și fasciculul nu dispar la final: liniile devin emblemele panourilor, iar logo-ul ajunge în colț (Flip). Maximum 3 s, se sare cu orice tastă sau click.
2. **Mișcarea reacționează la viteză, apoi se așază.** Titlurile se lățesc puțin când mișcarea e rapidă și revin când se oprește. Cifrele se rostogolesc și se opresc clar pe valoarea corectă. Doar `font-stretch` și `transform`.
3. **Elementul pe care ai dat click devine ecranul următor.** Panoul acoperă ecranul cu `clip-path` în culoarea jocului înainte de navigare, așa că nu avem tăieturi albe între pagini.
4. **Interfața se retrage în momentele importante.** La BREAKING, Zona de risc sau un dialog, restul scade în opacitate și sticla iese în față.
5. **Pe telefon facem o variantă separată și mai simplă.** Fără cursor, fără reacție la viteză, cu tap clar și scroll nativ.
6. **Easing lung de ieșire.** Ambele site-uri folosesc curbe ca `iesire` (0.23, 1, 0.32, 1), cu 0,4–0,9 s. Ne confirmă alegerea și nu mai adăugăm alte curbe.
7. **Cursor cu text, doar pe desktop și doar unde ajută la decizie** („Investește”, „Deschide ușa”), cu `aria-hidden`.
8. **Ce e greu se încarcă după conținut.** Eugene încarcă Three.js separat. La noi, GSAP și Lenis nu au voie să blocheze pagina: dacă nu se încarcă, site-ul merge fără ele.

### Ce lăsăm
1. **WebGL și Three.js.** Pentru noi ar fi încă o librărie grea, greu de ținut peste 50 fps pe telefon cu CPU 4×, și nu ajută cu nimic la scopul jocurilor. Refracția o încercăm cel mult cu `feDisplacementMap`, opțional, pe desktop.
2. **Aberația cromatică, dedublarea RGB și blur-ul de mișcare.** Arată ca un curcubeu pe margini și se bat cap în cap cu regula noastră: doar culorile din paletă, fără gradienți decorativi.
3. **Text amestecat sau decodat literă cu literă.** Cu diacritice pare greșeală de afișare, iar cititorul de ecran aude prostii.
4. **Loader lung și loader care ignoră reduced-motion.** Ambele site-uri țin intro-ul ~4 s, iar Eugene îl rulează chiar și cu `reduce`. La noi: maximum 3 s, o dată pe sesiune, iar cu `reduce` pagina apare direct.
5. **Fundal negru cu particule și estetică monospace „tech”.** Nu e identitatea noastră (hârtie, cerneală, culorile bancnotelor, Nunito Sans) și ar face site-ul să arate ca un portofoliu de agenție, nu ca un joc pentru colegi.
