# Bursa: promptul pentru Claude Code

Același sistem ca la Labirint: mai multe cereri, una după alta, fiecare cu un singur skill. Firmele, știrile și scenariul sunt în `jocuri/bursa/CONTINUT.md`. Citiți-l înainte.

Față de Labirint e un pas în plus: **Cererea 2 folosește `/tdd`**. Piața e matematică (prețuri, comisioane, profit), iar un inginer adevărat o testează înainte să o înfrumusețeze. Tot acolo jucăm automat 1.000 de partide, ca să fim siguri că jocul nu recompensează pariul.

## Înainte de prima cerere
1. În PowerShell: `cd $HOME\claude`, apoi `claude`.
2. Salvați Labirintul, care e gata:
   ```
   În equi5-site fă un commit cu tot ce e acum, mesaj: „Labirintul: jocul complet”.
   ```
3. Shift+Tab până la „plan mode”, înainte de fiecare cerere.

---

## Cererea 1: structura și jocul care merge (skill: impeccable)

```
/impeccable shape jocul Bursa din equi5-site/jocuri/bursa, după equi5-site/PROMPT-bursa.md și jocuri/bursa/CONTINUT.md
```
Apoi lipiți:
```
Citește equi5-site/CLAUDE.md, equi5-site/PROMPT-bursa.md (secțiunea „Specificația jocului”) și equi5-site/jocuri/bursa/CONTINUT.md. Uită-te și la jocuri/labirintul ca să păstrezi același stil și aceleași obiceiuri (structura fișierelor, ?echipa, ?stand, card.js). Execută Cererea 1: construiește jocul Bursa complet, în equi5-site/jocuri/bursa/, cu skill-ul impeccable, aplicând brieful confirmat. Firmele, știrile și scenariul le iei exact din CONTINUT.md. Pune toată matematica pieței în piata.js, separat de desen, ca s-o putem testa. La final explică-ne pe scurt ce face fiecare fișier și unde schimbăm știrile.
```
Jucați o partidă în modul prezentare (`?prezentare`) și una liberă, apoi: „fă un commit”.

## Cererea 2: testele și echilibrul (skill: /tdd)
```
/tdd pentru equi5-site/jocuri/bursa/piata.js
```
Apoi:
```
Scrie teste pentru piata.js, în equi5-site/jocuri/bursa/teste/, rulate cu „node --test” (fără npm, fără pachete). Testează:
1. Cumpărarea și vânzarea: comisionul de 1% (minimum 1 leu), nu poți cumpăra cu bani pe care nu-i ai, nu poți vinde ce nu ai, banii nu devin niciodată negativi.
2. Banii de buzunar (+100/lună) și limita de 100 de lei/lună la „Muncește în weekend”.
3. Fondul E5 e media celor 5 firme.
4. Zvonul urmat de dezmințire readuce prețul aproape de unde era.
5. Modul prezentare dă exact același rezultat la fiecare rulare.
6. Echilibrul, cu 4 roboți care joacă singuri:
   - Răbdătorul: pune tot în Fondul E5 în luna 1 și banii de buzunar în fiecare lună, nu vinde nimic.
   - Panicatul: la fel, dar vinde tot după o scădere de peste 10% și cumpără la loc abia după 3 luni.
   - Vânătorul: mută lunar tot în firma care a crescut cel mai mult luna trecută.
   - Pariorul: pune tot în ZVÂC.
   Pe 1.000 de seed-uri aleatoare, ținte: Răbdătorul termină pe plus în cel puțin 85% din jocuri (dar nu în 100%), bate Panicatul în cel puțin 75%, bate Vânătorul în cel puțin 70%, iar Pariorul termină sub suma investită în cel puțin 70%. În modul prezentare verifică punctele din „Ce trebuie să se întâmple în scenariu” din CONTINUT.md.
Dacă o țintă nu iese, ajustează parametrii pieței (nu textele) până iese, și arată-mi un tabel cu procentele înainte și după.
```
Apoi: „fă un commit”.

## Cererea 3: aspectul (skill: design-taste-frontend)
```
Folosește doar skill-ul design-taste-frontend, cu variație mică-medie, mișcare discretă și densitate medie (e un ecran de bursă, are mai multe cifre). Lucrează în equi5-site/jocuri/bursa.

Rafinează aspectul ca să arate la nivelul paginii principale și al Labirintului: rândurile firmelor, graficele mici, banda de știri, bannerul BREAKING, ecranul de final cu graficul mare. Cifrele în Atkinson cu tabular-nums. Păstrează culorile din CLAUDE.md (Bursa e albastrul de 100 de lei) și ideea de gravură. Fără roșu-verde de aplicație de trading, fără fundal negru, fără neon. Pe proiector (1920x1080) totul se citește din fundul sălii. Spune-mi în 5-6 rânduri ce ai schimbat și de ce.
```
Apoi: „fă un commit”.

## Cererea 4: mișcarea (skill: emil-design-eng)
```
Folosește doar skill-ul emil-design-eng. Lucrează în equi5-site/jocuri/bursa.

Șlefuiește: intrarea bannerului BREAKING (trebuie să sperie puțin, fără să fie strident), pauza de 2-3 secunde, pulsul scurt al prețului când se schimbă, banda de știri care curge, apăsarea pe Cumpără / Vinde (feedback clar că s-a întâmplat), umplerea butonului „Muncește în weekend”, trecerea la ecranul de final și desenarea graficului mare. Totul respectă prefers-reduced-motion: atunci bannerul apare fără mișcare, iar graficul apare direct.
```
Apoi: „fă un commit”.

## Cererea 5: testarea în browser (Playwright)
```
Testează jocul Bursa din equi5-site cu Playwright, la 1920x1080 (proiector), 1440x900 și 390x844.
1. Joacă o partidă întreagă în ?prezentare, pe viteză mare: cumpără Fondul E5 în luna 1, cumpără ZVÂC în luna 4, vinde tot în luna 8. Verifică că ecranul de final arată vânzarea în panică și ZVÂC cu cifre corecte. Fă capturi la start, la un BREAKING, în luna 12 și la final.
2. Joacă pe telefon cu tap: cumpără, vinde, muncește, pauză.
3. Verifică: tastatura merge peste tot, nu există scroll orizontal pe telefon, ?echipa arată răspunsurile de la început și de la final, cu reduce motion jocul merge, nu sunt erori în consolă, rulează și node --test din teste/.
Corectează ce nu merge, apoi spune-mi ce ai găsit.
```
Apoi: „fă un commit”.

## Cererea 6: textele (copy-editing, apoi humanizer)
```
Folosește skill-ul copy-editing, apoi humanizer, pe textele din interfața Bursei care NU sunt în CONTINUT.md (butoane, etichete, ghidul de la început, mesaje, ecranul ?echipa). Păstrează vocea unor elevi de clasa a X-a. Fără ton de lecție. Nu schimba cifrele. Arată-mi doar propunerile, nu modifica nimic până nu zic eu.
```

---

## Specificația jocului

### Ce rezolvă
Mulți colegi vor să învețe despre investiții (18 din 69 la întrebarea cu variante, 20 din 69 au scris-o singuri). Nu le ținem o lecție. Le dăm o piață care se mișcă, știri care îi sperie sau îi entuziasmează, și la final le arătăm ce au făcut, cu cifrele lor. Ideea care trebuie să rămână: **cine a stat liniștit, a împărțit banii și a ignorat hype-ul a ieșit mai bine decât cine a alergat după știri**. Nu o scriem nicăieri ca regulă. Jucătorul o vede în propriile cifre.

### Modelul pieței (după ideea minijocului de bursă din Cookie Clicker; nu copia cod, texte sau grafică de acolo)
- Fiecare firmă are o **valoare de bază** care crește încet, în ritmul ei pe termen lung (vezi tabelul din CONTINUT.md), și un **preț** care oscilează în jurul ei.
- Prețul are o **stare** care se schimbă din când în când: stabil, urcă încet, coboară încet, urcă repede, coboară repede, haotic. Fiecare stare are zgomotul ei. Prețul tinde mereu să se întoarcă spre valoarea de bază (așa scăderile mari, fără motiv real, își revin în timp).
- **Știrile** schimbă prețul imediat, starea pentru o perioadă și, uneori, valoarea de bază:
  - Știre: salt mic de prețul, fără schimbarea valorii de bază.
  - FLASH: salt mediu, stare nouă pentru 1-2 luni.
  - BREAKING: salt mare, stare nouă pentru 2-4 luni. Știrile BREAKING adevărate pot muta și valoarea de bază. Criza lovește toate firmele odată și își revine în câteva luni.
  - Zvon: se mișcă precum o știre adevărată, dar nu schimbă valoarea de bază. Dezmințirea vine după 3-6 săptămâni și readuce prețul.
  - Neutră: nu mișcă nimic.
- **ZVÂC** are o poveste fixă: hype, vârf, declin, prăbușire. În modul liber momentele vin la întâmplare, dar ordinea e mereu aceeași. Pe termen lung pierde mereu.
- **Fondul E5** e media celor 5 firme, cu greutăți egale.
- Valorile exacte (cât de mare e saltul unei știri, cât durează o stare) le alegi tu, iar Cererea 2 le ajustează până ies țintele de echilibru.
- Totul din piață e în `piata.js`: funcții fără DOM, cu un generator aleator cu seed. Fișierul e un script clasic (fără `type="module"`, ca jocul să meargă și deschis cu dublu click) și se poate folosi și din Node (`if (typeof module !== "undefined") module.exports = …`).

### Timpul
- 24 de luni. La viteza normală, o lună durează aproximativ 8 secunde, deci un joc ține cam 3-4 minute. Prețul se actualizează de mai multe ori pe lună, ca graficul să curgă.
- Butoane: Pauză, Viteză ×1 / ×2. La BREAKING jocul stă singur 2-3 secunde, dar jucătorul poate cumpăra și vinde în timpul ăsta.
- Sus se vede „Luna 7 din 24”.

### Moduri
- **Liber** (implicit): seed aleator, știrile vin la întâmplare, cu frecvența potrivită (cam 1-2 pe lună, BREAKING rar).
- **`?prezentare`**: seed fix și scenariul exact din CONTINUT.md. Pentru eveniment.
- **`?stand`**: după ecranul de final, revine singur la început după 90 de secunde fără atingere.
- **`?echipa`**: numerele anonime (vezi Măsurare).

### Ecranul de joc
- **Sus:** logo-ul Equi5 mic (link spre prima pagină), luna, pauza și viteza, **valoarea totală** (bani + acțiuni) și banii disponibili.
- **Firmele:** un rând pentru fiecare dintre cele 5 firme, plus Fondul E5 separat, puțin evidențiat (nu „recomandat”, doar distinct). Fiecare rând are numele, propoziția scurtă, prețul, schimbarea din ultima lună, un grafic mic al ultimelor luni, câte acțiuni ai și cât valorează, butoanele Cumpără și Vinde (cu 1 / 10 / Tot), plus comisionul afișat înainte de confirmare.
- **„Muncește în weekend”:** un buton mare cu un contor care se umple până la 100 de lei pe lună.
- **Banda de știri:** jos, curge. FLASH-urile apar mai vizibil, pe deasupra benzii, câteva secunde.
- **BREAKING:** banner pe toată lățimea, cu textul mare, firma afectată (sau „Toată piața”) și o săgeată în sus sau în jos. Rândul firmei afectate e marcat câteva secunde.
- **Început:** 3 pași scurți, cu sărire („Cumperi când crezi că urcă”, „Știrile mișcă prețurile”, „Ai 24 de luni”), plus întrebarea „Dacă ai avea 1.000 de lei reali, ce ai face cu ei?” (un tap, opțional). Nu explicăm ce e diversificarea.
- Pe telefon: rândurile firmelor se strâng (doar numele, prețul, graficul mic), iar la tap se deschid cu butoanele.

### Ecranul de final
Exact cum e descris în CONTINUT.md: comparația mare (tu / fondul neatins / pușculița), graficul tău față de fond, cu BREAKING-urile și tranzacțiile tale marcate, maximum 3 „Ce s-a întâmplat la tine”, cu cifrele tale, „Stilul tău de investitor”, întrebarea cu cei 1.000 de lei reali (a doua oară) și butoanele „Joacă din nou” și „Descarcă cardul” (refolosește ideea din card.js de la Labirint: imagine 1080×1920 cu stilul, rezultatul tău și comparația cu fondul). Pentru comparația cu fondul, banii de buzunar și cei munciți intră și ei în fond, în aceeași lună, altfel comparația nu e corectă.

### Măsurare (anonim, doar în browser)
În `localStorage`: jocuri începute și terminate, stilul de investitor ieșit, câte vânzări în panică s-au făcut, răspunsurile la întrebarea cu 1.000 de lei la început și la final (numărate separat, ca să vedem dacă se schimbă ceva după joc). `?echipa` le arată într-un tabel, cu butonul „Șterge numerele”. Nimic personal.

### Accesibilitate și calitate
- Merge cu tastatura (Tab, Enter, plus scurtături: Space pentru pauză). Cumpărările și știrile sunt anunțate cu `aria-live`, dar fără să inunde cititorul de ecran cu fiecare schimbare de preț.
- Culoarea nu e singurul semn: urcă / coboară au și săgeată sau semn (+/−).
- Responsive 360–1920px, fără scroll orizontal. `prefers-reduced-motion` respectat.
- Comentarii scurte în română. Fără erori în consolă.
