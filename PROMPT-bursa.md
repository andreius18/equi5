DEPĂȘIT. Vezi jocuri/bursa/CONTINUT.md

# Bursa v2: promptul pentru Claude Code

Bursa v1 n-a mers: am testat-o cu 7 oameni și n-a fost intuitivă, semăna cu Cookie Clicker, iar interfața părea făcută de AI. O refacem de la idee:
- **Joc pe ture:** o lună = o tură, fără cronometru.
- **Doar lei:** fără acțiuni și fără prețuri pe acțiune.
- **5 firme noi**, fără clicker și fără fond.
- **Design după skill-ul apple-design.**

Prima pagină (intro și panouri) rămâne exact cum e. Toate textele jocului sunt în `jocuri/bursa/CONTINUT.md`.

## Înainte de prima cerere
În Claude Code (poți rămâne în sesiunea deschisă):
```
În equi5-site fă un commit cu tot ce e acum, mesaj: „Bursa v1 (o refacem)”. Așa putem reveni la ea dacă e nevoie.
```
Apoi Shift+Tab până apare „plan mode”.

---

## Cererea 1: refacerea completă (skill: apple-design)
```
Folosește skill-ul apple-design. Citește equi5-site/CLAUDE.md, equi5-site/PROMPT-bursa.md (secțiunea „Specificația Bursa v2”) și equi5-site/jocuri/bursa/CONTINUT.md (versiunea 2).

Refă jocul Bursa de la zero în equi5-site/jocuri/bursa/. Versiunea veche a fost testată cu 7 oameni și n-a fost intuitivă: nu o „repara”, gândește-o din nou ca un designer de la Apple care face o aplicație pentru un copil de 12 ani care n-a auzit de bursă. Poți refolosi din piata.js doar ce ajută la matematica pe ture. Restul (joc.js, bursa.css, index.html, grafic.js) rescrie-le.

Nu atinge prima pagină (index.html din rădăcină, css/home.css, js/) și nici Labirintul.

Înainte de cod arată-mi: schița ASCII a ecranului de joc pe telefon și pe proiector, ce vede jucătorul în primele 10 secunde și cum află singur, fără să citească instrucțiuni, ce are de făcut. La final explică-ne pe scurt ce face fiecare fișier.
```
Jucați o partidă, apoi: „fă un commit”.

## Cererea 2: testele și echilibrul (skill: /tdd)
```
/tdd pentru equi5-site/jocuri/bursa/piata.js
```
Apoi:
```
Scrie teste pentru piata.js în equi5-site/jocuri/bursa/teste/, rulate cu „node --test” (fără npm). Testează: mutarea costă 2 lei; nu poți pune bani pe care nu-i ai și nu poți scoate mai mult decât ai într-o firmă; banii nu devin negativi; +100 de lei la fiecare lună; zvonul urmat de dezmințire readuce prețul aproape de unde era; ?prezentare dă același rezultat la fiecare rulare.

Echilibru, cu 4 roboți pe 1.000 de seed-uri aleatoare:
- Calmul: împarte egal în toate 5 în luna 1 și la fel banii de buzunar, nu scoate nimic.
- Panicatul: la fel, dar scoate tot după o scădere de peste 10% și pune înapoi abia după 3 luni.
- Vânătorul: mută lunar tot în firma care a crescut cel mai mult luna trecută.
- Pariorul: pune tot în ȘOC.
Ținte: Calmul termină pe plus în cel puțin 85% din jocuri (nu 100%), bate Panicatul în cel puțin 75%, bate Vânătorul în cel puțin 70%, iar Pariorul termină sub ce a investit în cel puțin 70%. În ?prezentare verifică punctele din „Ce trebuie să se întâmple în scenariu” din CONTINUT.md. Dacă o țintă nu iese, ajustează parametrii pieței (nu textele) și arată-mi un tabel înainte și după.
```
Apoi: „fă un commit”.

## Cererea 3: textele care sună a AI (skill: humanizer, apoi copy-editing)
```
Folosește skill-ul humanizer, apoi copy-editing, pe TOATE textele din interfața Bursei: butoane, etichete, ghidul din prima lună, mesaje, ecranul de final, ?echipa, inclusiv știrile din CONTINUT.md. Ținta: să sune ca un elev de clasa a X-a care îi explică unui coleg, nu ca o aplicație sau o broșură. Propoziții scurte, cuvinte de zi cu zi, fără „descoperă”, „explorează”, „călătorie”, fără liste de câte trei. Nu schimba cifrele și nu inventa altele. Aplică schimbările în cod, actualizează CONTINUT.md dacă schimbi știri, apoi arată-mi un tabel „înainte / după” cu tot ce ai schimbat.
```
Apoi: „fă un commit”.

## Cererea 4: testarea în browser (Playwright)
```
Testează Bursa din equi5-site cu Playwright, la 1920x1080, 1440x900, 390x844 și 360x640.
1. Fă-te că ești cineva care deschide jocul prima dată și nu citește nimic: poți pune bani într-o firmă și trece la luna următoare doar uitându-te la ecran? Spune-mi sincer unde te-ai împotmolit.
2. Joacă o partidă în ?prezentare: împarte egal în luna 1, pune 300 de lei în ȘOC în luna 3, scoate tot în luna 6. Verifică ecranul de final (scoaterea după criză și ȘOC, cu cifre corecte). Capturi la start, la un BREAKING, în luna 6 și la final.
3. Verifică: tastatura merge peste tot, nu există scroll orizontal, butoanele au minimum 44px pe telefon, ?echipa și ?stand merg, reduce motion merge, nu sunt erori în consolă, node --test trece.
Corectează ce nu merge, apoi spune-mi ce ai găsit.
```
Apoi: „fă un commit”.

## După: testul cu oameni (îl faceți voi, fără Claude Code)
Luați **aceiași 7 oameni** care au încercat versiunea 1. Le dați telefonul cu jocul deschis și le spuneți doar: „Pune bani într-o firmă și treci la luna următoare.” Nu-i ajutați. Notați pentru fiecare:
- dacă reușește singur (da / nu);
- în câte secunde;
- unde se blochează.

Apoi îi lăsați să joace până la final și îi întrebați un singur lucru: „Ce ai înțeles din joc?” Scrieți răspunsurile exact cum le zic.

Rezultatele astea, versiunea 1 față de versiunea 2, intră direct în PDF la Fezabilitate și la Impact. Arată că ați testat cu oameni reali și ați schimbat ce nu mergea.

---

## Specificația Bursa v2

### Ideea care trebuie să rămână
Cine a stat liniștit, a împărțit banii și a ignorat hype-ul a ieșit mai bine decât cine a alergat după știri. Nu scriem asta nicăieri ca regulă. Jucătorul o vede în cifrele lui de la final.

### Design: apple-design are prioritate la Bursa
- La Bursa, skill-ul apple-design decide **layout-ul, ierarhia, interacțiunile și mișcarea**. Culorile (Bursa = `--bursa`, Hârtie, Cerneală) și fonturile din `css/base.css` rămân, ca jocul să facă parte din același site.
- Dacă o regulă din „Ce NU facem” din CLAUDE.md se bate cap în cap cu apple-design (de exemplu colțurile rotunjite), la Bursa câștigă apple-design, dacă alegerea are un motiv. Umbrele gri identice pe toate elementele, emoji-urile, săgețile „→”, gradienții decorativi și etichetele MAJUSCULE rămân interzise. Adaugă în CLAUDE.md o notă scurtă despre asta.
- Senzația dorită: o aplicație bună de pe iPhone. Puține lucruri pe ecran, unul singur foarte clar de făcut, cifre mari, butoane mari, mișcare care arată ce s-a schimbat (spring, nu fade). Pe proiector se citește din fundul sălii.
- Iconițele celor 5 firme sunt desenate în SVG, simple, prietenoase, toate în același stil: zmeu, floarea-soarelui, melc cu colet, covrig, doză cu fulger.

### Cum se joacă (pe ture)
- **12 luni.** O lună: (1) știrea lunii, (2) tu decizi, (3) „Luna următoare”. Fără cronometru, fără prețuri care curg singure.
- **Ecranul principal:**
  - Sus, mare: „Ai în total: 1.284 lei”. Sub el, mic: „Bani liberi: 300 lei” și „Luna 4 din 12”.
  - Cele 5 firme, fiecare cu iconița, numele, propoziția scurtă, „Banii tăi aici: 230 lei” (mare) și schimbarea din luna trecută (+12% sau −8%, cu semn și săgeată, nu doar culoare). Fără „acțiuni”, fără „preț pe acțiune”.
  - Jos, un singur buton principal: „Luna următoare”.
- **Mutarea banilor:** atingi o firmă și se deschide o foaie de jos (bottom sheet) cu „Pune” și „Scoate”, un control de sumă (slider plus butoane rapide: 50, 100, Tot) și costul („Mutarea costă 2 lei”). Confirmarea arată imediat noul total. O mutare se poate anula până apeși „Luna următoare”.
- **Știrile:**
  - Știrea lunii apare ca o carte, înainte să decizi.
  - BREAKING ocupă tot ecranul, cu firma afectată (sau „Toată piața”) și direcția. Se închide cu „Am înțeles”.
  - FLASH și Știre sunt mai mici și se pot închide.
  - Firma afectată rămâne marcată pe ecranul principal în luna aceea.
- **Trecerea lunii:** după „Luna următoare”, cifrele de pe fiecare firmă se schimbă animat (1-1,5 s), cu pulsul ușor în sus sau în jos. Așa vezi exact ce s-a întâmplat cu banii tăi.
- **Prima lună e ghidul.** Fără ecran de instrucțiuni: 3 indicii scurte care arată spre elementele reale, unul după altul.
  1. „Atinge o firmă ca să pui bani în ea.”
  2. „Apasă Luna următoare.”
  3. „Uite cât valorează acum banii tăi.”

  Se pot sări.
- **Început:** titlul, o propoziție, întrebarea cu cei 1.000 de lei reali (un tap, opțional) și butonul „Începe”.

### Modelul pieței (pe ture)
- Fiecare firmă are o valoare de bază care crește în ritmul ei pe termen lung și o stare (stabilă, urcă încet, coboară încet, urcă repede, coboară repede, haotică) care se schimbă din când în când. Prețul tinde să revină spre valoarea de bază.
- Știrile schimbă prețul în luna respectivă și starea pentru câteva luni. BREAKING adevărat poate muta și valoarea de bază. Zvonul nu o mută, iar dezmințirea vine luna următoare.
- ȘOC are mereu povestea: hype, vârf, declin, prăbușire.
- Toată matematica e în `piata.js`: funcții fără DOM, generator aleator cu seed, script clasic (fără `type="module"`, ca să meargă cu dublu click), exportat și pentru Node (`if (typeof module !== "undefined") module.exports = …`).
- Nu copia cod, texte sau grafică din Cookie Clicker.

### Moduri
- **Liber** (implicit): seed aleator, știrile vin la întâmplare (cam o știre pe lună, BREAKING rar), dar povestea ȘOC și criza apar în fiecare joc.
- **`?prezentare`**: seed fix, scenariul exact din CONTINUT.md.
- **`?stand`**: după final, revine singur la început după 90 de secunde fără atingere.
- **`?echipa`**: numerele anonime.

### Ecranul de final
Ca în CONTINUT.md:
- comparația mare (tu / împărțit egal / pușculița);
- graficul cu lunile BREAKING și mutările tale;
- maximum 3 „Ce s-a întâmplat la tine”;
- stilul;
- întrebarea cu 1.000 de lei (a doua oară);
- „Joacă din nou” și „Descarcă cardul” (imagine 1080×1920, ca la Labirint).

În comparația „împărțit egal”, banii de buzunar intră și ei egal, în aceeași lună.

### Măsurare (anonim, doar în browser)
În `localStorage`: jocuri începute și terminate, stilul ieșit, câți au scos banii după criză, răspunsurile la întrebarea cu 1.000 de lei la început și la final (separat). `?echipa` le arată, cu „Șterge numerele”.

### Calitate
- Tastatură peste tot, cu focus vizibil.
- `aria-live` pentru știri și pentru rezultatul lunii.
- Butoane de minimum 44px.
- Responsive 360–1920px, fără scroll orizontal.
- `prefers-reduced-motion` respectat.
- Comentarii în română. Fără erori în consolă.
