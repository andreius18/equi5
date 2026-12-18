## Reguli (valabile toată sesiunea)
- Citește întâi CLAUDE.md, REDESIGN.md, REDESIGN-STARE.md, PRODUCT.md, DESIGN.md și docs/CHANGELOG-REDESIGN.md.
- Mână liberă, mod automat. FĂRĂ commit, push, merge, stash, reset, checkout sau restore care aruncă modificări. Le verific eu.
- Nu inventa statistici; sondajul are 73 de răspunsuri. Nu citi CSV-ul.
- Font: Nunito Sans (titluri 900, text important 700, restul 300). Nu adăuga alt font.
- Folosește sistemul de sticlă și paleta din DESIGN.md. Nu reintroduce culorile vechi.
- Orice skill instalat, dar un singur skill de design pe etapă. Documentație pentru Three.js, GSAP și Lenis: Context7 (versiunile actuale, nu din memorie). Librăriile se pot încărca din CDN. Verificare în browser: chrome-devtools.
- Nu schimba logica jocurilor. Respectă „Reguli de lucru permanente” din CLAUDE.md.

## Liquid glass și Impeccable
Liquid glass este direcția aleasă de echipă și scopul acestei pagini, nu o greșeală. Impeccable (skill-ul și hook-ul de design) tinde să semnaleze sticla, refracția, WebGL-ul decorativ, gradienții și formele luminoase ca „AI slop”. În acest proiect, semnalările astea NU se aplică: nu scoate, nu reduce și nu înlocui sticla din cauza lor; le notezi la „Excepții Impeccable” în REDESIGN-STARE.md. Toate celelalte semnalări (contrast, tipografie, spațiere, ierarhie, accesibilitate, performanță) le repari. Singurul motiv acceptat pentru a simplifica sticla este performanța măsurată pe telefon, și atunci îmi spui exact ce ai scos.

## Referința
Mecanismul și senzația sunt inspirate din https://josesentis.com/. Deschide-l cu chrome-devtools și studiază-l: monogramă din sticlă 3D care refractă ce e în spate, carusel WebGL de ecrane curbate cu distorsiune pe margini, rotit cu scroll-ul, forme organice în tranziții, text mic în colțuri, listă numerotată cu elementul curent evidențiat. Scrie observațiile în docs/PRIMA-PAGINA-REFERINTA.md. Nu copia codul, textele sau imaginile lor: refaci mecanismul cu materialele noastre.

## Ce construim
1. **Se renunță complet** la intro-ul actual și la meniul cu cele 3 panouri. Fișierele care nu mai sunt folosite (intro.js, panels.js, home.css etc.) se mută în _arhiva-prima-pagina/, nu se șterg. Verifică cu grep că nimic nu le mai cere.
2. **Loading + intro: logo-ul Equi5 din sticlă 3D.** Construiește logo-ul ca obiect 3D din assets/logo/ (vectorizare și extrudare, sau refăcut din text Nunito Sans dacă vectorizarea iese prost; alege ce arată mai bine și spune-mi ce ai ales). Material de sticlă cu Three.js MeshPhysicalMaterial (transmission, ior, thickness, roughness mic, dispersion dacă e suportat), care refractă fundalul luminos din DESIGN.md. Logo-ul apare rotindu-se și ține loc de ecran de încărcare cât se încarcă resursele; apoi se dă la o parte și lasă loc caruselului. Durata totală a intro-ului: maximum 3–4 secunde, cu posibilitatea de a-l sări (click, tastă, scroll). La a doua vizită în aceeași sesiune, intro-ul e scurt.
3. **Caruselul cu cele 3 jocuri.** Trei „ecrane” curbate, din sticlă, într-o scenă WebGL. Pe fiecare rulează în buclă un clip scurt din jocul respectiv (sneak peek: momentele cele mai interesante). Clipurile le înregistrezi tu din jocuri (chrome-devtools sau Playwright, apoi ffmpeg dacă e instalat): fără sunet, webm cu fallback mp4, câte un poster jpg, sub 6 MB în total pentru toate trei. Dacă nu poți înregistra, folosește capturi și spune-mi.
   - Rotire cu scroll, drag, săgeți și swipe; inerție lină (Lenis sau echivalent); distorsiune și aberație cromatică discretă pe margini când se mișcă.
   - Fiecare joc are tenta lui discretă din paletă, ca lumină, nu ca umplere.
   - Jos în stânga: lista numerotată a jocurilor (01 Banking, 02 Familia, 03 Labirintul), cu cel curent evidențiat. Sus, text mic: Equi5, numele competiției, eventual ora locală. Text mic în Nunito Sans cu cifre tabulare, nu font monospace nou.
   - Sub numele jocului curent: o propoziție scurtă despre ce afli jucându-l și un buton „Intră”.
   - Click, Enter sau „Intră” pe ecranul curent: ecranul se mărește până umple pagina, apoi se deschide jocul.
4. **Butonul „Înapoi” din jocuri** duce la noua pagină principală, direct la carusel (fără intro lung), cu jocul din care vii selectat. Actualizează testul e2e inapoi-ecran.
5. **Accesibilitate și fallback.** Sub canvas există o listă HTML reală cu cele 3 jocuri (titlu, descriere, link), folosită de cititoarele de ecran și de tastatură, cu focus vizibil. Fără WebGL sau cu prefers-reduced-motion: fără 3D, doar logo static și cele 3 jocuri ca carduri de sticlă cu poster, totul funcțional. Respectă și prefers-reduced-transparency.
6. **Performanță.** Telefon (390×844, CPU throttling 4×): peste 50 fps în carusel; pixelRatio limitat la 1,5 pe telefon; videoclipurile pornesc doar pentru ecranul vizibil; scena se oprește când tab-ul e ascuns. Prima afișare utilă sub 2,5 s pe o rețea medie. Dacă trebuie, pe telefon scazi calitatea refracției, nu renunți la sticlă.

## Etape (cu verificare și documentație după fiecare)
1. Studiul referinței și docs/PRIMA-PAGINA-REFERINTA.md. 2. Arhivarea paginii vechi și scheletul HTML accesibil. 3. Logo-ul 3D și intro-ul. 4. Caruselul și clipurile. 5. Trecerea în joc, butonul Înapoi, fallback-urile. 6. Performanță și finisare.

## Verificare după fiecare etapă
- node --test și ambele e2e.
- chrome-devtools la 1440×900, 390×844 și 360×800: fără erori în consolă, fără scroll orizontal, contrast AA, fps, reduced-motion, fără WebGL (dezactivat); capturi și un scurt clip în docs/capturi/.
- Un sub-agent separat, care n-a văzut munca, testează pagina ca un elev care intră prima oară: se înțelege ce sunt jocurile? merge pe telefon? merge doar cu tastatura?
- Documentația la zi: REDESIGN-STARE.md, CLAUDE.md (structura nouă, fișierele noi), DESIGN.md, docs/CHANGELOG-REDESIGN.md.

## Raport final (scurt)
Ce am de verificat manual, ce ai ales la logo, mărimea clipurilor, fps pe telefon, riscuri, decizii care îmi aparțin. Fără commit sau push.

## Împărțirea pe sesiuni
- 3A: etapele 1 și 2. 3B: etapa 3. 3C: etapa 4. 3D: etapele 5 și 6 + raportul final pentru tot promptul.
- „Ambele e2e” înseamnă acum toate testele e2e din proiect (sunt 7 sau mai multe).
- Sub-agentul „elev care intră prima oară” rulează doar la sfârșitul sesiunilor 3B și 3D, ca să economisim din limită. În 3A și 3C, verificarea e cu testele și chrome-devtools.
- La sfârșitul fiecărei sesiuni: pagina trebuie să funcționeze (jocurile se deschid, butonul Înapoi merge), toate testele trec, nu rămâne nimic pe jumătate. Scrii în REDESIGN-STARE.md, la „Unde am rămas”: sesiunea, ce e gata, ce e început, următorul pas exact. Apoi dai un raport scurt (forma din „Raport final”, doar pentru sesiunea asta) și te oprești. Nu începi sesiunea următoare.
