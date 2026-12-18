# Auditul final impeccable (redesign 2, după etapa 3)

18 decembrie 2026. Audit tehnic (`/impeccable audit`): accesibilitate, performanță, culori și variabile, responsive, cât de unitar e codul. Nu e o critică de design. Ce s-a reparat înainte de audit e la final.

Cum am verificat:
- detectorul skill-ului (`impeccable detect --changed`), pe toate fișierele schimbate sau noi din redesign 2;
- Playwright (Chromium 160) la 1440×900, 390×844 și 360×740, cu jocurile jucate până la ecranele noi;
- focusul cu **Tab adevărat** (tasta apăsată, nu `.focus()` din script), pe butoanele noi din toate cele 3 jocuri;
- hover-ul pe butoanele pline, cu captură după ce umplerea a terminat de alunecat;
- `node --test` (220 de teste) și cele 2 teste e2e.

## Scorul

| # | Ce am verificat | Scor | Cea mai importantă constatare |
|---|---|---|---|
| 1 | Accesibilitate | 3 | După o alegere, cititorul de ecran poate auzi rezultatul de două ori (focus + anunț) |
| 2 | Performanță | 3 | Raftul din Familia, la scroll pe telefon cu CPU 4×: 48–51 fps (era așa și înainte) |
| 3 | Culori și variabile | 3 | Doar variabile `--joc-*` în jocuri; sticla are câteva valori `rgb()` scrise direct, toate adunate în `:root` |
| 4 | Responsive | 3 | Butoanele de tentație din Banking au 40 px înălțime (trec AA, sub 44 px recomandat) |
| 5 | Cât de unitar e codul | 3 | 7 semnalări automate: 6 false sau acceptate, 1 de mică importanță |
| **Total** | | **15/20** | **Bun** |

## Verdictul pe cât de unitar e codul: trece

Codul are un sistem al lui, nu componente luate de-a gata: variabilele `--joc-*` și cele 4 raze, sticla dintr-un singur fișier (`css/sticla.css`, reglajele în `:root`), toată mișcarea în `viu.css` și `viu.js`. Logica nouă stă separat de desen, în module fără DOM și cu teste: `banking-tentatii.js`, `banking-fantome.js`, `scop-familie.js`, `provocare.js`.

Ce a găsit detectorul, verificat pe rând:

| Semnalare | Unde | Verdict |
|---|---|---|
| Contrast mic la hover (3×) | `.buton-plin` în Banking și Familia | **Fals.** Detectorul citește doar `background-color` (galbenul sau caisa). Pe ecran, umplerea (albastru, carmin) alunecă peste el și textul deschis stă pe culoarea închisă. Verificat cu captură, cu mișcare și fără mișcare. |
| Imagine îngropată sub opacitate 0 (2×) | `index.html`, `.logo-lumina`, `.logo-hartie` | **Fals.** Sunt imaginile din intro: pornesc invizibile și intro-ul le aduce pe ecran (lumina care trece peste logo, logo-ul care zboară în colț). |
| Marquee (animație fără sfârșit) | `index.html`, `.lichid-unda` | **Acceptat.** E valul din logo-ul care se umple. Se vede cel mult 3 s, doar în intro, și nu rulează cu „fără mișcare”. |
| Easing elastic | `css/sticla.css:24`, `--sticla-arc` | **Real, de mică importanță (P3).** Revenirea butonului după apăsare depășește puțin poziția finală. Vezi mai jos. |

## Pe scurt

- **15/20, Bun.** Fără P0 și fără P1. 4 probleme P2 și 3 P3.
- Focusul cu Tab pe controalele noi se vede peste tot. Conturul e de cerneală, de 2 px, la 3 px de buton, cu contrast între 14:1 și 16:1. Asta e valabil și pe scopurile din Familia: culoarea „aproape albă” citită data trecută venea din măsurătoarea cu `.focus()`, care nu pornește `:focus-visible`. Cu Tab adevărat, conturul e `oklch(0.25 0.04 2)` pe `oklch(0.955 0.013 2)`, adică 14,2:1. Capturile arată inelul clar, inclusiv pe butonul deja ales (umplut cu cerneală).
- Fără scroll orizontal pe ecranele noi la 360, 390 și 1440 px. Fără erori în consolă.
- Ce ar merita reparat: anunțul dublu pentru cititorul de ecran, „12000 de luni” în Familia și butoanele de 40 px din Banking.

## Problemele, pe gravitate

### P2: le reparăm în runda următoare

**[P2] Rezultatul unei alegeri se poate auzi de două ori**
- **Unde:** `banking-ui.js`, `alegeTentatia` (focus pe `#tentatie-rezultat` + `anunta(...)`); la fel `luna.js` la scopul familiei și `joc.js` la provocare.
- **Ce:** Accesibilitate.
- **Efect:** Unele cititoare de ecran citesc textul o dată pentru că a primit focus și încă o dată din zona `aria-live`.
- **Recomandare:** Una singură: ori focus, ori anunț. Unde focusul se mută pe text, scoatem anunțul.
- **Comandă:** `/impeccable harden`

**[P2] „12000 de luni” în Familia, la economii foarte mici**
- **Unde:** `jocuri/familia/js/scop-familie.js`, `luniText`.
- **Ce:** Cât de unitar e codul (textul).
- **Efect:** Dacă familia pune deoparte doar câțiva lei, fraza arată un număr uriaș, fără separator de mii, care nu înseamnă nimic pentru jucător.
- **Recomandare:** Peste 120 de luni: „peste 10 ani”. Sau măcar `toLocaleString('ro-RO')`.
- **Comandă:** `/impeccable clarify`

**[P2] Butoanele de tentație din Banking au 40 px înălțime**
- **Unde:** `banking-ui.js`, „O iau” și „Trec peste” (`.buton-mic`); la 390 px au 63×40 și 95×40.
- **Ce:** Responsive.
- **Efect:** Trec AA (WCAG 2.5.8 cere 24 px), dar sunt sub 44 px, mărimea recomandată pentru deget. Sunt chiar alegerea principală de pe carte.
- **Recomandare:** Pe carte, `min-height: 44px` (de exemplu `.carte-tentatie .buton-mic`), fără să schimbăm `.buton-mic` peste tot.
- **Comandă:** `/impeccable adapt`

**[P2] Raftul din Familia, la scroll pe telefon: 48–51 fps**
- **Unde:** `#raft-magazin` (vine dinainte de redesign 2; cu și fără sticlă iese la fel).
- **Ce:** Performanță.
- **Efect:** Pe telefoane slabe, scroll-ul prin raft poate sacada puțin. Ținta din CLAUDE.md e peste 50.
- **Recomandare:** De măsurat ce se redesenează la scroll (probabil carduri multe cu `backdrop-filter` sau umbre interioare). Eventual `content-visibility: auto` pe categorii.
- **Comandă:** `/impeccable optimize`

### P3: dacă rămâne timp

**[P3] În Labirint, la focus nu se citește „Tentația 2 din 3”** (rezolvat în sesiunea 2C: numărul e în titlu; testul `jocuri/labirintul/teste/tentatie-focus.e2e.js`)
- **Unde:** `joc.js`, `deseneazaProvocarea`: focusul merge pe `#tentatie-lab-titlu`, iar numărul e în paragraful de deasupra.
- **Efect:** Cine folosește cititor de ecran nu știe câte tentații mai vin.
- **Recomandare:** `aria-describedby` spre `.tentatie-lab-nr`, sau numărul pus în titlu, ascuns vizual.
- **Comandă:** `/impeccable harden`

**[P3] Revenirea elastică a butoanelor**
- **Unde:** `css/sticla.css:24`, `cubic-bezier(0.34, 1.56, 0.64, 1)`.
- **Efect:** Abia se vede, dar e singurul easing care sare peste țintă. Restul site-ului folosește `equi` și `iesire`.
- **Recomandare:** `var(--viu-iesire)` sau o curbă fără depășire. E o alegere de gust: decideți voi dacă rămâne.
- **Comandă:** `/impeccable animate`

**[P3] Refracția sticlei există doar în Chromium**
- **Unde:** `js/sticla.js`, filtrul SVG de pe antet.
- **Efect:** În Safari și Firefox, antetul e sticlă simplă, fără deformare. Nu se strică nimic.
- **Recomandare:** Niciuna acum. Doar de știut.

## Ce se repetă
- **Sumele de bani în text** s-au scris în trei feluri până acum: cu „de”, fără „de”, cu separator de mii sau fără. Acum fiecare joc are o funcție `leiText` pentru frazele noi (Banking în `banking-tentatii.js`, Familia în `scop-familie.js`, Labirint în `provocare.js`). Textele vechi din Banking și Familia scriu încă „160 lei”. O singură funcție comună ar încheia problema.
- **Focus și anunț în același timp** apare în toate cele 3 jocuri (P2 de mai sus): e același tipar, deci se repară o dată, în același fel.

## Ce merge bine
- **Focusul la tastatură** e consecvent: același contur de cerneală în toate jocurile, cu variantă deschisă doar pe fundaluri închise (antet, blocurile carmin, BREAKING). După fiecare alegere, focusul trece la rezultat.
- **Banii nu apar și nu dispar:** invariantul pe tot anul în Banking (4 seed-uri × 3 strategii), fantomele care folosesc chiar motorul jocului și „Înapoi” care merge în toate cele 3 jocuri.
- **„Fără mișcare” și testele automate** sunt respectate și de animațiile noi: barele-fantomă cresc doar când mișcarea e pornită (`viu-activ`), deci capturile din teste nu mai prind bare goale.
- **Fără scroll orizontal** de la 360 la 1440 px pe toate ecranele noi.

## Ce recomandăm, în ordine
1. **[P2] `/impeccable harden`**: un singur anunț după alegere (focus sau `aria-live`, nu amândouă); la același pas, „Tentația 2 din 3” în Labirint (P3).
2. **[P2] `/impeccable clarify`**: „peste 10 ani” în loc de „12000 de luni” în Familia; o singură funcție `leiText` pentru toate textele cu bani.
3. **[P2] `/impeccable adapt`**: 44 px pe butoanele de tentație din Banking.
4. **[P2] `/impeccable optimize`**: raftul din Familia, la scroll pe telefon.
5. **[P3] `/impeccable animate`**: revenirea elastică, dacă vreți s-o scoateți.
6. **`/impeccable polish`**: trecerea finală, după cele de mai sus.

---

## Reparat înainte de audit (cele 8 probleme confirmate de recenzia etapei 3)
1. **Labirint, săptămânile calculate în două locuri.** Cardul folosește acum `Provocare.saptamani`, deci 2,1 lei cu 0,3 pe săptămână dă 7 și pe card, și în provocare.
2. **Labirint, „Cu încă 10 lei…”.** Fraza nu mai apare când nu schimbă nimic, iar la o săptămână scrie „într-o săptămână”.
3. **Banking, „ar trebui să scoți întâi 0 lei”.** Suma care lipsește e rotunjită în sus (1 leu), iar după ce o scoți poți lua tentația. Suma din Pușculiță e scrisă rotunjită în jos, ca cele două cifre să se lege.
4. **Banking, „100% → 100%”.** Când scopul rămâne atins scrie „Ai atins scopul. Chiar dacă o iei, rămâi peste el.”, iar când procentul nu se schimbă nu mai apare niciun rând (`BankingTentatii.textEfect`).
5. **„de” în frazele noi.** `leiText` în Banking (`banking-tentatii.js`) și Familia (`scop-familie.js`), după regula din limbă: „160 de lei”, „110 lei”, „1 leu”, „12,50 lei”. „Dacă stăteau în Depozit” a devenit „Dacă banii ăștia stăteau în Depozit”.
6. **Familia, „la bicicleta”.** Fiecare scop are acum și forma de după „la”: „la bicicletă”, „la laptop”.
7. **`jocuri/bursa/index.html`, rândul 108.** Am scos CR-ul în plus. Git vede acum doar rândurile chiar schimbate.
8. **Barele-fantomă în teste.** Animația s-a mutat în `css/viu.css` și pornește doar cu clasa `viu-activ`, pe care o pune `js/viu.js` când mișcarea e pornită. Verificat: fără `?viu` nu există animație; cu `?viu` există; cu „fără mișcare” nu există.

Tot aici, cifra „Dacă țineai totul în Pușculiță” se calculează acum **într-un singur loc**: fantoma Pușculiță (`BankingFantome.total('pusculita')`), adică motorul jocului rulat pe tot anul. `banking-final.js` o citește de acolo (de aceea `banking-fantome.js` se încarcă acum înaintea lui în `index.html`). Testul compară fantoma cu un calcul făcut de mână în test (start + banii de buzunar − surprizele), ca să verifice ceva real.

Teste noi: 8 (2 Labirint, 4 Banking, 2 Familia). Fiecare a fost scris înainte de reparație și a picat întâi.

## După runda de închidere (18 decembrie 2026, seara)
Problemele P2 de mai sus sunt închise:
- anunțul dublu (Banking și Labirint; Familia nu-l avea);
- „12000 de luni” (acum „mai mult de 5 ani”);
- butoanele de 44 px;
- raftul din Familia (~59,6 fps la prima trecere, cu `content-visibility`).

Am pus și „de lei” în textele vechi. Scorul nu a fost refăcut: e tot 15/20 până la următorul audit complet. Detalii: `REDESIGN-STARE.md`, „Runda de închidere”.
