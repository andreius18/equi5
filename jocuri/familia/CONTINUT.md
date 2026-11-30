# The Breadwinner: conținutul jocului (versiunea 1)

Fișierul ăsta e al echipei. Familia, prețurile, tentațiile și situațiile vin de aici. Schimbați aici, apoi îi cereți lui Claude Code să actualizeze codul.

E un document de lucru. Jocul se va schimba mult până la forma finală: adăugați, ștergeți, mutați.

Ce s-a schimbat la completarea cifrelor (noiembrie 2026):
- **Toate cifrele din noiembrie sunt în `js/date.js`**: prețurile, zilele din Cămară, magazinul de lângă casă, fixele și costurile cărților. „Pus deoparte” automat e 0: jucătorul alege la final cât pune în pușculiță. Semnele „?” din tabelele de mai jos au rămas din versiunea 1; cifra bună e cea din `date.js`.
- Prețurile produselor sunt orientative, luate din magazine online din România, în noiembrie 2026 (surse în `SURSE-PRETURI.md`). Costurile cărților, ale magazinului de lângă casă și ale mașinii sunt căutate pe internet și rotunjite.
- Ofertele 2+1 sunt 2+1 adevărate: detergentul 102 lei, sucul 26 de lei.
- Black Friday: a doua ofertă e o friteuză cu aer cald (400 de lei), a treia o cutie-surpriză (99 de lei). Cartea Ioanei e acum parfumul (180 de lei), nu „bani în plus”.
- Magazinul de lângă casă vinde un coș de urgență pe rezervă (7 zile, +20% față de supermarket, adaos pentru joc, nu o măsurare). Vezi „Prețuri la magazinul de lângă casă”.
- Ecranul final are un rând pentru decembrie: restul facturii la gaz, dacă ai plătit în rate, și abonamentele păstrate. Ele se plătesc în fiecare lună, iar cele anulate nu.

Ce s-a schimbat după testele cu interfața:
- **Jocul se termină după noiembrie.** Ecranul final e „Unde au dispărut banii”. Lunile scurte și cartea anului rămân mai jos, păstrate pentru mai târziu: nu apar în joc.
- **Venitul e 11.700 de lei pe lună.**
- **„Câți pui în cont?” se alege la începutul fiecărei săptămâni** (de 4 ori), înainte de cărțile săptămânii. Dobânda nu apare în interfață.

Ce s-a schimbat în discuția de dinainte (utilitățile și anul de joc):
- Familia locuiește într-o **casă cumpărată cu credit (rată)**, nu cu chirie la bloc. Întreținerea de la bloc a dispărut, facturile sunt separate.
- Jocul ține **un an**: noiembrie se joacă întreg, celelalte 11 luni sunt **luni scurte**, cu cărți trase la sorți, ca fiecare final să fie diferit.
- „Pus deoparte” e **pușculița** (banii de la ciorap): la final, jucătorul alege cât pune în ea din ce i-a rămas. Pe lângă ea există un **cont de economii** cu dobândă mică, în care pui bani la începutul fiecărei săptămâni.

Semne folosite în fișier:
- **?** = nu știm încă. **DE VERIFICAT**: luați cifra dintr-o sursă reală (factură, catalog, anunț, raft) și treceți sursa și data.
- **PROPUNERE** = a ales Claude, nu echipa. Confirmați sau schimbați.

Reguli:
- Familia, numele și magazinele sunt inventate. Nu folosim mărci reale.
- Nu explicăm nimic sub formă de lecție. Jucătorul vede doar ce s-a întâmplat și cifrele lui de la final.
- Prețurile vin de la noi, din facturi, cataloage și anunțuri reale. Jocul nu caută prețuri pe net.
- Cifrele despre elevi vin doar din formularul nostru (73 de răspunsuri), cele de mai jos.

## De ce jocul ăsta
Dilema: cheltuielile impulsive și „unde dispar banii”. Din formular (73 de răspunsuri):
- 34% nu știu cât au cheltuit luna trecută.
- 37% rămân fără bani înainte de următoarea sumă, măcar „uneori”.
- 32% au regretat o cumpărătură văzută în reclame.
- 36% vor să învețe să-și facă un buget.

Legătura cu evenimentul The Mind Lab: jucătorul e **părintele**. Joacă o singură persoană, pe propriul dispozitiv, și decide pentru toată familia. Textele îi vorbesc la persoana a doua singular („Ai pus în coș…”).

## Familia
- 4 persoane: mama, tata, **Matei (8 ani)** și **Ioana (15 ani)** (fictiv, de confirmat).
- Locuiesc într-o **casă cu curte în Pitești, cumpărată cu credit** (plătesc rată lunar). Au o mașină (fictiv, de confirmat).
- **Venit: 11.700 de lei pe lună**: cifră inventată pentru joc (noiembrie 2026). Aleasă ca, la prețurile și consumul din `js/date.js`, jucătorul atent să termine noiembrie cu ~2.000 de lei în pușculiță.
- Presiunea vine din două părți: Matei la cumpărături (pune lucruri în coș), Ioana prin reclame și prieteni.

## Perioada
PROPUNERE (după testele cu interfața): **jocul se termină după noiembrie.** Ce scrie mai jos despre an și lunile scurte e păstrat pentru mai târziu, nu apare în joc.

Un an de joc, **din noiembrie până în octombrie** (12 luni). PROPUNERE: ordinea noiembrie → octombrie, ca luna întreagă să fie prima și jucătorul să învețe jocul pe ea.
- **Noiembrie** se joacă întreg: lista, magazinul, 4 săptămâni cu cărți. Black Friday pică în săptămâna 4.
- **Decembrie–octombrie** sunt **luni scurte** (vezi „Lunile scurte”), cam 1–2 minute fiecare.

Sumele fixe sunt **aceleași în fiecare lună** și nu se schimbă singure în timpul lunii. Excepție: **gazul și curentul au două sume**, una pe sezonul rece (noiembrie–martie) și una pe sezonul cald (aprilie–octombrie), fiecare dintr-o factură reală din sezonul ei (PROPUNERE). E o simplificare: în realitate facturile variază de la lună la lună, iar o factură plătită în noiembrie e de obicei pentru consumul din octombrie.

## Cheltuielile fixe
Se plătesc **automat la începutul fiecărei luni**. Jucătorul nu le poate schimba. Pe ecranul de început apar **grupate în 4** (Casa · Facturi · Mașina · Copiii), cu „Vezi detalii” pentru fiecare rând.

| Grupa | Cheltuială | Sumă (lei) | Sursă și dată |
|---|---|---|---|
| Casa | Rata la casă | ? | DE VERIFICAT, simulatorul de credit al unei bănci (vezi nota de mai jos) |
| Casa | Impozitul pe casă și teren, pe o lună (suma pe an ÷ 12) | ? | DE VERIFICAT, decizia de impunere a primăriei Pitești sau o înștiințare reală |
| Casa | Asigurarea casei, pe o lună (suma pe an ÷ 12) | ? | DE VERIFICAT, o poliță reală sau oferta unui asigurător |
| Facturi | Curent, sezonul rece (noiembrie–martie) | ? | DE VERIFICAT, factură reală de iarnă |
| Facturi | Curent, sezonul cald (aprilie–octombrie) | ? | DE VERIFICAT, factură reală de vară |
| Facturi | Gaz, centrală proprie (încălzire + aragaz), sezonul rece | ? | DE VERIFICAT, factură reală de iarnă |
| Facturi | Gaz, sezonul cald | ? | DE VERIFICAT, factură reală de vară |
| Facturi | Apă și canalizare | ? | DE VERIFICAT, factură reală sau tariful operatorului local de apă |
| Facturi | Gunoi (salubrizare) | ? | DE VERIFICAT, tariful pe persoană de la primărie sau de la operatorul de salubrizare din Pitești |
| Facturi | Internet + 4 abonamente de telefon | ? | DE VERIFICAT, ofertele operatorilor |
| Mașina | Benzină + asigurare (cota pe o lună) | ? | DE VERIFICAT, bon + poliță |
| Copiii | Sportul lui Matei | ? | DE VERIFICAT, ce plătesc părinții |
| Copiii | Meditațiile Ioanei (engleză) | 480 | |
| Copiii | Banii de buzunar ai Ioanei | ? | DE VERIFICAT, ce plătesc părinții |

Ce **nu** e rând separat (prea mult pentru joc): apa și canalizarea separat, cele 4 telefoane separat, TV prin cablu (intră la internet dacă e în pachet), asigurarea obligatorie și cea facultativă separat.

**Nota despre rată** (pentru prezentare, nu apare în joc). Rata o dă simulatorul de credit de pe site-ul unei bănci, pornind de la:

| Ce | Valoare | Sursă și dată |
|---|---|---|
| Prețul casei | ? | DE VERIFICAT, anunțuri cu case în Pitești |
| Avansul | ? | DE VERIFICAT, ce cere banca |
| Anii de credit | ? | aleși de echipă, dintre variantele băncii |
| Dobânda creditului | ? | DE VERIFICAT, site-ul băncii |

Numele băncii apare doar aici, la sursă. În joc se vede doar „Rata la casă: X lei”.

**Abonamentele digitale** (streaming, muzică) **nu sunt** cheltuieli fixe: nu sunt utilități și apar în timpul lunii, ca o carte (vezi „Abonamentele” în săptămâna 3).

**„Pus deoparte”** nu e o cheltuială. **Schimbat (noiembrie 2026):** nu se mai mută automat nimic la începutul lunii. Pe ecranul final, jucătorul alege cât pune în pușculiță din banii rămași: între 0 și tot (butoane 0, 500, 1.000, „Tot” și un câmp liber). O sumă peste banii rămași e refuzată. Apoi vede: „Ai pus X lei deoparte.”

### Cum reglăm banii liberi
- **Banii liberi** = 11.700 + banii liberi rămași de luna trecută − cheltuielile fixe. Pușculița se alege abia la final, din ce a rămas.
- Din banii liberi se plătesc coșul, cumpărăturile de peste lună și tentațiile.
- **Regula de design (PROPUNERE: e o propunere, nu o regulă confirmată):** toate tentațiile din lună, adunate, sunt cam **de două ori cât rămâne** după un coș normal pentru o familie de 4. Cine spune „da” la tot intră pe minus. Cine alege se descurcă.
- Venitul a fost reglat (vezi mai sus) ca jucătorul atent să termine noiembrie cu ~2.000 de lei rămași, pe care îi poate pune în pușculiță.

### Când se termină banii
1. Pușculița e goală în timpul lunii (se umple abia la final), deci plățile se iau automat din **contul de economii**, dacă ai pus ceva în el la „Câți pui în cont?”, tot cu notă: „În martie ai scos 400 de lei din cont.”
2. Dacă e gol și contul, soldul trece pe minus, cu roșu. Jocul nu se oprește. Minusul trece în luna următoare și se scade din cei 11.700.
3. Nu există „Ai câștigat” sau „Ai pierdut”.

### Pușculița și contul de economii
Sunt două lucruri diferite:

| | Pușculița („Pus deoparte”) | Contul de economii |
|---|---|---|
| Ce e | banii de la ciorap | un cont la bancă |
| Cum intră banii | jucătorul alege la final cât pune, din banii rămași (între 0 și tot) | jucătorul alege cât pune, la începutul fiecărei săptămâni |
| Se adună de la o lună la alta | da: ce nu folosești rămâne acolo | da |
| Dobândă | nu | **2,5% pe an** (ales de echipă), adăugată la sfârșitul fiecărei luni: sold × 2,5% ÷ 12 |
| Când se iau bani din el | nu, în noiembrie (se umple abia la final) | când se termină banii liberi |

- Dobânda de 2,5% e aleasă de echipă. DE VERIFICAT: comparați cu dobânda unui cont real de economii (sursă și dată), ca să puteți spune juriului că e realistă.
- Doar banii din cont primesc dobândă. Pușculița și banii liberi nu.

PROPUNERE (după testele cu interfața): în joc, **„Câți pui în cont?” se alege la începutul fiecărei săptămâni din noiembrie**, înainte de cărțile săptămânii, deci de 4 ori, cu nimic · jumătate · tot · o sumă scrisă de tine. Fără dobândă în interfață. Finalul arată cât ai pus în cont, în total. Varianta de mai jos (la sfârșitul lunii, cu dobândă) e păstrată pentru mai târziu.

**Sfârșitul fiecărei luni** (păstrat pentru mai târziu, nu apare în joc; și în noiembrie, și în lunile scurte): un ecran scurt, „Ți-au rămas X lei. Câți pui în contul de economii?”, cu nimic · jumătate · tot · o sumă scrisă de tine. Se adaugă dobânda lunii. Ce n-ai mutat rămâne la banii liberi și trece în luna următoare. Dacă soldul e pe minus: „Nu ți-a rămas nimic luna asta.”

Pentru noi (nu apare în joc): o lună reușită înseamnă că ai ajuns la ultima zi fără să atingi banii puși deoparte, sau i-ai atins doar pentru neprevăzute reale.

## Lista și coșul
- **Lista o scrii tu, de la zero**, alegând produse din catalog și câte bucăți din fiecare. Nu are un număr maxim de produse. Lângă listă vezi totalul ei și banii liberi.
- Prețul crește proporțional cu cantitatea: 4 cutii de lapte costă de 4 ori cât una.
- În magazin pui în coș din același catalog, cu căutare în listă. Ce e și pe listă se bifează.
- **Neplanificat** = tot ce e în coș și nu e pe listă, plus ce e peste cantitatea de pe listă. Pe listă: 4 lapte. În coș: 6. Neplanificate: 2.

### Cămara
Familia mănâncă și consumă în fiecare săptămână. Fără Cămară, cea mai „bună” strategie ar fi coșul gol.

Notă: cele 8 rezerve ale Cămării sunt elemente ale jocului. Nu sunt cei 3 indicatori de măsurare ai proiectului, care vin separat.

- 8 rezerve: **lactate și ouă · pâine · carne și pește · legume și fructe · igienă · curățenie · școală · alimente de bază și apă** (de exemplu „rezerva de lactate și ouă”). Rezerva de alimente de bază și apă o umplu apa plată (categoria „Băuturi”) și produsele din „Alimente de bază”.
- Fiecare produs „de nevoie” din catalog umple o rezervă cu un număr de **zile pentru o familie de 4** (coloana „Ține” din catalog).
- La începutul fiecărei săptămâni, ce rezervă are **mai puțin de 7 zile** (nu ajunge pentru săptămâna care începe) se completează de la magazinul de lângă casă; apoi fiecare rezervă scade cu 7 zile. Așa, un coș de fix 28 de zile ține toată luna. (Schimbat în noiembrie 2026: înainte magazinul de lângă casă intra în joc când rezerva ajungea la zero după consum, și te făcea să cumperi pentru o „săptămâna a 5-a”.)
- Când o rezervă nu ajunge, apare o situație („Matei n-are lapte la micul dejun.”) și cumperi forțat de la **magazinul de lângă casă**, mai scump (vezi „Prețuri la magazinul de lângă casă”, mai jos).
- „Se strică” (mâncare aruncată când iei prea mult) **nu** intră în versiunea 1. Îl adăugăm doar dacă la test jucătorii cumpără exagerat de mult.

Câte zile ține fiecare produs pentru 4 persoane stabiliți voi, după ce se consumă la voi acasă. Toate sunt ? DE VERIFICAT.

## Catalogul (~70 de produse)
Coloane:
- **Nevoie?** da = umple Cămara. nu = tentație, nu umple nimic.
- **Ține** = câte zile ajunge pentru 4 persoane.

Fără mărci. Produsele sunt descrise generic.

| Produs | Categorie | Nevoie? | Ține (zile) | Preț (lei) | Sursă și dată |
|---|---|---|---|---|---|
| Lapte 1 L | Lactate și ouă | da | ? | ? | DE VERIFICAT |
| Iaurt 4 × 140 g | Lactate și ouă | da | ? | ? | DE VERIFICAT |
| Brânză telemea 1 kg | Lactate și ouă | da | ? | ? | DE VERIFICAT |
| Cașcaval 400 g | Lactate și ouă | da | ? | ? | DE VERIFICAT |
| Unt 200 g | Lactate și ouă | da | ? | ? | DE VERIFICAT |
| Ouă 10 buc. | Lactate și ouă | da | ? | ? | DE VERIFICAT |
| Pâine albă 500 g | Pâine | da | ? | ? | DE VERIFICAT |
| Pâine integrală 500 g | Pâine | da | ? | ? | DE VERIFICAT |
| Cornuri 6 buc. | Pâine | da | ? | ? | DE VERIFICAT |
| Piept de pui 1 kg | Carne și pește | da | ? | ? | DE VERIFICAT |
| Pulpe de pui 1 kg | Carne și pește | da | ? | ? | DE VERIFICAT |
| Carne tocată 500 g | Carne și pește | da | ? | ? | DE VERIFICAT |
| Cârnați 500 g | Carne și pește | da | ? | ? | DE VERIFICAT |
| Pește congelat 800 g | Carne și pește | da | ? | ? | DE VERIFICAT |
| Cartofi 2 kg | Legume și fructe | da | ? | ? | DE VERIFICAT |
| Ceapă 1 kg | Legume și fructe | da | ? | ? | DE VERIFICAT |
| Morcovi 1 kg | Legume și fructe | da | ? | ? | DE VERIFICAT |
| Roșii 1 kg | Legume și fructe | da | ? | ? | DE VERIFICAT |
| Castraveți 1 kg | Legume și fructe | da | ? | ? | DE VERIFICAT |
| Mere 1 kg | Legume și fructe | da | ? | ? | DE VERIFICAT |
| Banane 1 kg | Legume și fructe | da | ? | ? | DE VERIFICAT |
| Portocale 1 kg | Legume și fructe | da | ? | ? | DE VERIFICAT |
| Ulei 1 L | Alimente de bază | da | ? | ? | DE VERIFICAT |
| Făină 1 kg | Alimente de bază | da | ? | ? | DE VERIFICAT |
| Zahăr 1 kg | Alimente de bază | da | ? | ? | DE VERIFICAT |
| Orez 1 kg | Alimente de bază | da | ? | ? | DE VERIFICAT |
| Paste 500 g | Alimente de bază | da | ? | ? | DE VERIFICAT |
| Mălai 1 kg | Alimente de bază | da | ? | ? | DE VERIFICAT |
| Fasole la conservă 400 g | Alimente de bază | da | ? | ? | DE VERIFICAT |
| Cafea 500 g | Alimente de bază | da | ? | ? | DE VERIFICAT |
| Apă plată 6 × 2 L | Băuturi | da | ? | ? | DE VERIFICAT |
| Detergent rufe 2 L | Curățenie | da | ? | ? | DE VERIFICAT |
| Detergent vase 500 ml | Curățenie | da | ? | ? | DE VERIFICAT |
| Soluție pentru pardoseală 1 L | Curățenie | da | ? | ? | DE VERIFICAT |
| Saci menajeri, rolă | Curățenie | da | ? | ? | DE VERIFICAT |
| Hârtie de bucătărie, 2 role | Curățenie | da | ? | ? | DE VERIFICAT |
| Hârtie igienică, 10 role | Igienă | da | ? | ? | DE VERIFICAT |
| Pastă de dinți | Igienă | da | ? | ? | DE VERIFICAT |
| Săpun lichid | Igienă | da | ? | ? | DE VERIFICAT |
| Șampon | Igienă | da | ? | ? | DE VERIFICAT |
| Gel de duș | Igienă | da | ? | ? | DE VERIFICAT |
| Caiete, 5 buc. | Școală | da | ? | ? | DE VERIFICAT |
| Pixuri și creioane, set | Școală | da | ? | ? | DE VERIFICAT |
| Caiete de matematică, 5 buc. | Școală | da | ? | ? | DE VERIFICAT |
| Bloc de desen A4 | Școală | da | ? | ? | DE VERIFICAT |
| Creioane colorate, 12 buc. | Școală | da | ? | ? | DE VERIFICAT |
| Radieră și ascuțitoare | Școală | da | ? | ? | DE VERIFICAT |
| Lipici stick 20 g | Școală | da | ? | ? | DE VERIFICAT |
| Textmarkere, 4 buc. | Școală | da | ? | ? | DE VERIFICAT |
| Detergent rufe, ofertă 2+1 (3 × 2 L) | Curățenie | da | ? | ? | DE VERIFICAT |
| Suc carbogazos 2 L | Băuturi | nu | — | ? | DE VERIFICAT |
| Suc carbogazos, ofertă 2+1 (3 × 2 L) | Băuturi | nu | — | ? | DE VERIFICAT |
| Energizant 250 ml | Băuturi | nu | — | ? | DE VERIFICAT |
| Chipsuri 150 g | Snackuri și dulciuri | nu | — | ? | DE VERIFICAT |
| Ciocolată 100 g | Snackuri și dulciuri | nu | — | ? | DE VERIFICAT |
| Biscuiți 200 g | Snackuri și dulciuri | nu | — | ? | DE VERIFICAT |
| Biscuiți, ofertă 2+1 | Snackuri și dulciuri | nu | — | ? | DE VERIFICAT |
| Napolitane 3 buc. | Snackuri și dulciuri | nu | — | ? | DE VERIFICAT |
| Înghețată 1 L | Snackuri și dulciuri | nu | — | ? | DE VERIFICAT |
| Baton de ciocolată (la casă) | Snackuri și dulciuri | nu | — | ? | DE VERIFICAT |
| Gumă de mestecat (la casă) | Snackuri și dulciuri | nu | — | ? | DE VERIFICAT |
| Ou de ciocolată cu jucărie (la casă) | Snackuri și dulciuri | nu | — | ? | DE VERIFICAT |
| Cartonașe cu fotbaliști, plic | Diverse | nu | — | ? | DE VERIFICAT |
| Jucărie mică | Diverse | nu | — | ? | DE VERIFICAT |
| Stickere, set | Școală | nu | — | ? | DE VERIFICAT |
| Agendă colorată A5 | Școală | nu | — | ? | DE VERIFICAT |
| Pix cu LED | Școală | nu | — | ? | DE VERIFICAT |
| Carte de colorat | Diverse | nu | — | ? | DE VERIFICAT |
| Lumânare parfumată | Diverse | nu | — | ? | DE VERIFICAT |
| Husă de telefon | Diverse | nu | — | ? | DE VERIFICAT |
| Pizza congelată | Diverse | nu | — | ? | DE VERIFICAT |

Total: 71 de produse (30.11.2026: +6 la Școală, „da”, și 3 tentații de Școală: stickere pentru Matei, agendă și pix cu LED). Prețurile și zilele lor sunt în `js/date.js`, `SURSE-PRETURI.md` și `DE-COMPLETAT-CANTITATI.md`.

Observații:
- Detergentul 2+1 e o ofertă **bună** dacă ai nevoie de el: dacă pui 3 pe listă, nu e neplanificat. Sucul și biscuiții 2+1 sunt tentații.
- Pizza congelată e „nu” fiindcă nu umple Cămara. Dacă vreți s-o socotiți mâncare, schimbați-o în „da”.

### Prețuri la magazinul de lângă casă
**Schimbat (noiembrie 2026):** magazinul de lângă casă vinde acum un „coș de urgență”: 7 zile din rezerva goală, nu un singur produs. Prețul = cât costă 7 zile din rezervă la supermarket (media produselor ei, fără 2+1) + 20% (adaos pentru joc, nu o măsurare). Cu un singur produs ieftin, lista prea mică ieșea mai ieftină decât lista bună. Tabelul de mai jos nu se mai folosește.

Doar pentru produsele cumpărate forțat când se golește Cămara. Prețul e cel real de la un magazin mic, nu unul inventat cu un procent în plus.

| Produs | Preț la magazinul de lângă casă (lei) | Sursă și dată |
|---|---|---|
| Lapte 1 L | ? | DE VERIFICAT |
| Ouă 10 buc. | ? | DE VERIFICAT |
| Pâine albă 500 g | ? | DE VERIFICAT |
| Piept de pui 1 kg | ? | DE VERIFICAT |
| Cartofi 2 kg | ? | DE VERIFICAT |
| Mere 1 kg | ? | DE VERIFICAT |
| Hârtie igienică, 10 role | ? | DE VERIFICAT |
| Detergent vase 500 ml | ? | DE VERIFICAT |
| Caiete, 5 buc. | ? | DE VERIFICAT |
| Apă plată 6 × 2 L | ? | DE VERIFICAT |

## Tentațiile

### În magazin
- **Oferte 2+1** la raft (sucuri, biscuiți, detergent), cu etichetă mare.
- **Matei pune ceva în coș.** PROPUNERE: produsul (ou cu jucărie, cartonașe cu fotbaliști) apare în coș cu un mic mesaj: „Matei a pus un ou cu jucărie în coș.” Îl lași sau îl scoți. Dacă nu te uiți, rămâne acolo și se socotește neplanificat.
- **La casă:** înainte de plată, un ecran scurt cu 3 produse de lângă casă (baton, gumă, ou cu jucărie).

### „Amână o săptămână”
- Orice tentație poate fi **amânată o săptămână** (butonul „Amână o săptămână”).
- Săptămâna următoare revine: „Mai vrei X?” Da = o cumperi (neplanificat). Nu = dispare.
- La final: „Ai amânat N lucruri. Ai mai cumpărat M.”
- Ce amâni în săptămâna 4 revine la final, doar ca întrebare: „Îl mai voiai?”

## Neplanificat sau neprevăzut real
Întrebarea-test: **„Puteai să spui nu?”**

| Situație | Partea | De ce |
|---|---|---|
| În coș, dar nu pe listă (sau peste cantitatea de pe listă) | Neplanificat | puteai să nu-l iei |
| Tentație acceptată (2+1, snack la casă, Matei, Ioana) | Neplanificat | puteai să spui nu |
| Tentație amânată și cumpărată după | Neplanificat | tot nu era pe listă |
| Cadoul pentru ziua de naștere | Neplanificat | ai aflat cu o săptămână înainte, puteai să-l pui pe listă |
| Doctor, medicamente, reparație | Neprevăzut real | nu puteai să spui nu |
| Cumpărături la magazinul de lângă casă când s-a golit Cămara | Nevoi | era nevoie, dar ai plătit mai scump. La final: „din care X lei în plus pentru că ai cumpărat de la magazinul de lângă casă” |
| Factura de regularizare la gaz | Neprevăzut real | nu puteai să spui nu. Chiar dacă e o factură, nu intră la fixe |
| Abonamentul digital vechi, păstrat | Nevoi | **excepție de la test**: familia îl avea deja și l-ai păstrat cu ochii deschiși |
| Proba gratuită transformată în plată, păstrată | Neplanificat | puteai s-o anulezi |
| Excursia școlară a Ioanei | Neplanificat | PROPUNERE: e anunțată din timp, se poate planifica sau refuza, ca și cadoul |
| Țeapă (mesaj fals, „îți dublezi banii”) | Neplanificat | puteai să verifici și să refuzi. La final are rând separat |
| Cheltuială care se repetă (leasing, credit rapid, sală, abonament nou) | Neplanificat | ai semnat. Se plătește în fiecare lună rămasă, până o anulezi (unde se poate) |
| Venit în plus (prima, jobul Ioanei, vânzări) | Venit în plus | nu e cheltuială: are rând separat la final |

Fiecare neprevăzut real are **2 variante, ambele cu cost**. Ce alegi intră tot la neprevăzute.

## Cum decurge luna

**Începutul lunii (o singură dată):**
1. Cheltuielile fixe se plătesc automat. Vezi cât rămâne.
2. Scrii lista din catalog, cu cantități. Vezi totalul listei lângă banii liberi.
3. Magazinul: coșul lunii. Oferte 2+1, Matei pune ceva în coș.
4. Casa: snackurile de lângă casă.

**Fiecare săptămână, în aceeași ordine:**
1. Ce nu ajunge pentru săptămâna asta (sub 7 zile) se cumpără forțat de la magazinul de lângă casă. Apoi Cămara scade cu 7 zile.
2. Revin lucrurile amânate săptămâna trecută.
3. 2–3 situații, câte o carte.
4. Opțional: un drum scurt la magazin (același catalog, prețuri normale, dar și tentații).

## Situațiile pe săptămâni
PROPUNERE: în noiembrie, situațiile sunt aceleași la fiecare joc (cele de mai jos). Tragerea la sorți vine doar în lunile scurte.

Toate sumele sunt ? DE VERIFICAT.

### Săptămâna 1
- **Ioana:** „Ies sâmbătă cu prietenii la mall. Îmi dai bani?” Variante: îi dai ? lei · îi dai mai puțin · nu · amână o săptămână. (neplanificat)
- **Neprevăzut: factura de regularizare la gaz.** Furnizorul a facturat după o estimare, iar consumul real e mai mare. Variante: „Plătești toată diferența acum” (? lei) · „Plătești în rate: o parte acum, restul luna viitoare” (? lei + ? lei). DE VERIFICAT dacă un furnizor real permite eșalonarea și cum. Dacă nu se poate verifica, a doua variantă devine „Plătești acum și reduci încălzirea până la final de lună” (? lei). (neprevăzut real)
- **Excursia școlară** (PROPUNERE): „Ioana: clasa merge în excursie în săptămâna 4. Plata până în săptămâna 3.” Variante: o plătești acum (? lei) · o plătești în săptămâna 3 (? lei) · Ioana nu merge (0 lei). (neplanificat)

### Săptămâna 2
- **Invitația:** Matei e invitat sâmbăta viitoare la ziua unui coleg. „Trebuie să-i luăm un cadou.” Variante: îl pui pe listă pentru săptămâna viitoare (? lei) · îl cumperi acum · hotărăști mai târziu.
- **Ioana:** căștile văzute pe TikTok, „reducere doar azi”, ? lei. Variante: da · nu · amână o săptămână. (neplanificat)
- **Neprevăzut:** Matei e răcit. Variante: medic de familie + medicamente (? lei) · clinică privată, fără așteptare (? lei). (neprevăzut real)

### Săptămâna 3
- **Petrecerea:** dacă n-ai luat cadoul, îl cumperi acum, în grabă (? lei, mai scump decât planificat). (neplanificat)
- **Neprevăzut: mașina s-a stricat** (PROPUNERE, în locul penei: mai ușor de crezut, fără o carte în plus). Variante: „O duci la service acum” (? lei) · „Mergi cu autobuzul o săptămână (? lei) și o repari după” (? lei). (neprevăzut real)
- **Abonamentele**: „Un abonament vechi al familiei se reînnoiește, iar proba gratuită pe care a pornit-o Ioana s-a transformat în plată. Ce păstrezi?” Abonamentul vechi: îl păstrezi (? lei, la **nevoi**) · îl anulezi (0 lei). Proba: o păstrezi (? lei, la **neplanificate**) · o anulezi (plătești doar luna începută, ? lei, la neplanificate). Fără „Amână”: plata a trecut deja.
- **Snackuri la casă** în drumul scurt la magazin, dacă îl faci.

### Săptămâna 4 (Black Friday)
- **Black Friday:** reclame pe telefon toată săptămâna. 3 oferte: **una chiar utilă** (ghetele de iarnă pentru Matei, de care oricum era nevoie, 150 de lei), două nu: o friteuză cu aer cald, „−50%, doar azi” (400 de lei), și o cutie-surpriză cu 3–4 produse, „valorează de trei ori mai mult” (99 de lei). Fiecare se poate amâna o săptămână. Nu toate reducerile sunt capcane.
- **Ioana:** „Parfumul pe care îl au toate fetele din clasă e la reducere de Black Friday. Doar azi.” Variante: i-l iei (180 de lei) · nu · amână o săptămână.
- E ultima săptămână, cu cei mai puțini bani.

Neprevăzutele din noiembrie: regularizarea la gaz în săptămâna 1 (o lovitură devreme), apoi răceala și mașina aproape una după alta, ca pușculița să fie testată când s-a împuținat. E intenționat.

## Lunile scurte (decembrie–octombrie) — păstrate pentru mai târziu, nu apar în joc
Se joacă puțin, dar în fiecare lună se întâmplă ceva. Ca finalurile să difere de la jucător la jucător, varietatea vine din alegeri și din tragerea la sorți.

**O lună scurtă (cam 1–2 minute):**
1. Intră 11.700 de lei, se plătesc fixele. Se plătesc și cheltuielile care se repetă (leasing, credit, sală, abonamente noi), dacă ai semnat pentru ele.
2. **Coșul lunii se repetă automat, la costul din noiembrie.** Cine a făcut o listă bună în noiembrie câștigă tot anul. Fără Cămară în lunile scurte.
3. **2 cărți:** **cartea lunii** (legată de calendar) și **o carte trasă la sorți** din pachet.
4. Sfârșitul lunii: cât muți în contul de economii, plus dobânda.

**Reguli pentru tragerea la sorți:**
- Fiecare carte are o coloană „Când”: o carte iese doar în lunile ei (zăpada nu apare în iulie).
- **Cel mult 4 neprevăzute mari pe an**, ca un jucător să nu termine prost doar din ghinion. Cartea de final arată separat cât au costat neprevăzutele.
- O carte iese cel mult o dată pe an.
- Ce amâni („Amână o lună”) revine luna următoare: „Mai vrei?”, o singură dată.
- **„Se repetă”:** alegerea adaugă o plată în fiecare lună rămasă, până la final sau până o anulezi (unde se poate).

Toate sumele sunt ? DE VERIFICAT. Le marcați pe cele verificate. Jocul folosește doar cărțile cu sume verificate, ca să nu blocați predarea.

### Cărțile lunii

| Luna | Cartea | Variante | Partea |
|---|---|---|---|
| Decembrie | Cadourile de Crăciun | cadouri mari · cadouri mici · un cadou comun pentru familie | neplanificat |
| Ianuarie | Reducerile de după sărbători | geaca de iarnă de care era nevoie · ce e la reducere · nimic | nevoi / neplanificat |
| Februarie | Ziua lui Matei | petrecere acasă · petrecere la un loc de joacă · doar tortul | neplanificat |
| Martie | Mărțișor și 8 Martie | flori + cadou · doar flori · nimic | neplanificat |
| Aprilie | Masa de Paște | masă mare cu rudele · masă doar în familie | nevoi (partea peste normal → neplanificat) |
| Mai | Minivacanța de 1 Mai | la munte · o zi la iarbă verde · acasă | neplanificat |
| Iunie | Sfârșitul anului școlar | tabăra lui Matei · fără tabără | neplanificat |
| Iulie | Vacanța de vară | în străinătate cu familia · la mare în țară · acasă | neplanificat |
| August | Revizia centralei înainte de iarnă | o faci acum · o amâni | nevoi (amânarea poate aduce „Se strică centrala” în octombrie) |
| Septembrie | Rechizitele și hainele de școală | ce trebuie · ce vrea Ioana | nevoi / neplanificat |
| Octombrie | Ziua Ioanei | ieșire cu prietenii · cadoul pe care și-l dorea · ceva mic | neplanificat |

În lunile scurte nu există listă, deci „nevoi” sau „neplanificat” se hotărăște pe variantă.

### Pachetul de cărți trase la sorți

**Neprevăzute mari** (cel mult 4 pe an; fiecare cu 2 variante cu cost; partea: neprevăzut real)

| Cartea | Când | Variante |
|---|---|---|
| Operație la medic (Matei) | oricând | la spitalul de stat · la o clinică privată |
| Ioana are nevoie de aparat dentar | oricând | la plată, tot odată · în rate |
| Mașina: defect mare | oricând | repari acum · cu autobuzul o lună, apoi repari |
| Se strică centrala | oct.–mar. | o repari · o înlocuiești |
| Se sparge o țeavă | oricând | un instalator acum · repari tu, cu piese |
| Se strică frigiderul | oricând | îl repari · cumperi unul nou |
| Se strică mașina de spălat | oricând | o repari · cumperi una nouă |
| Laptopul de serviciu al unui părinte se strică | oricând | reparație · altul nou |
| Furtuna strică o parte din acoperiș | apr.–sept. | repari tot · repari provizoriu |

**Neprevăzute mici** (partea: neprevăzut real)

| Cartea | Când | Variante |
|---|---|---|
| Ochelarii Ioanei s-au spart | oricând | rame ieftine · aceleași rame |
| Amendă de parcare | oricând | plătești în termenul redus · plătești mai târziu, suma întreagă |
| Medicamente pentru o gripă în familie | oct.–mar. | după rețetă · și „ce mai recomandă” farmacistul |
| Zăpada blochează curtea | dec.–feb. | lopată + sare · plătești pe cineva |
| Bunica are nevoie de bani pentru medicamente | oricând | o ajutați lunar (**se repetă**) · o dată · nu puteți acum |

**Acte și obligații** (partea: nevoi)

| Cartea | Când | Variante |
|---|---|---|
| ITP-ul mașinii (inspecția tehnică obligatorie) | oricând | îl faci la timp · îl amâni (poate veni o amendă, ?) |
| Rovinieta pe un an | ianuarie | o cumperi · nu ieșiți din oraș |

**Tentații** (partea: neplanificat; „Amână o lună” unde scrie)

| Cartea | Când | Variante |
|---|---|---|
| Ioana vrea un telefon nou, văzut în reclame | oricând | da · unul mai ieftin · nu · amână |
| Consolă de jocuri la reducere | oricând | da · nu · amână |
| Concert cu prietenii (Ioana) | oricând | da · nu |
| Mâncare comandată în fiecare weekend | oricând | da, toată luna · o dată · nu |
| Televizor mai mare, „ofertă de o zi” | oricând | da · nu · amână |
| Trotinetă electrică pentru Ioana | apr.–sept. | da · una second-hand · nu · amână |
| Haine la modă, văzute pe TikTok | oricând | da · nu · amână |
| Ioana: monede și skin-uri într-un joc | oricând | îi dai · o sumă mică · nu |
| Matei: jucăria din reclama de pe YouTube | oricând | da · nu · amână |
| Pantofi sport „ediție limitată” | oricând | da · nu · amână |
| Un produs recomandat de un influencer | oricând | da · nu · amână |
| Tabletă pentru Matei | oricând | nouă · second-hand · nu |

**Familie și obiceiuri** (partea: neplanificat)

| Cartea | Când | Variante |
|---|---|---|
| Nunta unui văr: darul | mai–sept. | dar mare · dar obișnuit · doar la cununie |
| Sunteți nași la un botez | oricând | nași cu toate cheltuielile · refuzați politicos |
| Rudele vin în vizită o săptămână | oricând | masă mare în fiecare zi · gătiți simplu (nevoi) |
| Un prieten cere bani împrumut | oricând | îi dai · îi dai mai puțin · refuzi (dacă îi dă înapoi, apare ca venit în plus într-o lună de mai târziu, la sorți) |
| Colectă la școală: cadou pentru învățătoare | dec., iunie | contribui · nu |
| Strângere de bani pentru un copil bolnav | oricând | donezi · nu |

**Bani care pleacă singuri** (partea: neplanificat; **se repetă** în fiecare lună rămasă)

| Cartea | Când | Variante |
|---|---|---|
| Mașină nouă în leasing, „rată mică pe lună” | oricând | semnezi · nu |
| Credit rapid pentru vacanță, „banii în 15 minute” | mai–iulie | iei creditul (rata + dobânda, până la final) · nu |
| Abonament la sală | ianuarie | îl faci · nu. Dacă e făcut, mai târziu: „Mai mergeți la sală?” → îl anulezi sau nu |
| Un al doilea abonament de streaming | oricând | da · nu (se poate anula mai târziu) |

**Țepe** (partea: neplanificat; fără „Amână”; rând separat la final)

| Cartea | Când | Variante |
|---|---|---|
| SMS: „Coletul tău e blocat, plătește taxa” (mesaj fals) | oricând | plătești (pierzi ? lei din card) · verifici și îl ignori (0) |
| Un prieten: „Pune bani aici, îi dublezi în 3 luni” | oricând | pui bani (îi pierzi) · refuzi |

**Venit în plus** (partea: venit în plus)

| Cartea | Când | Variante |
|---|---|---|
| Prima de Crăciun la serviciu | decembrie | o pui în cont · o cheltuiești · jumătate-jumătate |
| Vinzi pe internet lucruri vechi din casă | oricând | vinzi · păstrezi |
| Muncă în plus într-un weekend | oricând | accepți (+? lei) · refuzi, rămâi cu familia |
| Ioana are un job de vară, cu acordul părinților | iulie–aug. | o lași să lucreze (ea câștigă, voi îi dați mai puțini bani de buzunar) · nu. DE VERIFICAT: de la ce vârstă și cu ce acte, dintr-o sursă oficială |
| Bunicii dau bani de ziua lui Matei | februarie | în contul de economii · îi cheltuiește Matei |
| Primești înapoi garanția pe sticle și doze | oricând | o iei · uiți de ea |

### Urmări (cărți legate între ele)
- Revizia centralei amânată în august → poate apărea „Se strică centrala” în octombrie, mai scump.
- „Mașina: cu autobuzul o lună” → luna următoare vine reparația, plus biletele de autobuz.
- Ce amâni (telefonul, trotineta…) → revine luna următoare: „Mai vrei?”
- Împrumutul dat unui prieten → poate reveni ca venit în plus, sau nu.
- Abonamentul la sală → „Mai mergeți la sală?” într-o lună de mai târziu.

## Cronometrul magazinului
- **3 minute (180 de secunde) la fiecare drum la magazin**, și la cumpărăturile lunii, și la drumurile scurte din timpul lunii. Pornește când intri pe raft. Stă pe loc cât ești pe Listă sau la casă.
- La 30 de secunde: „Mai ai 30 de secunde”, iar ceasul trece pe Carmin plin. Fără sunet, fără animații.
- La 0: „S-a închis magazinul. Mergi la casă cu ce ai în coș.” La casă poți scoate produse, dar nu mai poți adăuga.
- Pe Listă e butonul „Joc fără timer”, pentru cine vrea să joace fără grabă.

Cronometrul stă doar la magazin. Când expiră, mergi la casă cu ce ai deja în coș: jocul nu adaugă și nu scoate nimic în locul tău. La casă decizi tu, fără cronometru. Pe cărțile de situație nu e cronometru, ca jocul să nu fie nevoit să aleagă în locul tău.

## Ce trebuie să se întâmple în noiembrie
Verificăm cu simulările din `VERIFICARE.md`:
- Cine face o listă potrivită pentru familie, ia doar ce e pe ea și spune „nu” sau „amână o săptămână” la tentații ajunge la final fără să atingă banii puși deoparte, sau îi atinge doar pentru neprevăzute.
- Cine spune „da” la toate tentațiile rămâne fără bani liberi cel târziu în săptămâna 3.
- Cine face o listă prea mică ajunge la magazinul de lângă casă de cel puțin două ori.

## Ecranul de final al lunii: „Unde au dispărut banii”
E ecranul de final al jocului, la sfârșitul lui noiembrie.

Cele patru părți, în lei și din cei 11.700:
- **Cheltuieli fixe** (casa, facturi, mașina, copiii), cu 4 rânduri mici, câte unul pe grupă. „Pus deoparte” **nu** intră aici: e pușculița, nu o cheltuială.
- **Nevoi** (ce era pe listă + cumpărăturile de la magazinul de lângă casă + abonamentul vechi păstrat)
- **Neplanificate**
- **Neprevăzute reale**

Sub ele, doar fapte cu cifrele tale (fără lecție):
- „Ai ajuns la sfârșitul lunii cu X lei.” sau „Ai rămas fără bani liberi în săptămâna N.”
- „Din pușculiță ai folosit X lei: Y pentru neprevăzute, Z pentru altceva.” (și, dacă e cazul, „Din contul de economii ai scos X lei.”)
- „Din nevoi, X lei în plus pentru că ai cumpărat de la magazinul de lângă casă.” (doar dacă e cazul)
- „Ai amânat N lucruri. Ai mai cumpărat M.”
- „Matei a pus N lucruri în coș. Au rămas acolo M.” (PROPUNERE)
- Cea mai mare cheltuială neplanificată: „X, Y lei.” (PROPUNERE)

**Întrebarea de măsurare** (PROPUNERE; la început și la final, numărate separat, anonim, ca la Banking):
„Știi cât ai cheltuit luna trecută?”
- Da, aproape exact.
- Cam pe acolo.
- Nu.

Jos pe pagină: „Prețurile sunt orientative, luate din magazine online din România, în noiembrie 2026.” (Fraza „Familia, venitul și situațiile sunt inventate” a fost scoasă, hotărât de echipă.)

Pe ecranul cu lista e rândul „Ce înveți: să-ți gestionezi bugetul pe o lună și să reduci cheltuielile impulsive.” (hotărât de echipă), apoi un bloc „Cum se joacă” (5 rânduri scurte): lista pentru 28 de zile, magazinul (3 minute sau „Joc fără timer”), săptămânile (contul și situațiile), magazinul de lângă casă când rămâi fără ceva, finalul cu pușculița.

## Cartea de final a anului — păstrată pentru mai târziu, nu apare în joc
E ecranul pe care elevii îl arată altora și pe care juriul îl vede ca o captură de ecran. Se citește dintr-o privire. Fără lecție, fără verdict („Bravo!”), fără profil (ca la Banking sau la The Maze), fără comparație cu alți jucători.

De sus în jos:
1. **Cifra mare:** „În contul de economii: X lei”, dedesubt „din care Y lei din dobândă”. Pe un rând separat: „În pușculiță: Z lei”.
2. **Graficul anului:** o singură linie, soldul contului de la noiembrie la octombrie, cu un semn în lunile în care s-a întâmplat ceva mare (o operație, vacanța, o țeapă).
3. **Unde au dispărut banii pe tot anul:** cele patru părți, adunate pe 12 luni (cheltuieli fixe · nevoi · neplanificate · neprevăzute reale), plus două rânduri:
   - **Venit în plus** (prima, jobul Ioanei, vânzări)
   - **Banii care au plecat singuri** (leasing, credit, sală, abonamente)
4. **„Ce ți s-a întâmplat ție”:** cel mult 5 rânduri, fapte cu cifrele lui. De exemplu:
   - „În iulie ați fost în vacanță în străinătate: X lei.”
   - „Neprevăzutele te-au costat X lei. Pe ele nu le-ai ales.”
   - „Ai pierdut X lei pe o țeapă.”
   - „Leasingul te-a costat X lei în N luni.”
   - „Ai amânat N lucruri. Ai mai cumpărat M.”
5. **Întrebarea de măsurare**, ca la ecranul lunii.

Socoteala care trebuie să iasă mereu, la leu (e și testul pentru logica.js):
12 × 11.700 + venitul în plus = fixe + nevoi + neplanificate + neprevăzute reale + contul de economii (fără dobândă) + pușculița + banii liberi rămași.
Dobânda se adaugă separat, peste.

## Cei 3 indicatori
Pe ecranul final, în blocul „Cele 3 măsurători ale lunii tale”. Totul e descris în `INDICATORI.md` (ce măsoară, cum se calculează, punctul de pornire din formular, cum măsurăm după o lună).
1. **Estimarea cheltuielilor**: „Cât crezi că ai cheltuit în noiembrie?”, înainte să vezi totalul. Sub 10% diferență = „mică” (cifră inventată pentru joc). Formular: 36 din 73 (49%).
2. **Cumpărat după plan**: ce procent din banii dați în magazin au fost pe produse de pe listă. Formular: 30 din 73 (41%).
3. **Regret**: pentru fiecare cumpărătură în afara listei, „Aș mai cumpăra” / „Nu aș mai cumpăra”. Formular: 23 din 73 (32%).
Răspunsurile stau doar în pagină: fără cookie-uri, nu se trimit nicăieri.

## De făcut de echipă înainte de cod
1. Strângeți prețurile din catalog și de la magazinul de lângă casă (sursă + dată pe fiecare).
2. Strângeți facturile și sumele fixe: curent și gaz pe două sezoane (iarnă și vară), apă și canalizare, gunoi, internet + telefoane, impozitul pe casă și teren, asigurarea casei. Pentru rată: prețul casei, avansul, anii și dobânda, apoi rata din simulatorul unei bănci (sursă + dată pe fiecare).
2b. Verificați dobânda de 2,5% față de un cont real de economii.
2c. Puneți sume pe cărțile din lunile scurte. Începeți cu cele mai grele (operația, aparatul dentar, centrala, acoperișul): câte o sursă și un singur preț, cu dată.
3. Estimați cât ține fiecare produs pentru 4 persoane (coloana „Ține”).
4. Puneți sume pe tentații și pe neprevăzute.
5. „Pus deoparte” nu se mai alege de echipă: îl alege jucătorul la final.
6. Confirmați sau schimbați tot ce e marcat PROPUNERE.
7. Jocul e online, pe GitHub Pages: fiecare îl deschide de acasă. Fonturile, imaginile și datele stau în folderul proiectului.
