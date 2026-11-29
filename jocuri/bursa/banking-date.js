// banking-date.js: datele Banking v3, copiate din CONTINUT.md (sursa de adevăr).
// Dacă schimbați ceva în CONTINUT.md, schimbați și aici. Monedele cripto stau separat, în zona-risc-date.js.
// null = nehotărât încă (DE VERIFICAT). Jocul merge și cu null.

var BANKING_DATE = {
  // Banii jucătorului (inventat pentru joc, nu o prognoză)
  bani: {
    start: 1000,   // toți în Pușculiță
    buzunar: 100   // la începutul fiecărei luni, din luna 1, intră singuri în Pușculiță
  },
  luni: 12,

  // Cele 6 tipuri, de la sigur spre riscant. Ordinea contează: e și ordinea în care se iau banii la surprize.
  // ceaMaiProastaLuna: cifra de pe carte (PROPUNERE din CONTINUT.md), în procente.
  tipuri: [
    { id: 'pusculita', nume: 'Pușculiță', apareLuna: 1, propozitie: 'Banii tăi la îndemână.', ceaMaiProastaLuna: 0 },
    { id: 'depozit', nume: 'Depozit', apareLuna: 1,
      propozitie: 'Lași banii la bancă și primești puțin în plus în fiecare lună.', ceaMaiProastaLuna: 0 },
    { id: 'titluri', nume: 'Titluri de stat', apareLuna: 3,
      propozitie: 'Împrumuți bani statului și primești dobândă.', ceaMaiProastaLuna: -1 },
    { id: 'actiuni', nume: 'Acțiuni', apareLuna: 5,
      propozitie: 'Bucăți mici din firme. Câștigi când firmele merg bine.', ceaMaiProastaLuna: -20 },
    { id: 'aur', nume: 'Aur', apareLuna: 7, propozitie: 'Aur, fără să-l ții în casă.', ceaMaiProastaLuna: -8 },
    { id: 'cripto', nume: 'Cripto', apareLuna: 9, propozitie: 'Monede digitale. Urcă și coboară mult.', ceaMaiProastaLuna: -50 }
  ],

  // Cărțile de deblocare (CONTINUT.md, „Cărțile de deblocare”). Cripto: textele vin din zona-risc-date.js.
  carti: {
    3: 'Acum poți împrumuta bani statului și primești dobândă. Aproape nu scade. În joc, cea mai proastă lună: −1%.',
    5: 'Acum poți cumpăra bucăți din firme. Primele 7: Consum și Tehnologie. Crește mai mult, dar poate și să scadă. În joc, cea mai proastă lună: −20%.',
    6: 'Au apărut încă 8 firme: Energie, Sănătate și Bănci. Domeniile nu se mișcă la fel.',
    7: 'Acum poți pune bani în aur. Se mișcă și el, dar mai puțin decât acțiunile. În joc, cea mai proastă lună: −8%.'
  },

  // Domeniile Acțiunilor și luna în care apar (valurile din CONTINUT.md)
  domenii: [
    { id: 'consum', nume: 'Consum', apareLuna: 5 },
    { id: 'tehnologie', nume: 'Tehnologie', apareLuna: 5 },
    { id: 'energie', nume: 'Energie', apareLuna: 6 },
    { id: 'banci', nume: 'Bănci', apareLuna: 6 },
    { id: 'sanatate', nume: 'Sănătate', apareLuna: 6 }
  ],

  // Cele 15 firme, cu numele finale ale echipei, scrise exact cum sunt (unele cu litere mici).
  // Verificate de echipă pe Google și ONRC: neverificat: false. ceFace e o descriere generică, fără branduri reale.
  // profil: calma / medie / sare (cât de tare urmează mișcarea domeniului, vezi parametri.profil).
  // În fiecare domeniu, media profilurilor e 1 (la fel ca domeniul): Tehnologie calmă+medie+medie+sare, Energie calmă+sare.
  firme: [
    { id: 'pomme', nume: 'Pomme', domeniu: 'consum', ceFace: 'telefoane și laptopuri', motto: 'Simplu. Splendid. Inteligent.', profil: 'calma', neverificat: false },
    { id: 'shoppa', nume: 'shoppa', domeniu: 'consum', ceFace: 'magazin online', motto: 'Prețurile nu te pot aștepta la nesfârșit!', profil: 'medie', neverificat: false },
    { id: 'trendable', nume: 'trendable', domeniu: 'consum', ceFace: 'haine la modă, online', motto: 'Nu lăsa trendurile să te poarte pe tine.', profil: 'sare', neverificat: false },
    { id: 'skyCloud', nume: 'SkyCloud', domeniu: 'tehnologie', ceFace: 'spațiu de stocare online', motto: 'Acces necondiționat la amintirile tale. Oriunde. Oricând.', profil: 'calma', neverificat: false },
    { id: 'lumenLabs', nume: 'Lumen Labs', domeniu: 'tehnologie', ceFace: 'programe inteligente pentru firme', motto: 'Genial de rapid. Inteligent.', profil: 'medie', neverificat: false },
    { id: 'bleuApps', nume: 'bleu apps', domeniu: 'tehnologie', ceFace: 'aplicații pentru telefon', motto: 'Toată lumea e LIVE. Tu?', profil: 'medie', neverificat: false },
    { id: 'kiteGames', nume: 'Kite Games', domeniu: 'tehnologie', ceFace: 'jocuri video', motto: 'Încă un nivel. Încă unul.', profil: 'sare', neverificat: false },
    { id: 'genPower', nume: 'Gen Power', domeniu: 'energie', ceFace: 'aduce curentul în case', motto: 'Tehnologie de ultimă generație pentru noua generație.', profil: 'calma', neverificat: false },
    { id: 'sunlike', nume: 'sunlike', domeniu: 'energie', ceFace: 'panouri solare și baterii', motto: 'Chiar și când crezi că nu mai ai net.', profil: 'sare', neverificat: false },
    { id: 'moneyNest', nume: 'Money Nest', domeniu: 'banci', ceFace: 'economii pentru familii', motto: 'Banii tăi în confortul lor propriu.', profil: 'calma', neverificat: false },
    { id: 'creditCon', nume: 'CreditCon', domeniu: 'banci', ceFace: 'împrumuturi', motto: 'Finanțare inteligentă pentru fiecare plan de-al tău.', profil: 'medie', neverificat: false },
    { id: 'safelake', nume: 'safelake', domeniu: 'banci', ceFace: 'plăți și conturi online', motto: 'Și datele tale au nevoie de un adăpost.', profil: 'sare', neverificat: false },
    { id: 'obioProducts', nume: 'obio products', domeniu: 'sanatate', ceFace: 'produse naturale', motto: 'Natural, pur și simplu.', profil: 'calma', neverificat: false },
    { id: 'shinedent', nume: 'Shinedent', domeniu: 'sanatate', ceFace: 'clinici dentare', motto: 'Strălucirea pe care o meriți.', profil: 'medie', neverificat: false },
    { id: 'neoPharma', nume: 'NeoPharma', domeniu: 'sanatate', ceFace: 'cercetează medicamente noi', motto: 'Grija de a fi bine.', profil: 'sare', neverificat: false }
  ],

  // Cum se mișcă totul în scenariul de prezentare (cifre inventate pentru joc, nu o prognoză; PROPUNERE, hotărâtă în PLAN-BANKING.md).
  // Un înmulțitor pe lună se aplică la începutul lunii, odată cu știrile ei (1.05 = +5%). Lipsă = nu mișcă.
  parametri: {
    depozitDobandaLuna: 0.004, // +0,4% pe lună, pe banii care au stat toată luna (reglat de la 0,3% ca regula scopului să iasă)
    titluri: { implicit: 1.005, 8: 0.99 },               // +0,5% pe lună; în criză −1%
    aur: { 8: 1.0, 9: 1.01, 10: 0.97, 11: 1.01, 12: 1.02 }, // se mișcă puțin; în criză stă
    piata: { 5: 1.02, 6: 1.02, 7: 1.02, 9: 1.04, 10: 1.05, 12: 1.03 }, // toată piața de acțiuni, fără criză
    domenii: {                                             // pe lângă piață (se înmulțesc)
      consum: { 8: 0.94, 12: 1.05 },
      tehnologie: { 8: 0.80, 11: 1.15 },
      energie: { 7: 0.95, 8: 0.88, 11: 1.08 },
      banci: { 8: 0.80, 11: 1.15 },
      sanatate: { 8: 0.95, 11: 1.03 }
    },
    // cât de tare urmează o firmă mișcarea domeniului: calmă jumătate, medie la fel, sare de 1,5 ori (media: la fel ca domeniul)
    profil: { calma: 0.5, medie: 1.0, sare: 1.5 },
    // știri despre o singură firmă (se înmulțesc după profil)
    firme: {
      pomme: { 6: 1.05 }, // știrea din luna 5 (firma tocmai a apărut) se vede la trecerea în luna 6
      kiteGames: { 6: 1.12, 11: 0.78 },
      neoPharma: { 9: 1.12 }
    }
  },

  // Știrile. nivel: stire | flash | breaking. tinta: piata | domeniu | firma | depozit | titluri | aur.
  // directie: 1 (↑), -1 (↓), 0 (=). Știrile cripto sunt în zona-risc-date.js.
  stiri: [
    // Consum
    { id: 'pomme-telefon', nivel: 'stire', tinta: 'firma', id2: 'pomme', directie: 1, text: 'Pomme lansează un telefon nou. Se fac cozi la magazine.' },
    { id: 'pomme-cipuri', nivel: 'stire', tinta: 'firma', id2: 'pomme', directie: -1, text: 'S-au scumpit cipurile. Telefoanele Pomme costă mai mult.' },
    { id: 'shoppa-reduceri', nivel: 'flash', tinta: 'firma', id2: 'shoppa', directie: 1, text: 'Reduceri mari de sărbători: shoppa trimite de două ori mai multe colete.' },
    { id: 'shoppa-atac', nivel: 'breaking', tinta: 'firma', id2: 'shoppa', directie: -1, text: 'Atac informatic: site-ul shoppa e căzut de două zile.' },
    { id: 'trendable-geaca', nivel: 'flash', tinta: 'firma', id2: 'trendable', directie: 1, text: 'Geaca de la trendable e peste tot în pauza mare.' },
    { id: 'trendable-poze', nivel: 'flash', tinta: 'firma', id2: 'trendable', directie: -1, text: 'trendable: hainele vin altfel decât în poze. Clienții cer banii înapoi.' },
    { id: 'consum-sarbatori', nivel: 'stire', tinta: 'domeniu', id2: 'consum', directie: 1, text: 'Oamenii cumpără mai mult de sărbători. Consumul e pe plus.' },
    // Tehnologie
    { id: 'skycloud-spitale', nivel: 'stire', tinta: 'firma', id2: 'skyCloud', directie: 1, text: 'SkyCloud semnează un contract cu o rețea de spitale.' },
    { id: 'skycloud-cazut', nivel: 'stire', tinta: 'firma', id2: 'skyCloud', directie: -1, text: 'Serverele SkyCloud au căzut o oră. Clienții se plâng.' },
    { id: 'lumen-angajeaza', nivel: 'stire', tinta: 'firma', id2: 'lumenLabs', directie: 0, text: 'Lumen Labs angajează 100 de programatori.' },
    { id: 'bleu-prima', nivel: 'stire', tinta: 'firma', id2: 'bleuApps', directie: 1, text: 'Aplicația nouă de la bleu apps e prima în magazinul de aplicații.' },
    { id: 'bleu-date', nivel: 'flash', tinta: 'firma', id2: 'bleuApps', directie: -1, text: 'bleu apps a pierdut datele unor utilizatori.' },
    { id: 'kite-trailer', nivel: 'flash', tinta: 'firma', id2: 'kiteGames', directie: 1, text: 'Trailerul noului joc de la Kite Games are un milion de vizualizări într-o zi.' },
    { id: 'kite-buguri', nivel: 'flash', tinta: 'firma', id2: 'kiteGames', directie: -1, text: 'Lansare cu probleme: jucătorii se plâng de buguri la noul joc Kite Games.' },
    { id: 'tehnologie-atac', nivel: 'stire', tinta: 'domeniu', id2: 'tehnologie', directie: -1, text: 'Atac informatic la mai multe firme de tehnologie. Tot domeniul scade.' },
    // Energie
    { id: 'genpower-stalpi', nivel: 'stire', tinta: 'firma', id2: 'genPower', directie: 0, text: 'Gen Power schimbă stâlpii vechi din trei cartiere.' },
    { id: 'sunlike-scoli', nivel: 'stire', tinta: 'firma', id2: 'sunlike', directie: 1, text: 'sunlike pune panouri solare pe acoperișurile a 30 de școli.' },
    { id: 'sunlike-stat', nivel: 'flash', tinta: 'firma', id2: 'sunlike', directie: 1, text: 'Statul dă bani pentru panouri solare pe case. sunlike are comenzi pentru un an.' },
    { id: 'energie-toamna', nivel: 'stire', tinta: 'domeniu', id2: 'energie', directie: -1, text: 'O toamnă înnorată și fără vânt. Toată energia verde produce mai puțin.' },
    // Bănci
    { id: 'moneynest-agentii', nivel: 'stire', tinta: 'firma', id2: 'moneyNest', directie: 1, text: 'Money Nest deschide agenții în orașe mici.' },
    { id: 'creditcon-ateliere', nivel: 'stire', tinta: 'firma', id2: 'creditCon', directie: 1, text: 'CreditCon dă împrumuturi la 200 de ateliere noi.' },
    { id: 'creditcon-neplati', nivel: 'stire', tinta: 'firma', id2: 'creditCon', directie: -1, text: 'Unele firme mici nu-și mai pot plăti împrumuturile la CreditCon.' },
    { id: 'safelake-milion', nivel: 'flash', tinta: 'firma', id2: 'safelake', directie: 1, text: 'safelake: un milion de oameni plătesc cu aplicația.' },
    { id: 'safelake-amenda', nivel: 'flash', tinta: 'firma', id2: 'safelake', directie: -1, text: 'safelake a fost amendată: plățile au întârziat o săptămână.' },
    { id: 'banci-imprumuturi', nivel: 'stire', tinta: 'domeniu', id2: 'banci', directie: 1, text: 'Băncile câștigă mai mult din împrumuturi. Tot domeniul urcă.' },
    // Sănătate
    { id: 'obio-ambalaje', nivel: 'stire', tinta: 'firma', id2: 'obioProducts', directie: 0, text: 'obio products își schimbă ambalajele.' },
    { id: 'shinedent-clinici', nivel: 'stire', tinta: 'firma', id2: 'shinedent', directie: 1, text: 'Shinedent deschide clinici noi în două orașe.' },
    { id: 'neopharma-aprobat', nivel: 'flash', tinta: 'firma', id2: 'neoPharma', directie: 1, text: 'NeoPharma: medicamentul nou a fost aprobat.' },
    { id: 'neopharma-teste', nivel: 'flash', tinta: 'firma', id2: 'neoPharma', directie: -1, text: 'NeoPharma: testele pentru alt medicament au ieșit prost.' },
    { id: 'sanatate-raceli', nivel: 'stire', tinta: 'domeniu', id2: 'sanatate', directie: 1, text: 'Iarnă cu multe răceli: se vând mai multe medicamente.' },
    // Toată piața („Cripto scade și el” a fost tăiat: monedele apar abia în luna 9)
    { id: 'criza', nivel: 'breaking', tinta: 'piata', directie: -1, text: 'Criză: piețele din toată lumea scad. Tehnologia și Băncile pierd mult, Energia mediu, Consumul și Sănătatea puțin.' },
    { id: 'criza-trece', nivel: 'flash', tinta: 'piata', directie: 1, text: 'Semne bune: criza trece. Băncile și Tehnologia revin cel mai repede.' },
    // Depozit și titluri (niciodată BREAKING)
    { id: 'dobanzi-la-fel', nivel: 'stire', tinta: 'depozit', directie: 0, text: 'Dobânzile la depozite rămân la fel luna asta.' },
    { id: 'titluri-dobanda', nivel: 'stire', tinta: 'titluri', directie: 1, text: 'Statul plătește dobândă puțin mai mare pentru titlurile noi.' },
    // Aur
    { id: 'aur-urca', nivel: 'stire', tinta: 'aur', directie: 1, text: 'Mai mulți oameni cumpără aur, iar prețul urcă puțin.' },
    { id: 'aur-scade', nivel: 'stire', tinta: 'aur', directie: -1, text: 'Prețul aurului scade puțin luna asta.' },
    // Neutre
    { id: 'analist-actiuni', nivel: 'stire', tinta: 'piata', directie: 0, text: 'Un analist zice că acțiunile vor crește. Altul zice că vor scădea.' },
    { id: 'pomme-logo', nivel: 'stire', tinta: 'firma', id2: 'pomme', directie: 0, text: 'Pomme și-a schimbat logo-ul.' }
  ],

  // Scenariul de prezentare: luna → știrile, în ordine. Cripto se adaugă din zona-risc-date.js (SCENARIU_CRIPTO).
  // Schimbat față de CONTINUT.md vechi: „criza trece” e în luna 11, nu în 10 (luna 10 era prea aglomerată).
  scenariu: {
    1: [],
    2: ['dobanzi-la-fel'],
    3: [],
    4: [],
    5: ['pomme-telefon'],
    6: ['kite-trailer'],
    7: ['energie-toamna'],
    8: ['criza'],
    9: ['neopharma-aprobat'],
    10: [],
    11: ['criza-trece', 'kite-buguri'],
    12: ['consum-sarbatori']
  },
  linistit: 'Lună liniștită. Nicio știre.',

  // Scopul (îl alegi la început). 15 scopuri în 5 categorii, fără plafon de preț (hotărât de echipă).
  // Prețuri orientative, rotunjite; sursele sunt în CONTINUT.md („Scopul”). pentru = cum apare în „Ai strâns pentru …!”.
  // Dacă jucătorul nu găsește ce vrea, alege „Altceva”: scrie el pentru ce strânge și cât costă (alegeScopPropriu).
  categoriiScop: [
    { id: 'tehnologie', nume: 'Tehnologie' },
    { id: 'iesiri', nume: 'Ieșiri și vacanțe' },
    { id: 'sport', nume: 'Haine și sport' },
    { id: 'hobby', nume: 'Hobby și școală' },
    { id: 'cadouri', nume: 'Cadouri' }
  ],
  scopuri: [
    { id: 'casti', categorie: 'tehnologie', nume: 'Căști fără fir', pentru: 'căștile fără fir', suma: 750 },   // estimarea echipei
    { id: 'boxa', categorie: 'tehnologie', nume: 'Boxă portabilă', pentru: 'o boxă portabilă', suma: 600 },
    { id: 'ceas', categorie: 'tehnologie', nume: 'Ceas inteligent', pentru: 'un ceas inteligent', suma: 900 },
    { id: 'telefon', categorie: 'tehnologie', nume: 'Telefon', pentru: 'un telefon nou', suma: 2900 },        // estimarea echipei
    { id: 'consola', categorie: 'tehnologie', nume: 'Consolă de jocuri', pentru: 'o consolă de jocuri', suma: 2550 },
    { id: 'concert', categorie: 'iesiri', nume: 'Bilet la concert', pentru: 'biletul la concert', suma: 450 },
    { id: 'excursie', categorie: 'iesiri', nume: 'Excursia cu clasa', pentru: 'excursia cu clasa', suma: 900 }, // DE VERIFICAT
    { id: 'tabara', categorie: 'iesiri', nume: 'Tabără de vară', pentru: 'tabăra de vară', suma: 2000 },
    { id: 'adidasi', categorie: 'sport', nume: 'Adidași', pentru: 'adidași', suma: 650 },                     // estimarea echipei
    { id: 'bicicleta', categorie: 'sport', nume: 'Bicicletă', pentru: 'o bicicletă', suma: 1300 },
    { id: 'trotineta', categorie: 'sport', nume: 'Trotinetă electrică', pentru: 'o trotinetă electrică', suma: 1800 },
    { id: 'rechizite', categorie: 'hobby', nume: 'Cărți și rechizite', pentru: 'cărți și rechizite', suma: 250 }, // DE VERIFICAT
    { id: 'chitara', categorie: 'hobby', nume: 'Chitară', pentru: 'o chitară', suma: 800 },
    { id: 'curs', categorie: 'hobby', nume: 'Curs de programare', pentru: 'cursul de programare', suma: 1050 },
    { id: 'cadou', categorie: 'cadouri', nume: 'Cadou pentru familie', pentru: 'un cadou pentru familie', suma: 200 } // DE VERIFICAT
  ],
  // Sub lista de scopuri, aceeași propoziție pentru toți (fără sfat): cât strângi într-un an fără risc
  notaScop: 'Într-un an, fără să riști, poți strânge în jur de 1.700 de lei.',

  // Surprizele (rezerva). Sumele: ? DE VERIFICAT (PROPUNERE 200 / 100 / 250).
  surprize: {
    4: { id: 'ecran', text: 'Ți-ai spart ecranul la telefon.', suma: 200 },     // ? DE VERIFICAT
    8: { id: 'cadou', text: 'Ziua mamei: vrei să-i iei un cadou.', suma: 100 },  // ? DE VERIFICAT
    11: { id: 'geaca', text: 'Ți s-a rupt geaca și e iarnă.', suma: 250 }        // ? DE VERIFICAT
  },

  texte: {
    subsol: 'Nu e sfat financiar. Ca să investești cu bani reali înainte de 18 ani ai nevoie de părinți.',
    // Instrucțiunile de pe primul ecran (scurte)
    instructiuni: [
      'Ai 12 luni. Fiecare lună e o tură: citești știrile, apoi hotărăști unde ții banii.',
      'Pui sau scoți bani din Depozit, Titluri de stat, Acțiuni, Aur și, din luna 9, din Zona de risc. Ce nu pui nicăieri rămâne în Pușculiță.',
      'Atinge numele unei investiții ca să-i vezi graficul.',
      'De 3 ori vine o cheltuială neașteptată. Se plătește din Pușculiță.',
      'Când ești gata, apasă „Luna următoare”. La final vezi dacă ai strâns pentru scopul tău.'
    ],
    intrebare: 'Dacă ai avea 1.000 de lei reali, ce ai face cu ei?',
    raspunsuri: [
      { id: 'cheltui', text: 'I-aș cheltui.' },
      { id: 'deoparte', text: 'I-aș pune deoparte.' },
      { id: 'trend', text: 'I-aș pune în ceva care e în trend.' },
      { id: 'imparti', text: 'I-aș împărți în mai multe locuri și i-aș lăsa să stea.' }
    ]
  }
};

if (typeof module !== 'undefined') module.exports = BANKING_DATE;
