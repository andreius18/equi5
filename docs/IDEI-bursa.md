# Banking: idei noi de mecanici

Dilema noastră are trei părți: scopul financiar, cheltuielile impulsive și investițiile. Banking acoperea până acum doar investițiile și scopul. Cheltuielile impulsive lipseau. Mai jos sunt ideile, apoi cele alese și de ce.

## Ideile

### 1. Tentațiile lunii
În 4 luni din 12 apare o carte „Tentație”: ceva ce ți-ar plăcea acum (un skin „doar weekendul ăsta”, bluza pe care o are toată clasa, mâncare comandată cu prietenii). Alegi „O iau” sau „Trec peste”. Banii ies doar din Pușculiță. Dacă acolo nu ai destui, nu poți lua tentația fără să scoți întâi bani din investiții. Pe carte scrie cât te îndepărtează de scop: „Acum ești la 62% din scop. Dacă o iei, ajungi la 54%.”
- **Ce învață jucătorul:** o cumpărătură mică are un preț pe care nu-l vezi pe etichetă, adică distanța până la scop. Mai vede că banii investiți nu sunt la îndemână pentru impulsuri, iar asta poate fi un lucru bun.
- **Legătura cu formularul:** pentru 19 din 73 (26%) de colegi, impulsivitatea e obstacolul principal. 23 (32%) au regretat o cumpărătură din reclame.

### 2. Același an, jucat altfel (fantomele)
Pe final, lângă cifrele tale, apar trei „fantome”: jucători care au trecut prin aceleași luni, cu aceleași știri și aceleași surprize, dar au ales mereu același lucru. Unul a ținut totul în Pușculiță, altul totul în Depozit, altul totul în acțiuni, de când au apărut. Totalurile apar ca bare, cu o linie pentru scop. Nicio fantomă nu e numită „cea mai bună”.
- **Ce învață jucătorul:** rezultatul vine din alegeri, nu din noroc, iar riscul se vede: acțiunile pot fi și sus, și jos, după criză. Compari cu un reper pe care nu-l poți contesta, pentru că e exact același an.

### 3. Prețul scopului crește (inflația)
La jumătatea anului apare o știre: prețurile au crescut, iar scopul tău costă cu 4% mai mult. Banii ținuți doar în Pușculiță pierd teren.
- **Ce învață:** de ce banii care stau pe loc pierd valoare.
- **De ce nu acum:** schimbă regula scopului, pe care echipa a reglat-o cu grijă (dobânda la Depozit e aleasă tocmai ca scopul să iasă). Ar trebui refăcute verificările din PLAN-BANKING.md.

### 4. Ordinul de plată automat
La început poți pune un ordin: „în fiecare lună, X lei din banii de buzunar merg direct în Depozit”. Îl poți opri oricând.
- **Ce învață:** „plătește-te întâi pe tine”. Economisirea automată bate voința de la lună la lună.
- **De ce nu acum:** se suprapune cu ce poți face deja de mână și adaugă un ecran în plus la început, care lungește jocul.

### 5. Față în față
Doi colegi joacă același an pe telefoane diferite. La final, unul îi dă celuilalt un cod scurt (doar alegerile, fără nume), iar ecranul arată cele două drumuri unul lângă altul.
- **Ce învață:** aceleași știri duc la rezultate diferite, după cum alegi.
- **De ce nu acum:** e nevoie de un cod care să cuprindă toate mutările dintr-un an și de un ecran de comparație nou. Risc mare de buguri, iar fantomele dau aproape același efect pentru un singur jucător.

### 6. Jurnalul deciziilor
Pe final, o linie a timpului cu ce ai mutat în fiecare lună, pusă lângă știrile din luna aceea („luna 8: BREAKING criza; tu ai vândut acțiunile”).
- **Ce învață:** cum reacționezi la știri (panică, răbdare).
- **De ce nu acum:** ecranul final are deja un tabel lung. Ar deveni greu de citit pe telefon.

## Alese: 1 (Tentațiile lunii) și 2 (Fantomele)
- **Acoperă partea care lipsea din dilemă (impulsurile)** și dau un final cu o comparație vizuală.
- **Sunt fezabile fără să schimbăm regulile existente.** Știrile, prețurile, surprizele și scopul rămân la fel. Fantomele folosesc chiar motorul jocului, deci nu au calcule separate care s-ar putea strica.
- **Risc mic de buguri:**
  - logica e în module fără DOM (`banking-tentatii.js`, `banking-fantome.js`), cu teste;
  - randomul (care tentații, în ce luni) are seed: același seed dă aceleași luni, deci se poate testa și reproduce;
  - banii pentru tentații ies printr-o singură funcție nouă din motor, `cheltuie()`, iar testele verifică că totalul scade exact cu prețul, nici mai mult, nici mai puțin;
  - „Înapoi” merge fără nimic în plus: tentațiile stau în starea jocului, pe care „Înapoi” o copiază deja.

Prețurile tentațiilor sunt inventate pentru joc, ca toate cifrele din Banking.
