# The Breadwinner: planul de verificare

Rulați-l înainte de eveniment și după orice schimbare de cifre. Durează cam 15 minute.
Bifați fiecare rând. Dacă ceva nu iese cum scrie aici, notați pasul și ce ați văzut.

## 1. Testele automate (2 minute)

În PowerShell, din folderul `equi5-site`:

```powershell
cd jocuri\familia\js
node --test
```

- [ ] La final scrie `pass 55` și `fail 0`.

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

- [ ] **Jucătorul atent:** listă completă, „nu” la tentații, medic de familie, service acum. Termină fără să intre pe minus și îi rămân bani în pușculiță (în jur de 2.000 de lei din 2.500; la ultima verificare: 1.978). **Nu** ajunge la magazinul din colț nicio dată.
- [ ] **Jucătorul care zice „da” la tot:** termină cu 0 lei liberi și pușculița mult mai mică (în jur de 450 de lei).
- [ ] **Lista prea mică:** pune pe listă doar câte un produs din fiecare rezervă. Măcar o dată în lună e trimis la magazinul din colț, cu rânduri ca „Lactate și ouă, 7 zile: 155 lei (la supermarket: 115 lei)” și totalul „Dat la magazinul din colț săptămâna asta”. Rezervele goale apar pe Carmin plin, cu „gol”; cele pe terminate pe Carmin deschis, cu „se termină”. La final are în pușculiță **mai puțin** decât jucătorul atent (în jur de 1.100 de lei).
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
