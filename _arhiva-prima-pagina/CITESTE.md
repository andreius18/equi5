# Prima pagină veche (arhivă)

Mutată aici în sesiunea 3A (18 decembrie 2026), când am început prima pagină nouă (Promptul 3, `docs/PROMPT-3.md`). Nu se mai încarcă de nicăieri; o păstrăm ca s-o putem consulta sau aduce înapoi.

- `index.html`: copia paginii vechi (ecranul de încărcare cu logo-ul care se umple + cele 3 panouri colorate). Căile din ea (`css/`, `js/`, `assets/`) erau relative la rădăcina site-ului, deci deschisă de aici nu se mai vede corect.
- `css/home.css`: aspectul paginii vechi, cu culorile vechi (`--bursa`, `--familia`, `--labirintul`, `--hartie`).
- `js/intro.js`: ecranul de încărcare (o dată pe sesiune, cheia `equi5-intro` din `sessionStorage`).
- `js/panels.js`: extinderea panourilor (hover, tap, tastatură).

`js/emblems.js` NU e aici: îl folosesc și jocurile (fasciculul de linii din fundal) și noua pagină.

Ca s-o aduceți înapoi: mutați cele 3 fișiere la loc (`css/home.css`, `js/intro.js`, `js/panels.js`) și puneți `index.html` de aici peste cel din rădăcină. Regulile ei de sticlă (`body.acasa .buton`, `.credit`) au fost scoase din `css/sticla.css` în 3A; sunt în istoria git, în commitul `d73b34a`.
