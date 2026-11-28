# The Breadwinner: cei 3 indicatori

Pe ecranul final al jocului apare blocul „Cele 3 măsurători ale lunii tale”. Aici scrie ce măsoară fiecare, cum se calculează în joc și cu ce comparăm.

**Punctul de pornire** vine din formularul nostru, cu 72 de răspunsuri valide (cifrele din `CLAUDE.md`). Fiecare indicator din joc e legat de o întrebare din formular care măsoară ceva apropiat, nu exact același lucru. Nu avem ținte și nu inventăm una.

**Cum măsurăm după o lună:** punem din nou aceleași trei întrebări din formular, celor care au jucat. Formularea o copiem exact din formularul inițial, ca rezultatele să poată fi comparate. Comparăm procentele noi cu cele de mai jos.

Nimic din ce răspunde jucătorul în joc nu se salvează și nu se trimite nicăieri: fără cookie-uri, fără date personale.

## 1. Estimarea cheltuielilor

- **Ce măsoară:** cât de bine știe jucătorul cât a cheltuit într-o lună.
- **Cum se calculează în joc:** la final, înainte să vadă totalul, jucătorul răspunde la „Cât crezi că ai cheltuit în noiembrie? (în lei)”.
  - Cheltuiala reală = cheltuieli fixe + nevoi + neplanificate + neprevăzute reale. Banii puși în cont și în pușculiță nu intră.
  - Diferența = |cât a crezut − cât a cheltuit| ÷ cât a cheltuit × 100, rotunjită la procent întreg.
  - Sub 10% se numește „mică”, altfel „mare”. Pragul de 10% e o cifră inventată pentru joc.
  - Pe ecran: „Ai crezut X lei. Ai cheltuit Y lei. Diferența e Z%, deci e mică/mare.”
  - În cod: `Familia.indicatorEstimare(crezut, real)` din `js/logica.js`.
- **Punctul de pornire din formular:** 35 din 72 (49%) spun că obstacolul principal în economisire e impulsivitatea sau lipsa unui obiectiv clar.

## 2. Cumpărat după plan

- **Ce măsoară:** cât din banii dați la magazin au mers pe ce era pe listă.
- **Cum se calculează în joc:**
  - Se folosește aceeași separare ca în coș: „De pe listă” / „În afara listei”.
  - Intră la socoteală toate drumurile la magazin din noiembrie: coșul lunii, drumurile scurte și ce ai luat după „Amână o săptămână”. Cumpărăturile forțate de la magazinul de lângă casă nu intră.
  - Procent = lei de pe listă ÷ (lei de pe listă + lei în afara listei) × 100, rotunjit în jos (100% doar dacă totul a fost de pe listă).
  - Pe ecran: „Din T lei dați în magazin, P% au fost pe produse de pe listă.”
  - În cod: `Familia.indicatorPlan(stare)`.
- **Punctul de pornire din formular:** 30 din 72 (42%) pun bani deoparte regulat pentru ceva anume.

## 3. Regret

- **Ce măsoară:** câte cumpărături făcute din impuls ar regreta jucătorul, privind înapoi.
- **Cum se calculează în joc:**
  - Pe ecranul final apare fiecare produs cumpărat în afara listei, cu butoanele „Aș mai cumpăra” și „Nu aș mai cumpăra”.
  - N = câte produse diferite ai cumpărat în afara listei. M = la câte ai răspuns „Nu aș mai cumpăra”.
  - Pe ecran: „Din N cumpărături în afara listei, ai fi regretat M.” Dacă N e 0: „N-ai cumpărat nimic în afara listei.”
  - În cod: `Familia.indicatorRegret(raspunsuri)` și `Familia.inAfaraListei(stare)`.
- **Punctul de pornire din formular:** 23 din 72 (32%) au regretat o cumpărătură făcută din cauza reclamelor.
