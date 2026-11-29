# Planul pentru Banking v3

Fișierul ăsta ține evidența: ce am hotărât și ce n-a intrat încă în cod. Sursa de adevăr pentru conținut rămâne `CONTINUT.md`.

## Etapele
1. **Motorul** (fără DOM, cu teste): ture, 12 luni, deblocări, un singur buget, cele 6 tipuri, Zona de risc legată de buget. Fișierele `banking-date.js`, `banking-motor.js`, `teste/banking-motor.test.js`.
2. **Scopul, surprizele, finalul** (fără DOM, cu teste).
3. **Interfața simplă**, în fișiere noi (`v3.html`, `banking-ui.js`, `banking.css`). Dacă merge cap-coadă, v1 trece pe ramura `banking-v1-arhiva`, iar `index.html` devine v3.
4. **Zona de risc pe ecran.**

Ziua 1: etapele 1 și 2. Ziua 2: etapele 3 și 4.

## Decizii luate
- banking-v2 a fost adus la zi din origin (fast-forward 2906a6f → 6bbd79b, cu cele 2 merge-uri Familia). Push face doar echipa.
- Acțiuni: rămân **15 firme în 5 domenii, cu valuri** (luna 5: Consum și Tehnologie; luna 6: Energie, Bănci, Sănătate).
- Numele celor 15 firme sunt **finale și verificate** de echipă pe Google și ONRC (`neverificat: false`). În joc sunt **doar aceste 15 firme**, fără altele:
  - Consum: Pomme, shoppa, trendable;
  - Tehnologie: SkyCloud, Lumen Labs, bleu apps, Kite Games;
  - Energie: Gen Power, sunlike;
  - Bănci: Money Nest, CreditCon, safelake;
  - Sănătate: obio products, Shinedent, NeoPharma.
  - Numele se scriu exact așa, unele cu litere mici. Fiecare firmă are motto-ul echipei.
- Profilurile cu 4 și 2 firme pe domeniu: Tehnologie are una calmă, două medii și una care sare mult; Energie are una calmă și una care sare mult. Media pe fiecare domeniu rămâne 1.
- Cărțile de deblocare spun acum „Primele 7” și „încă 8 firme”.
- Știrile firmelor vechi au trecut pe firmele noi cu același rol. Știrile cu turbine eoliene au dispărut.
- Surpriza din luna 8 (100 de lei) vine **înaintea** banilor de buzunar: **confirmat** de echipă.
- Numele monedelor sunt **finale**: Zbang Coin, Krawel, Bism Coin, Nexus.
- Parametrii de mișcare: valorile propuse de Claude, marcate „cifră inventată pentru joc” (tabelul de mai jos).
- Krawel: **scade treptat** (ca în CONTINUT.md).
- Luna 9 are carte: „A apărut Zona de risc: două monede digitale inventate, Zbang Coin și Krawel.”
- Din BREAKING-ul din luna 8 se taie „Cripto scade și el”, pentru că monedele apar abia în luna 9.
- Luna 10: FLASH „criza trece” s-a mutat în **luna 11**. FOMO reiese doar din cifre, fără text de lecție.
- Regula „toate 4 monedele sub Acțiuni” se compară **pe aceeași perioadă**: 100 de lei în fiecare monedă când apare, față de 100 de lei în Acțiuni (15 firme, egal) în aceeași lună. Tabelul de final rămâne cum e în CONTINUT.md.
- Surprize: 200 (luna 4), 100 (luna 8), 250 (luna 11), adică 550 de lei. Toate „? DE VERIFICAT”.
- Scopul: **15 scopuri în 5 categorii**, prețuri diferite, **fără plafon**, plus „Altceva” (jucătorul scrie ce și cât costă; nu se salvează). Prețuri și surse în CONTINUT.md. Căștile 750, adidașii 650, telefonul 2.900: estimarea echipei. Sub listă: „Într-un an, fără să riști, poți strânge în jur de 1.700 de lei.” Scopul atins devreme nu schimbă nimic. Regula „aproape, dar nu chiar” (1.650 / 1.706) e testată pe un scop de referință de 1.700 de lei.
- v1 la predare: nu rămâne într-un folder public.
  - La etapa 3, doar dacă v3 merge cap-coadă: creez local ramura `banking-v1-arhiva` (o urcă echipa), apoi scot fișierele v1 din `banking-v2`.
  - v1 nu se curăță: rămâne întreg pe ramura de arhivă.
- Ideile tăiate în CONTINUT.md („stilul”, „împărțit egal”, graficul de pe ecranul de final) **rămân tăiate**. Zvonurile cu dezmințire vin după 15 decembrie.
- **Graficul pe fiecare activ nu mai e tăiat** (hotărât de echipă): doar în interfață, în `banking-grafic.js`, fără să schimbe motorul sau cifrele. Pentru fiecare activ: intervale, verde sau roșu față de start, linia punctată, semnul pe lunile cu bani puși, 4 puncte intermediare deterministe între luni, trasare treptată, cu `prefers-reduced-motion` respectat.
- Surprize fără bani destui în Pușculiță: ordinea e Depozit → Titluri → Aur → Acțiuni → Cripto. La Acțiuni și Cripto, întâi din firma sau moneda cu cei mai mulți bani.
- Depozit: dobânda se adaugă la trecerea lunii, doar pe banii care au stat în el. Ce scoți în luna aceea nu o primește.

- **Pe ecran nu mai apare nimic despre cifre inventate** (hotărât de echipă): fără „(cifră inventată pentru joc)”, fără „inventate” în subsol, avertizare sau cărți. Subsolul rămâne doar „Nu e sfat financiar. Ca să investești cu bani reali înainte de 18 ani ai nevoie de părinți.”
- **Instrucțiuni scurte** („Cum se joacă”) pe ecranul cu scopul, în toate 3 jocurile câte un bloc.

## Parametrii (cifre inventate pentru joc, nu o prognoză)
Un înmulțitor se aplică la începutul lunii, odată cu știrile ei. Totul stă în `banking-date.js` (`parametri`) și `zona-risc-date.js` (`PARAMETRI_CRIPTO`, `AVERTIZARE_PARAM`).

| Ce | Valoare |
|---|---|
| Depozit | +0,4% pe lună (propus +0,3%; ridicat ca să iasă regula scopului) |
| Titluri de stat | +0,5% pe lună; −1% în luna 8 |
| Aur | stă în luna 8; −3% în luna 10; mic plus în rest |
| Piața de acțiuni | +2% în lunile 5–7, +4% în 9, +5% în 10, +3% în 12 |
| Criza (luna 8) | Tehnologie și Bănci −20%, Energie −12%, Consum −6%, Sănătate −5% |
| Revenirea (luna 11) | Tehnologie și Bănci +15%, Energie +8%, Sănătate +3% |
| Firmele | calma urmează domeniul pe jumătate, medie la fel, sare de 1,5 ori |
| Știri pe firme | Pomme +5% (luna 6), Kite Games +12% (luna 6) și −22% (luna 11), NeoPharma +12% (luna 9) |
| Zbang Coin | 100 → 160 (luna 10) → 120 → 60 (luna 12) |
| Krawel | 100 → 92 → 78 → 70 |
| Bism Coin | 100 → 65 (luna 11) → 114 |
| Nexus | 100 → 125 → 100 |
| Avertizarea | X = 80, Y = 50 |

## Rămas de făcut
**Etapa 2 (ziua 1): făcută** în `banking-motor.js` (surprize, scop, întrebarea de măsurare) și `banking-final.js` (ecranul de final), cu `teste/banking-final.test.js`.
- [x] Scopul ales la start și bara „Spre scop”.
- [x] Surprizele din lunile 4, 8 și 11, cu vânzarea automată și textul „Am luat … din …”.
- [x] Tabelul final: Depozit, Titluri, 5 domenii, Aur, 4 monede.
- [x] „Ce s-a întâmplat la tine” (maximum 3).
- [x] Comparația cu Pușculița.
- [x] Întrebarea de măsurare (motorul o ține minte; `localStorage` vine cu interfața).
- [x] Testele regulii scopului.

**De confirmat de echipă (etapa 2):**
- [x] Surpriza vine **înaintea** banilor de buzunar din luna ei (confirmat).
- [ ] Jucătorul „sigur” (ține 250 de lei în Pușculiță, restul în Depozit și Titluri) ajunge la 1.706 lei, la doar 6 lei peste scop. Dacă schimbați sumele, reverificați regula (testul o face singur).

**Etapa 3 (ziua 2): făcută** în `index.html` (fostul `v3.html`), `banking-ui.js`, `banking.css`.
- [x] Interfața simplă în fișiere noi: ecranele lunii, cardurile, lista de firme, cărțile, BREAKING pe tot ecranul, finalul, marcajul scurt o dată pe ecran, subsolul.
- [x] `?prezentare`: jocul are un singur scenariu, cel de prezentare, așa că merge cu sau fără `?prezentare`. Modul aleator vine după 15 decembrie.
- [x] Întrebarea de măsurare în `localStorage` (anonim); `?echipa` arată numărătoarea de pe telefonul respectiv.
- [x] Iconițe SVG desenate în cod (nu emoji).
- [x] Ramura locală `banking-v1-arhiva` (v1 întreg; o urcă echipa). Fișierele v1 au fost scoase din `banking-v2`, iar `index.html` = v3.

**Etapa 4 (ziua 2): făcută** în `banking-zona-ui.js`.
- [x] Cardul Cripto sub linie, cu bordură întreruptă și eticheta „Zona de risc”.
- [x] Lista de monede, avertizarea o singură dată, butoanele „Intru” și „Mă mai gândesc”.
- [x] Rândurile cripto în tabelul final.

**Graficele (făcute):** `banking-grafic.js` (funcții pure și SVG), `teste/banking-grafic.test.js` (8 teste); legate în `banking-ui.js` și `banking-zona-ui.js`.

**Rămase după etapa 4:**
- [ ] Textul panoului Banking de pe pagina principală („Ai 1.000 de lei și o piață care nu stă pe loc…”) e încă cel de la v1. Nu l-am schimbat: e text al echipei.
- [ ] Lustruirea interfeței (am făcut doar strictul necesar), cu skill-ul de design pe care îl alegeți.
- [ ] Modul aleator, comisionul, zvonurile: după 15 decembrie.

**De la echipă:**
- [x] Numele finale ale celor 15 firme (verificate de echipă).
- [ ] Sumele surprizelor (acum PROPUNERE, „? DE VERIFICAT”); la scopuri, excursia, rechizitele și cadoul sunt încă estimări (DE VERIFICAT).

## Neclarități în CONTINUT.md (găsite la etapa 1)
- Cartea Aurului spune „cea mai proastă lună: −8%”, dar în scenariu aurul scade cel mult 3%. Cifra de pe carte e „în joc”, în general (și pentru modul aleator de mai târziu), nu doar în scenariu. Rămâne așa până hotărâți.
- Știrea din luna 5 („Pomme lansează un telefon nou”) apare în luna în care firma abia apare, deci n-are ce mișca. Efectul ei se vede la trecerea în luna 6.
- Tabelul final are rânduri pe domenii („Acțiuni: Consum” …), nu pe firme. Le calculez cu 100 de lei împărțiți egal între firmele domeniului.
- „Cum decurge o lună” nu spune dacă surpriza vine înainte sau după banii de buzunar. Am pus-o înainte, iar echipa a confirmat.
- „Cine a rămas până la final a pierdut X%” (Zbang Coin): X e socotit de la prețul din luna în care ai ieșit tu până la final.
- Marcajul scurt „(cifră inventată pentru joc)” a fost scos de tot din joc (hotărât de echipă), deci nu mai e nevoie de regula „o singură dată pe ecran”.
- „Peste 60% din bani au stat într-un singur tip” e socotit la final, fără Pușculiță. Pentru Pușculiță e rândul separat „Mare parte din bani au stat în Pușculiță tot anul” (media pe luni).
