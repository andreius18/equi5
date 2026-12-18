## Reguli (valabile în toate sesiunile 2A–2E)
- Mână liberă, mod automat. FĂRĂ commit, push, merge, stash, reset, checkout sau restore care aruncă modificări. Le verifică Andrei.
- Nu inventa statistici; sondajul are 73 de răspunsuri, cifrele sunt în REDESIGN-STARE.md și docs/CIFRE-SONDAJ.md. Nu citi CSV-ul.
- Font: Nunito Sans (titluri 900, text important 700, restul 300; 400 local doar unde 300 nu trece de AA).
- Orice skill instalat, dar un singur skill de design pe sesiune. Documentație pentru librării: Context7. Verificare în browser: chrome-devtools.
- Nu schimba logica jocurilor. Nu schimba clase sau ID-uri citite de teste fără să actualizezi testele.
- Respectă „Reguli de lucru permanente” din CLAUDE.md.
- Prima pagină actuală NU se redesenează (o înlocuim în Promptul 3). Doar să nu fie stricată.

## Liquid glass și Impeccable
Liquid glass este direcția aleasă de echipă, nu o greșeală. Semnalările Impeccable (skill și hook) despre sticlă, glassmorphism, gradienți și forme luminoase NU se aplică: nu scoate, nu reduce și nu înlocui sticla din cauza lor; le notezi la „Excepții Impeccable” în REDESIGN-STARE.md. Toate celelalte semnalări (contrast, tipografie, spațiere, ierarhie, accesibilitate, performanță) le repari. Singurul motiv acceptat pentru a scoate sticla de undeva este performanța măsurată pe telefon, și atunci notezi exact ce ai scos.

## Direcția de design
Regula veche „păstrează culorile jocurilor” se anulează. Culorile pline vechi (Banking #23466E, Familia #A8325E, Labirint #5B3F8C, Hârtie #E6ECE4) și variabilele lor nu mai apar nicăieri.
- Tot ce e interfață e sticlă transparentă: antete, carduri, butoane, câmpuri, bara de jos, dialoguri, cărțile de știri, coșul, graficele, finalurile, emblemele. Fără umpleri opace, fără panouri colorate mari.
- Fundal comun luminos, deschis, cu forme moi și neclare, gradienți fini și lumini difuze care se mișcă foarte încet și se văd prin sticlă (blur, saturare, luciu pe margini). Fără poze, fără zgomot vizual. Pe telefon mișcarea e mai simplă sau oprită dacă scade sub 50 fps.
- Culoare rară: tente fine, desaturate. Cel mult un accent colorat pe ecran (butonul principal, o sumă, un avertisment). Paletă de 4–6 tente în css/tokens-jocuri.css și css/base.css, cu câte o nuanță discretă pentru Banking, Familia și Labirint, folosită ca tentă a luminii din fundal și ca accent, nu ca umplere.
- Text: cerneală închisă pe sticlă deschisă, contrast AA verificat cu js/contrast.js sau un script (nu cu ochiul), peste orice zonă a fundalului.
- Informația nu depinde doar de culoare: graficele din Banking, stările din Familia și ușile din Labirint se disting și prin formă, etichetă, pattern sau poziție.
- Fallback: fără backdrop-filter, sticla devine fundal deschis semitransparent cu margine fină. prefers-reduced-transparency → sticlă aproape opacă; prefers-reduced-motion → fundal static.
- Performanță: peste 50 fps pe telefon (390×844, CPU throttling 4×). Puține elemente cu backdrop-filter vizibile simultan; la liste, raft, grafice: un singur strat de sticlă pe container.

## Verificare la finalul fiecărei sesiuni
- node --test și ambele e2e trec.
- chrome-devtools la 1440×900, 390×844 și 360×800 pentru ce ai lucrat: fără erori în consolă, fără scroll orizontal, contrast AA, fps pe telefon, reduced-motion, reduced-transparency. Câte o captură per mărime în docs/capturi/ (nume cu sesiunea, ex. 2c-banking-390.png).
- grep pentru culorile vechi în fișierele atinse: zero rezultate.

## Final de sesiune
- Lucrează în pași mici; după fiecare pas testele trebuie să treacă. Nu lăsa un fișier pe jumătate.
- Actualizează REDESIGN-STARE.md, secțiunea „Unde am rămas”: sesiunea, ce e gata, ce e început și neterminat (cu fișierele), următorul pas exact. Actualizează docs/CHANGELOG-REDESIGN.md și, dacă s-a schimbat sistemul, DESIGN.md.
- Raport scurt: ce ai făcut, ce am de verificat manual, ce ai scos din sticlă pentru performanță, riscuri, decizii care îmi aparțin. Apoi te oprești; nu începi sesiunea următoare.
