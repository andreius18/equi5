# Faza 1: intro cu logo + cele 3 panouri

Regula din ghidul uneltelor: la fiecare cerere de design numești **un singur skill**, ca să nu se amestece. De aceea faza 1 are 5 cereri, una după alta, în aceeași sesiune. Fiecare cerere are skillul ei.

## Înainte de prima cerere
1. Dezarhivați `equi5-faza-1.zip` în `C:\Users\user\claude\equi5-site`. Trebuie să existe `equi5-site\CLAUDE.md` și `equi5-site\assets\logo\`. Folosim folderul `claude` pentru că acolo e deja făcut `/impeccable init` și acolo e adăugat Playwright (doar în acest proiect).
2. Deschideți un PowerShell normal (nu ca administrator), apoi:
   ```
   cd C:\Users\user\claude\equi5-site
   git init
   cd ..
   claude
   ```
   Scrieți `claude`, nu `caveman claude`, și nu puneți în Claude Code CSV-ul cu răspunsurile elevilor.
3. Verificați unelte: scrieți `/` și uitați-vă dacă apar impeccable, grill-me etc. Apoi în chat: „Spune-mi dacă ai disponibile impeccable, design-taste-frontend, emil-design-eng, copy-editing și humanizer, și dacă Playwright e conectat.” Dacă lipsește ceva, nu continuați până nu rezolvăm.
4. Apăsați Shift+Tab până apare „plan mode”. Citiți planul fiecărei cereri înainte să aprobați.

---

## Cererea 1: structura (skill: impeccable)

Întâi scrieți comanda asta și răspundeți la întrebările lui, folosind `equi5-site/CLAUDE.md`:

```
/impeccable shape intro cu logo Equi5 și trei panouri care se extind, pentru site-ul cu cele 3 jocuri
```

Apoi lipiți:

```
Citește equi5-site/CLAUDE.md. Folosește doar skill-ul impeccable pentru această cerere. Lucrează în folderul equi5-site.

Construiește scheletul paginii principale și trei pagini goale pentru jocuri, cu HTML, CSS și JS simplu, așa cum e descris în CLAUDE.md. Aspectul fin îl ajustăm într-o cerere următoare, cu alt skill: acum contează structura, mecanica și faptul că merge.

1. Fonturi: descarcă Anybody și Atkinson Hyperlegible Next ca .woff2 variabile (subset latin-ext, pentru ș, ț, ă, î, â) în assets/fonts/ și scrie @font-face în css/base.css. Pune culorile și fonturile din CLAUDE.md ca variabile CSS.
2. Logo: e deja în assets/logo/ (PNG transparent, 1044x453): equi5-logo-cerneala.png pentru fundal deschis, equi5-logo-hartie.png pentru fundal colorat. Nu-l redesena și nu-l înlocui cu text.
3. Intro (o dată pe sesiune, ~3 secunde):
   - 0-0.3s: ecran Hârtie.
   - 0.3-1.6s: logo-ul (cerneală, lățime ~min(60vw, 520px), centrat) apare din neclar în clar (filter blur 14px la 0, opacity, scale 1.03 la 1). O bandă de lumină trece peste el de la stânga la dreapta, cu mask-image animat, ca atunci când ții o bancnotă în lumină.
   - 1.6-2.2s: pauză, logo clar.
   - 2.2-3.0s: trei benzi verticale în culorile jocurilor urcă de jos (decalate ~90ms), acoperă hârtia și devin cele 3 panouri. Logo-ul (varianta Hârtie) se mută mic în colțul din stânga-sus (înălțime ~28px) și rămâne acolo.
   - Click, tap sau orice tastă sare la final. Rulează o dată pe sesiune (sessionStorage); cu ?intro în adresă rulează mereu. Cu prefers-reduced-motion nu rulează deloc. Animează doar transform, opacity, filter, mask-position.
4. Cele 3 panouri, inspirate de thevoid.ro: flex pe fiecare, tranziție 0.6s cubic-bezier(0.77, 0, 0.175, 1). Activ flex 1.6, celelalte 0.7.
   - Conținut, aliniat la stânga și ancorat jos: titlul în Anybody (clamp(2.5rem, 6vw, 6rem), culoarea Hârtie), apoi propoziția și butonul, vizibile doar când panoul e activ. Jos în stânga, mic: „Un proiect Equi5 pentru Banometru".
   - La activare titlul se lățește odată cu panoul (font-stretch ~75% la ~125%, aceeași durată). Propoziția și butonul apar cu fade de 0.25s, cu întârziere ~0.2s. Butonul: dreptunghi cu contur 1.5px Hârtie, fără umbră, fără săgeată; la hover se umple cu Hârtie, textul devine culoarea jocului.
   - Bursa (#23466E): „Ai 1.000 de lei și o piață care nu stă pe loc. Cumperi, vinzi sau aștepți?" Buton: „Intră pe piață".
   - Familia (#A8325E): „O lună, 13.000 de lei, patru oameni. Ajung banii până la salariul următor?" Buton: „Preia bugetul".
   - Labirintul (#5B3F8C): „Șase răscruci, patru uși la fiecare. La ieșire afli pentru ce strângi, de fapt, bani." Buton: „Intră în labirint".
   - Desktop (hover): hover extinde, click oriunde pe panou intră în joc. Telefon (hover: none): panouri stivuite vertical, primul tap extinde, butonul intră în joc, tap pe alt panou îl extinde pe acela. Tastatură: Tab extinde (:focus-within), Enter intră, focus vizibil în Hârtie cu offset.
   - Fiecare panou e un <a> real către jocul lui. Pagina e exact 100dvh, fără scroll pe desktop.
5. Emblemele: în js/emblems.js generează în SVG, pentru fiecare panou, un fascicul de ~30 de linii de 1px, culoarea Hârtie cu opacitate ~0.35, interpolate între două curbe Bézier (marginea de sus și de jos a fasciculului), ca în logo. Bursa: fasciculul pornește strâns și se desface în linii care urcă și coboară diferit. Familia: se împarte în 4 mănunchiuri paralele. Labirintul: cotituri în unghi drept cu colțuri rotunjite. La panou activ liniile cresc la opacitate ~0.6 și se mută câțiva pixeli; fără animație continuă când panoul stă.
6. Paginile jocurilor (jocuri/bursa/, jocuri/familia/, jocuri/labirintul/): fundalul în culoarea jocului, titlul în Anybody, propoziția de pe panou, „Jocul e în lucru." și un link „Înapoi la jocuri".

La final explică-ne pe scurt ce face fiecare fișier creat și unde schimbăm textele și culorile.
```

Apoi: deschideți `equi5-site\index.html` și vedeți dacă merge. Cereți un commit.

## Cererea 2: aspectul (skill: design-taste-frontend)

Reglaje potrivite pentru noi: variația designului mică-medie, mișcare discretă, densitate mică.

```
Folosește doar skill-ul design-taste-frontend, cu variație mică-medie, mișcare discretă și densitate mică. Lucrează în equi5-site.

Rafinează aspectul paginii principale fără să schimbi structura sau culorile din CLAUDE.md: scara tipografică (titlu, propoziție, buton, text mic), spațierea din panouri, grosimea și opacitatea liniilor din embleme, dimensiunea logo-ului în colț. Caută și scoate orice arată generic sau face pagina să pară făcută de AI (vezi lista „Ce NU facem" din CLAUDE.md). Spune-mi ce ai schimbat și de ce, în 5-6 rânduri.
```

## Cererea 3: mișcarea (skill: emil-design-eng)

```
Folosește doar skill-ul emil-design-eng. Lucrează în equi5-site.

Șlefuiește mișcarea care răspunde la ce face utilizatorul: extinderea panourilor (durată, easing, să nu tremure când treci repede cu mouse-ul de la un panou la altul), apariția propoziției și a butonului, apăsarea butonului (feedback scurt), trecerea de la intro la panouri. Intro-ul rămâne singurul moment de mișcare care pornește singur. Păstrează prefers-reduced-motion.
```

## Cererea 4: testarea (Playwright)

```
Deschide site-ul din equi5-site cu Playwright și testează la 1440x900 și la 390x844 (telefon). Fă capturi: început de intro, mijloc de intro, după intro, hover sau tap pe fiecare panou. Verifică: diacriticele se văd corect în ambele fonturi, titlul nu se rupe urât când panoul e strâns, nu apare scroll orizontal pe telefon, intro-ul se sare cu o tastă, cu reduce motion pagina apare direct, nu sunt erori în consolă. Corectează ce nu merge, apoi spune-mi ce ai găsit.
```

## Cererea 5: textele (copy-editing, apoi humanizer)

Textele de pe panouri le-am scris deja în stilul vostru. Scopul e doar o verificare, nu o rescriere.

```
Folosește skill-ul copy-editing pe textele din interfață (propozițiile și butoanele de pe panouri, textul din paginile „în lucru"), apoi humanizer. Păstrează vocea unor elevi de clasa a X-a: directă, simplă, fără ton de broșură. Nu schimba cifrele (1.000 de lei, 13.000 de lei) și nu inventa statistici. Arată-mi doar ce propui să schimbi, nu modifica nimic înainte să zic eu.
```

---

După toate cinci: „fă un commit", apoi `/clear` înainte de faza 2 (Bursa). Dacă un instrument te blochează mai mult de 10-15 minute, îl lași și mergi mai departe.
