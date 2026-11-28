// banking-date.js: datele Banking v3, copiate din CONTINUT.md (sursa de adevăr).
// Dacă schimbați ceva în CONTINUT.md, schimbați și aici. Monedele cripto stau separat, în zona-risc-date.js.
// Toate cifrele de aici sunt inventate pentru joc, nu o prognoză. Pe ecran apare marcajul scurt „(cifră inventată pentru joc)”.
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
    { id: 'cripto', nume: 'Cripto', apareLuna: 9, propozitie: 'Monede digitale inventate pentru joc.', ceaMaiProastaLuna: -50 }
  ],

  // Cărțile de deblocare (CONTINUT.md, „Cărțile de deblocare”). Cripto: textele vin din zona-risc-date.js.
  carti: {
    3: 'Acum poți împrumuta bani statului și primești dobândă. Aproape nu scade. În joc, cea mai proastă lună: −1%. (cifră inventată pentru joc)',
    5: 'Acum poți cumpăra bucăți din firme. Primele 6: Consum și Tehnologie. Crește mai mult, dar poate și să scadă. În joc, cea mai proastă lună: −20%. (cifră inventată pentru joc)',
    6: 'Au apărut încă 9 firme: Energie, Sănătate și Bănci. Domeniile nu se mișcă la fel.',
    7: 'Acum poți pune bani în aur. Se mișcă și el, dar mai puțin decât acțiunile. În joc, cea mai proastă lună: −8%. (cifră inventată pentru joc)'
  },

  // Domeniile Acțiunilor și luna în care apar (valurile din CONTINUT.md)
  domenii: [
    { id: 'consum', nume: 'Consum', apareLuna: 5 },
    { id: 'tehnologie', nume: 'Tehnologie', apareLuna: 5 },
    { id: 'energie', nume: 'Energie', apareLuna: 6 },
    { id: 'banci', nume: 'Bănci', apareLuna: 6 },
    { id: 'sanatate', nume: 'Sănătate', apareLuna: 6 }
  ],

  // Cele 15 firme. NEVERIFICATE: numele sunt provizorii (CONTINUT.md), echipa vine cu numele finale
  // și le verifică (Google, ONRC). Niciun nume nu e declarat „liber”.
  // profil: calma / medie / sare (cât de tare urmează mișcarea domeniului, vezi parametri.profil)
  firme: [
    { id: 'covrigulDeAur', nume: 'Covrigul de Aur', domeniu: 'consum', ceFace: 'covrigării în tot orașul', profil: 'calma', neverificat: true },
    { id: 'melculExpres', nume: 'Melcul Expres', domeniu: 'consum', ceFace: 'livrează colete', profil: 'medie', neverificat: true },
    { id: 'nastureOnline', nume: 'Nasture Online', domeniu: 'consum', ceFace: 'magazin de haine online', profil: 'sare', neverificat: true },
    { id: 'bufnitaCloud', nume: 'Bufnița Cloud', domeniu: 'tehnologie', ceFace: 'servere pentru alte firme', profil: 'calma', neverificat: true },
    { id: 'licuriciApps', nume: 'Licurici Apps', domeniu: 'tehnologie', ceFace: 'aplicații pentru telefon', profil: 'medie', neverificat: true },
    { id: 'zmeuGames', nume: 'Zmeu Games', domeniu: 'tehnologie', ceFace: 'jocuri video', profil: 'sare', neverificat: true },
    { id: 'prizaBuna', nume: 'Priza Bună', domeniu: 'energie', ceFace: 'aduce curentul în case', profil: 'calma', neverificat: true },
    { id: 'floareaSoarelui', nume: 'Floarea-Soarelui', domeniu: 'energie', ceFace: 'panouri solare', profil: 'medie', neverificat: true },
    { id: 'morisca', nume: 'Morișca', domeniu: 'energie', ceFace: 'turbine eoliene', profil: 'sare', neverificat: true },
    { id: 'seifulVerde', nume: 'Seiful Verde', domeniu: 'banci', ceFace: 'bancă pentru familii', profil: 'calma', neverificat: true },
    { id: 'stupCredit', nume: 'Stup Credit', domeniu: 'banci', ceFace: 'împrumuturi pentru firme mici', profil: 'medie', neverificat: true },
    { id: 'rachetaPlati', nume: 'Racheta Plăți', domeniu: 'banci', ceFace: 'plăți cu telefonul', profil: 'sare', neverificat: true },
    { id: 'musetelFarm', nume: 'Mușețel Farm', domeniu: 'sanatate', ceFace: 'medicamente obișnuite', profil: 'calma', neverificat: true },
    { id: 'zambetDental', nume: 'Zâmbet Dental', domeniu: 'sanatate', ceFace: 'clinici dentare', profil: 'medie', neverificat: true },
    { id: 'ghiocelBio', nume: 'Ghiocel Bio', domeniu: 'sanatate', ceFace: 'cercetează medicamente noi', profil: 'sare', neverificat: true }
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
      covrigulDeAur: { 6: 1.05 }, // știrea din luna 5 (firma tocmai a apărut) se vede la trecerea în luna 6
      zmeuGames: { 6: 1.12, 11: 0.78 },
      ghiocelBio: { 9: 1.12 }
    }
  },

  // Știrile. nivel: stire | flash | breaking. tinta: piata | domeniu | firma | depozit | titluri | aur.
  // directie: 1 (↑), -1 (↓), 0 (=). Știrile cripto sunt în zona-risc-date.js.
  stiri: [
    // Consum
    { id: 'covrig-orase', nivel: 'stire', tinta: 'firma', id2: 'covrigulDeAur', directie: 1, text: 'Covrigul de Aur deschide covrigării în încă trei orașe.' },
    { id: 'covrig-faina', nivel: 'stire', tinta: 'firma', id2: 'covrigulDeAur', directie: -1, text: 'S-a scumpit făina. Covrigii costă cu 50 de bani mai mult.' },
    { id: 'melc-reduceri', nivel: 'flash', tinta: 'firma', id2: 'melculExpres', directie: 1, text: 'Reduceri mari de sărbători: Melcul Expres livrează de două ori mai multe colete.' },
    { id: 'melc-atac', nivel: 'breaking', tinta: 'firma', id2: 'melculExpres', directie: -1, text: 'Atac informatic: site-ul Melcul Expres e căzut de două zile.' },
    { id: 'nasture-geaca', nivel: 'flash', tinta: 'firma', id2: 'nastureOnline', directie: 1, text: 'Geaca de la Nasture Online e peste tot în pauza mare.' },
    { id: 'nasture-poze', nivel: 'flash', tinta: 'firma', id2: 'nastureOnline', directie: -1, text: 'Nasture Online: hainele vin altfel decât în poze. Clienții cer banii înapoi.' },
    { id: 'consum-sarbatori', nivel: 'stire', tinta: 'domeniu', id2: 'consum', directie: 1, text: 'Oamenii cumpără mai mult de sărbători. Consumul e pe plus.' },
    // Tehnologie
    { id: 'bufnita-spitale', nivel: 'stire', tinta: 'firma', id2: 'bufnitaCloud', directie: 1, text: 'Bufnița Cloud semnează un contract cu o rețea de spitale.' },
    { id: 'bufnita-cazut', nivel: 'stire', tinta: 'firma', id2: 'bufnitaCloud', directie: -1, text: 'Serverele Bufnița Cloud au căzut o oră. Clienții se plâng.' },
    { id: 'licurici-prima', nivel: 'stire', tinta: 'firma', id2: 'licuriciApps', directie: 1, text: 'Aplicația nouă de la Licurici Apps e prima în magazinul de aplicații.' },
    { id: 'licurici-date', nivel: 'flash', tinta: 'firma', id2: 'licuriciApps', directie: -1, text: 'Licurici Apps a pierdut datele unor utilizatori.' },
    { id: 'zmeu-trailer', nivel: 'flash', tinta: 'firma', id2: 'zmeuGames', directie: 1, text: 'Trailerul noului joc de la Zmeu Games are un milion de vizualizări într-o zi.' },
    { id: 'zmeu-buguri', nivel: 'flash', tinta: 'firma', id2: 'zmeuGames', directie: -1, text: 'Lansare cu probleme: jucătorii se plâng de buguri la jocul Zmeu.' },
    { id: 'tehnologie-atac', nivel: 'stire', tinta: 'domeniu', id2: 'tehnologie', directie: -1, text: 'Atac informatic la mai multe firme de tehnologie. Tot domeniul scade.' },
    // Energie
    { id: 'priza-stalpi', nivel: 'stire', tinta: 'firma', id2: 'prizaBuna', directie: 0, text: 'Priza Bună schimbă stâlpii vechi din trei cartiere.' },
    { id: 'floarea-scoli', nivel: 'stire', tinta: 'firma', id2: 'floareaSoarelui', directie: 1, text: 'Floarea-Soarelui pune panouri solare pe acoperișurile a 30 de școli.' },
    { id: 'floarea-stat', nivel: 'flash', tinta: 'firma', id2: 'floareaSoarelui', directie: 1, text: 'Statul dă bani pentru panouri solare pe case. Floarea-Soarelui are comenzi pentru un an.' },
    { id: 'morisca-vant', nivel: 'flash', tinta: 'firma', id2: 'morisca', directie: 1, text: 'O lună cu vânt mult: turbinele Morișca produc record.' },
    { id: 'morisca-furtuna', nivel: 'flash', tinta: 'firma', id2: 'morisca', directie: -1, text: 'O furtună a stricat două turbine Morișca.' },
    { id: 'energie-toamna', nivel: 'stire', tinta: 'domeniu', id2: 'energie', directie: -1, text: 'O toamnă înnorată și fără vânt. Toată energia verde produce mai puțin.' },
    // Bănci
    { id: 'seif-agentii', nivel: 'stire', tinta: 'firma', id2: 'seifulVerde', directie: 1, text: 'Seiful Verde deschide agenții în orașe mici.' },
    { id: 'stup-ateliere', nivel: 'stire', tinta: 'firma', id2: 'stupCredit', directie: 1, text: 'Stup Credit dă împrumuturi la 200 de ateliere noi.' },
    { id: 'stup-neplati', nivel: 'stire', tinta: 'firma', id2: 'stupCredit', directie: -1, text: 'Unele firme mici nu-și mai pot plăti împrumuturile la Stup Credit.' },
    { id: 'racheta-milion', nivel: 'flash', tinta: 'firma', id2: 'rachetaPlati', directie: 1, text: 'Racheta Plăți: un milion de oameni plătesc cu aplicația.' },
    { id: 'racheta-amenda', nivel: 'flash', tinta: 'firma', id2: 'rachetaPlati', directie: -1, text: 'Racheta Plăți a fost amendată: plățile au întârziat o săptămână.' },
    { id: 'banci-imprumuturi', nivel: 'stire', tinta: 'domeniu', id2: 'banci', directie: 1, text: 'Băncile câștigă mai mult din împrumuturi. Tot domeniul urcă.' },
    // Sănătate
    { id: 'musetel-ambalaje', nivel: 'stire', tinta: 'firma', id2: 'musetelFarm', directie: 0, text: 'Mușețel Farm își schimbă ambalajele.' },
    { id: 'zambet-clinici', nivel: 'stire', tinta: 'firma', id2: 'zambetDental', directie: 1, text: 'Zâmbet Dental deschide clinici noi în două orașe.' },
    { id: 'ghiocel-aprobat', nivel: 'flash', tinta: 'firma', id2: 'ghiocelBio', directie: 1, text: 'Ghiocel Bio: medicamentul nou a fost aprobat.' },
    { id: 'ghiocel-teste', nivel: 'flash', tinta: 'firma', id2: 'ghiocelBio', directie: -1, text: 'Ghiocel Bio: testele pentru alt medicament au ieșit prost.' },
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
    { id: 'covrig-logo', nivel: 'stire', tinta: 'firma', id2: 'covrigulDeAur', directie: 0, text: 'Covrigul de Aur și-a schimbat logo-ul.' }
  ],

  // Scenariul de prezentare: luna → știrile, în ordine. Cripto se adaugă din zona-risc-date.js (SCENARIU_CRIPTO).
  // Schimbat față de CONTINUT.md vechi: „criza trece” e în luna 11, nu în 10 (luna 10 era prea aglomerată).
  scenariu: {
    1: [],
    2: ['dobanzi-la-fel'],
    3: [],
    4: [],
    5: ['covrig-orase'],
    6: ['zmeu-trailer'],
    7: ['energie-toamna'],
    8: ['criza'],
    9: ['ghiocel-aprobat'],
    10: [],
    11: ['criza-trece', 'zmeu-buguri'],
    12: ['consum-sarbatori']
  },
  linistit: 'Lună liniștită. Nicio știre.',

  // Scopul (îl alegi la început). Sumele: ? DE VERIFICAT (PROPUNERE 1.700 la toate trei, ca regula scopului să iasă).
  scopuri: [
    { id: 'casti', nume: 'Căști noi', pentru: 'căști', suma: 1700 },            // ? DE VERIFICAT
    { id: 'excursie', nume: 'Excursia cu clasa', pentru: 'excursia cu clasa', suma: 1700 }, // ? DE VERIFICAT
    { id: 'telefon', nume: 'Un telefon', pentru: 'telefon', suma: 1700 }          // ? DE VERIFICAT
  ],

  // Surprizele (rezerva). Sumele: ? DE VERIFICAT (PROPUNERE 200 / 100 / 250).
  surprize: {
    4: { id: 'ecran', text: 'Ți-ai spart ecranul la telefon.', suma: 200 },     // ? DE VERIFICAT
    8: { id: 'cadou', text: 'Ziua mamei: vrei să-i iei un cadou.', suma: 100 },  // ? DE VERIFICAT
    11: { id: 'geaca', text: 'Ți s-a rupt geaca și e iarnă.', suma: 250 }        // ? DE VERIFICAT
  },

  texte: {
    marcaj: '(cifră inventată pentru joc)',
    subsol: 'Tipurile de investiții sunt reale. Firmele, monedele cripto (Krawel, Zbang Coin, Bism Coin, Nexus), știrile și toate cifrele din joc sunt inventate pentru joc, nu o prognoză. Nu e sfat financiar. Ca să investești cu bani reali înainte de 18 ani ai nevoie de părinți.',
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
