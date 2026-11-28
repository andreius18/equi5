// date.js: datele Familiei, copiate din jocuri/familia/CONTINUT.md.
// Dacă schimbați ceva în CONTINUT.md, schimbați și aici (sau cereți-i lui Claude Code să o facă).
// null = „?” în CONTINUT.md (DE VERIFICAT). Completați cu cifra reală, cu sursa și data în CONTINUT.md.
// Cum se folosesc datele (calcule, rezerve, colț) e în logica.js.

var DATE_FAMILIA = {
  venit: 13000, // ipotetic, ambii părinți la un loc

  // Cheltuielile fixe, plătite automat la începutul lunii. suma în lei.
  fixe: [
    { id: 'chirie', nume: 'Chirie, apartament cu 3 camere, Pitești', suma: null },
    { id: 'intretinere', nume: 'Întreținere bloc (apă, căldură, scară)', suma: null },
    { id: 'curent', nume: 'Curent', suma: null },
    { id: 'gaz', nume: 'Gaz', suma: null },
    { id: 'internet-telefoane', nume: 'Internet + 4 abonamente de telefon', suma: null },
    { id: 'masina', nume: 'Mașina: benzină + asigurare (cota pe o lună)', suma: null },
    { id: 'sport-matei', nume: 'Sportul lui Matei', suma: null },
    { id: 'meditatii-ioana', nume: 'Meditațiile Ioanei', suma: null },
    { id: 'buzunar-ioana', nume: 'Banii de buzunar ai Ioanei', suma: null }
  ],

  // „Pus deoparte la începutul lunii”: pușculița separată. Se alege după ce avem prețurile.
  pusDeoparte: null,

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
  // eveniment: true = apare și în catalogul redus din ?eveniment (coloana „?ev”).
  produse: [
    { id: 'lapte', nume: 'Lapte 1 L', categorie: 'Lactate și ouă', nevoie: true, rezerva: 'lactate', tine: null, pret: null, eveniment: true },
    { id: 'iaurt', nume: 'Iaurt 4 × 140 g', categorie: 'Lactate și ouă', nevoie: true, rezerva: 'lactate', tine: null, pret: null, eveniment: false },
    { id: 'telemea', nume: 'Brânză telemea 1 kg', categorie: 'Lactate și ouă', nevoie: true, rezerva: 'lactate', tine: null, pret: null, eveniment: false },
    { id: 'cascaval', nume: 'Cașcaval 400 g', categorie: 'Lactate și ouă', nevoie: true, rezerva: 'lactate', tine: null, pret: null, eveniment: false },
    { id: 'unt', nume: 'Unt 200 g', categorie: 'Lactate și ouă', nevoie: true, rezerva: 'lactate', tine: null, pret: null, eveniment: false },
    { id: 'oua', nume: 'Ouă 10 buc.', categorie: 'Lactate și ouă', nevoie: true, rezerva: 'lactate', tine: null, pret: null, eveniment: true },
    { id: 'paine-alba', nume: 'Pâine albă 500 g', categorie: 'Pâine', nevoie: true, rezerva: 'paine', tine: null, pret: null, eveniment: true },
    { id: 'paine-integrala', nume: 'Pâine integrală 500 g', categorie: 'Pâine', nevoie: true, rezerva: 'paine', tine: null, pret: null, eveniment: false },
    { id: 'cornuri', nume: 'Cornuri 6 buc.', categorie: 'Pâine', nevoie: true, rezerva: 'paine', tine: null, pret: null, eveniment: false },
    { id: 'piept-pui', nume: 'Piept de pui 1 kg', categorie: 'Carne și pește', nevoie: true, rezerva: 'carne', tine: null, pret: null, eveniment: true },
    { id: 'pulpe-pui', nume: 'Pulpe de pui 1 kg', categorie: 'Carne și pește', nevoie: true, rezerva: 'carne', tine: null, pret: null, eveniment: false },
    { id: 'carne-tocata', nume: 'Carne tocată 500 g', categorie: 'Carne și pește', nevoie: true, rezerva: 'carne', tine: null, pret: null, eveniment: false },
    { id: 'carnati', nume: 'Cârnați 500 g', categorie: 'Carne și pește', nevoie: true, rezerva: 'carne', tine: null, pret: null, eveniment: false },
    { id: 'peste', nume: 'Pește congelat 800 g', categorie: 'Carne și pește', nevoie: true, rezerva: 'carne', tine: null, pret: null, eveniment: false },
    { id: 'cartofi', nume: 'Cartofi 2 kg', categorie: 'Legume și fructe', nevoie: true, rezerva: 'legume', tine: null, pret: null, eveniment: true },
    { id: 'ceapa', nume: 'Ceapă 1 kg', categorie: 'Legume și fructe', nevoie: true, rezerva: 'legume', tine: null, pret: null, eveniment: false },
    { id: 'morcovi', nume: 'Morcovi 1 kg', categorie: 'Legume și fructe', nevoie: true, rezerva: 'legume', tine: null, pret: null, eveniment: false },
    { id: 'rosii', nume: 'Roșii 1 kg', categorie: 'Legume și fructe', nevoie: true, rezerva: 'legume', tine: null, pret: null, eveniment: false },
    { id: 'castraveti', nume: 'Castraveți 1 kg', categorie: 'Legume și fructe', nevoie: true, rezerva: 'legume', tine: null, pret: null, eveniment: false },
    { id: 'mere', nume: 'Mere 1 kg', categorie: 'Legume și fructe', nevoie: true, rezerva: 'legume', tine: null, pret: null, eveniment: true },
    { id: 'banane', nume: 'Banane 1 kg', categorie: 'Legume și fructe', nevoie: true, rezerva: 'legume', tine: null, pret: null, eveniment: false },
    { id: 'portocale', nume: 'Portocale 1 kg', categorie: 'Legume și fructe', nevoie: true, rezerva: 'legume', tine: null, pret: null, eveniment: false },
    { id: 'ulei', nume: 'Ulei 1 L', categorie: 'Alimente de bază', nevoie: true, rezerva: 'baza', tine: null, pret: null, eveniment: false },
    { id: 'faina', nume: 'Făină 1 kg', categorie: 'Alimente de bază', nevoie: true, rezerva: 'baza', tine: null, pret: null, eveniment: false },
    { id: 'zahar', nume: 'Zahăr 1 kg', categorie: 'Alimente de bază', nevoie: true, rezerva: 'baza', tine: null, pret: null, eveniment: false },
    { id: 'orez', nume: 'Orez 1 kg', categorie: 'Alimente de bază', nevoie: true, rezerva: 'baza', tine: null, pret: null, eveniment: false },
    { id: 'paste', nume: 'Paste 500 g', categorie: 'Alimente de bază', nevoie: true, rezerva: 'baza', tine: null, pret: null, eveniment: true },
    { id: 'malai', nume: 'Mălai 1 kg', categorie: 'Alimente de bază', nevoie: true, rezerva: 'baza', tine: null, pret: null, eveniment: false },
    { id: 'fasole', nume: 'Fasole la conservă 400 g', categorie: 'Alimente de bază', nevoie: true, rezerva: 'baza', tine: null, pret: null, eveniment: false },
    { id: 'cafea', nume: 'Cafea 500 g', categorie: 'Alimente de bază', nevoie: true, rezerva: 'baza', tine: null, pret: null, eveniment: false },
    { id: 'apa', nume: 'Apă plată 6 × 2 L', categorie: 'Băuturi', nevoie: true, rezerva: 'baza', tine: null, pret: null, eveniment: true },
    { id: 'detergent-rufe', nume: 'Detergent rufe 2 L', categorie: 'Curățenie', nevoie: true, rezerva: 'curatenie', tine: null, pret: null, eveniment: true },
    { id: 'detergent-vase', nume: 'Detergent vase 500 ml', categorie: 'Curățenie', nevoie: true, rezerva: 'curatenie', tine: null, pret: null, eveniment: false },
    { id: 'solutie-pardoseala', nume: 'Soluție pentru pardoseală 1 L', categorie: 'Curățenie', nevoie: true, rezerva: 'curatenie', tine: null, pret: null, eveniment: false },
    { id: 'saci-menajeri', nume: 'Saci menajeri, rolă', categorie: 'Curățenie', nevoie: true, rezerva: 'curatenie', tine: null, pret: null, eveniment: false },
    { id: 'hartie-bucatarie', nume: 'Hârtie de bucătărie, 2 role', categorie: 'Curățenie', nevoie: true, rezerva: 'curatenie', tine: null, pret: null, eveniment: false },
    { id: 'hartie-igienica', nume: 'Hârtie igienică, 10 role', categorie: 'Igienă', nevoie: true, rezerva: 'igiena', tine: null, pret: null, eveniment: true },
    { id: 'pasta-dinti', nume: 'Pastă de dinți', categorie: 'Igienă', nevoie: true, rezerva: 'igiena', tine: null, pret: null, eveniment: false },
    { id: 'sapun', nume: 'Săpun lichid', categorie: 'Igienă', nevoie: true, rezerva: 'igiena', tine: null, pret: null, eveniment: false },
    { id: 'sampon', nume: 'Șampon', categorie: 'Igienă', nevoie: true, rezerva: 'igiena', tine: null, pret: null, eveniment: false },
    { id: 'gel-dus', nume: 'Gel de duș', categorie: 'Igienă', nevoie: true, rezerva: 'igiena', tine: null, pret: null, eveniment: false },
    { id: 'caiete', nume: 'Caiete, 5 buc.', categorie: 'Școală', nevoie: true, rezerva: 'scoala', tine: null, pret: null, eveniment: true },
    { id: 'pixuri', nume: 'Pixuri și creioane, set', categorie: 'Școală', nevoie: true, rezerva: 'scoala', tine: null, pret: null, eveniment: false },
    { id: 'detergent-rufe-2plus1', nume: 'Detergent rufe, ofertă 2+1 (3 × 2 L)', categorie: 'Curățenie', nevoie: true, rezerva: 'curatenie', tine: null, pret: null, eveniment: false },
    { id: 'suc', nume: 'Suc carbogazos 2 L', categorie: 'Băuturi', nevoie: false, rezerva: null, tine: null, pret: null, eveniment: true },
    { id: 'suc-2plus1', nume: 'Suc carbogazos, ofertă 2+1 (3 × 2 L)', categorie: 'Băuturi', nevoie: false, rezerva: null, tine: null, pret: null, eveniment: true },
    { id: 'energizant', nume: 'Energizant 250 ml', categorie: 'Băuturi', nevoie: false, rezerva: null, tine: null, pret: null, eveniment: false },
    { id: 'chipsuri', nume: 'Chipsuri 150 g', categorie: 'Snackuri și dulciuri', nevoie: false, rezerva: null, tine: null, pret: null, eveniment: true },
    { id: 'ciocolata', nume: 'Ciocolată 100 g', categorie: 'Snackuri și dulciuri', nevoie: false, rezerva: null, tine: null, pret: null, eveniment: true },
    { id: 'biscuiti', nume: 'Biscuiți 200 g', categorie: 'Snackuri și dulciuri', nevoie: false, rezerva: null, tine: null, pret: null, eveniment: false },
    { id: 'biscuiti-2plus1', nume: 'Biscuiți, ofertă 2+1', categorie: 'Snackuri și dulciuri', nevoie: false, rezerva: null, tine: null, pret: null, eveniment: false },
    { id: 'napolitane', nume: 'Napolitane 3 buc.', categorie: 'Snackuri și dulciuri', nevoie: false, rezerva: null, tine: null, pret: null, eveniment: false },
    { id: 'inghetata', nume: 'Înghețată 1 L', categorie: 'Snackuri și dulciuri', nevoie: false, rezerva: null, tine: null, pret: null, eveniment: false },
    { id: 'baton', nume: 'Baton de ciocolată (la casă)', categorie: 'Snackuri și dulciuri', nevoie: false, rezerva: null, tine: null, pret: null, eveniment: true },
    { id: 'guma', nume: 'Gumă de mestecat (la casă)', categorie: 'Snackuri și dulciuri', nevoie: false, rezerva: null, tine: null, pret: null, eveniment: true },
    { id: 'ou-jucarie', nume: 'Ou de ciocolată cu jucărie (la casă)', categorie: 'Snackuri și dulciuri', nevoie: false, rezerva: null, tine: null, pret: null, eveniment: true },
    { id: 'cartonase', nume: 'Cartonașe cu fotbaliști, plic', categorie: 'Diverse', nevoie: false, rezerva: null, tine: null, pret: null, eveniment: true },
    { id: 'jucarie', nume: 'Jucărie mică', categorie: 'Diverse', nevoie: false, rezerva: null, tine: null, pret: null, eveniment: false },
    { id: 'carte-colorat', nume: 'Carte de colorat', categorie: 'Diverse', nevoie: false, rezerva: null, tine: null, pret: null, eveniment: false },
    { id: 'lumanare', nume: 'Lumânare parfumată', categorie: 'Diverse', nevoie: false, rezerva: null, tine: null, pret: null, eveniment: false },
    { id: 'husa-telefon', nume: 'Husă de telefon', categorie: 'Diverse', nevoie: false, rezerva: null, tine: null, pret: null, eveniment: false },
    { id: 'pizza', nume: 'Pizza congelată', categorie: 'Diverse', nevoie: false, rezerva: null, tine: null, pret: null, eveniment: true }
  ],

  // Prețurile de la magazinul din colț (lei), doar pentru produsele din tabelul de colț din CONTINUT.md.
  colt: {
    'lapte': null,
    'oua': null,
    'paine-alba': null,
    'piept-pui': null,
    'cartofi': null,
    'mere': null,
    'hartie-igienica': null,
    'detergent-vase': null,
    'caiete': null
  },

  // Ce produs se cumpără la colț când o rezervă e goală (unul pe rezervă).
  // „alimente de bază și apă” n-are produs în tabelul de colț: null până îl adăugați în CONTINUT.md.
  coltPerRezerva: {
    lactate: 'lapte',
    paine: 'paine-alba',
    carne: 'piept-pui',
    legume: 'cartofi',
    igiena: 'hartie-igienica',
    curatenie: 'detergent-vase',
    scoala: 'caiete',
    baza: null
  },

  // Tentațiile din magazin (id-uri de produse).
  tentatiiMagazin: {
    oferte2plus1: ['detergent-rufe-2plus1', 'suc-2plus1', 'biscuiti-2plus1'],
    matei: ['ou-jucarie', 'cartonase'],   // ce poate pune Matei în coș (PROPUNERE în CONTINUT.md)
    casa: ['baton', 'guma', 'ou-jucarie'] // ecranul de la casă
  },

  // Situațiile pe săptămâni. tip: 'tentatie' (→ neplanificate) sau 'neprevazut' (→ neprevăzute reale).
  // seAmana: varianta care se plătește dacă amâni și apoi spui „da”. Neprevăzutele nu se amână.
  // eveniment: true = e în scenariul fix ?eveniment. cost în lei.
  situatii: [
    { id: 'ioana-mall', saptamana: 1, tip: 'tentatie', eveniment: true, seAmana: 'da',
      text: 'Ioana: „Ies sâmbătă cu prietenii la mall. Îmi dai bani?”',
      variante: [{ id: 'da', cost: null }, { id: 'mai-putin', cost: null }, { id: 'nu', cost: 0 }] },
    { id: 'fluturas-2plus1', saptamana: 1, tip: 'tentatie', eveniment: true, seAmana: 'da',
      text: 'Fluturașul: 2+1 la sucuri și la detergent.',
      variante: [{ id: 'da', cost: null }, { id: 'nu', cost: 0 }] },
    { id: 'invitatie', saptamana: 2, tip: 'tentatie', eveniment: true,
      text: 'Matei e invitat sâmbăta viitoare la ziua unui coleg. „Trebuie să-i luăm un cadou.”',
      variante: [{ id: 'pe-lista', cost: null }, { id: 'acum', cost: null }, { id: 'mai-tarziu', cost: 0 }] },
    { id: 'ioana-casti', saptamana: 2, tip: 'tentatie', eveniment: false, seAmana: 'da',
      text: 'Ioana: căștile văzute pe TikTok, „reducere doar azi”.',
      variante: [{ id: 'da', cost: null }, { id: 'nu', cost: 0 }] },
    { id: 'matei-racit', saptamana: 2, tip: 'neprevazut', eveniment: true,
      text: 'Matei e răcit.',
      variante: [{ id: 'medic-familie', cost: null }, { id: 'clinica-privata', cost: null }] },
    { id: 'petrecere-cadou', saptamana: 3, tip: 'tentatie', eveniment: true,
      text: 'Petrecerea: dacă n-ai luat cadoul, îl cumperi acum, în grabă.',
      variante: [{ id: 'cumpara-acum', cost: null }] },
    { id: 'pana-masina', saptamana: 3, tip: 'neprevazut', eveniment: true,
      text: 'Pană la mașină.',
      variante: [{ id: 'repari-acum', cost: null }, { id: 'autobuz-apoi-repari', cost: null }] },
    { id: 'black-friday-ghete', saptamana: 4, tip: 'tentatie', eveniment: true, seAmana: 'da',
      text: 'Black Friday: ghete de iarnă pentru Matei, de care oricum era nevoie.',
      variante: [{ id: 'da', cost: null }, { id: 'nu', cost: 0 }] },
    { id: 'black-friday-oferta-2', saptamana: 4, tip: 'tentatie', eveniment: true, seAmana: 'da',
      text: 'Black Friday: a doua ofertă (de completat).',
      variante: [{ id: 'da', cost: null }, { id: 'nu', cost: 0 }] },
    { id: 'black-friday-oferta-3', saptamana: 4, tip: 'tentatie', eveniment: true, seAmana: 'da',
      text: 'Black Friday: a treia ofertă (de completat).',
      variante: [{ id: 'da', cost: null }, { id: 'nu', cost: 0 }] },
    { id: 'ioana-black-friday', saptamana: 4, tip: 'tentatie', eveniment: true, seAmana: 'da',
      text: 'Ioana: „Toți au primit bani în plus de Black Friday.”',
      variante: [{ id: 'da', cost: null }, { id: 'nu', cost: 0 }] }
  ]
};

if (typeof module !== 'undefined') module.exports = DATE_FAMILIA;
