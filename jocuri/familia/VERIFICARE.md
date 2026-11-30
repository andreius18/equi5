# The Breadwinner: planul de verificare

Rulați-l înainte să publicați și după orice schimbare de cifre. Durează cam 15 minute.
Bifați fiecare rând. Dacă ceva nu iese cum scrie aici, notați pasul și ce ați văzut.

## 1. Testele automate (2 minute)

În PowerShell, din folderul `equi5-site`:

```powershell
cd jocuri\familia\js
node --test
```

- [ ] La final scrie `pass 67` și `fail 0`.

## 2. Pornirea jocului

- [ ] Deschideți jocul din site (sau dublu-click pe `jocuri\familia\index.html`). Pornește fără erori.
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

Cei 3 jucători de mai jos sunt jucați la fel și de testul „cei 3 jucători pe datele reale” din `js/logica.test.js`. Cifrele sunt cele de pe ecran pe 30.11.2026 (prețurile din `SURSE-PRETURI.md`, adaosul magazinului de lângă casă 20%, pentru joc, nu o măsurare). Dacă schimbați prețurile, rejucați-i și actualizați cifrele aici și în test.

**Ce fac toți trei:** apasă „Joc fără timer”. În fiecare săptămână, la „Câți pui în cont?” apasă „Nimic” (sau „Mai departe”, dacă nu au bani). Nu fac drumul scurt la magazin. La final apasă „Tot” la pușculiță. Pușculița = „Ți-au rămas X lei”.

**Lista normală** (consumul pe săptămână × 4, în bucăți întregi, din `DE-COMPLETAT-CANTITATI.md`; ține cel puțin 28 de zile în fiecare categorie): lapte 20, iaurt 8, telemea 3, cașcaval 4, unt 4, ouă 6, pâine albă 36, pâine integrală 12, cornuri 8, piept de pui 5, pulpe de pui 5, carne tocată 8, cârnați 4, pește 2, cartofi 6, ceapă 6, morcovi 4, roșii 10, castraveți 8, mere 6, banane 5, portocale 4, ulei 4, făină 2, zahăr 3, orez 2, paste 8, mălai 2, fasole 4, cafea 2, apă 4, detergent rufe 1, detergent vase 2, soluție pardoseală 1, saci menajeri 2, hârtie de bucătărie 2, hârtie igienică 3, pastă de dinți 2, săpun 1, șampon 1, gel de duș 2, caiete 1, pixuri 1, caiete de matematică 1, bloc de desen 1, lipici 1. La Școală nu intră creioanele colorate, radiera și textmarkerele: se termină o dată la câteva luni, iar cu ele lista ar avea 50 de zile la Școală și ar apărea nota „ai pentru … zile”. Fără oferte 2+1. Totul de pe listă intră în coș.

**Alegerile „atent”:** Ioana la mall: Nu · regularizarea la gaz: tot acum · excursia: Nu · invitația: cadoul pe listă · căștile: Nu · Matei răcit: medicul de familie · mașina: service acum · abonamentul vechi: îl anulezi · proba Ioanei: o anulezi · toate cele 4 cărți de Black Friday: Nu.

- [ ] **Jucătorul atent:** lista normală, alegerile „atent”. Scoate din coș ce a pus Matei („Scoate-l din coș”). **Pușculița: 2.185 de lei** (nevoi 2.695, neplanificate 106, neprevăzute 960). **Nu** ajunge la magazinul de lângă casă nicio dată.
- [ ] **Lista prea mică:** pe listă (și în coș) câte un singur produs din fiecare categorie: lapte, pâine albă, piept de pui, cartofi, ulei, detergent rufe, hârtie igienică, caiete. Scoate ce a pus Matei. Alegerile „atent”. În fiecare săptămână e trimis la magazinul de lângă casă, cu rânduri ca „Lactate și ouă, 7 zile: 198 de lei (la supermarket: 165 de lei)” și totalul „Dat la magazinul de lângă casă săptămâna asta”. Rezervele goale apar pe Carmin plin, cu „gol”; cele pe terminate pe Carmin deschis, cu „se termină”. **Pușculița: 1.726 de lei** (nevoi 3.154, din care 2.994 la magazinul de lângă casă), mai puțin decât jucătorul atent.
- [ ] **Jucătorul care zice „da” la tot:** lista normală, plus în magazin sucul 2+1 și biscuiții 2+1, plus la casă batonul, guma și oul cu jucărie. Lasă în coș ce a pus Matei („Lasă-l”). Alegeri: Ioana la mall: Da · gaz: tot acum · excursia: acum · invitația: cumperi cadoul acum · căștile: Da · Matei răcit: clinica privată · mașina: service acum · abonamentul vechi: îl păstrezi · proba Ioanei: o păstrezi · toate cele 4 cărți de Black Friday: Da. **Pușculița: 381 de lei** (nevoi 2.754, neplanificate 1.601, neprevăzute 1.210). La pușculiță, butoanele 500 și 1.000 sunt dezactivate.
- [ ] Pe ecranul final nu apare „Unele prețuri și sume sunt încă lipsă”.
- [ ] Jos, pe ecranul final, scrie: „Prețurile sunt orientative, luate din magazine online din România, în noiembrie 2026.”

## 4b. Indicatorul „X din 28 de zile”

- [ ] Pe Listă, sub „Ce trebuie să aibă familia în casă”, scrie regula: „Familia folosește în fiecare săptămână din fiecare categorie. Trebuie să ai în casă pentru 4 săptămâni, adică 28 de zile.”
- [ ] Cu lista goală, fiecare categorie arată „0 din 28 de zile · mai trebuie 28 de zile”.
- [ ] Pe măsură ce adaugi, bara se umple, iar la 28 de zile scrie „ajunge”.
- [ ] În coș, „Cât ajunge ce ai în coș” arată același lucru, din ce ai în coș.
- [ ] Dacă iei mult prea mult dintr-o categorie (de exemplu 3 detergenți 2+1), apare nota „ai pentru … zile. Ce rămâne după noiembrie a costat tot acum.”
- [ ] La drumul scurt din săptămâna 2, indicatorul arată Cămara plus coșul, „din 14 zile”.
- [ ] Nicăieri pe ecran nu apare „colț” (în orice formă: colț, colțul, Colț…). Se spune „magazinul de lângă casă”. Verificat automat de testul „textul vizibil nu conține «colț»” din `js/logica.test.js`; la simulările pe ecran se caută și în textul paginii, la fiecare pas.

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
- [ ] Pe telefon (cam 390 × 844, sau pe telefonul cuiva, cu adresa site-ului): rândul pentru decembrie se citește fără zoom.
- [ ] Pe telefon, pe Listă: apăsați „+” repede de 15 ori la același produs. Ecranul nu se mărește, iar bara de jos și rândul nu se mișcă. Pe iPhone e important de încercat pe telefonul real: emularea din Playwright nu face zoom la dublu-tap.
- [ ] Pe Listă, derulați până jos și apăsați „+” la un produs: în bara de jos, „Ajung: X din 8 categorii” se schimbă și clipește scurt, iar segmentul categoriei crește. Sus, rândul categoriei clipește și el. Cu „Reduce motion” pornit în telefon nu clipește nimic, dar cifrele se schimbă.
- [ ] Pe telefon, apăsați pe cifra dintre − și +: apare tastatura cu cifre, iar ce scrieți înlocuiește cifra. Litere nu se pot scrie. Cu Enter sau când ieșiți din câmp, cantitatea se aplică și zilele din categorie se schimbă. Câmp gol = 0.
- [ ] Scrieți mai mult decât e în magazin (de exemplu 999): cifra se oprește la stoc, sub rând apare „Sunt doar N în magazin.”, iar „+” nu mai merge. Cu „−” mesajul dispare. La fel pe raftul din magazin.
- [ ] Pe telefon îngust (360 px): bara de jos are aceeași înălțime cu lista goală și cu lista plină; „Intră în magazin” stă lângă text, nu sub el.
- [ ] Doar cu tastatura (Tab, Enter): se poate juca o lună întreagă, iar butonul pe care ești se vede.

## Dacă ceva nu merge

Spuneți-i lui Claude Code: numărul pasului, ce trebuia să scrie și ce scrie de fapt (o poză de ecran ajută).
