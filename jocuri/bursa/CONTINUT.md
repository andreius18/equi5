# Banking: conținutul jocului (versiunea 2)

Fișierul ăsta e al echipei. Firmele, știrile și scenariul vin de aici. Schimbați aici, apoi îi cereți lui Claude Code să actualizeze `date.js`.

Ce s-a schimbat față de versiunea 1 și de ce:
- Am testat-o cu 7 oameni și n-a fost intuitivă. Varianta nouă e **pe ture**: o lună = o tură. Nu mai alergi după prețuri, nu mai e niciun cronometru.
- Nu mai vorbim de „acțiuni” și de „preț pe acțiune”. Jucătorul vede doar **lei**: „ai pus 200 de lei, acum valorează 230”.
- Am scos clickerul („Muncește în weekend”) și Fondul E5. Ele făceau jocul să semene cu Cookie Clicker și încărcau ecranul.
- Firmele au nume noi.

Reguli:
- Firmele, oamenii și știrile sunt inventate. Nu folosim nume de firme, branduri sau influenceri reali.
- Nu explicăm nimic sub formă de lecție. Elevul învață din ce i se întâmplă și din cifrele lui de la final.
- Cifrele despre elevi vin doar din formularul nostru (69 de răspunsuri valide).

## De ce jocul ăsta
- 18 din 69 de colegi vor să învețe despre investiții și riscurile lor. 20 din 69 au scris singuri că vor să știe „cum să investesc” sau „cum funcționează bursa”.
- 22 din 69 au cumpărat ceva văzut pe TikTok sau Instagram și au regretat. ȘOC există în joc pentru ei.

## Firmele (5)

Fiecare are o iconiță simplă desenată în cod (nu emoji) și o propoziție.

| Nume | Iconiță | Propoziția | Cum se poartă |
|---|---|---|---|
| **Zmeu Games** | un zmeu (de hârtie) | Face jocuri video. Unele ies hit, altele nu. | Sare mult în sus și în jos. Pe termen lung crește. |
| **Floarea-Soarelui** | o floarea-soarelui | Panouri solare. Curent din soare, când e soare. | Crește încet. Reacționează la reguli noi și la vreme. |
| **Melcul Expres** | un melc cu un colet | Livrează colete. Mai repede decât sugerează numele. | Stabilă. Crește odată cu cumpărăturile online. |
| **Covrigul de Aur** | un covrig | Covrigării în tot orașul. | „Plictisitoare”. Crește puțin, dar aproape mereu. |
| **ȘOC** | o doză cu un fulger | Energizantul de care vorbește toată lumea. Deocamdată. | Explodează o dată, apoi se prăbușește. Pe termen lung pierde. |

Influencerul inventat din joc: **@tavi.trending**.

Dacă nu vă plac numele, aici sunt alternative:
- Zmeu Games → Vârtej Studio, Ciocârlia Games
- Floarea-Soarelui → Raza Verde, SoareBun
- Melcul Expres → Barza Curier, Poșta Rapidă
- Covrigul de Aur → Gogoașa Fericită, Plăcinta lui Tanti Fănica
- ȘOC → ZBANG, Fulger

## Banii jucătorului
- Pornește cu **1.000 de lei**.
- **Bani de buzunar:** +100 de lei la începutul fiecărei luni (87% dintre colegi primesc bani de la părinți).
- **Fiecare mutare costă 2 lei** (pui bani într-o firmă sau îi scoți). Asta e tot ce trebuie să știe despre comisioane: dacă muți banii întruna, pierzi.
- Banii pe care nu-i pui nicăieri stau în **„Bani liberi”** și nu cresc.

## Cum decurge o lună
1. **Știrea lunii.** Apare o carte cu știrea (sau „Lună liniștită. Nicio știre.”). BREAKING ocupă tot ecranul și se închide cu „Am înțeles”.
2. **Tu decizi.** Atingi o firmă și alegi cât pui sau cât scoți. Poți să nu faci nimic.
3. **Mai departe.** Apeși „Luna următoare”. Prețurile se mișcă, iar pe fiecare firmă vezi cât valorează acum banii tăi și cât s-a schimbat.

Jocul are **12 luni**. Într-o partidă normală durează 3-4 minute.

## Știrile

Trei niveluri:
- **Știre:** mișcă puțin firma.
- **FLASH:** mișcă mai tare și schimbă direcția firmei pentru câteva luni.
- **BREAKING:** pe tot ecranul. Mișcă foarte tare și schimbă direcția pentru câteva luni. Poate lovi toată piața.

**Zvonurile** mișcă prețul ca o știre adevărată. Luna următoare vine **dezmințirea** și prețul revine. Știrile **neutre** nu mișcă nimic.

Semne: ↑ crește, ↓ scade, = nu mișcă.

### Zmeu Games
- Știre ↑ Zmeu Games angajează 20 de programatori pentru jocul nou.
- Știre ↓ Jocul nou de la Zmeu Games e amânat cu trei luni.
- FLASH ↑ Trailerul noului joc Zmeu are un milion de vizualizări într-o zi.
- FLASH ↓ Lansare cu probleme: jucătorii se plâng de buguri.
- BREAKING ↑ Zmeu Games semnează cu o platformă mare. Jocul ajunge în 40 de țări.
- Zvon FLASH ↑ Zvon: o firmă uriașă ar vrea să cumpere Zmeu Games.
  - Dezmințire ↓ Zmeu Games: „Nu suntem de vânzare.” Zvonul era fals.

### Floarea-Soarelui
- Știre ↑ Floarea-Soarelui pune panouri pe acoperișurile a 30 de școli.
- Știre ↓ O toamnă înnorată. Panourile produc mai puțin.
- FLASH ↑ Statul dă bani pentru panouri solare pe case. Comenzi pentru un an întreg.
- FLASH ↓ O furtună a stricat un parc solar al firmei.
- BREAKING ↑ Floarea-Soarelui câștigă cel mai mare contract din istoria ei.

### Melcul Expres
- Știre ↑ Melcul Expres deschide 50 de lockere noi.
- Știre ↓ Coletele întârzie din cauza zăpezii.
- FLASH ↑ Black Friday: Melcul Expres livrează de două ori mai multe colete.
- FLASH ↓ Un concurent nou promite livrare în aceeași zi, la jumătate de preț.
- BREAKING ↓ Atac informatic: site-ul Melcul Expres e căzut de două zile.

### Covrigul de Aur
- Știre ↑ Covrigul de Aur deschide în încă trei orașe.
- Știre ↓ S-a scumpit făina. Covrigii costă cu 50 de bani mai mult.
- Știre ↑ Covrigii cu brânză sunt cei mai căutați în pauza mare.
- FLASH ↓ Inspectorii au închis o covrigărie pentru o zi. Restul merg normal.

### ȘOC
- FLASH ↑ @tavi.trending a postat cu ȘOC: „Băutura anului.”
- BREAKING ↑ ȘOC e viral. Toată lumea vrea doza neon.
- Știre ↑ ȘOC scoate o aromă nouă, ediție limitată.
- Zvon Știre ↑ Zvon: ȘOC ar intra în toate benzinăriile din țară.
  - Dezmințire ↓ Nicio înțelegere cu benzinăriile. Zvonul era fals.
- Știre ↓ Pe net se scrie tot mai des că ȘOC „nu mai e la modă”.
- FLASH ↓ @tavi.trending recunoaște că a fost plătit pentru reclamă și n-a spus.
- BREAKING ↓ ȘOC, retras din magazine după un control.

### Toată piața
- Știre ↑ Oamenii cumpără mai mult de sărbători. Toată piața e pe plus.
- FLASH ↓ Băncile scumpesc creditele. Toată piața scade puțin.
- BREAKING ↓ Criză: piețele din toată lumea scad. Toate firmele pierd.
- FLASH ↑ Semne bune: criza trece, piața își revine.

### Neutre
- Știre = Un analist zice că Zmeu Games va crește. Altul zice că va scădea.
- Știre = Covrigul de Aur și-a schimbat logo-ul.
- Știre = Șeful Melcul Expres a fost invitat la un podcast.

## Scenariul de prezentare (`?prezentare`, același la fiecare joc)

| Luna | Știrea |
|---|---|
| 1 | Știre ↑ Covrigul de Aur deschide în încă trei orașe |
| 2 | FLASH ↑ @tavi.trending postează cu ȘOC |
| 3 | **BREAKING ↑ ȘOC e viral** |
| 4 | Zvon FLASH ↑ o firmă uriașă ar vrea să cumpere Zmeu Games |
| 5 | Dezmințire Zmeu ↓ · Știre ↓ ȘOC „nu mai e la modă” |
| 6 | **BREAKING ↓ Criză: toate firmele pierd** |
| 7 | FLASH ↓ @tavi.trending a fost plătit și n-a spus |
| 8 | FLASH ↑ Semne bune: criza trece · Știre ↑ Black Friday la Melcul Expres |
| 9 | **BREAKING ↓ ȘOC retras din magazine** |
| 10 | FLASH ↑ Statul dă bani pentru panouri solare |
| 11 | **BREAKING ↑ Zmeu Games ajunge în 40 de țări** |
| 12 | Știre = Covrigul de Aur și-a schimbat logo-ul · Final |

Ce trebuie să se întâmple în scenariu:
- Cine împarte banii egal în toate 5 firmele în luna 1, pune banii de buzunar la fel în fiecare lună și nu mai mută nimic termină **clar pe plus**.
- ȘOC urcă mult până în luna 3-4 și termină **mult sub prețul de start**.
- Cine scoate tot în luna 6 (criza) și nu mai pune înapoi termină **mai prost** decât cine a stat liniștit.
- Cine pune bani în Zmeu Games după zvonul din luna 4 pierde în luna 5.

## Ecranul de final

Comparația mare, în lei:
- **Tu**
- **Dacă împărțeai egal în toate 5 și nu mai atingeai nimic**
- **Dacă țineai banii în pușculiță**

Un grafic simplu: linia ta și linia „împărțit egal”, pe 12 luni, cu lunile BREAKING marcate și cu mutările tale.

**Ce s-a întâmplat la tine** (maximum 3, cu cifrele tale, fără lecție):
- Ai scos banii după criză: dacă îi lăsai, acum aveai X lei în plus.
- ȘOC: cât ai câștigat sau pierdut pe el. Dacă ai ieșit aproape de vârf: „Ai ieșit la timp. Cine a rămas până la final a pierdut X%.”
- Zvonul: ai pus bani după zvon și ai pierdut când a venit dezmințirea.
- Mutări: ai făcut N mutări și ai dat X lei pe ele.
- Totul într-un singur loc: peste 60% din bani au stat într-o singură firmă.
- Bani care au stat: mare parte din bani au rămas „liberi” tot jocul.

**Stilul tău** (unul singur): Calmul · Vânătorul de trend · Grăbitul · Prudentul · Echilibratul.

**Întrebarea de măsurare** (la început și la final, numărate separat, anonim):
„Dacă ai avea 1.000 de lei reali, ce ai face cu ei?”
- I-aș cheltui.
- I-aș pune deoparte.
- I-aș pune în ceva care e în trend.
- I-aș împărți în mai multe locuri și i-aș lăsa să stea.

Jos pe pagină: „Firmele și știrile sunt inventate. Jocul nu e sfat financiar. Ca să investești cu bani reali înainte de 18 ani ai nevoie de părinți.”
