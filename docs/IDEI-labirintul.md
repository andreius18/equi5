# The Maze: idei noi (redesign 2)

La ieșirea din labirint afli profilul, îți alegi un scop și vezi în câte săptămâni ajungi la el. Cardul spune *când* ajungi, dar nu ce te poate întârzia. Sfatul „Când îți vine să cumperi din impuls” rămâne doar text. Ideile de mai jos leagă scopul de impuls.

Prețurile tentațiilor sunt inventate pentru joc. Nu apar statistici noi.

## 1. Săptămâna tentațiilor ✅ aleasă
După card vin, pe rând, 3 tentații dintr-o săptămână obișnuită (un suc și o gustare după ore, un skin, o husă nouă…), fiecare cu preț. Alegi „O iau” sau „Trec peste”. La final vezi cu câte săptămâni s-a mutat scopul tău: „Scopul tău se mută de la 12 la 15 săptămâni”.
- **Ce învață jucătorul:** o cheltuială mică nu dispare, ci se adună la scop. Fiecare leu luat trebuie pus deoparte din nou. Cardul lui devine o întrebare concretă: merită 3 săptămâni?
- **De ce:** folosește chiar cifrele scrise de jucător (cost și cât pune pe săptămână), deci rezultatul e al lui, nu un exemplu. Tentațiile sunt trase cu seed (`Provocare.creeaza(seed)`), deci se pot testa. „Încearcă din nou” aduce altele. Risc mic: nu atinge labirintul și nici numărătoarea.

## 2. Cu încă 10 lei pe săptămână ✅ aleasă (în rezultatul provocării)
Sub rezultat apare o linie: „Cu încă 10 lei pe săptămână, ajungeai în N săptămâni”.
- **Ce învață jucătorul:** puterea pasului mic, dar și în sens invers. 10 lei pe săptămână e cam cât o tentație, iar mutați spre scop îl aduc mai aproape.
- **De ce:** e un calcul cu aceleași cifre, fără ecran nou. Așază impulsul și economisirea pe aceeași scară, în săptămâni.

## 3. Spectrul profilului (respinsă)
Un grafic cu bare pentru toate cele 8 profiluri, după câte uși ai ales din fiecare.
- **De ce nu:** „Drumul tău” arată deja cele 8 uși, colorate după profil, plus o propoziție cu cele două profiluri principale. Ar fi o a doua formă a aceleiași informații.

## 4. Ușa capcană (respinsă)
O ușă care pare scurtătură (o reclamă „câștigă 1.000 de lei”), iar labirintul se lungește.
- **De ce nu:** schimbă harta generată și scorul profilurilor, care sunt echilibrate (fiecare profil de exact 4 ori). Risc mare pentru puțină lecție.

## 5. Cardul cu progres (respinsă)
Cardul descărcat are o bară pe care o completezi săptămânal, de mână.
- **De ce nu:** e deja „0 din X lei” pe card. Fără salvarea datelor (nu folosim cookie-uri), progresul nu poate fi ținut minte.

## 6. Ce ar alege alt profil (respinsă)
La fiecare răscruce, după alegere, vezi ce ar fi ales alt profil.
- **De ce nu:** încetinește drumul prin labirint și transformă întrebările într-un test cu „răspuns corect”. Jocul spune clar că nu există răspuns greșit.

## Cum e construit
- `provocare.js`: logica, fără DOM, testată în `teste/provocare.test.js`. Socotește în bani întregi (lei × 100), cu aceeași regulă ca cardul: săptămâni = cost ÷ pe săptămână, rotunjit în sus, cel puțin 1.
- `joc.js` desenează provocarea sub card și o redesenează când schimbi costul sau suma pe săptămână.
