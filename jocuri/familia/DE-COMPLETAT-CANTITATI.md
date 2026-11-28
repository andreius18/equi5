# Cămara: cât consumă familia și câte zile ține fiecare produs

Completat de Claude Code în noiembrie 2026, la cererea echipei. Cifrele de aici sunt cele din joc (câmpul `tine` din `js/date.js`).

**De unde vin cifrele (coloana „Sursa”):**
- **INS**: consumul mediu lunar pe o persoană din Ancheta bugetelor de familie (2018, 2021, 2024), înmulțit cu 4 persoane și împărțit la 4,33 săptămâni. INS dă cifre pe grupe (de exemplu „carne”, „legume”); împărțirea pe produse (piept, pulpe, tocată…) e estimarea noastră.
- **eticheta**: ce scrie pe ambalaj (de exemplu câte spălări are un detergent de 2 L).
- **E**: estimare Claude Code, fără o sursă găsită. Verificați-le acasă, dacă aveți timp.

**Cum se calculează zilele (varianta aleasă: „după bani”):** zile pe unitate = 7 × prețul unității ÷ cât dă familia pe săptămână pe rezerva respectivă. Așa, consumul real pe o săptămână umple exact 7 zile, oricâte produse are rezerva. Zilele sunt rotunjite în sus, la sutimi.

**Coșul normal pe o lună** (consumul de mai jos × 4 săptămâni, în bucăți întregi): **2.685 de lei**.

## Lactate și ouă (familia dă ~116 lei pe săptămână)

| Produs | Într-o unitate | Consum pe săptămână (unități) | Zile pe unitate | Sursa |
|---|---|---|---|---|
| Lapte 1 L | 1 L | 5 | 0,43 | INS 2021: 5,45 L/pers./lună |
| Iaurt 4 × 140 g | 4 × 140 g | 2 | 0,49 | E |
| Brânză telemea 1 kg | 1 kg | 0,7 | 1,39 | INS 2024: brânzeturi și smântână 1,62 kg/pers./lună (împărțit cu cașcavalul) |
| Cașcaval 400 g | 400 g | 1 | 1,09 | INS 2024: brânzeturi (vezi telemea) |
| Unt 200 g | 200 g | 1 | 0,61 | E |
| Ouă 10 buc. | 10 buc. | 1,4 | 0,91 | INS 2024: 15,4 ouă/pers./lună |

## Pâine (familia dă ~135 lei pe săptămână)

| Produs | Într-o unitate | Consum pe săptămână (unități) | Zile pe unitate | Sursa |
|---|---|---|---|---|
| Pâine albă 500 g | 500 g | 9 | 0,42 | INS 2021: pâine 7,38 kg/pers./lună (împărțit între albă, integrală, cornuri) |
| Pâine integrală 500 g | 500 g | 3 | 0,58 | INS 2021 (vezi pâine albă) |
| Cornuri 6 buc. | 6 buc. | 2 | 0,78 | INS 2021 (vezi pâine albă) |

## Carne și pește (familia dă ~170 lei pe săptămână)

| Produs | Într-o unitate | Consum pe săptămână (unități) | Zile pe unitate | Sursa |
|---|---|---|---|---|
| Piept de pui 1 kg | 1 kg | 1,2 | 1,24 | INS 2018: carne 4,84 kg/pers./lună cu preparate (împărțit pe tipuri: E) |
| Pulpe de pui 1 kg | 1 kg | 1,2 | 1,08 | INS 2018 (vezi piept) |
| Carne tocată 500 g | 500 g | 1,8 | 1,53 | INS 2018 (vezi piept) |
| Cârnați 500 g | 500 g | 1 | 0,99 | INS 2018 (vezi piept) |
| Pește congelat 800 g | 800 g | 0,5 | 0,99 | E: un pachet la 2 săptămâni |

## Legume și fructe (familia dă ~105 lei pe săptămână)

| Produs | Într-o unitate | Consum pe săptămână (unități) | Zile pe unitate | Sursa |
|---|---|---|---|---|
| Cartofi 2 kg | 2 kg | 1,4 | 0,47 | INS 2021: 3,02 kg/pers./lună |
| Ceapă 1 kg | 1 kg | 1,5 | 0,27 | INS 2018: legume 8,08 kg/pers./lună (împărțit pe tipuri: E) |
| Morcovi 1 kg | 1 kg | 1 | 0,6 | INS 2018 (vezi ceapă) |
| Roșii 1 kg | 1 kg | 2,5 | 0,87 | INS 2018 (vezi ceapă) |
| Castraveți 1 kg | 1 kg | 2 | 0,67 | INS 2018 (vezi ceapă) |
| Mere 1 kg | 1 kg | 1,5 | 0,47 | INS 2018: fructe 4,03 kg/pers./lună (împărțit pe tipuri: E) |
| Banane 1 kg | 1 kg | 1,2 | 0,54 | INS 2018 (vezi mere) |
| Portocale 1 kg | 1 kg | 1 | 0,54 | INS 2018 (vezi mere) |

## Igienă (familia dă ~26 lei pe săptămână)

| Produs | Într-o unitate | Consum pe săptămână (unități) | Zile pe unitate | Sursa |
|---|---|---|---|---|
| Hârtie igienică, 10 role | 10 role | 0,7 | 4,94 | estimări internaționale: ~7 role pe săptămână la 4 persoane |
| Pastă de dinți | 75 ml | 0,4 | 2,74 | tub de 75 ml; E: ~30 ml pe săptămână |
| Săpun lichid | 500 ml (E) | 0,2 | 2,2 | E: flacon de 500 ml, ~100 ml pe săptămână |
| Șampon | 400 ml (E) | 0,25 | 4,11 | E: flacon de 400 ml, ~100 ml pe săptămână |
| Gel de duș | 500 ml (E) | 0,3 | 3,29 | E: flacon de 500 ml, ~150 ml pe săptămână |

## Curățenie (familia dă ~15 lei pe săptămână)

| Produs | Într-o unitate | Consum pe săptămână (unități) | Zile pe unitate | Sursa |
|---|---|---|---|---|
| Detergent rufe 2 L | 2 L (~40 de spălări) | 0,125 | 11,08 | eticheta: 2 L ≈ 40 de spălări; E: 5 spălări pe săptămână |
| Detergent vase 500 ml | 500 ml | 0,5 | 3,38 | E |
| Soluție pentru pardoseală 1 L | 1 L | 0,15 | 2,89 | E |
| Saci menajeri, rolă | rolă de 15 saci | 0,47 | 3,86 | eticheta: rolă de 15 saci (Hornbach); E: un sac pe zi |
| Hârtie de bucătărie, 2 role | 2 role | 0,5 | 3,38 | E: o rolă pe săptămână |
| Detergent rufe, ofertă 2+1 (3 × 2 L) | 3 × 2 L | — (același detergent) | 33,24 | de 3 ori detergentul de 2 L |

## Școală (familia dă ~6 lei pe săptămână)

| Produs | Într-o unitate | Consum pe săptămână (unități) | Zile pe unitate | Sursa |
|---|---|---|---|---|
| Caiete, 5 buc. | 5 buc. | 0,2 | 25,46 | E: un caiet pe săptămână, la 2 copii |
| Pixuri și creioane, set | set de 10 (E) | 0,1 | 19,1 | E: set de 10, un pix pe săptămână |

## Alimente de bază și apă (familia dă ~73 lei pe săptămână)

| Produs | Într-o unitate | Consum pe săptămână (unități) | Zile pe unitate | Sursa |
|---|---|---|---|---|
| Ulei 1 L | 1 L | 1 | 0,87 | E |
| Făină 1 kg | 1 kg | 0,5 | 0,49 | E |
| Zahăr 1 kg | 1 kg | 0,62 | 0,68 | INS 2024: 0,67 kg/pers./lună |
| Orez 1 kg | 1 kg | 0,5 | 0,87 | E |
| Paste 500 g | 500 g | 2 | 0,58 | E |
| Mălai 1 kg | 1 kg | 0,5 | 0,39 | E |
| Fasole la conservă 400 g | 400 g | 1 | 0,49 | E |
| Cafea 500 g | 500 g | 0,5 | 3,37 | E: doar adulții |
| Apă plată 6 × 2 L | 6 × 2 L | 1 | 1,54 | E |

## Ce înseamnă pentru joc

Un litru de lapte ține 0,43 zile din rezerva de lactate, pentru că familia bea și mănâncă și iaurt, brânză, unt și ouă. Dacă cumperi doar lapte, rezerva se umple încet. Dacă cumperi tot ce e pe listă pentru o săptămână, se umple cu 7 zile.
