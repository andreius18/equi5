# Redesign „viu”: specificația

Textul de mai jos e promptul inițial al echipei Equi5, copiat cuvânt cu cuvânt. Adaosurile sunt secțiunea „Versiunile fixate”, de la final, marcată ca atare, și nota de la sfârșitul acestui paragraf. Ce s-a făcut și ce urmează e în `REDESIGN-STARE.md`. Notă (decembrie 2026): pasul 0 de mai jos cerea branch-ul `redesign-viu`; acum lucrul se face pe `banking-v2`.

---

Citește CLAUDE.md. Folosește skillul frontend-design pentru direcția vizuală și emil-design-eng pentru mișcare. La final verifică cu Playwright.

## Pasul 0: salvează curățenia făcută deja
Claude din chat a scos tot ce ținea de modul eveniment: ?stand și brățara din Labirint, ?echipa din Banking și Labirint, stilurile pentru proiector, plus regulile despre offline din CLAUDE.md. Site-ul e doar online, fiecare joacă de acasă.
1. `git status` trebuie să arate doar fișierele astea modificate: CLAUDE.md, js/inapoi.js, jocuri/bursa/(banking-date.js, banking-ui.js, banking.css, index.html, zona-risc-date.js), jocuri/familia/familia.css, jocuri/labirintul/(date.js, index.html, joc.js, labirint.css). Dacă apare altceva, oprește-te și spune-ne.
2. Caută în tot proiectul (inclusiv fișierele .md: CONTINUT.md, PLAN-BANKING.md, INDICATORI.md, PROMPT-*.md) mențiuni rămase de eveniment, stand, proiector, cod QR, ?echipa, ?prezentare, offline sau Wi-Fi. Actualizează textele ca să descrie site-ul online, jucat de acasă. Nu schimba logica jocurilor.
3. Rulează testele: `node --test js/teste/inapoi.test.js`, fiecare fișier din `jocuri/bursa/teste/`, `node --test jocuri/familia/js/logica.test.js`, plus `inapoi-ecran.e2e.js` și `sume-campuri.e2e.js`, așa cum le-ai rulat ultima dată. Dacă un test e despre ?echipa, ?stand sau ?prezentare, scoate-l și spune-ne care.
4. Commit pe banking-v2: „Scos modul eveniment: site doar online”. Apoi `git checkout -b redesign-viu`. Tot redesignul se face pe branch-ul ăsta. Nu faci push și nu faci merge; le facem noi.

## Ce vrem
Un redesign care să arate și să se simtă ca site-urile de pe Awwwards și Dribbble: dinamic, nimic static, fiecare gest primește răspuns, ecranele intră orchestrat, cifrele „trăiesc”. Site-ul e online, deci folosești liber librării de frontend de pe CDN.

Identitatea rămâne aceeași, doar dusă mult mai departe: culorile din CLAUDE.md, fontul Nunito Sans (cu axa de lățime), fasciculul de linii din logo (js/emblems.js) și titlul care se lățește.

Actualizează în CLAUDE.md secțiunile „Mișcare” și „Ce NU facem”, ca să descrie noul stil. Păstrează interdicțiile care țin de aspect: fără carduri identice cu umbră gri, fără emoji ca iconițe, fără gradienți decorativi, fără neon pe negru.

## Ce NU atingi
- Pagina principală: index.html, css/home.css, js/intro.js, js/panels.js. Intro-ul și hover-ul de pe panouri rămân exact cum sunt.
- Logica jocurilor: banking-motor.js, banking-date.js, banking-final.js, banking-grafic.js, zona-risc*.js, familia/js/logica.js, familia/js/date.js, labirintul/labirint.js, date.js, card.js, js/inapoi.js. Nici testele.
- Fișierele de interfață (banking-ui.js, banking-zona-ui.js, familia/js/cos.js, luna.js, labirintul/joc.js) le modifici doar dacă un efect chiar nu se poate face altfel. Atunci schimbi doar markup sau clase, nu calculele, și ne spui ce ai schimbat și de ce.

## Librăriile (de pe CDN, cu versiunea fixată în adresă)
Verifică pe jsdelivr.com ultima versiune stabilă a fiecăreia și fixeaz-o în URL (de exemplu `gsap@3.x.y`). Fără npm și fără build: totul merge pe GitHub Pages prin `<script>`.
- **GSAP** (core) cu pluginurile **ScrollTrigger**, **SplitText**, **Flip** și **CustomEase**. Toate sunt gratuite acum.
- **Lenis** pentru scroll fin, sincronizat cu ScrollTrigger (Lenis rulează din `gsap.ticker`).
- **canvas-confetti**, doar pentru momentele de reușită (scop atins la Banking, final la Labirint, pușculiță la Familia). Confetti în culorile noastre, nu curcubeu.
- Opțional, doar dacă rămâne fluid pe telefon: **OGL** sau **Three.js** pentru un fundal WebGL cu liniile din logo care se unduiesc. Dacă îl încerci, întâi arată-ne capturi și măsoară fps pe 390×844 (CPU throttling 4×). Dacă scade sub 50 fps, renunți și faci fundalul în SVG cu GSAP.
Nu adăuga librării care fac același lucru (de exemplu Motion și GSAP împreună, sau AOS).

## Fișiere
- Noi: `css/viu.css` și `js/viu.js`, comune pentru cele 3 jocuri.
- În cele 3 `jocuri/*/index.html` adaugi: scripturile de pe CDN, `../../css/viu.css` după CSS-ul jocului, un `<svg class="emblema fundal-viu" data-forma="bursa|familia|labirintul" aria-hidden="true" focusable="false"></svg>` imediat după `<body>`, apoi la final `../../js/emblems.js` și `../../js/viu.js`, după scripturile jocului.
- Ajustări de stil în banking.css, familia.css și labirint.css sunt permise (hover, spațieri, tipografie, layout), fără să schimbi clase sau ID-uri folosite de JS.

## Reguli tehnice (le-am găsit citind codul, respectă-le)
- Familia rescrie `document.body.className` la fiecare pas (cos.js). Clasele tale de stare le pui pe `<html>`, nu pe `<body>`.
- Nu pui `transform` (nici prin GSAP: x, y, scale) pe containerele de ecran (`main`, `.pas-*`, `#ecran-*`, `#rezultat`). În #pas-magazin, coșul `.cos` e `position: fixed` pe telefon, iar un transform pe părinte l-ar muta. Pe ecrane animezi doar `autoAlpha`; transform doar pe copii.
- Butoanele au deja `transform` la `:active`. Efectul magnetic îl faci pe proprietatea CSS `translate` (variabilele `--mx`, `--my`), nu pe `transform`.
- Nu schimbi textul din DOM al jocurilor. Logica și testele citesc sume și texte (de exemplu `.sume-antet dd`, `output.cant`). SplitText doar pe titluri statice (h1/h2 din HTML), cu `revert()` când animația se termină, și niciodată pe elemente care își schimbă textul. Pentru cifrele care se rostogolesc, folosește o copie decorativă `aria-hidden`, pusă peste cifra reală, care o ascunde vizual doar cât durează animația.
- Elementele decorative (cortina, delta „+120”, cursorul, ecoul, confetti) stau direct în `<body>`, cu `position: fixed`, `aria-hidden="true"` și `pointer-events: none`.
- **Lenis:**
  - `lenis.stop()` cât e deschis #breaking, #avertizare sau dialogul „Ieși din joc?” (`.inapoi-dialog`), și cât `body` are clasa `cos-deschis` (Familia, telefon).
  - `data-lenis-prevent` pe tot ce are scroll propriu (`.cos-foaie`, `#cos-continut`, tabelele late).
  - În Labirint, faza de joc (`body.faza-joc`) nu are scroll: Lenis pornește doar pe rezultat.
- Pe telefon (`hover: none` sau `pointer: coarse`) nu există cursor personalizat, efect magnetic sau Lenis (scroll nativ).
- `prefers-reduced-motion: reduce`: fără Lenis, fără parallax, fără confetti, fără cascade. Doar apariții instant sau fade scurt. Folosește `gsap.matchMedia()`.
- Când `navigator.webdriver` e true (testele automate), animațiile sunt oprite, ca să nu încetinească testele. Excepția e `?viu` în adresă, ca să putem face capturi.
- Totul curat la ieșire: `ScrollTrigger.getAll().forEach(t => t.kill())` nu e necesar între pagini, dar când un ecran se ascunde, oprește timeline-urile lui.
- 60 fps pe telefon: animezi doar transform, translate, opacity, clip-path și font-stretch. Folosește `will-change` doar cât durează animația.
- Comentarii scurte în română în viu.js și viu.css.

## Efectele
1. **Cortina de intrare.** Ecranul e acoperit de culoarea jocului, iar numele jocului (SplitText pe litere) se lățește de la 50% la 125%, cu stagger. Apoi cortina se ridică cu un clip-path curbat. Continuă benzile din intro-ul paginii principale. ~1,1 s în total. Un click o sare.
2. **Intrarea ecranelor.** Un MutationObserver pe `hidden` pornește un timeline GSAP când un ecran devine vizibil: ecranul apare prin `autoAlpha`; titlul h1 intră pe linii, cu mască (SplitText lines + `overflow: clip`), și se lățește; butoanele și cardurile intră în cascadă (stagger 0.05, max. 12, doar cele din viewport).
   - Ecrane: #ecran-intrebare, #ecran-scop, #ecran-luna, #ecran-final, #pas-lista, #pas-magazin, #pas-luna, #pas-final, #la-casa, #platit, #ecran-joc, #rezultat.
   - Elemente mici (alunecare scurtă): #scop-altceva, #matei, #dupa-cont, #cont-ales, #estimare-rezultat, #masuratori-rest, #final-detalii, #pusculita-ales, #drum-facut, #multumim, #scop-multumim, #card-plin, #al-doilea, #magazin-inchis, #bloc-revin.
3. **BREAKING și Zona de risc** (#breaking, #avertizare): intrare cu ștergere orizontală și o trecere de linii fine (gravura de bancnotă). Eticheta tremură scurt și se lățește. „FLASH” și „Știre” au variante mai calme.
4. **Cifre vii.** La schimbare, cifrele din `.sume-antet dd` se rostogolesc (odometer, pe copia decorativă). Lângă sumele în lei apare o etichetă „+120” sau „−45” care plutește și dispare. Pe ecranele finale, cifrele mari numără de la 0 la valoarea reală, tot pe copie decorativă.
5. **Conținut nou în același ecran.** Cascadă doar pentru containerele redesenate o dată pe tură: #stiri și #carti (o dată pe lună), #carti-luna (o dată pe săptămână), #carte în Labirint (cartea se întoarce cu Flip sau rotateX, iar ușile intră una câte una), #final-la-tine, #fapte-luna. NU animezi #tipuri, #zona, #raft-magazin, #cos-continut, #acoperire-cos sau căutarea: se redesenează la fiecare tastă sau click.
6. **Butoane și interacțiuni.**
   - Magnetic pe `.buton-plin` și `.usa` (max. 8 px).
   - Ecou la apăsare pe `.buton`, `.usa` și `.cant-buton`.
   - Hover cu umplere care alunecă, doar unde contrastul rămâne AA.
   - Pop pe `output.cant` la + și − (Familia).
   - Ușa aleasă în Labirint face un mic „stamp”.
7. **Fundal viu.** Liniile din `.fundal-viu` (desenate de emblems.js) se desenează la deschidere (stroke-dashoffset, stagger). Apoi se mișcă după cursor (parallax max. 20 px) și se unduiesc ușor la scroll (ScrollTrigger cu scrub). Opacitate ~0.08–0.14, în culoarea jocului. Pe Labirint, mai slab, ca să nu se încurce cu harta.
8. **Scroll.**
   - Lenis pe ecranele lungi: scopuri, finaluri, lista din Familia, rezultatul din Labirint.
   - Bară de progres de 2 px sus.
   - Titlurile h2 se lățesc când intră în ecran (ScrollTrigger scrub pe font-stretch).
   - Secțiunile de pe ecranele finale intră pe rând.
   - Antetul se strânge ușor după primii 80 px de scroll.
9. **Cursor** (doar mouse): un inel care urmărește cursorul (`gsap.quickTo`), cu `mix-blend-mode: difference`. Se mărește pe butoane și linkuri, iar pe câmpurile de text arată o bară verticală. Cursorul normal rămâne vizibil.
10. **Momente de reușită.** canvas-confetti în culorile jocului: când bara scopului din Banking ajunge la 100%, pe ecranul de rezultat din Labirint și când alegi pușculița în Familia. O singură dată pe moment.

## Faze (commit după fiecare fază care merge)
- **Faza 1:** librăriile, viu.css, viu.js, legăturile din cele 3 index.html, efectele 1, 2 și 7. Capturi Playwright cu `?viu` la 1440×900 și 390×844, pe fiecare joc, plus un GIF scurt (sau 3 cadre) din cortină și intrarea unui ecran. **Oprește-te aici și arată-ne.** Continuăm doar dacă ne place.
- **Faza 2:** efectele 3, 4, 5 și 6.
- **Faza 3:** efectele 8, 9 și 10, plus actualizarea CLAUDE.md.

## Verificare la final
- Toate testele din pasul 0 trec la fel ca înainte.
- Playwright cu `?viu`, la 1440×900 și 390×844: joacă fiecare joc de la început la sfârșit. Verifică:
  - Înapoi și „Ieși din joc?”;
  - coșul din Familia pe telefon;
  - BREAKING;
  - Zona de risc;
  - descărcarea cardului din Labirint.
- Fără erori în consolă. Fps măsurat pe telefon (390×844, CPU 4×) peste 50 în timpul animațiilor.
- Cu `prefers-reduced-motion: reduce` emulat, nu se mișcă nimic, dar totul e vizibil.
- `git diff banking-v2 -- index.html css/home.css js/intro.js js/panels.js` e gol.
- La final explică-ne simplu ce face viu.js și viu.css, pe secțiuni, ca să le putem modifica singuri.

---

## Versiunile fixate (adăugat la predare, nu face parte din prompt)
Verificate pe jsDelivr pe 29 noiembrie 2026 și fixate în adresele din cele 3 `jocuri/*/index.html`:

| Librărie | Versiune | Fișiere încărcate |
|---|---|---|
| GSAP | 3.15.1 | `gsap.min.js`, `ScrollTrigger.min.js`, `SplitText.min.js`, `Flip.min.js`, `CustomEase.min.js` |
| Lenis | 1.3.29 | `lenis.min.js` (regulile din `lenis.css` sunt copiate în `css/viu.css`) |
| canvas-confetti | 1.9.4 | `confetti.browser.js` |

OGL / Three.js (fundalul WebGL, opțional) nu s-au folosit: fundalul e în SVG cu GSAP.
