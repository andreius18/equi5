# Cămara: cât consumă familia și câte zile ține fiecare produs

Completat de Claude Code în noiembrie 2026, la cererea echipei. Cifrele de aici sunt cele din joc (câmpul `tine` din `js/date.js`).

**De unde vin cifrele (coloana „Sursa”):**
- **INS**: consumul mediu lunar pe o persoană din Ancheta bugetelor de familie (2018, 2021, 2024), înmulțit cu 4 persoane și împărțit la 4,33 săptămâni. INS dă cifre pe grupe (de exemplu „carne”, „legume”); împărțirea pe produse (piept, pulpe, tocată…) e estimarea noastră.
- **eticheta**: ce scrie pe ambalaj (de exemplu câte spălări are un detergent de 2 L).
- **E**: estimare Claude Code, fără o sursă găsită. Verificați-le acasă, dacă aveți timp.

**Cum se calculează zilele (varianta aleasă: „după bani”):** zile pe unitate = 7 × prețul unității ÷ cât dă familia pe săptămână pe rezerva respectivă. Așa, consumul real pe o săptămână umple exact 7 zile, oricâte produse are rezerva. Zilele sunt rotunjite în sus, la sutimi.

**Coșul normal pe o lună** (consumul de mai jos × 4 săptămâni, în bucăți întregi): **2.729 de lei**.

## Lactate și ouă (familia dă ~167 lei pe săptămână)

| Produs | Într-o unitate | Consum pe săptămână (unități) | Zile pe unitate | Sursa |
|---|---|---|---|---|
| Lapte 1 L | 1 L | 5 | 0,47 | INS 2021: 5,45 L/pers./lună |
| Iaurt 4 × 140 g | 4 × 140 g | 2 | 0,3 | E |
| Brânză telemea 1 kg | 1 kg | 0,7 | 2,18 | INS 2024: brânzeturi și smântână 1,62 kg/pers./lună (împărțit cu cașcavalul) |
| Cașcaval 400 g | 400 g | 1 | 1,18 | INS 2024: brânzeturi (vezi telemea) |
| Unt 200 g | 200 g | 1 | 0,42 | E |
| Ouă 10 buc. | 10 buc. | 1,4 | 0,72 | INS 2024: 15,4 ouă/pers./lună |

## Pâine (familia dă ~102 lei pe săptămână)

| Produs | Într-o unitate | Consum pe săptămână (unități) | Zile pe unitate | Sursa |
|---|---|---|---|---|
| Pâine albă 500 g | 500 g | 9 | 0,42 | INS 2021: pâine 7,38 kg/pers./lună (împărțit între albă, integrală, cornuri) |
| Pâine integrală 500 g | 500 g | 3 | 0,42 | INS 2021 (vezi pâine albă) |
| Cornuri 6 buc. | 6 buc. | 2 | 1,03 | INS 2021 (vezi pâine albă) |

## Carne și pește (familia dă ~126 lei pe săptămână)

| Produs | Într-o unitate | Consum pe săptămână (unități) | Zile pe unitate | Sursa |
|---|---|---|---|---|
| Piept de pui 1 kg | 1 kg | 1,2 | 2,01 | INS 2018: carne 4,84 kg/pers./lună cu preparate (împărțit pe tipuri: E) |
| Pulpe de pui 1 kg | 1 kg | 1,2 | 1,23 | INS 2018 (vezi piept) |
| Carne tocată 500 g | 500 g | 1,8 | 0,84 | INS 2018 (vezi piept) |
| Cârnați 500 g | 500 g | 1 | 0,95 | INS 2018 (vezi piept) |
| Pește congelat 800 g | 800 g | 0,5 | 1,34 | E: un pachet la 2 săptămâni |

## Legume și fructe (familia dă ~95 lei pe săptămână)

| Produs | Într-o unitate | Consum pe săptămână (unități) | Zile pe unitate | Sursa |
|---|---|---|---|---|
| Cartofi 2 kg | 2 kg | 1,4 | 0,3 | INS 2021: 3,02 kg/pers./lună |
| Ceapă 1 kg | 1 kg | 1,5 | 0,3 | INS 2018: legume 8,08 kg/pers./lună (împărțit pe tipuri: E) |
| Morcovi 1 kg | 1 kg | 1 | 0,23 | INS 2018 (vezi ceapă) |
| Roșii 1 kg | 1 kg | 2,5 | 0,96 | INS 2018 (vezi ceapă) |
| Castraveți 1 kg | 1 kg | 2 | 0,89 | INS 2018 (vezi ceapă) |
| Mere 1 kg | 1 kg | 1,5 | 0,37 | INS 2018: fructe 4,03 kg/pers./lună (împărțit pe tipuri: E) |
| Banane 1 kg | 1 kg | 1,2 | 0,59 | INS 2018 (vezi mere) |
| Portocale 1 kg | 1 kg | 1 | 0,52 | INS 2018 (vezi mere) |

## Igienă (familia dă ~34 lei pe săptămână)

| Produs | Într-o unitate | Consum pe săptămână (unități) | Zile pe unitate | Sursa |
|---|---|---|---|---|
| Hârtie igienică, 10 role | 10 role | 0,7 | 4,76 | estimări internaționale: ~7 role pe săptămână la 4 persoane |
| Pastă de dinți | 75 ml | 0,4 | 1,45 | tub de 75 ml; E: ~30 ml pe săptămână |
| Săpun lichid | 500 ml (E) | 0,2 | 3,31 | E: flacon de 500 ml, ~100 ml pe săptămână |
| Șampon | 400 ml (E) | 0,25 | 3,52 | E: flacon de 400 ml, ~100 ml pe săptămână |
| Gel de duș | 500 ml (E) | 0,3 | 5,17 | E: flacon de 500 ml, ~150 ml pe săptămână |

## Curățenie (familia dă ~20 lei pe săptămână)

| Produs | Într-o unitate | Consum pe săptămână (unități) | Zile pe unitate | Sursa |
|---|---|---|---|---|
| Detergent rufe 2 L | 2 L (~40 de spălări) | 0,125 | 17,47 | eticheta: 2 L ≈ 40 de spălări; E: 5 spălări pe săptămână |
| Detergent vase 500 ml | 500 ml | 0,5 | 3,09 | E |
| Soluție pentru pardoseală 1 L | 1 L | 0,15 | 5,14 | E |
| Saci menajeri, rolă | rolă de 15 saci | 0,47 | 2,06 | eticheta: rolă de 15 saci (Hornbach); E: un sac pe zi |
| Hârtie de bucătărie, 2 role | 2 role | 0,5 | 3,09 | E: o rolă pe săptămână |
| Detergent rufe, ofertă 2+1 (3 × 2 L) | 3 × 2 L | — (același detergent) | 52,41 | de 3 ori detergentul de 2 L |

## Școală (familia dă ~15 lei pe săptămână)

| Produs | Într-o unitate | Consum pe săptămână (unități) | Zile pe unitate | Sursa |
|---|---|---|---|---|
| Caiete, 5 buc. | 5 buc. | 0,2 | 9,45 | E: un caiet pe săptămână, la 2 copii |
| Pixuri și creioane, set | set de 10 (E) | 0,1 | 7,56 | E: set de 10, un pix pe săptămână |
| Caiete de matematică, 5 buc. | 5 buc. | 0,1 | 8,51 | E: un caiet la două săptămâni, la 2 copii |
| Bloc de desen A4 | 16 file | 0,25 | 3,31 | E: Matei, un bloc pe lună |
| Creioane colorate, 12 buc. | 12 buc. | 0,08 | 8,03 | E: Matei, un set la 3 luni |
| Radieră și ascuțitoare | 1 + 1 | 0,15 | 2,84 | E: un set la 6–7 săptămâni, la 2 copii |
| Lipici stick 20 g | 20 g | 0,25 | 5,2 | E: Matei, un lipici pe lună |
| Textmarkere, 4 buc. | 4 buc. | 0,06 | 5,2 | E: Ioana, un set la 4 luni |

Lista normală din `VERIFICARE.md` ia la Școală doar caietele, pixurile, caietele de matematică, blocul de desen și lipiciul (34 de zile). Creioanele colorate, radiera și textmarkerele se cumpără o dată la câteva luni; cu ele, coșul de mai sus are 50 de zile la Școală.

## Alimente de bază și apă (familia dă ~84 lei pe săptămână)

| Produs | Într-o unitate | Consum pe săptămână (unități) | Zile pe unitate | Sursa |
|---|---|---|---|---|
| Ulei 1 L | 1 L | 1 | 0,75 | E |
| Făină 1 kg | 1 kg | 0,5 | 0,25 | E |
| Zahăr 1 kg | 1 kg | 0,62 | 0,42 | INS 2024: 0,67 kg/pers./lună |
| Orez 1 kg | 1 kg | 0,5 | 0,67 | E |
| Paste 500 g | 500 g | 2 | 0,42 | E |
| Mălai 1 kg | 1 kg | 0,5 | 0,25 | E |
| Fasole la conservă 400 g | 400 g | 1 | 0,42 | E |
| Cafea 500 g | 500 g | 0,5 | 4,17 | E: doar adulții |
| Apă plată 6 × 2 L | 6 × 2 L | 1 | 2,09 | E |

## Ce înseamnă pentru joc

Un litru de lapte ține 0,43 zile din rezerva de lactate, pentru că familia bea și mănâncă și iaurt, brânză, unt și ouă. Dacă cumperi doar lapte, rezerva se umple încet. Dacă cumperi tot ce e pe listă pentru o săptămână, se umple cu 7 zile.
