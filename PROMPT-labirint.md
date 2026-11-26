# Labirintul: promptul pentru Claude Code

La fel ca la faza 1: mai multe cereri, una după alta, fiecare cu un singur skill. Toate textele jocului sunt în `jocuri/labirintul/CONTINUT.md`. Citiți-l înainte și schimbați ce nu vă place. Claude Code ia textele de acolo.

## Înainte de prima cerere
1. În PowerShell:
   ```
   cd $HOME\claude
   claude
   ```
2. Salvați întâi pagina principală, care e gata, ca să puteți reveni la ea dacă se strică ceva:
   ```
   În equi5-site fă primul commit cu tot ce e acum, mesaj: „Pagina principală: intro și cele 3 panouri”.
   ```
3. Shift+Tab până apare „plan mode”, înainte de fiecare cerere.

---

## Cererea 1: structura și jocul care merge (skill: impeccable)

Scrieți comanda și răspundeți la întrebări. La ce nu știți, spuneți „alege conform CLAUDE.md și PROMPT-labirint.md”:
```
/impeccable shape jocul Labirintul din equi5-site/jocuri/labirintul, după equi5-site/PROMPT-labirint.md și CONTINUT.md
```

Apoi lipiți:
```
Citește equi5-site/CLAUDE.md, equi5-site/PROMPT-labirint.md (secțiunea „Specificația jocului”) și equi5-site/jocuri/labirintul/CONTINUT.md. Execută Cererea 1: construiește jocul Labirintul complet, în equi5-site/jocuri/labirintul/, cu skill-ul impeccable, aplicând brieful tocmai confirmat. Textele le iei exact din CONTINUT.md. Actualizează și propoziția Labirintului de pe panoul din index.html („Opt răscruci…”). La final explică-ne pe scurt ce face fiecare fișier și unde schimbăm textele.
```
Testați cu dublu click pe `jocuri/labirintul/index.html`, jucați o dată până la capăt, apoi: „fă un commit”.

## Cererea 2: aspectul (skill: design-taste-frontend)
```
Folosește doar skill-ul design-taste-frontend, cu variație mică-medie, mișcare discretă și densitate mică. Lucrează în equi5-site/jocuri/labirintul.

Rafinează aspectul jocului Labirintul ca să arate la nivelul paginii principale: labirintul ca gravură de bancnotă (pereți din linii fine), cartea cu întrebarea, ușile A–D, ecranul de rezultat, medalia, cardul cu scopul. Păstrează culorile și fonturile din CLAUDE.md și ideea din „Specificația jocului”. Scoate tot ce pare generic sau făcut de AI (lista „Ce NU facem” din CLAUDE.md). Spune-mi în 5-6 rânduri ce ai schimbat și de ce.
```
Apoi: „fă un commit”.

## Cererea 3: mișcarea (skill: emil-design-eng)
```
Folosește doar skill-ul emil-design-eng. Lucrează în equi5-site/jocuri/labirintul.

Șlefuiește mișcarea din Labirint: drumul jetonului prin coridoare (ritm, accelerare la început, încetinire la ușă), gravarea zonei noi când jetonul intră în ea, apăsarea pe o ușă, apariția întrebării următoare, momentul de la ieșire (medalia care se gravează, profilul). Fără animații care pornesc singure în afara acestor momente. Totul trebuie să se poată întrerupe și să respecte prefers-reduced-motion.
```
Apoi: „fă un commit”.

## Cererea 4: testarea și echilibrul (Playwright)
```
Testează jocul Labirintul din equi5-site cu Playwright, la 1440x900, 390x844 și 360x640.
1. Joacă 3 partide complete: una cu mouse-ul, una doar cu tastatura (tastele A/B/C/D și Enter), una pe telefon (tap). Fă capturi la start, la răscrucea 4, la ieșire și pe ecranul de rezultat.
2. Echilibru: calculează (în browser, cu browser_evaluate) câștigătorul pentru toate cele 65.536 de combinații de răspunsuri, cu funcția reală din joc. Arată-mi cât la sută iese fiecare profil. Dacă vreun profil iese sub 8% sau peste 18%, spune-mi și propune o corectură în CONTINUT.md, dar nu o aplica fără să zic eu.
3. Verifică: diacriticele, că nu există scroll orizontal pe telefon, că ?stand și ?echipa merg, că butonul de descărcare a cardului produce o imagine, că nu sunt erori în consolă, că cu reduce motion jocul merge fără animații.
Corectează ce nu merge (în afară de conținut), apoi spune-mi ce ai găsit.
```
Apoi: „fă un commit”.

## Cererea 5: textele (copy-editing, apoi humanizer)
```
Folosește skill-ul copy-editing, apoi humanizer, pe textele din interfața Labirintului care NU sunt în CONTINUT.md (butoane, etichete, mesaje de eroare, ecranul de start, ecranul ?echipa). Păstrează vocea unor elevi de clasa a X-a. Nu schimba cifrele și nu inventa altele. Arată-mi doar propunerile, nu modifica nimic până nu zic eu.
```

---

## Specificația jocului

### Ce rezolvă
Dilema scopului: elevii au bani și libertate să decidă, dar nu au un scop. După joc, fiecare elev știe pentru ce strânge bani, cât costă și când ajunge acolo. Jocul durează 3-4 minute.

### Fișiere
```
jocuri/labirintul/
├── index.html
├── CONTINUT.md       textele (ale echipei, nu se șterg)
├── labirint.css
├── date.js           PROFILURI, ZONE, INTREBARI: copiate exact din CONTINUT.md
├── labirint.js       generarea și desenarea labirintului, mersul jetonului
├── joc.js            stările jocului, scorul, ecranul de rezultat
└── card.js           cardul de descărcat (PNG)
```
Folosește `../../css/base.css` pentru culori și fonturi. Fără biblioteci externe. Totul trebuie să meargă și fără internet.

### Labirintul
- Generat din cod cu un seed fix, deci arată la fel la fiecare joc. Numărul de zone vine din `INTREBARI.length` (acum 8). Lățimea hărții e `4 × zone + 1` (acum 33), înălțimea 9. Dacă adăugăm întrebări mai târziu, labirintul se lungește singur.
- Ca în prototip: fiecare zonă are 3 coloane cu un labirint generat (DFS cu seed). Între zone e o coloană de răscruce cu 4 uși (rândurile 1, 3, 5, 7). Fiecare ușă duce jetonul pe alt drum prin zona următoare (BFS de la poziția curentă la ușa aleasă).
- Ușa aleasă schimbă doar drumul pe hartă. Finalul îl decid profilurile răspunsurilor.
- Pe telefon, harta nu încape întreagă: „camera” urmărește jetonul, iar zona curentă și următoarea se văd mereu. Pe desktop se vede toată harta.
- La încărcare, `date.js` se verifică singur. Dacă un profil nu apare de exact 4 ori sau o întrebare nu are 4 profiluri diferite, scrie un avertisment clar în consolă.

### Aspectul (ideea, nu detaliile)
Labirintul arată ca o **gravură de bancnotă**, în continuarea paginii principale:
- Fundal Hârtie. Pereții sunt fascicule de linii fine paralele în violet (`--labirintul`), ca liniile din logo-ul Equi5. Nu e gard viu verde, nu are umbre, nu are colțuri rotunjite peste tot.
- Zonele nedescoperite sunt hârtie „negravată”: se văd doar ca o rețea foarte palidă. Când jetonul intră într-o zonă, liniile ei se gravează rapid de la stânga la dreapta. Asta înlocuiește ceața din prototip.
- Jetonul e o monedă mică (cerc în Cerneală, cu un inel fin). Dâra lui e o linie continuă în Cerneală.
- Ușile de la răscruce au literele A–D, scrise în Anybody.
- Cartea cu întrebarea are o ramă din linii fine, ca marginea unei bancnote. Nu e un card rotunjit cu umbră. Variantele sunt ușile A–D, mari și ușor de apăsat (minimum 48px).
- Sus: logo-ul Equi5 mic (link spre pagina principală), numele zonei curente și progresul, adică 8 semne care se umplu.
- Fiecare profil are culoarea lui: 8 culori distincte, în armonie cu paleta din CLAUDE.md, inspirate din culorile bancnotelor românești, cu contrast verificat pentru text Hârtie. Culorile sunt folosite pentru medalie și pentru brățara de la eveniment, deci trebuie să se deosebească ușor și pe hârtie, nu doar pe ecran.

### Cum se joacă
1. **Start.** Titlul „Pentru ce strângi, de fapt, bani?”, o propoziție despre joc, faptul „29 din 69…” și butonul „Intră în labirint”. Harta se vede în spate, negravată.
2. **Răscrucile.** La fiecare zonă: replica zonei apare scurt (din CONTINUT.md), apoi întrebarea și cele 4 uși. Se alege cu click, tap sau tastele A/B/C/D. După alegere, ușile se blochează și jetonul merge pe drum (aprox. 1-1,5 s). Apoi zona următoare se gravează și vine întrebarea următoare.
3. **Ieșirea.** Jetonul iese pe dreapta. Medalia profilului se gravează (cu inițiala profilului), apoi apare rezultatul.

### Ecranul de rezultat
- Medalia, „Ai ieșit din labirint ca” și numele profilului, descrierea, faptul „Ce spun colegii”.
- **Harta drumului tău:** o bară cu cele 8 uși alese, colorate după profil. Sub ea, în cuvinte, primele două profiluri („5 uși de Explorator, 2 de Planificator…”). Al doilea profil apare cu „Dacă scopurile de mai sus nu ți se potrivesc, uită-te și la…”.
- **Alege-ți scopul:** cele 4 scopuri ale profilului și un câmp liber. Apoi „Cât costă? (lei)” și „Cât pui deoparte pe săptămână? (lei)”, cu 30 implicit.
- **Cardul „Scopul meu de economisire”:** scopul, în câte săptămâni, pe la ce dată (format românesc), cât face pe lună, primul pas („Pune deoparte azi primii X lei”). Plus o bară de progres goală, care arată că drumul abia începe.
- Sfatul profilului contra cheltuielilor din impuls.
- Butoane: „Descarcă cardul”, „Copiază scopul”, „Joacă din nou”.
- **Descarcă cardul:** desenează pe `<canvas>` o imagine 1080×1920 (format de story) cu medalia, profilul, scopul, săptămânile și data, logo-ul Equi5 și textul „Labirintul · Equi5”. Pe telefon încearcă întâi `navigator.share` cu fișierul, iar dacă nu merge, descarcă PNG-ul. Fontul trebuie încărcat înainte de desenare (`document.fonts.ready`).
- Întrebarea de măsurare: „Ți-ai ales un scop?” cu Da / Încă nu. Răspunsul se numără anonim.
- Validare: dacă suma sau costul lipsesc ori nu sunt numere pozitive, cardul spune ce trebuie completat. Nu apare „NaN” și nici 0 săptămâni.

### Măsurare (anonim, doar în browser)
- În `localStorage`: câte jocuri au început, câte s-au terminat, de câte ori a ieșit fiecare profil, câte „Da” și „Încă nu”. Nimic personal: nu se salvează scopul scris și nici sumele.
- `?echipa` în adresă arată un mic tabel cu aceste numere și un buton „Șterge numerele”. Ne ajută la stand și la indicatori. (În faza 5 adăugăm un contor online anonim.)

### Modul stand (pentru eveniment)
- `?stand` în adresă: pe ecranul de rezultat, culoarea profilului apare mare, cu „Brățara ta: [culoarea]”. După 90 de secunde fără atingere, jocul revine singur la start, gol, pentru următorul elev.

### Accesibilitate și calitate
- Merge cu tastatura de la început până la sfârșit, cu focus vizibil. Harta are o descriere text, iar întrebarea nouă e anunțată (`aria-live`).
- Responsive 360–1920px, fără scroll orizontal. Pe proiector (1920×1080), întrebarea și ușile se citesc din fundul sălii.
- `prefers-reduced-motion`: jetonul sare direct, gravarea apare instant.
- Comentarii scurte în română. Fără erori în consolă.
