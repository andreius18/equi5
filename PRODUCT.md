# Product

<!-- impeccable:product-schema 1 -->

<!-- Scris în sesiunea 2A (18 decembrie 2026) din faptele confirmate de echipă în CLAUDE.md și REDESIGN-STARE.md.
     Nimic nu e inventat; ce nu e hotărât apare la „Capabilities and Constraints”, ca decizie deschisă.
     Titlurile secțiunilor rămân în engleză, pentru că le citesc uneltele Impeccable. -->

## Platform

web

## Users
Adolescenți de clasa a X-a (și alții de vârsta lor) care deschid site-ul de acasă, singuri, pe telefon sau pe calculator. Nu există mod de eveniment, stand sau proiector: fiecare jucător își joacă jocul în ritmul lui. Cei mai mulți decid singuri cum își cheltuie banii (67 din 73 din sondajul nostru), dar mulți nu știu cât au cheltuit luna trecută (25 din 73) și au simțit presiunea de a cheltui ca să nu fie excluși (41 din 73).

## Product Purpose
Equi5 e echipa de 5 elevi de clasa a X-a din Pitești care participă la Banometru (educație financiară pentru adolescenți). Site-ul face parte din proiectul final și are 3 jocuri scurte, fiecare despre o altă latură a banilor:
- **Banking:** 12 luni, 6 tipuri de investiții de la sigur la riscant, știri, surprize și tentații; la final vezi scopul, cifrele tale și riscul fiecărui tip, fără nicio recomandare.
- **The Breadwinner:** ești capul unei familii de 4, cu 11.700 de lei pe lună, timp de 4 săptămâni; la final vezi cât ai pus deoparte.
- **The Maze:** 8 răscruci cu câte 4 uși; la ieșire afli ce fel de economisitor ești și în câte săptămâni ajungi la scopul tău.

Reușita: un jucător termină un joc, înțelege ceva concret despre bani (risc, buget, tentații, timpul până la un scop) și vrea să încerce și celelalte.

## Positioning
Jocurile sunt făcute de elevi pentru elevi, pornind de la sondajul lor (73 de răspunsuri valide), cu prețuri luate din facturi și cataloage reale (The Breadwinner) și scenarii fixe, aceleași pentru toți (Banking). Nu dau sfaturi financiare și nu recomandă nimic: arată consecințele alegerilor tale.

## Operating Context
Site static pe GitHub Pages, deschis dintr-un link. Jucătorul e singur, pe un telefon (de la 360 px) sau pe un calculator (până la 1920 px). Nu există cont, nume sau date personale; contoarele de măsurare, când vor exista, sunt anonime.

## Capabilities and Constraints
- HTML + CSS + JavaScript, fără pas de build; librăriile vin de pe jsDelivr cu versiunea fixată (GSAP, Lenis, canvas-confetti).
- Totul în română, cu diacritice corecte (ș, ț cu virgulă).
- Fără cookie-uri, fără date personale.
- Toate sumele din jocuri sunt inventate pentru joc, în afară de prețurile din The Breadwinner. Cifrele despre elevi vin doar din lista verificată din CLAUDE.md; restul (în `docs/CIFRE-SONDAJ.md`) sunt „de verificat”.
- Banking nu recomandă nicio investiție; Cripto e o monedă inventată (Zbang Coin), arătată separat, în „Zona de risc”.
- Prima pagină nouă (Promptul 3, `docs/PROMPT-3.md`) e în lucru: din sesiunea 3A are scheletul accesibil (lista cu cele 3 jocuri, carduri de sticlă); logo-ul 3D și caruselul vin în 3B–3D. Pagina veche e în `_arhiva-prima-pagina/`.

## Brand Commitments
- Numele: Equi5. Jocurile: Banking, The Breadwinner, The Maze.
- Logo-ul Equi5, cu fasciculul de linii fine dintre E și q (`assets/logo/`), refolosit ca emblemă generată din cod.
- Vocea: elevi care vorbesc cu alți elevi, simplu și direct, fără ton de profesor.
- Fontul: Nunito Sans (OFL), cu axa de lățime.

## Evidence on Hand
- Sondajul echipei: 73 de răspunsuri valide; cifrele confirmate sunt în CLAUDE.md, la „Date din formularul nostru”.
- Prețurile din The Breadwinner: din facturi și cataloage reale, adunate de echipă (`jocuri/familia/js/date.js`).
- Nu avem recenzii, citate de la jucători sau statistici de folosire. Nu se inventează.

## Product Principles
1. Arătăm consecințe, nu dăm sfaturi.
2. Cifrele despre elevi sunt doar cele verificate.
3. Fiecare gest al jucătorului primește un răspuns: jocurile sunt vii, nu formulare.
4. Merge la fel de bine pe un telefon ieftin ca pe un calculator.
5. Totul e accesibil: contrast AA, focus vizibil, mișcarea oprită la cerere.

## Accessibility & Inclusion
WCAG AA: contrast 4,5:1 pentru text (verificat automat cu `js/teste/contrast.js`, și peste sticlă), focus vizibil la tastatură, ținte de cel puțin 44 px, `prefers-reduced-motion` și `prefers-reduced-transparency` respectate, informația nu depinde doar de culoare.
