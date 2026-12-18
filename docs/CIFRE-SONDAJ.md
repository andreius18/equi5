# Cifre din sondaj de verificat

Lista verificată de echipă (18 decembrie 2026, 73 de răspunsuri valide) e în `CLAUDE.md`, la „Date din formularul nostru”. Mai jos sunt cifrele din sondaj care apar în proiect, dar **nu** sunt în lista aceea. Nu le-am modificat. Le verifică echipa în CSV-ul final și schimbă statusul în „corect”, „de corectat (cu cifra bună)” sau „de scos”.

Căutarea s-a făcut cu grep în tot proiectul (HTML, JS, MD, CSS), fără `inspiratie/` (unde e CSV-ul). Toate aparițiile legate de sondaj foloseau deja 73 ca total. Nu am găsit 69, 70 sau 72 de răspunsuri. Aparițiile lui 70 și 72 din cod sunt prețuri, coordonate sau timpi, fără legătură cu sondajul.

| # | Fișier | Rând | Text exact | Cifra | Unde e folosită | Status |
|---|---|---|---|---|---|---|
| 1 | `CLAUDE.md` | 163 | „64 (88%) primesc bani de la părinți” (înainte era în lista de date, acum e doar menționat ca exemplu) | 64 din 73, 88% | Doar în documentație | de verificat |
| 2 | `jocuri/labirintul/date.js` | 49 | `'19 din 73 vor să învețe despre investiții și riscurile lor.'` | 19 din 73 | **Pe ecran**, în The Maze: „Ce spun colegii” la profilul Investitorul | de verificat. Atenție: 19 (26%) e în lista verificată, dar pentru **impulsivitate**, nu pentru „vor să învețe despre investiții”. |
| 3 | `jocuri/labirintul/CONTINUT.md` | 41 | „**Ce spun colegii:** 19 din 73 vor să învețe despre investiții și riscurile lor.” | 19 din 73 | Documentația The Maze (aceeași frază ca la #2) | de verificat (la fel ca #2) |
| 4 | `jocuri/bursa/CONTINUT.md` | 29 | „19 din 73 de colegi (26%) vor să învețe despre investiții și riscuri.” | 19 din 73, 26% | Documentația Banking | de verificat (la fel ca #2) |
| 5 | `jocuri/bursa/CONTINUT.md` | 24 | „Cifrele despre elevi vin doar din formular: 19 din 73 și 23 din 73.” | 19 din 73 | Documentația Banking (trimite la #4) | de verificat (la fel ca #2) |
| 6 | `jocuri/labirintul/date.js` | 58 | `'25 din 73 vor să învețe cum să economisească pentru ceva important.'` | 25 din 73 | **Pe ecran**, în The Maze: „Ce spun colegii” la profilul Generosul | de verificat. Atenție: 25 (34%) e în lista verificată, dar pentru „Habar n-am cât am cheltuit”. |
| 7 | `jocuri/labirintul/CONTINUT.md` | 47 | „**Ce spun colegii:** 25 din 73 vor să învețe cum să economisească pentru ceva important.” | 25 din 73 | Documentația The Maze (aceeași frază ca la #6) | de verificat (la fel ca #6) |
| 8 | `jocuri/familia/CONTINUT.md` | 40 | „36% vor să învețe să-și facă un buget.” | 36% | Documentația The Breadwinner | de verificat |
| 9 | `jocuri/familia/CONTINUT.md` | 522 | „Formular: 36 din 73 (49%).” la măsurătoarea „Estimarea cheltuielilor” | 36 din 73, 49% | Documentația The Breadwinner | cifra e în listă (impulsivitate + lipsa obiectivului), dar e pusă lângă estimarea cheltuielilor. De verificat dacă e întrebarea potrivită. |
| 10 | `jocuri/familia/INDICATORI.md` | 20 | „36 din 73 (49%) spun că obstacolul principal în economisire e impulsivitatea sau lipsa unui obiectiv clar.” | 36 din 73, 49% | Punctul de pornire al măsurătorii 1 (estimarea) | cifra e corectă; de verificat doar legătura cu estimarea (ca la #9) |

## Ce apare pe ecran
Pe ecran apar doar rândurile #2 și #6, în The Maze. Restul sunt în documentație. Ca să verificați cele două fraze de pe ecran, căutați în CSV întrebările despre „ce vrei să înveți” (investiții, economisit pentru ceva important).

## Adăugat după verificarea independentă
| # | Fișier | Rând | Text exact | Cifra | Unde e folosită | Status |
|---|---|---|---|---|---|---|
| 11 | `jocuri/familia/CONTINUT.md` | 523 | „Formular: 30 din 73 (41%).” la măsurătoarea „Cumpărat după plan” | 30 din 73, 41% | Documentația The Breadwinner | cifra e în listă (pun bani deoparte regulat), dar e pusă lângă „cumpărat după plan”. De verificat dacă e întrebarea potrivită. |
| 12 | `jocuri/labirintul/date.js` | 22 | `'23 din 73 au cumpărat ceva văzut pe TikTok sau Instagram și au regretat.'` | 23 din 73 | **Pe ecran**, în The Maze | cifra e corectă; formularea („TikTok sau Instagram”) e mai îngustă decât întrebarea („reclame / TikTok / influencer”). De verificat formularea. |
