# The Breadwinner: idei noi (redesign 2)

Jocul are deja mult: lista, magazinul cu tentații, „Amână o săptămână”, cărțile pe săptămâni, contul, pușculița și cele 3 măsurători de pe final. Lipsește un singur lucru: **un motiv pentru care pui bani deoparte**. Banii economisiți rămân doar o cifră, iar cumpărăturile din impuls nu au nicio urmare după noiembrie. Ideile de mai jos vin de aici.

Toate sumele de mai jos sunt inventate pentru joc. Nu apar statistici noi; cifrele din formular rămân cele din `INDICATORI.md`.

## 1. Scopul familiei ✅ ales
La final alegi pentru ce strâng bani părinții: o vacanță la mare pentru toți 4, un laptop pentru cel mare, o bicicletă pentru cel mic sau un fond pentru urgențe. Jocul îți spune în câte luni ajungeți, dacă fiecare lună ar fi ca asta.
- **Ce învață jucătorul:** banii puși deoparte într-o lună capătă un sens, adică „mai sunt 4 luni până la mare”. Un scop clar e chiar obstacolul pe care 17 din 73 de elevi l-au numit în formular.
- **De ce:** se leagă de ce a făcut jucătorul (contul și pușculița lui) și nu schimbă nimic din luna jucată. Risc mic de bug: e doar un calcul pe starea de la final.

## 2. Impulsul, pus pe un an ✅ ales (împreună cu 1)
Lângă scop apar două cifre: cât ai dat luna asta pe lucruri din afara listei, cât ar face asta într-un an, și în câte luni ați ajunge la scop **fără** cumpărăturile pe care tu ai spus că le-ai regreta (măsurătoarea 3).
- **Ce învață jucătorul:** o cumpărătură mică din impuls nu pare mare, dar repetată 12 luni mută scopul cu luni întregi. Regretul devine concret: „fără ele, ajungeam la mare cu o lună mai devreme”.
- **De ce:** folosește răspunsurile pe care jucătorul le dă oricum la „Ce ai fi regretat”, deci nu adaugă un ecran nou. Răspunsul lui schimbă imediat cifra, așa că vede legătura.

## 3. Cererea copilului (respinsă)
O carte nouă: cel mare cere bani pentru o excursie cu clasa. Poți da tot, jumătate sau nimic.
- **Ce ar învăța:** să împarți bani între nevoile altora și ale tale.
- **De ce nu:** cărțile pe săptămâni sunt deja reglate ca luna să se termine cu ~2.000 de lei (vezi `date.js`). O carte în plus strică reglajul, iar cărțile cu variante există deja.

## 4. Rotunjirea în cont (respinsă)
La fiecare plată din magazin, restul până la 10 lei se mută automat în cont.
- **Ce ar învăța:** economii mici și automate.
- **De ce nu:** schimbă felul în care se plătește coșul, deci și testele de bani. Mesajul e mai slab decât un scop ales de tine.

## 5. Dobânda pe cont, pe un an (respinsă)
Contul de economii primește o dobândă mică, pe care o vezi proiectată pe 12 luni.
- **Ce ar învăța:** banii din cont cresc puțin, cei din pușculiță deloc.
- **De ce nu:** ar fi o a doua lecție despre investiții, pe care Banking o face mult mai bine. Am păstra Familia despre cheltuieli și impuls.

## 6. Jurnalul lunii pe zile (respinsă)
O linie a timpului pe 30 de zile, cu fiecare cheltuială.
- **Ce ar învăța:** când pleacă banii.
- **De ce nu:** „Ce s-a întâmplat la tine” arată deja asta pe scurt. Pe telefon ar fi foarte lung.

## Cum e construit
- `js/scop-familie.js`: logica, fără DOM, cu teste în `js/scop-familie.test.js`. Toate sumele trec prin `Familia` (bani întregi, în bani = lei × 100), ca restul jocului.
- În `luna.js` se desenează blocul „Pentru ce strângeți?”. Se redesenează când alegi pușculița sau răspunzi la regret.
- Prețurile scopurilor sunt inventate pentru joc (rotunde, ca să fie ușor de citit).
