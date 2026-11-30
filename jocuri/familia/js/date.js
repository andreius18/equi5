// date.js: datele Familiei, copiate din jocuri/familia/CONTINUT.md.
// Dacă schimbați ceva în CONTINUT.md, schimbați și aici (sau cereți-i lui Claude Code să o facă).
// null = „?” în CONTINUT.md (DE VERIFICAT). Completați cu cifra reală, cu sursa și data în CONTINUT.md.
// Cum se folosesc datele (calcule, rezerve, colț) e în logica.js.
// Prețurile produselor sunt orientative, luate din magazine online din România, în noiembrie 2026 (surse: SURSE-PRETURI.md).
// Costurile din noiembrie (cărțile, colțul, mașina) sunt căutate pe internet în noiembrie 2026 și rotunjite.

var DATE_FAMILIA = {
  venit: 11700, // cifră inventată pentru joc: aleasă ca jucătorul atent să termine noiembrie cu ~2.000 de lei în pușculiță

  // Lunile anului de joc. Noiembrie se joacă întreg, celelalte sunt luni scurte.
  luni: ['noiembrie', 'decembrie', 'ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie'],
  // Sezonul rece (pentru gaz și curent). Restul lunilor sunt sezonul cald.
  sezonRece: ['noiembrie', 'decembrie', 'ianuarie', 'februarie', 'martie'],

  // Cheltuielile fixe, plătite automat la începutul fiecărei luni. suma în lei.
  // grupa = cum apar pe ecran. sezon: 'rece' / 'cald' = se plătește doar în sezonul lui; fără sezon = tot anul.
  fixe: [
    { id: 'rata', grupa: 'Casa', nume: 'Rata la casă', suma: 1500 },
    { id: 'impozit', grupa: 'Casa', nume: 'Impozitul pe casă și teren, pe o lună', suma: 114 },
    { id: 'asigurare-casa', grupa: 'Casa', nume: 'Asigurarea casei, pe o lună', suma: 24 },
    // Curent: echipa a dat o singură sumă (300), aceeași în ambele sezoane.
    { id: 'curent-rece', grupa: 'Facturi', sezon: 'rece', nume: 'Curent', suma: 300 },
    { id: 'curent-cald', grupa: 'Facturi', sezon: 'cald', nume: 'Curent', suma: 300 },
    // Gaz: echipa a dat „iarna 600, vara 300”; în joc sezonul rece e noiembrie–martie (sezonRece), restul e cald.
    { id: 'gaz-rece', grupa: 'Facturi', sezon: 'rece', nume: 'Gaz (încălzire + aragaz)', suma: 600 },
    { id: 'gaz-cald', grupa: 'Facturi', sezon: 'cald', nume: 'Gaz (încălzire + aragaz)', suma: 300 },
    { id: 'apa-canal', grupa: 'Facturi', nume: 'Apă și canalizare', suma: 200 },
    { id: 'gunoi', grupa: 'Facturi', nume: 'Gunoi (salubrizare)', suma: 76 },
    { id: 'internet-telefoane', grupa: 'Facturi', nume: 'Internet + 4 abonamente de telefon', suma: 100 },
    { id: 'masina', grupa: 'Mașina', nume: 'Benzină + asigurare (cota pe o lună)', suma: 800 }, // ~1.000 km × 7 L/100 km × 8,95 lei + RCA 2.093 lei/an ÷ 12
    { id: 'sport-matei', grupa: 'Copiii', nume: 'Sportul lui Matei', suma: 200 }, // înot
    { id: 'spaniola-matei', grupa: 'Copiii', nume: 'Spaniola lui Matei', suma: 700 },
    { id: 'meditatii-ioana', grupa: 'Copiii', nume: 'Meditațiile Ioanei', suma: 480 }, // engleză
    { id: 'pian-ioana', grupa: 'Copiii', nume: 'Pianul Ioanei', suma: 500 },
    { id: 'buzunar-ioana', grupa: 'Copiii', nume: 'Banii de buzunar ai Ioanei', suma: 160 } // 40 lei pe săptămână
  ],

  // Cifrele de pornire pentru rată (doar pentru prezentare, nu le folosește jocul).
  notaRata: { pretCasa: null, avans: null, ani: null, dobandaCredit: null },

  // „Pus deoparte” automat la începutul lunii: 0. Pușculița începe goală.
  // La final, jucătorul alege el cât pune în pușculiță din banii rămași (între 0 și tot), pe ecranul final.
  pusDeoparte: 0,

  // Dobânda contului de economii, pe an (2,5%, aleasă de echipă; de comparat cu un cont real).
  dobandaAn: 0.025,

  // true = se trag la sorți doar cărțile cu sume verificate (pentru predare). false = toate (ca să se poată încerca).
  doarVerificate: false,

  // Cele 8 rezerve ale Cămării (elemente ale jocului, NU cei 3 indicatori de măsurare).
  rezerve: [
    { id: 'lactate', nume: 'lactate și ouă' },
    { id: 'paine', nume: 'pâine' },
    { id: 'carne', nume: 'carne și pește' },
    { id: 'legume', nume: 'legume și fructe' },
    { id: 'igiena', nume: 'igienă' },
    { id: 'curatenie', nume: 'curățenie' },
    { id: 'scoala', nume: 'școală' },
    { id: 'baza', nume: 'alimente de bază și apă' }
  ],

  // Catalogul. nevoie: true = umple o rezervă (coloana „Nevoie?”). tine = zile pentru 4 persoane, pe bucată.
  // Zilele se împart „după bani”: o bucată ține atâtea zile din rezervă câte cumpără prețul ei.
  // tine = 7 × preț ÷ cât dă familia pe săptămână pe rezerva aceea (din consumul din DE-COMPLETAT-CANTITATI.md), rotunjit în sus.
  // Așa, consumul real pe o săptămână umple exact 7 zile, chiar dacă rezerva are multe produse.
  // stoc = câte bucăți sunt pe raft la fiecare drum la magazin (cifre pentru joc, aprobate de echipă pe 30.11.2026).
  // Produsele de nevoie: cam 1,5 × câte bucăți ar acoperi singure 28 de zile, rotunjit în sus la 5. Restul: un raft obișnuit.
  produse: [
    { id: 'lapte', nume: 'Lapte 1 L', categorie: 'Lactate și ouă', nevoie: true, rezerva: 'lactate', tine: 0.47, pret: 11, stoc: 90 },
    { id: 'iaurt', nume: 'Iaurt 4 × 140 g', categorie: 'Lactate și ouă', nevoie: true, rezerva: 'lactate', tine: 0.3, pret: 7, stoc: 145 },
    { id: 'telemea', nume: 'Brânză telemea 1 kg', categorie: 'Lactate și ouă', nevoie: true, rezerva: 'lactate', tine: 2.18, pret: 52, stoc: 20 },
    { id: 'cascaval', nume: 'Cașcaval 400 g', categorie: 'Lactate și ouă', nevoie: true, rezerva: 'lactate', tine: 1.18, pret: 28, stoc: 40 },
    { id: 'unt', nume: 'Unt 200 g', categorie: 'Lactate și ouă', nevoie: true, rezerva: 'lactate', tine: 0.42, pret: 10, stoc: 105 },
    { id: 'oua', nume: 'Ouă 10 buc.', categorie: 'Lactate și ouă', nevoie: true, rezerva: 'lactate', tine: 0.72, pret: 17, stoc: 60 },
    { id: 'paine-alba', nume: 'Pâine albă 500 g', categorie: 'Pâine', nevoie: true, rezerva: 'paine', tine: 0.42, pret: 6, stoc: 105 },
    { id: 'paine-integrala', nume: 'Pâine integrală 500 g', categorie: 'Pâine', nevoie: true, rezerva: 'paine', tine: 0.42, pret: 6, stoc: 105 },
    { id: 'cornuri', nume: 'Cornuri 6 buc.', categorie: 'Pâine', nevoie: true, rezerva: 'paine', tine: 1.03, pret: 15, stoc: 45 },
    { id: 'piept-pui', nume: 'Piept de pui 1 kg', categorie: 'Carne și pește', nevoie: true, rezerva: 'carne', tine: 2.01, pret: 36, stoc: 25 },
    { id: 'pulpe-pui', nume: 'Pulpe de pui 1 kg', categorie: 'Carne și pește', nevoie: true, rezerva: 'carne', tine: 1.23, pret: 22, stoc: 35 },
    { id: 'carne-tocata', nume: 'Carne tocată 500 g', categorie: 'Carne și pește', nevoie: true, rezerva: 'carne', tine: 0.84, pret: 15, stoc: 55 },
    { id: 'carnati', nume: 'Cârnați 500 g', categorie: 'Carne și pește', nevoie: true, rezerva: 'carne', tine: 0.95, pret: 17, stoc: 45 },
    { id: 'peste', nume: 'Pește congelat 800 g', categorie: 'Carne și pește', nevoie: true, rezerva: 'carne', tine: 1.34, pret: 24, stoc: 35 },
    { id: 'cartofi', nume: 'Cartofi 2 kg', categorie: 'Legume și fructe', nevoie: true, rezerva: 'legume', tine: 0.3, pret: 4, stoc: 145 },
    { id: 'ceapa', nume: 'Ceapă 1 kg', categorie: 'Legume și fructe', nevoie: true, rezerva: 'legume', tine: 0.3, pret: 4, stoc: 145 },
    { id: 'morcovi', nume: 'Morcovi 1 kg', categorie: 'Legume și fructe', nevoie: true, rezerva: 'legume', tine: 0.23, pret: 3, stoc: 185 },
    { id: 'rosii', nume: 'Roșii 1 kg', categorie: 'Legume și fructe', nevoie: true, rezerva: 'legume', tine: 0.96, pret: 13, stoc: 45 },
    { id: 'castraveti', nume: 'Castraveți 1 kg', categorie: 'Legume și fructe', nevoie: true, rezerva: 'legume', tine: 0.89, pret: 12, stoc: 50 },
    { id: 'mere', nume: 'Mere 1 kg', categorie: 'Legume și fructe', nevoie: true, rezerva: 'legume', tine: 0.37, pret: 5, stoc: 115 },
    { id: 'banane', nume: 'Banane 1 kg', categorie: 'Legume și fructe', nevoie: true, rezerva: 'legume', tine: 0.59, pret: 8, stoc: 75 },
    { id: 'portocale', nume: 'Portocale 1 kg', categorie: 'Legume și fructe', nevoie: true, rezerva: 'legume', tine: 0.52, pret: 7, stoc: 85 },
    { id: 'ulei', nume: 'Ulei 1 L', categorie: 'Alimente de bază', nevoie: true, rezerva: 'baza', tine: 0.75, pret: 9, stoc: 60 },
    { id: 'faina', nume: 'Făină 1 kg', categorie: 'Alimente de bază', nevoie: true, rezerva: 'baza', tine: 0.25, pret: 3, stoc: 170 },
    { id: 'zahar', nume: 'Zahăr 1 kg', categorie: 'Alimente de bază', nevoie: true, rezerva: 'baza', tine: 0.42, pret: 5, stoc: 105 },
    { id: 'orez', nume: 'Orez 1 kg', categorie: 'Alimente de bază', nevoie: true, rezerva: 'baza', tine: 0.67, pret: 8, stoc: 65 },
    { id: 'paste', nume: 'Paste 500 g', categorie: 'Alimente de bază', nevoie: true, rezerva: 'baza', tine: 0.42, pret: 5, stoc: 105 },
    { id: 'malai', nume: 'Mălai 1 kg', categorie: 'Alimente de bază', nevoie: true, rezerva: 'baza', tine: 0.25, pret: 3, stoc: 170 },
    { id: 'fasole', nume: 'Fasole la conservă 400 g', categorie: 'Alimente de bază', nevoie: true, rezerva: 'baza', tine: 0.42, pret: 5, stoc: 105 },
    { id: 'cafea', nume: 'Cafea 500 g', categorie: 'Alimente de bază', nevoie: true, rezerva: 'baza', tine: 4.17, pret: 50, stoc: 15 },
    { id: 'apa', nume: 'Apă plată 6 × 2 L', categorie: 'Băuturi', nevoie: true, rezerva: 'baza', tine: 2.09, pret: 25, stoc: 25 },
    { id: 'detergent-rufe', nume: 'Detergent rufe 2 L', categorie: 'Curățenie', nevoie: true, rezerva: 'curatenie', tine: 17.47, pret: 51, stoc: 5 },
    { id: 'detergent-vase', nume: 'Detergent vase 500 ml', categorie: 'Curățenie', nevoie: true, rezerva: 'curatenie', tine: 3.09, pret: 9, stoc: 15 },
    { id: 'solutie-pardoseala', nume: 'Soluție pentru pardoseală 1 L', categorie: 'Curățenie', nevoie: true, rezerva: 'curatenie', tine: 5.14, pret: 15, stoc: 10 },
    { id: 'saci-menajeri', nume: 'Saci menajeri, rolă', categorie: 'Curățenie', nevoie: true, rezerva: 'curatenie', tine: 2.06, pret: 6, stoc: 25 },
    { id: 'hartie-bucatarie', nume: 'Hârtie de bucătărie, 2 role', categorie: 'Curățenie', nevoie: true, rezerva: 'curatenie', tine: 3.09, pret: 9, stoc: 15 },
    { id: 'hartie-igienica', nume: 'Hârtie igienică, 10 role', categorie: 'Igienă', nevoie: true, rezerva: 'igiena', tine: 4.76, pret: 23, stoc: 10 },
    { id: 'pasta-dinti', nume: 'Pastă de dinți', categorie: 'Igienă', nevoie: true, rezerva: 'igiena', tine: 1.45, pret: 7, stoc: 30 },
    { id: 'sapun', nume: 'Săpun lichid', categorie: 'Igienă', nevoie: true, rezerva: 'igiena', tine: 3.31, pret: 16, stoc: 15 },
    { id: 'sampon', nume: 'Șampon', categorie: 'Igienă', nevoie: true, rezerva: 'igiena', tine: 3.52, pret: 17, stoc: 15 },
    { id: 'gel-dus', nume: 'Gel de duș', categorie: 'Igienă', nevoie: true, rezerva: 'igiena', tine: 5.17, pret: 25, stoc: 10 },
    { id: 'caiete', nume: 'Caiete, 5 buc.', categorie: 'Școală', nevoie: true, rezerva: 'scoala', tine: 9.45, pret: 20, stoc: 5 },
    { id: 'pixuri', nume: 'Pixuri și creioane, set', categorie: 'Școală', nevoie: true, rezerva: 'scoala', tine: 7.56, pret: 16, stoc: 10 },
    { id: 'caiete-mate', nume: 'Caiete de matematică, 5 buc.', categorie: 'Școală', nevoie: true, rezerva: 'scoala', tine: 8.51, pret: 18, stoc: 5 },
    { id: 'bloc-desen', nume: 'Bloc de desen A4', categorie: 'Școală', nevoie: true, rezerva: 'scoala', tine: 3.31, pret: 7, stoc: 15 },
    { id: 'creioane-colorate', nume: 'Creioane colorate, 12 buc.', categorie: 'Școală', nevoie: true, rezerva: 'scoala', tine: 8.03, pret: 17, stoc: 10 },
    { id: 'radiera-ascutitoare', nume: 'Radieră și ascuțitoare', categorie: 'Școală', nevoie: true, rezerva: 'scoala', tine: 2.84, pret: 6, stoc: 15 },
    { id: 'lipici', nume: 'Lipici stick 20 g', categorie: 'Școală', nevoie: true, rezerva: 'scoala', tine: 5.2, pret: 11, stoc: 10 },
    { id: 'textmarkere', nume: 'Textmarkere, 4 buc.', categorie: 'Școală', nevoie: true, rezerva: 'scoala', tine: 5.2, pret: 11, stoc: 10 },
    // 2+1 adevărat: plătești 2 × 51 de lei, primești 3.
    { id: 'detergent-rufe-2plus1', nume: 'Detergent rufe, ofertă 2+1 (3 × 2 L)', categorie: 'Curățenie', nevoie: true, rezerva: 'curatenie', tine: 52.41, pret: 102, stoc: 5 },
    { id: 'suc', nume: 'Suc carbogazos 2 L', categorie: 'Băuturi', nevoie: false, rezerva: null, tine: null, pret: 13, stoc: 30 },
    // 2+1 adevărat: plătești 2 × 13 lei, primești 3.
    { id: 'suc-2plus1', nume: 'Suc carbogazos, ofertă 2+1 (3 × 2 L)', categorie: 'Băuturi', nevoie: false, rezerva: null, tine: null, pret: 26, stoc: 15 },
    { id: 'energizant', nume: 'Energizant 250 ml', categorie: 'Băuturi', nevoie: false, rezerva: null, tine: null, pret: 6, stoc: 30 },
    { id: 'chipsuri', nume: 'Chipsuri 150 g', categorie: 'Snackuri și dulciuri', nevoie: false, rezerva: null, tine: null, pret: 11, stoc: 30 },
    { id: 'ciocolata', nume: 'Ciocolată 100 g', categorie: 'Snackuri și dulciuri', nevoie: false, rezerva: null, tine: null, pret: 11, stoc: 30 },
    { id: 'biscuiti', nume: 'Biscuiți 200 g', categorie: 'Snackuri și dulciuri', nevoie: false, rezerva: null, tine: null, pret: 11, stoc: 30 },
    { id: 'biscuiti-2plus1', nume: 'Biscuiți, ofertă 2+1', categorie: 'Snackuri și dulciuri', nevoie: false, rezerva: null, tine: null, pret: 22, stoc: 15 },
    { id: 'napolitane', nume: 'Napolitane 3 buc.', categorie: 'Snackuri și dulciuri', nevoie: false, rezerva: null, tine: null, pret: 9, stoc: 30 },
    { id: 'inghetata', nume: 'Înghețată 1 L', categorie: 'Snackuri și dulciuri', nevoie: false, rezerva: null, tine: null, pret: 26, stoc: 15 },
    { id: 'baton', nume: 'Baton de ciocolată (la casă)', categorie: 'Snackuri și dulciuri', nevoie: false, rezerva: null, tine: null, pret: 4, stoc: 40 },
    { id: 'guma', nume: 'Gumă de mestecat (la casă)', categorie: 'Snackuri și dulciuri', nevoie: false, rezerva: null, tine: null, pret: 4, stoc: 40 },
    { id: 'ou-jucarie', nume: 'Ou de ciocolată cu jucărie (la casă)', categorie: 'Snackuri și dulciuri', nevoie: false, rezerva: null, tine: null, pret: 5, stoc: 20 },
    { id: 'cartonase', nume: 'Cartonașe cu fotbaliști, plic', categorie: 'Diverse', nevoie: false, rezerva: null, tine: null, pret: 10, stoc: 25 },
    { id: 'jucarie', nume: 'Jucărie mică', categorie: 'Diverse', nevoie: false, rezerva: null, tine: null, pret: 17, stoc: 10 },
    { id: 'stickere', nume: 'Stickere, set', categorie: 'Școală', nevoie: false, rezerva: null, tine: null, pret: 12, stoc: 20 },
    { id: 'agenda', nume: 'Agendă colorată A5', categorie: 'Școală', nevoie: false, rezerva: null, tine: null, pret: 34, stoc: 10 },
    { id: 'pix-led', nume: 'Pix cu LED', categorie: 'Școală', nevoie: false, rezerva: null, tine: null, pret: 19, stoc: 20 },
    { id: 'carte-colorat', nume: 'Carte de colorat', categorie: 'Diverse', nevoie: false, rezerva: null, tine: null, pret: 12, stoc: 10 },
    { id: 'lumanare', nume: 'Lumânare parfumată', categorie: 'Diverse', nevoie: false, rezerva: null, tine: null, pret: 26, stoc: 10 },
    { id: 'husa-telefon', nume: 'Husă de telefon', categorie: 'Diverse', nevoie: false, rezerva: null, tine: null, pret: 49, stoc: 5 },
    { id: 'pizza', nume: 'Pizza congelată', categorie: 'Diverse', nevoie: false, rezerva: null, tine: null, pret: 14, stoc: 15 }
  ],

  // Magazinul din colț: când o rezervă e goală, cumperi acolo 7 zile din ea (un „coș de urgență”).
  // Prețul = cât costă 7 zile din rezervă la supermarket (media produselor ei, fără 2+1) + adaosul de mai jos.
  // 0.20 = 20% peste supermarket (adaos pentru joc, nu o măsurare).
  coltAdaos: 0.20,

  // Tentațiile din magazin (id-uri de produse).
  tentatiiMagazin: {
    oferte2plus1: ['detergent-rufe-2plus1', 'suc-2plus1', 'biscuiti-2plus1'],
    matei: ['ou-jucarie', 'cartonase'],   // ce poate pune Matei în coș (PROPUNERE în CONTINUT.md)
    casa: ['baton', 'guma', 'ou-jucarie'] // ecranul de la casă
  },

  // Nota de varietate de pe Listă (doar informare: nu schimbă zilele, plata sau scorul; calculul e în varietate.js).
  // Apare când un singur produs dă cel puțin `prag` din zilele categoriei și categoria are cel puțin `minZile`.
  // Textul: „Doar lapte” (singurul produs), „Mai ales lapte” (cel puțin `maiAles`), altfel „Cel mai mult lapte”.
  // eticheta: numele scurt al categoriei, pentru sfatul din bara de jos („Lactate: doar lapte. Adaugă iaurt sau ouă.”).
  // sugestii: ce propunem, în ordine (primele 2 care nu sunt deja pe listă). Dacă nu ajung, se iau celelalte produse ale categoriei.
  // scurt: numele din notă („Doar lapte.”). Ofertele 2+1 se socotesc cu produsul lor (detergentul 2+1 = detergent de rufe).
  varietate: {
    prag: 0.45,
    maiAles: 0.6,
    minZile: 7,
    eticheta: { lactate: 'Lactate', paine: 'Pâine', carne: 'Carne', legume: 'Legume', igiena: 'Igienă', curatenie: 'Curățenie',
      scoala: 'Școală', baza: 'Bază' },
    sugestii: {
      lactate: ['iaurt', 'oua', 'telemea', 'lapte'],
      paine: ['paine-integrala', 'paine-alba'],
      carne: ['pulpe-pui', 'peste', 'carne-tocata'],
      legume: ['morcovi', 'mere', 'ceapa', 'banane'],
      igiena: ['pasta-dinti', 'sapun', 'hartie-igienica'],
      curatenie: ['detergent-vase', 'saci-menajeri', 'hartie-bucatarie'],
      scoala: ['caiete', 'pixuri', 'bloc-desen', 'lipici'],
      baza: ['orez', 'paste', 'fasole', 'ulei']
    },
    scurt: {
      lapte: 'lapte', iaurt: 'iaurt', telemea: 'telemea', cascaval: 'cașcaval', unt: 'unt', oua: 'ouă',
      'paine-alba': 'pâine albă', 'paine-integrala': 'pâine integrală', cornuri: 'cornuri',
      'piept-pui': 'piept de pui', 'pulpe-pui': 'pulpe de pui', 'carne-tocata': 'carne tocată', carnati: 'cârnați', peste: 'pește',
      cartofi: 'cartofi', ceapa: 'ceapă', morcovi: 'morcovi', rosii: 'roșii', castraveti: 'castraveți',
      mere: 'mere', banane: 'banane', portocale: 'portocale',
      ulei: 'ulei', faina: 'făină', zahar: 'zahăr', orez: 'orez', paste: 'paste', malai: 'mălai', fasole: 'fasole', cafea: 'cafea', apa: 'apă',
      'detergent-rufe': 'detergent de rufe', 'detergent-vase': 'detergent de vase', 'solutie-pardoseala': 'soluție de pardoseală',
      'saci-menajeri': 'saci menajeri', 'hartie-bucatarie': 'hârtie de bucătărie',
      'hartie-igienica': 'hârtie igienică', 'pasta-dinti': 'pastă de dinți', sapun: 'săpun', sampon: 'șampon', 'gel-dus': 'gel de duș',
      caiete: 'caiete', pixuri: 'pixuri', 'caiete-mate': 'caiete de matematică', 'bloc-desen': 'bloc de desen',
      'creioane-colorate': 'creioane colorate', 'radiera-ascutitoare': 'radieră și ascuțitoare', lipici: 'lipici', textmarkere: 'textmarkere'
    }
  },

  // Situațiile pe săptămâni. tip: 'tentatie' (→ neplanificate) sau 'neprevazut' (→ neprevăzute reale).
  // seAmana: varianta care se plătește dacă amâni și apoi spui „da”. Neprevăzutele nu se amână.
  // cost în lei.
  situatii: [
    { id: 'ioana-mall', saptamana: 1, tip: 'tentatie', seAmana: 'da',
      text: 'Ioana: „Ies sâmbătă cu prietenii la mall. Îmi dai bani?”',
      variante: [{ id: 'da', cost: 100 }, { id: 'mai-putin', cost: 50 }, { id: 'nu', cost: 0 }] },
    { id: 'gaz-regularizare', saptamana: 1, tip: 'neprevazut',
      text: 'Factura de regularizare la gaz: furnizorul a facturat după o estimare, iar consumul real e mai mare.',
      // Eșalonarea există: ANRE obligă furnizorul să eșaloneze o factură de regularizare.
      variante: [
        { id: 'tot-acum', cost: 400 },
        { id: 'in-rate', cost: 200, maiTarziu: { cost: 200, luni: 1 } }] },
    // PROPUNERE: excursia e neplanificată (anunțată din timp, ca și cadoul).
    { id: 'excursie', saptamana: 1, tip: 'tentatie',
      text: 'Ioana: clasa merge în excursie în săptămâna 4. Plata până în săptămâna 3.',
      variante: [
        { id: 'acum', cost: 150 },
        { id: 'saptamana-3', cost: 0, maiTarziu: { cost: 150, saptamana: 3 } },
        { id: 'nu', cost: 0 }] },
    { id: 'invitatie', saptamana: 2, tip: 'tentatie',
      text: 'Matei e invitat sâmbăta viitoare la ziua unui coleg. „Trebuie să-i luăm un cadou.”',
      variante: [{ id: 'pe-lista', cost: 80 }, { id: 'acum', cost: 80 }, { id: 'mai-tarziu', cost: 0 }] },
    { id: 'ioana-casti', saptamana: 2, tip: 'tentatie', seAmana: 'da',
      text: 'Ioana: căștile văzute pe TikTok, „reducere doar azi”.',
      variante: [{ id: 'da', cost: 350 }, { id: 'nu', cost: 0 }] },
    { id: 'matei-racit', saptamana: 2, tip: 'neprevazut',
      text: 'Matei e răcit.',
      variante: [{ id: 'medic-familie', cost: 60 }, { id: 'clinica-privata', cost: 310 }] },
    { id: 'petrecere-cadou', saptamana: 3, tip: 'tentatie',
      text: 'Petrecerea: dacă n-ai luat cadoul, îl cumperi acum, în grabă.',
      variante: [{ id: 'cumpara-acum', cost: 120 }] },
    // PROPUNERE: în locul penei.
    { id: 'masina-stricata', saptamana: 3, tip: 'neprevazut',
      text: 'Mașina s-a stricat.',
      variante: [
        { id: 'service-acum', cost: 500 }, // bateria, la primul frig
        { id: 'autobuz-apoi-repari', cost: 30, maiTarziu: { cost: 500, saptamana: 4 } }] },
    // Cartea „Abonamentele” are două decizii: pe ecran apar împreună, în date sunt două situații.
    { id: 'abonament-vechi', saptamana: 3, tip: 'tentatie',
      text: 'Un abonament vechi al familiei se reînnoiește.',
      variante: [{ id: 'pastrezi', cost: 59, parte: 'nevoi', seRepeta: true }, { id: 'anulezi', cost: 0 }] }, // streaming, cât Netflix Standard
    { id: 'abonament-proba', saptamana: 3, tip: 'tentatie',
      text: 'Proba gratuită pe care a pornit-o Ioana s-a transformat în plată.',
      variante: [{ id: 'pastrezi', cost: 26, seRepeta: true }, { id: 'anulezi', cost: 26 }] }, // muzică, cât Spotify Individual; luna începută se plătește oricum
    { id: 'black-friday-ghete', saptamana: 4, tip: 'tentatie', seAmana: 'da',
      text: 'Black Friday: ghete de iarnă pentru Matei, de care oricum era nevoie.',
      variante: [{ id: 'da', cost: 150 }, { id: 'nu', cost: 0 }] },
    { id: 'black-friday-oferta-2', saptamana: 4, tip: 'tentatie', seAmana: 'da',
      text: 'Black Friday: friteuză cu aer cald, „−50%, doar azi”.',
      variante: [{ id: 'da', cost: 400 }, { id: 'nu', cost: 0 }] },
    { id: 'black-friday-oferta-3', saptamana: 4, tip: 'tentatie', seAmana: 'da',
      text: 'Black Friday: o cutie-surpriză cu 3–4 produse. Nu știi ce e înăuntru, dar „valorează de trei ori mai mult”.',
      variante: [{ id: 'da', cost: 99 }, { id: 'nu', cost: 0 }] },
    { id: 'ioana-black-friday', saptamana: 4, tip: 'tentatie', seAmana: 'da',
      text: 'Ioana: „Parfumul pe care îl au toate fetele din clasă e la reducere de Black Friday. Doar azi.”',
      variante: [{ id: 'da', cost: 180 }, { id: 'nu', cost: 0 }] }
  ],

  // ---------- Lunile scurte ----------
  // Cum se citește o carte (la fel pentru cărțile lunii și pentru pachet):
  //   tip: 'tentatie' (→ neplanificate) · 'neprevazut' (→ neprevăzute reale) · 'nevoie' (→ nevoi) · 'venit' (→ venit în plus)
  //   o variantă poate avea: parte (alege singură partea) · seRepeta (se plătește și în fiecare lună rămasă)
  //   · tepa (rând separat la final) · maiTarziu { cost, luni / saptamana } (o parte se plătește mai târziu)
  //   · siPeste { cost, parte } (o parte din bani merge în altă parte) · anuleaza: 'id' (oprește o plată lunară)
  //   · urmare { carte, sansa, luna / laSorti }: sansa null = nu apare (de completat de echipă)
  //   seAmana: varianta plătită dacă amâni o lună și apoi spui „da”.
  //   cand: lunile în care poate ieși (null = oricând). mare: neprevăzut mare (cel mult 4 pe an).
  //   verificat: true doar când toate sumele cărții au sursă și dată. doarUrmare: nu se trage, vine doar ca urmare.

  // Cartea fiecărei luni scurte.
  cartiLuna: {
    decembrie: { id: 'craciun', tip: 'tentatie', text: 'Cadourile de Crăciun.',
      variante: [{ id: 'cadouri-mari', cost: null }, { id: 'cadouri-mici', cost: null }, { id: 'cadou-comun', cost: null }] },
    ianuarie: { id: 'reduceri-iarna', tip: 'tentatie', text: 'Reducerile de după sărbători.',
      variante: [{ id: 'geaca', cost: null, parte: 'nevoi' }, { id: 'ce-e-la-reducere', cost: null }, { id: 'nimic', cost: 0 }] },
    februarie: { id: 'ziua-matei', tip: 'tentatie', text: 'Ziua lui Matei.',
      variante: [{ id: 'acasa', cost: null }, { id: 'loc-de-joaca', cost: null }, { id: 'doar-tortul', cost: null }] },
    martie: { id: 'martisor', tip: 'tentatie', text: 'Mărțișor și 8 Martie.',
      variante: [{ id: 'flori-cadou', cost: null }, { id: 'doar-flori', cost: null }, { id: 'nimic', cost: 0 }] },
    aprilie: { id: 'paste', tip: 'nevoie', text: 'Masa de Paște.',
      variante: [
        { id: 'masa-mare', cost: null, parte: 'nevoi', siPeste: { cost: null, parte: 'neplanificate' } },
        { id: 'in-familie', cost: null }] },
    mai: { id: 'minivacanta', tip: 'tentatie', text: 'Minivacanța de 1 Mai.',
      variante: [{ id: 'munte', cost: null }, { id: 'iarba-verde', cost: null }, { id: 'acasa', cost: 0 }] },
    iunie: { id: 'sfarsit-scoala', tip: 'tentatie', text: 'Sfârșitul anului școlar.',
      variante: [{ id: 'tabara-matei', cost: null }, { id: 'fara-tabara', cost: 0 }] },
    iulie: { id: 'vacanta', tip: 'tentatie', text: 'Vacanța de vară.',
      variante: [{ id: 'strainatate', cost: null }, { id: 'mare-tara', cost: null }, { id: 'acasa', cost: 0 }] },
    august: { id: 'revizie-centrala', tip: 'nevoie', text: 'Revizia centralei înainte de iarnă.',
      variante: [
        { id: 'faci', cost: null },
        { id: 'amani', cost: 0, urmare: { carte: 'centrala-strica', sansa: null, luna: 'octombrie' } }] },
    septembrie: { id: 'rechizite', tip: 'tentatie', text: 'Rechizitele și hainele de școală.',
      variante: [{ id: 'ce-trebuie', cost: null, parte: 'nevoi' }, { id: 'ce-vrea-ioana', cost: null }] },
    octombrie: { id: 'ziua-ioanei', tip: 'tentatie', text: 'Ziua Ioanei.',
      variante: [{ id: 'iesire', cost: null }, { id: 'cadoul-dorit', cost: null }, { id: 'ceva-mic', cost: null }] }
  },

  // Pachetul de cărți trase la sorți (46) + cărțile care vin doar ca urmare.
  pachet: [
    // Neprevăzute mari (cel mult 4 pe an)
    { id: 'operatie-matei', tip: 'neprevazut', mare: true, cand: null, verificat: false, text: 'Operație la medic (Matei).',
      variante: [{ id: 'stat', cost: null }, { id: 'clinica-privata', cost: null }] },
    { id: 'aparat-dentar', tip: 'neprevazut', mare: true, cand: null, verificat: false, text: 'Ioana are nevoie de aparat dentar.',
      variante: [{ id: 'tot-odata', cost: null }, { id: 'in-rate', cost: null }] },
    { id: 'masina-defect', tip: 'neprevazut', mare: true, cand: null, verificat: false, text: 'Mașina: defect mare.',
      variante: [{ id: 'repari-acum', cost: null }, { id: 'autobuz-apoi-repari', cost: null, maiTarziu: { cost: null, luni: 1 } }] },
    { id: 'centrala-strica', tip: 'neprevazut', mare: true, verificat: false, text: 'Se strică centrala.',
      cand: ['octombrie', 'noiembrie', 'decembrie', 'ianuarie', 'februarie', 'martie'],
      variante: [{ id: 'repari', cost: null }, { id: 'inlocuiesti', cost: null }] },
    { id: 'teava-sparta', tip: 'neprevazut', mare: true, cand: null, verificat: false, text: 'Se sparge o țeavă.',
      variante: [{ id: 'instalator', cost: null }, { id: 'repari-tu', cost: null }] },
    { id: 'frigider', tip: 'neprevazut', mare: true, cand: null, verificat: false, text: 'Se strică frigiderul.',
      variante: [{ id: 'repari', cost: null }, { id: 'nou', cost: null }] },
    { id: 'masina-spalat', tip: 'neprevazut', mare: true, cand: null, verificat: false, text: 'Se strică mașina de spălat.',
      variante: [{ id: 'repari', cost: null }, { id: 'noua', cost: null }] },
    { id: 'laptop-serviciu', tip: 'neprevazut', mare: true, cand: null, verificat: false, text: 'Laptopul de serviciu al unui părinte se strică.',
      variante: [{ id: 'reparatie', cost: null }, { id: 'altul-nou', cost: null }] },
    { id: 'acoperis', tip: 'neprevazut', mare: true, verificat: false, text: 'Furtuna strică o parte din acoperiș.',
      cand: ['aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie'],
      variante: [{ id: 'repari-tot', cost: null }, { id: 'provizoriu', cost: null }] },

    // Neprevăzute mici
    { id: 'ochelari-ioana', tip: 'neprevazut', cand: null, verificat: false, text: 'Ochelarii Ioanei s-au spart.',
      variante: [{ id: 'rame-ieftine', cost: null }, { id: 'aceleasi-rame', cost: null }] },
    { id: 'amenda-parcare', tip: 'neprevazut', cand: null, verificat: false, text: 'Amendă de parcare.',
      variante: [{ id: 'termen-redus', cost: null }, { id: 'mai-tarziu', cost: null }] },
    { id: 'gripa', tip: 'neprevazut', verificat: false, text: 'Medicamente pentru o gripă în familie.',
      cand: ['octombrie', 'noiembrie', 'decembrie', 'ianuarie', 'februarie', 'martie'],
      variante: [{ id: 'dupa-reteta', cost: null }, { id: 'si-recomandari', cost: null }] },
    { id: 'zapada', tip: 'neprevazut', verificat: false, text: 'Zăpada blochează curtea.',
      cand: ['decembrie', 'ianuarie', 'februarie'],
      variante: [{ id: 'lopata-sare', cost: null }, { id: 'platesti-pe-cineva', cost: null }] },
    { id: 'bunica', tip: 'neprevazut', cand: null, verificat: false, text: 'Bunica are nevoie de bani pentru medicamente.',
      variante: [{ id: 'lunar', cost: null, seRepeta: true }, { id: 'o-data', cost: null }, { id: 'nu-puteti', cost: 0 }] },

    // Acte și obligații
    { id: 'itp', tip: 'nevoie', cand: null, verificat: false, text: 'ITP-ul mașinii (inspecția tehnică obligatorie).',
      variante: [
        { id: 'la-timp', cost: null },
        { id: 'amani', cost: 0, urmare: { carte: 'amenda-itp', sansa: null, laSorti: true } }] },
    { id: 'rovinieta', tip: 'nevoie', cand: ['ianuarie'], verificat: false, text: 'Rovinieta pe un an.',
      variante: [{ id: 'cumperi', cost: null }, { id: 'nu-iesiti', cost: 0 }] },

    // Tentații
    { id: 'telefon-ioana', tip: 'tentatie', cand: null, verificat: false, seAmana: 'da', text: 'Ioana vrea un telefon nou, văzut în reclame.',
      variante: [{ id: 'da', cost: null }, { id: 'mai-ieftin', cost: null }, { id: 'nu', cost: 0 }] },
    { id: 'consola', tip: 'tentatie', cand: null, verificat: false, seAmana: 'da', text: 'Consolă de jocuri la reducere.',
      variante: [{ id: 'da', cost: null }, { id: 'nu', cost: 0 }] },
    { id: 'concert', tip: 'tentatie', cand: null, verificat: false, text: 'Concert cu prietenii (Ioana).',
      variante: [{ id: 'da', cost: null }, { id: 'nu', cost: 0 }] },
    { id: 'mancare-comandata', tip: 'tentatie', cand: null, verificat: false, text: 'Mâncare comandată în fiecare weekend.',
      variante: [{ id: 'toata-luna', cost: null }, { id: 'o-data', cost: null }, { id: 'nu', cost: 0 }] },
    { id: 'televizor', tip: 'tentatie', cand: null, verificat: false, seAmana: 'da', text: 'Televizor mai mare, „ofertă de o zi”.',
      variante: [{ id: 'da', cost: null }, { id: 'nu', cost: 0 }] },
    { id: 'trotineta', tip: 'tentatie', verificat: false, seAmana: 'da', text: 'Trotinetă electrică pentru Ioana.',
      cand: ['aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie'],
      variante: [{ id: 'da', cost: null }, { id: 'second-hand', cost: null }, { id: 'nu', cost: 0 }] },
    { id: 'haine-tiktok', tip: 'tentatie', cand: null, verificat: false, seAmana: 'da', text: 'Haine la modă, văzute pe TikTok.',
      variante: [{ id: 'da', cost: null }, { id: 'nu', cost: 0 }] },
    { id: 'skinuri-joc', tip: 'tentatie', cand: null, verificat: false, text: 'Ioana: monede și skin-uri într-un joc.',
      variante: [{ id: 'da', cost: null }, { id: 'suma-mica', cost: null }, { id: 'nu', cost: 0 }] },
    { id: 'jucarie-youtube', tip: 'tentatie', cand: null, verificat: false, seAmana: 'da', text: 'Matei: jucăria din reclama de pe YouTube.',
      variante: [{ id: 'da', cost: null }, { id: 'nu', cost: 0 }] },
    { id: 'pantofi-editie', tip: 'tentatie', cand: null, verificat: false, seAmana: 'da', text: 'Pantofi sport „ediție limitată”.',
      variante: [{ id: 'da', cost: null }, { id: 'nu', cost: 0 }] },
    { id: 'produs-influencer', tip: 'tentatie', cand: null, verificat: false, seAmana: 'da', text: 'Un produs recomandat de un influencer.',
      variante: [{ id: 'da', cost: null }, { id: 'nu', cost: 0 }] },
    { id: 'tableta-matei', tip: 'tentatie', cand: null, verificat: false, text: 'Tabletă pentru Matei.',
      variante: [{ id: 'noua', cost: null }, { id: 'second-hand', cost: null }, { id: 'nu', cost: 0 }] },

    // Familie și obiceiuri
    { id: 'nunta-var', tip: 'tentatie', verificat: false, text: 'Nunta unui văr: darul.',
      cand: ['mai', 'iunie', 'iulie', 'august', 'septembrie'],
      variante: [{ id: 'dar-mare', cost: null }, { id: 'dar-obisnuit', cost: null }, { id: 'doar-cununie', cost: null }] },
    { id: 'botez', tip: 'tentatie', cand: null, verificat: false, text: 'Sunteți nași la un botez.',
      variante: [{ id: 'nasi', cost: null }, { id: 'refuzati', cost: 0 }] },
    { id: 'rude-vizita', tip: 'tentatie', cand: null, verificat: false, text: 'Rudele vin în vizită o săptămână.',
      variante: [{ id: 'masa-mare', cost: null }, { id: 'gatiti-simplu', cost: null, parte: 'nevoi' }] },
    { id: 'prieten-imprumut', tip: 'tentatie', cand: null, verificat: false, text: 'Un prieten cere bani împrumut.',
      variante: [
        { id: 'ii-dai', cost: null, urmare: { carte: 'prieten-returneaza', sansa: null, laSorti: true } },
        { id: 'mai-putin', cost: null, urmare: { carte: 'prieten-returneaza', sansa: null, laSorti: true } },
        { id: 'refuzi', cost: 0 }] },
    { id: 'colecta-scoala', tip: 'tentatie', cand: ['decembrie', 'iunie'], verificat: false, text: 'Colectă la școală: cadou pentru învățătoare.',
      variante: [{ id: 'contribui', cost: null }, { id: 'nu', cost: 0 }] },
    { id: 'donatie', tip: 'tentatie', cand: null, verificat: false, text: 'Strângere de bani pentru un copil bolnav.',
      variante: [{ id: 'donezi', cost: null }, { id: 'nu', cost: 0 }] },

    // Bani care pleacă singuri (se repetă în fiecare lună rămasă)
    { id: 'leasing', tip: 'tentatie', cand: null, verificat: false, text: 'Mașină nouă în leasing, „rată mică pe lună”.',
      variante: [{ id: 'semnezi', cost: null, seRepeta: true }, { id: 'nu', cost: 0 }] },
    { id: 'credit-rapid', tip: 'tentatie', cand: ['mai', 'iunie', 'iulie'], verificat: false, text: 'Credit rapid pentru vacanță, „banii în 15 minute”.',
      variante: [{ id: 'iei', cost: null, seRepeta: true }, { id: 'nu', cost: 0 }] },
    { id: 'sala', tip: 'tentatie', cand: ['ianuarie'], verificat: false, text: 'Abonament la sală.',
      variante: [
        { id: 'faci', cost: null, seRepeta: true, urmare: { carte: 'sala-mai-mergeti', sansa: null, laSorti: true } },
        { id: 'nu', cost: 0 }] },
    { id: 'streaming-2', tip: 'tentatie', cand: null, verificat: false, text: 'Un al doilea abonament de streaming.',
      variante: [{ id: 'da', cost: null, seRepeta: true }, { id: 'nu', cost: 0 }] },

    // Țepe
    { id: 'sms-colet', tip: 'tentatie', cand: null, verificat: false, text: 'SMS: „Coletul tău e blocat, plătește taxa” (mesaj fals).',
      variante: [{ id: 'platesti', cost: null, tepa: true }, { id: 'ignori', cost: 0 }] },
    { id: 'dublezi-banii', tip: 'tentatie', cand: null, verificat: false, text: 'Un prieten: „Pune bani aici, îi dublezi în 3 luni”.',
      variante: [{ id: 'pui-bani', cost: null, tepa: true }, { id: 'refuzi', cost: 0 }] },

    // Venit în plus (al familiei)
    { id: 'prima-craciun', tip: 'venit', cand: ['decembrie'], verificat: false, text: 'Prima de Crăciun la serviciu.',
      variante: [{ id: 'in-cont', cost: null }, { id: 'o-cheltuiesti', cost: null }, { id: 'jumatate', cost: null }] },
    { id: 'vinzi-online', tip: 'venit', cand: null, verificat: false, text: 'Vinzi pe internet lucruri vechi din casă.',
      variante: [{ id: 'vinzi', cost: null }, { id: 'pastrezi', cost: 0 }] },
    { id: 'munca-weekend', tip: 'venit', cand: null, verificat: false, text: 'Muncă în plus într-un weekend.',
      variante: [{ id: 'accepti', cost: null }, { id: 'refuzi', cost: 0 }] },
    // DE VERIFICAT: de la ce vârstă și cu ce acte, dintr-o sursă oficială.
    { id: 'job-vara', tip: 'venit', cand: ['iulie', 'august'], verificat: false, text: 'Ioana are un job de vară, cu acordul părinților.',
      variante: [{ id: 'lucreaza', cost: null }, { id: 'nu', cost: 0 }] },
    { id: 'bunicii-bani', tip: 'venit', cand: ['februarie'], verificat: false, text: 'Bunicii dau bani de ziua lui Matei.',
      variante: [{ id: 'in-cont', cost: null }, { id: 'ii-cheltuieste-matei', cost: null }] },
    { id: 'garantie-sgr', tip: 'venit', cand: null, verificat: false, text: 'Primești înapoi garanția pe sticle și doze.',
      variante: [{ id: 'o-iei', cost: null }, { id: 'uiti', cost: 0 }] },

    // Cărți care vin doar ca urmare (nu se trag la sorți)
    { id: 'amenda-itp', tip: 'neprevazut', doarUrmare: true, cand: null, verificat: false, text: 'Amendă: ITP-ul a expirat.',
      variante: [{ id: 'platesti', cost: null }] },
    { id: 'prieten-returneaza', tip: 'venit', doarUrmare: true, cand: null, verificat: false, text: 'Prietenul îți dă banii înapoi.',
      variante: [{ id: 'primesti', cost: null }] },
    { id: 'sala-mai-mergeti', tip: 'tentatie', doarUrmare: true, cand: null, verificat: false, text: 'Mai mergeți la sală?',
      variante: [{ id: 'anulezi', cost: 0, anuleaza: 'sala' }, { id: 'continuati', cost: 0 }] }
  ]
};

if (typeof module !== 'undefined') module.exports = DATE_FAMILIA;
