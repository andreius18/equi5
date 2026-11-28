# The Breadwinner: planul de verificare

Rulați-l înainte de eveniment și după orice schimbare de cifre. Durează cam 15 minute.
Bifați fiecare rând. Dacă ceva nu iese cum scrie aici, notați pasul și ce ați văzut.

## 1. Testele automate (2 minute)

În PowerShell, din folderul `equi5-site`:

```powershell
cd jocuri\familia\js
node --test
```

- [ ] La final scrie `pass 67` și `fail 0`.

## 2. Pornirea jocului

- [ ] Dublu-click pe `jocuri\familia\index.html`. Jocul se deschide fără internet.
- [ ] Pe ecranul de început, la „Plătite automat”, nu apare nicăieri „sumă lipsă”.
- [ ] Mașina apare cu 800 de lei.

## 3. Rândul pentru decembrie (ce am adăugat acum)

Jucați noiembrie de 4 ori. Jocul scrie sumele ca „285 lei”, fără „de”, ca în tot restul jocului. Restul alegerilor nu contează; doar cele de mai jos.

| Joc | Gaz (săptămâna 1) | Abonamentul vechi (săpt. 3) | Abonamentul Ioanei (săpt. 3) | Pe ecranul final trebuie să scrie |
|---|---|---|---|---|
| A | în rate | îl păstrezi | o păstrezi | „În decembrie ai deja de plătit 285 lei: 200 lei pentru restul facturii la gaz; 59 lei pentru abonamentul vechi, pe care l-ai păstrat; 26 lei pentru abonamentul Ioanei, pe care l-ai păstrat.” |
| B | toată diferența acum | îl anulezi | o anulezi | „În decembrie nu ai nimic de plătit în plus din luna asta.” |
| C | toată diferența acum | îl anulezi | o păstrezi | „În decembrie ai deja de plătit 26 lei: 26 lei pentru abonamentul Ioanei, pe care l-ai păstrat.” |
| D | în rate | îl anulezi | o anulezi | „În decembrie ai deja de plătit 200 lei: 200 lei pentru restul facturii la gaz.” |

- [ ] A
- [ ] B
- [ ] C
- [ ] D

## 4. Jocul întreg, cu cifrele noi

- [ ] **Jucătorul atent:** listă completă, „nu” la tentații, medic de familie, service acum. Termină fără să intre pe minus și îi rămân în jur de 2.000 de lei (la ultima verificare: 1.978). **Nu** ajunge la magazinul din colț nicio dată.
- [ ] **Jucătorul care zice „da” la tot:** îi rămân mult mai puțini bani (în jur de 450 de lei); la pușculiță, butoanele 500 și 1.000 sunt dezactivate.
- [ ] **Lista prea mică:** pune pe listă doar câte un produs din fiecare rezervă. Măcar o dată în lună e trimis la magazinul din colț, cu rânduri ca „Lactate și ouă, 7 zile: 155 lei (la supermarket: 115 lei)” și totalul „Dat la magazinul din colț săptămâna asta”. Rezervele goale apar pe Carmin plin, cu „gol”; cele pe terminate pe Carmin deschis, cu „se termină”. La final îi rămân **mai puțini** bani decât jucătorului atent (în jur de 1.100 de lei).
- [ ] Pe ecranul final nu apare „Unele prețuri și sume sunt încă lipsă”.
- [ ] Jos, pe ecranul final, scrie: „Prețurile produselor sunt o medie a prețurilor din mai multe supermarketuri și magazine.”

## 4b. Indicatorul „X din 28 de zile”

- [ ] Pe Listă, sub „Ce trebuie să aibă familia în casă”, scrie regula: „Familia folosește în fiecare săptămână din fiecare categorie. Trebuie să ai în casă pentru 4 săptămâni, adică 28 de zile.”
- [ ] Cu lista goală, fiecare categorie arată „0 din 28 de zile · mai trebuie 28 de zile”.
- [ ] Pe măsură ce adaugi, bara se umple, iar la 28 de zile scrie „ajunge”.
- [ ] În coș, „Cât ajunge ce ai în coș” arată același lucru, din ce ai în coș.
- [ ] Dacă iei mult prea mult dintr-o categorie (de exemplu 3 detergenți 2+1), apare nota „ai pentru … zile. Ce rămâne după noiembrie a costat tot acum.”
- [ ] La drumul scurt din săptămâna 2, indicatorul arată Cămara plus coșul, „din 14 zile”.
- [ ] Nicăieri pe ecran nu apare „colț” singur, doar „magazinul din colț”.

## 4c. Pușculița aleasă la final

- [ ] Antetul arată „Pușculiță 0 lei” toată luna (nu se mai mută nimic automat).
- [ ] Pe ecranul final, „Cât pui deoparte în pușculiță?” arată cât ți-a rămas. Scrie 2000: dacă ți-a rămas mai puțin, apare „Ți-au rămas doar X lei…” și nu se mută nimic.
- [ ] „Tot” mută exact cât ți-a rămas, iar apoi scrie „Ai pus X lei deoparte.”
- [ ] Cu „0 lei”: „Ai pus 0 lei deoparte.”

## 4e. Cele 3 măsurători (ecranul final)

- [ ] Înainte de răspuns, bonul lunii nu se vede. „Cât crezi că ai cheltuit în noiembrie? (în lei)”: cu -5 sau gol apare un mesaj.
- [ ] După răspuns: „Ai crezut X lei. Ai cheltuit Y lei. Diferența e Z%, deci e mică/mare.” și apare bonul.
- [ ] „Din T lei dați în magazin, P% au fost pe produse de pe listă.”
- [ ] Fiecare produs din afara listei are „Aș mai cumpăra” / „Nu aș mai cumpăra”; după toate: „Din N cumpărături în afara listei, ai fi regretat M.”
- [ ] Cu nimic în afara listei (scoate și jucăria pusă de Matei): „N-ai cumpărat nimic în afara listei.”

## 4d. Timerul magazinului (3 minute)

- [ ] La intrarea în magazin scrie „Magazinul se închide în 3:00”. Pe Listă nu merge.
- [ ] La 30 de secunde: „Mai ai 30 de secunde”, ceasul devine Carmin plin. Fără sunet sau clipiri.
- [ ] La 0: ajungi la casă cu „S-a închis magazinul. Mergi la casă cu ce ai în coș.” Poți scoate produse, nu poți adăuga; „Înapoi la rafturi” nu merge.
- [ ] Dacă mergi singur la casă și apoi înapoi la raft, ceasul a stat pe loc cât ai fost la casă.
- [ ] La drumul scurt din timpul lunii, ceasul pornește iar de la 3:00.
- [ ] Cu „Joc fără timer” apăsat pe Listă, în magazin nu apare niciun ceas.

## 5. Cărțile noi de Black Friday (săptămâna 4)

- [ ] Friteuza cu aer cald, 400 de lei.
- [ ] Cutia-surpriză, 99 de lei.
- [ ] Parfumul Ioanei, 180 de lei, cu butonul „I-l iei”.
- [ ] Ghetele lui Matei, 150 de lei.
- [ ] Fiecare se poate amâna o săptămână.

## 6. Ecrane și tastatură

- [ ] Pe laptop (cam 1440 × 900): rândul pentru decembrie încape, nimic nu iese din pagină.
- [ ] Pe telefon (cam 390 × 844, sau telefonul cuiva prin codul QR): rândul pentru decembrie se citește fără zoom.
- [ ] Doar cu tastatura (Tab, Enter): se poate juca o lună întreagă, iar butonul pe care ești se vede.

## Dacă ceva nu merge

Spuneți-i lui Claude Code: numărul pasului, ce trebuia să scrie și ce scrie de fapt (o poză de ecran ajută).
