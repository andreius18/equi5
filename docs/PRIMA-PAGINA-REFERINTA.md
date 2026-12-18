# Prima pagină: ce am învățat din referință

Sesiunea 3A, etapa 1 (18 decembrie 2026). Referința: https://josesentis.com/ (portofoliul unui creative developer), deschisă cu chrome-devtools la 1440×900 și 390×844 (DPR 2, touch).

**Regula:** nu copiem codul, textele, imaginile sau fontul lor. Le-am studiat doar mecanismul și senzația, ca să le refacem cu materialele noastre (logo-ul Equi5, Nunito Sans, paleta „liquid glass” din `DESIGN.md`, clipuri din jocurile noastre). Capturile referinței NU intră în proiect (au rămas în afara lui, în folderul temporar al sesiunii).

## Ce e tehnic
- **Două canvasuri WebGL 2** (`position: fixed`): unul pe tot ecranul (caruselul și monograma), unul mic (256×128, probabil o textură desenată separat, de exemplu textul). Nu folosesc `window.THREE` global: totul e într-un singur bundle (`main.[hash].js`). Pentru noi nu contează ce motor au: noi folosim Three.js de pe jsDelivr, cu versiunea fixată.
- **Pe telefon, rezoluția e limitată:** la DPR 2, canvasul are 585×1266 pentru 390×844, adică **pixelRatio 1,5**. Exact limita cerută și în promptul nostru.
- **Pagina nu derulează** (`overflow: hidden`, înălțimea = ecranul). Roata mouse-ului nu mută pagina, ci învârte caruselul. Pe telefon, swipe-ul face același lucru.
- **Clipurile nu sunt în DOM** (0 elemente `<video>` în pagină): sunt create din JavaScript și folosite doar ca texturi. La noi, clipurile vor fi tot texturi, dar lista HTML reală de sub canvas rămâne (cititoare de ecran, tastatură).
- Fps la 1440×900, fără încetinire: animația merge cu frecvența ecranului (~180 de cadre pe secundă pe monitorul de test), deci scena e ușoară.
- Fontul lor e monospace (cu majuscule). **Noi nu-l luăm:** textul mic e Nunito Sans, cu cifre tabulare (`font-variant-numeric: tabular-nums`).

## Ce se vede, pas cu pas
### 1. Intrarea (încărcarea)
- Monograma (inițialele, ca obiect 3D din sticlă groasă, cu margini rotunjite) stă mare în centru. Sticla refractă ce e în spatele ei: se vede clar cum literele deformează și colorează ușor imaginile de dedesubt (o mică dispersie, margini irizate).
- În spatele ei, caruselul începe deja să apară, dar printr-o **formă organică**: o „clepsidră” cu margini curbe moi, ca o picătură care se deschide. Nu e o ștergere dreaptă, ci o mască cu margini fluide, fără colțuri.
- Apoi monograma se micșorează și **se mută sus în stânga**, unde rămâne ca logo (tot din sticlă, mic). Tranziția e una singură, continuă: logo-ul nu dispare și apoi reapare.

### 2. Caruselul
- **Un cilindru văzut din interior:** ecranele sunt dreptunghiuri curbate concav, așezate pe un cerc, iar camera stă în centrul cercului. Cel din față e întreg și clar; cele din stânga și din dreapta se văd în perspectivă, tăiate de marginea ecranului.
- **Marginea ecranului e o lentilă:** spre stânga și spre dreapta, imaginea se încețoșează puternic și se colorează (aberație cromatică: roșu, galben, albastru separate). Ca și cum te-ai uita printr-un pahar gros. Centrul rămâne curat.
- **Forma se îndoaie după viteză:** în repaus, ecranul din față e aproape drept, cu sus și jos ușor curbate. Când învârți repede, banda se îndoaie mai tare (sus și jos devin arcuri adânci), iar ecranele se înclină. Când te oprești, revine lin. Deformarea vine din viteza de rotire, nu din poziție.
- **Inerție:** după roată sau swipe, caruselul mai merge puțin și se oprește lin, aliniat pe un ecran (snap). Nu sare brusc.
- **Fundalul paginii e luminos și gol** (un gri foarte deschis, rece), ca la noi ceața. Tot ce are culoare vine din clipuri.

### 3. Textul mic din colțuri
- **Sus în stânga:** logo-ul de sticlă; lângă el, 3 rânduri mici (nume, ce face, unde lucrează).
- **Sus, la mijloc-dreapta:** meniul (3 linkuri), mic.
- **Sus în dreapta:** orașul și **ora locală, care merge** (de exemplu „[BCN] 4:20 PM”), plus un link evidențiat.
- Totul e mic, pe același rând de bază, cu mult spațiu gol. Caruselul e personajul principal.

### 4. Lista numerotată (jos în stânga)
- Toate proiectele, numerotate cu „01.”–„10.”. Lista e o **roată**: se rotește odată cu caruselul, iar cel curent e mereu la aceeași înălțime.
- Rândurile sunt **așezate pe un arc**: cel curent e cel mai la dreapta, cele de deasupra și de dedesubt se retrag treptat spre stânga. Repetă cilindrul, în text.
- **Cel curent e evidențiat** cu un fundal plin (un marcaj ca de marker) și are în stânga o miniatură mică a clipului.
- **Pe telefon, lista se strânge la un singur rând:** doar „01. NUME” al ecranului curent, jos în stânga.

### 5. Telefon (390×844)
- Același carusel, dar un singur ecran se vede bine în mijloc, cu marginile laterale încețoșate și colorate.
- Textul de sus se rearanjează pe două rânduri de colțuri; logo-ul de sticlă rămâne sus în stânga.
- Canvasul are pixelRatio 1,5 (vezi mai sus).

## Ce NU are referința și noi trebuie să avem
- **O propoziție despre fiecare joc și un buton „Intră”.** Referința arată doar numele. Noi avem nevoie ca un elev să înțeleagă din prima ce e fiecare joc.
- **Tastatură și cititoare de ecran.** La ei, caruselul e doar în canvas. La noi, sub canvas e o listă HTML reală (titlu, descriere, link), cu focus vizibil; săgețile rotesc caruselul, Enter intră.
- **Fallback fără WebGL și cu „reduce motion”:** logo static + 3 carduri de sticlă cu poster.
- **Contrast AA.** Textul lor mic, gri pe gri, nu l-am măsurat; la noi tot textul trece prin `js/teste/contrast.js`.

## Cum traducem mecanismul la noi
| La ei | La noi |
|---|---|
| Monograma JSCD din sticlă | Logo-ul Equi5 din sticlă (Three.js, `MeshPhysicalMaterial`: transmission, ior, thickness, dispersion), sesiunea 3B |
| Forma organică din tranziție | Masca moale la ieșirea din intro și la intrarea în joc (ecranul se mărește până umple pagina) |
| 10 ecrane pe un cilindru | 3 ecrane: Banking, The Breadwinner, The Maze. Cu doar 3, cilindrul e mai strâns sau ecranele se repetă pe cerc, ca să nu rămână gol (de decis în 3C) |
| Clipuri din proiecte | Clipuri de 6–10 s din jocurile noastre, webm + mp4 + poster, sub 6 MB toate trei (3C) |
| Culoarea vine din clipuri | Fiecare joc își pune tenta lui (albastru-ceață, trandafir prăfuit, lavandă) ca lumină în fundal, nu ca umplere |
| Marcajul galben din listă | Starea „curent” din sistemul nostru: sticla nuanțată cu contur gros, plus formă (nu doar culoare) |
| Ora locală, monospace | Ora României (Europe/Bucharest), Nunito Sans cu cifre tabulare |
| Meniu, contact | Equi5 · Banometru, sus; nimic altceva (n-avem alte pagini) |
| Fundal gri-rece gol | Ceața noastră, cu cele două lumini moi din `css/fundal.css` |
