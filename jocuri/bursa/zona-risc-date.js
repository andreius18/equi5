// zona-risc-date.js: textele Zonei de risc (Banking v3), copiate din CONTINUT.md.
// CONTINUT.md e sursa de adevăr: dacă schimbați acolo, schimbați și aici.
// Toate cifrele din joc sunt inventate pentru joc, nu o prognoză.
// Unde CONTINUT.md scrie „? DE VERIFICAT”, aici e null + TODO. Jocul merge și cu null (prețul stă pe loc, pe ecran apare „?”).

// Monedele, în ordinea din listă. id-urile sunt interne (nu apar pe ecran) și nu sunt tickere.
var MONEDE = [
  { id: 'zbangCoin', nume: 'Zbang Coin', apareLuna: 9,
    poveste: 'Promovată de @tavi.trending. Urcă foarte mult, apoi se prăbușește și termină sub prețul de start.',
    ceaMaiProastaLuna: null }, // TODO DE VERIFICAT (CONTINUT.md, „Cele 4 monede”)
  { id: 'krawel', nume: 'Krawel', apareLuna: 9,
    poveste: 'Scade treptat. Echipa care a făcut-o nu mai postează nimic. Termină sub prețul de start.',
    ceaMaiProastaLuna: null }, // TODO DE VERIFICAT
  { id: 'bismCoin', nume: 'Bism Coin', apareLuna: 10,
    poveste: 'Urcă și termină pe plus, dar cu scăderi mari pe drum. Doar știri neutre: mișcarea vine din piață, nu din știri.',
    ceaMaiProastaLuna: null }, // TODO DE VERIFICAT
  { id: 'nexus', nume: 'Nexus', apareLuna: 10,
    poveste: 'Sare mult în sus și în jos și termină aproape de unde a pornit. Doar știri neutre și de piață.',
    ceaMaiProastaLuna: null } // TODO DE VERIFICAT
];

// Cum se mișcă fiecare monedă în scenariu: moneda → { luna: înmulțitorul prețului la începutul lunii aceleia }.
// Cifre inventate pentru joc, nu o prognoză (PROPUNERE acceptată, vezi PLAN-BANKING.md). Prețul de start e 100.
// Trebuie să respecte regula jocului: toate 4 la un loc termină sub Acțiuni, pe aceeași perioadă (testat).
var PARAMETRI_CRIPTO = {
  zbangCoin: { 10: 1.6, 11: 0.75, 12: 0.5 }, // 100 → 160 (viral) → 120 → 60 (prăbușire): sub prețul din luna 9
  krawel: { 10: 0.92, 11: 0.85, 12: 0.9 },   // scade treptat: 100 → 70
  bismCoin: { 11: 0.65, 12: 1.75 },          // −35%, apoi termină pe plus: 100 → 65 → 114
  nexus: { 11: 1.25, 12: 0.8 }               // sare și termină de unde a pornit: 100 → 125 → 100
};

// Știrile. nivel: stire | flash | breaking. directie: 1 (↑), -1 (↓), 0 (= nu mișcă).
var STIRI_CRIPTO = [
  // Zbang Coin (povestea cu influencerul)
  { id: 'zbang-postare', moneda: 'zbangCoin', nivel: 'flash', directie: 1, text: '@tavi.trending a postat despre Zbang Coin: „Moneda anului. Cine nu intră acum, regretă.”' },
  { id: 'zbang-viral', moneda: 'zbangCoin', nivel: 'breaking', directie: 1, text: 'Zbang Coin e viral. Toată lumea vorbește despre moneda asta.' },
  { id: 'zbang-platit', moneda: 'zbangCoin', nivel: 'flash', directie: -1, text: '@tavi.trending recunoaște că a fost plătit să facă reclamă și n-a spus.' },
  { id: 'zbang-prabusire', moneda: 'zbangCoin', nivel: 'breaking', directie: -1, text: 'Zbang Coin se prăbușește. Mulți au cumpărat la vârf.' },
  // Krawel
  { id: 'krawel-nu-posteaza', moneda: 'krawel', nivel: 'stire', directie: -1, text: 'Echipa Krawel nu mai postează nimic de două luni.' },
  { id: 'krawel-site', moneda: 'krawel', nivel: 'flash', directie: -1, text: 'Site-ul Krawel nu mai merge. Nimeni nu răspunde la mesaje.' },
  { id: 'krawel-o-zi', moneda: 'krawel', nivel: 'stire', directie: 1, text: 'Krawel urcă o zi, fără niciun motiv anunțat.' },
  // Bism Coin (doar știri neutre)
  { id: 'bism-misca', moneda: 'bismCoin', nivel: 'stire', directie: 0, text: 'Bism Coin urcă și coboară mult săptămâna asta, fără o știre anume.' },
  { id: 'bism-analist', moneda: 'bismCoin', nivel: 'stire', directie: 0, text: 'Un analist zice că Bism Coin va crește. Altul zice că va scădea.' },
  // Nexus (doar știri neutre)
  { id: 'nexus-misca', moneda: 'nexus', nivel: 'stire', directie: 0, text: 'Nexus urcă și coboară mult săptămâna asta, fără o știre anume.' },
  { id: 'nexus-analist', moneda: 'nexus', nivel: 'stire', directie: 0, text: 'Un analist zice că Nexus va crește. Altul zice că va scădea.' }
];

// Scenariul de prezentare, doar partea cu Zona de risc: luna → știrile, în ordine (CONTINUT.md, „Scenariul de prezentare”).
var SCENARIU_CRIPTO = {
  9: ['zbang-postare'],
  10: ['zbang-viral'],
  11: ['zbang-platit', 'krawel-nu-posteaza'],
  12: ['zbang-prabusire', 'bism-misca']
};

var TEXTE_ZONA = {
  eticheta: 'Zona de risc',
  marcaj: '(cifră inventată pentru joc)',
  // {X} și {Y}: TODO DE VERIFICAT. Dacă lipsesc, pe ecran apare „?”.
  avertizare: 'Monedele de aici sunt inventate pentru joc. În joc, într-o singură lună pot urca până la +{X}% sau scădea până la −{Y}%. Banii puși aici pot să scadă mult. (cifră inventată pentru joc)',
  intru: 'Intru în Zona de risc',
  maiGandesc: 'Mă mai gândesc',
  // Cărțile de deblocare: luna 9 (hotărâtă de echipă, vezi PLAN-BANKING.md) și luna 10 (CONTINUT.md).
  carteLuna9: 'A apărut Zona de risc: două monede digitale inventate, Zbang Coin și Krawel.',
  carteLuna10: 'În Zona de risc au apărut încă 2 monede: Bism Coin și Nexus.',
  randFinal: '100 de lei puși aici când a apărut au ajuns la',
  reguli: 'Firmele, monedele cripto (Krawel, Zbang Coin, Bism Coin, Nexus), oamenii și știrile sunt inventate.',
  subsol: 'Tipurile de investiții sunt reale. Firmele, monedele cripto (Krawel, Zbang Coin, Bism Coin, Nexus), știrile și toate cifrele din joc sunt inventate pentru joc, nu o prognoză. Nu e sfat financiar. Ca să investești cu bani reali înainte de 18 ani ai nevoie de părinți.'
};

// Parametrii avertizării (X și Y din text). Cifre inventate pentru joc: cea mai mare urcare și cea mai mare scădere
// dintr-o lună în joc (testat că scenariul nu le depășește).
var AVERTIZARE_PARAM = { X: 80, Y: 50 };

if (typeof module !== 'undefined') {
  module.exports = { MONEDE: MONEDE, PARAMETRI_CRIPTO: PARAMETRI_CRIPTO, STIRI_CRIPTO: STIRI_CRIPTO,
    SCENARIU_CRIPTO: SCENARIU_CRIPTO, TEXTE_ZONA: TEXTE_ZONA, AVERTIZARE_PARAM: AVERTIZARE_PARAM };
}
