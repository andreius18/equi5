// date.js: textele Bursei, copiate exact din CONTINUT.md.
// Dacă schimbați ceva în CONTINUT.md, schimbați și aici (sau cereți-i lui Claude Code să o facă).
// Cât de tare mișcă o știre prețul NU e aici, ci în piata.js (PARAMETRI).

// Firmele, în ordinea de pe ecran. Fondul E5 e separat, mai jos.
var FIRME = [
  { cod: 'PIX', nume: 'Pixelia', ce: 'Studio de jocuri video', propozitie: 'Facem jocuri. Unele ies hit, altele nu.' },
  { cod: 'VOLT', nume: 'Volta Verde', ce: 'Panouri solare, energie verde', propozitie: 'Curent din soare. Când e soare.' },
  { cod: 'CUR', nume: 'Curierul Rapid', ce: 'Livrări de colete', propozitie: 'Coletul tău, mâine la ușă.' },
  { cod: 'MAM', nume: 'Plăcintăria Mamaie', ce: 'Lanț de patiserii', propozitie: 'Plăcinte calde din 1998.' },
  { cod: 'ZVC', nume: 'ZVÂC', ce: 'Energizant nou, promovat de un influencer', propozitie: 'Doza mov pe care o bea toată lumea. Deocamdată.' }
];
var FOND = { cod: 'E5', nume: 'Fondul E5', ce: 'Cumperi o bucățică din toate cele 5 firme, în părți egale', propozitie: 'Puțin din toate. Nu pariezi pe una singură.' };

// Știrile. nivel: stire | flash | breaking. directie: 1 (↑), -1 (↓), 0 (= nu mișcă).
// firma: codul firmei sau 'TOT' (toată piața). zvon: true = nu e adevărată; dezmintire = id-ul dezmințirii ei.
var STIRI = [
  // Pixelia
  { id: 'pix-angajeaza', firma: 'PIX', nivel: 'stire', directie: 1, text: 'Pixelia angajează 20 de programatori pentru noul ei joc.' },
  { id: 'pix-amanat', firma: 'PIX', nivel: 'stire', directie: -1, text: 'Jocul nou al Pixelia e amânat cu trei luni.' },
  { id: 'pix-trailer', firma: 'PIX', nivel: 'flash', directie: 1, text: 'Trailerul noului joc Pixelia are un milion de vizualizări într-o zi.' },
  { id: 'pix-buguri', firma: 'PIX', nivel: 'flash', directie: -1, text: 'Lansare cu probleme: jucătorii se plâng de buguri în jocul Pixelia.' },
  { id: 'pix-platforma', firma: 'PIX', nivel: 'breaking', directie: 1, text: 'Pixelia semnează cu o platformă mare de jocuri. Jocul ajunge în 40 de țări.' },
  { id: 'pix-zvon', firma: 'PIX', nivel: 'flash', directie: 1, zvon: true, dezmintire: 'pix-dezmintire', text: 'Zvon: un gigant tech ar vrea să cumpere Pixelia.' },
  { id: 'pix-dezmintire', firma: 'PIX', nivel: 'stire', directie: -1, esteDezmintire: true, text: 'Pixelia: „Nu suntem de vânzare.” Zvonul era fals.' },
  // Volta Verde
  { id: 'volt-scoli', firma: 'VOLT', nivel: 'stire', directie: 1, text: 'Volta Verde montează panouri pe acoperișurile a 30 de școli.' },
  { id: 'volt-innorat', firma: 'VOLT', nivel: 'stire', directie: -1, text: 'Toamnă înnorată: Volta Verde produce mai puțin curent decât spera.' },
  { id: 'volt-stat', firma: 'VOLT', nivel: 'flash', directie: 1, text: 'Statul dă bani pentru panouri solare pe case. Volta Verde are comenzi pentru un an.' },
  { id: 'volt-furtuna', firma: 'VOLT', nivel: 'flash', directie: -1, text: 'O furtună a stricat un parc solar al Volta Verde.' },
  { id: 'volt-contract', firma: 'VOLT', nivel: 'breaking', directie: 1, text: 'Volta Verde câștigă cel mai mare contract din istoria ei.' },
  // Curierul Rapid
  { id: 'cur-lockere', firma: 'CUR', nivel: 'stire', directie: 1, text: 'Curierul Rapid deschide 50 de lockere noi.' },
  { id: 'cur-zapada', firma: 'CUR', nivel: 'stire', directie: -1, text: 'Coletele Curierul Rapid întârzie din cauza zăpezii.' },
  { id: 'cur-blackfriday', firma: 'CUR', nivel: 'flash', directie: 1, text: 'Black Friday: Curierul Rapid livrează de două ori mai multe colete.' },
  { id: 'cur-concurent', firma: 'CUR', nivel: 'flash', directie: -1, text: 'Un concurent nou promite livrare în aceeași zi, la jumătate de preț.' },
  { id: 'cur-atac', firma: 'CUR', nivel: 'breaking', directie: -1, text: 'Atac informatic: site-ul Curierul Rapid e căzut de două zile.' },
  // Plăcintăria Mamaie
  { id: 'mam-orase', firma: 'MAM', nivel: 'stire', directie: 1, text: 'Plăcintăria Mamaie deschide în încă trei orașe.' },
  { id: 'mam-faina', firma: 'MAM', nivel: 'stire', directie: -1, text: 'S-a scumpit făina. Plăcintele Mamaie costă cu 50 de bani mai mult.' },
  { id: 'mam-covrigi', firma: 'MAM', nivel: 'stire', directie: 1, text: 'Covrigii cu brânză de la Mamaie, cei mai căutați în pauza mare.' },
  { id: 'mam-inspectori', firma: 'MAM', nivel: 'flash', directie: -1, text: 'Inspectorii au închis o zi o plăcintărie Mamaie. Restul merg normal.' },
  // ZVÂC (povestea are mereu aceeași ordine: hype, vârf, declin, prăbușire)
  { id: 'zvc-vlad-sus', firma: 'ZVC', nivel: 'flash', directie: 1, text: '@vibe.cu.vlad a postat un video cu ZVÂC: „Băutura anului.”' },
  { id: 'zvc-viral', firma: 'ZVC', nivel: 'breaking', directie: 1, text: 'ZVÂC e viral pe TikTok. Toată lumea vrea doza mov.' },
  { id: 'zvc-aroma', firma: 'ZVC', nivel: 'stire', directie: 1, text: 'ZVÂC lansează o aromă nouă, ediție limitată.' },
  { id: 'zvc-zvon', firma: 'ZVC', nivel: 'stire', directie: 1, zvon: true, dezmintire: 'zvc-dezmintire', text: 'Zvon: ZVÂC ar intra în toate benzinăriile din țară.' },
  { id: 'zvc-dezmintire', firma: 'ZVC', nivel: 'stire', directie: -1, esteDezmintire: true, text: 'Nicio înțelegere cu benzinăriile. Zvonul era fals.' },
  { id: 'zvc-moda', firma: 'ZVC', nivel: 'stire', directie: -1, text: 'Tot mai mulți scriu pe net că ZVÂC „nu mai e la modă”.' },
  { id: 'zvc-vlad-platit', firma: 'ZVC', nivel: 'flash', directie: -1, text: '@vibe.cu.vlad recunoaște că a fost plătit pentru reclamă și n-a spus.' },
  { id: 'zvc-retras', firma: 'ZVC', nivel: 'breaking', directie: -1, text: 'ZVÂC, retras din magazine după un control. Firma are probleme mari.' },
  // Toată piața
  { id: 'tot-sarbatori', firma: 'TOT', nivel: 'stire', directie: 1, text: 'Oamenii cumpără mai mult de sărbători. Toată piața e pe plus.' },
  { id: 'tot-banci', firma: 'TOT', nivel: 'flash', directie: -1, text: 'Băncile scumpesc creditele. Toată piața scade puțin.' },
  { id: 'tot-criza', firma: 'TOT', nivel: 'breaking', directie: -1, criza: true, text: 'Criză: piețele din toată lumea scad. Toate firmele pierd.' },
  { id: 'tot-revenire', firma: 'TOT', nivel: 'flash', directie: 1, text: 'Semne bune: criza trece, piața își revine.' },
  // Neutre (nu mișcă nimic)
  { id: 'neutru-analist', firma: 'PIX', nivel: 'stire', directie: 0, text: 'Un analist spune că Pixelia va crește. Altul spune că va scădea.' },
  { id: 'neutru-logo', firma: 'MAM', nivel: 'stire', directie: 0, text: 'Plăcintăria Mamaie și-a schimbat logo-ul.' },
  { id: 'neutru-podcast', firma: 'CUR', nivel: 'stire', directie: 0, text: 'Directorul Curierul Rapid a fost invitat la un podcast.' }
];

// Ordinea fixă a poveștii ZVÂC în modul liber (dezmințirea zvonului vine singură)
var POVESTE_ZVC = ['zvc-vlad-sus', 'zvc-viral', 'zvc-aroma', 'zvc-zvon', 'zvc-moda', 'zvc-vlad-platit', 'zvc-retras'];

// Scenariul de prezentare (?prezentare): luna → știrile, în ordine. Luna 24 e finalul.
var SCENARIU = {
  1: ['mam-orase', 'pix-angajeaza'],
  2: ['zvc-vlad-sus'],
  3: ['cur-lockere', 'volt-scoli'],
  4: ['zvc-viral'],
  5: ['zvc-aroma', 'neutru-analist'],
  6: ['pix-zvon'],
  7: ['pix-dezmintire', 'zvc-moda'],
  8: ['tot-criza'],
  9: ['neutru-logo'],
  10: ['zvc-vlad-platit'],
  11: ['cur-blackfriday', 'tot-sarbatori'],
  12: ['tot-revenire'],
  13: ['mam-covrigi'],
  14: ['zvc-retras'],
  15: ['volt-stat'],
  16: ['pix-trailer'],
  17: ['volt-innorat', 'neutru-podcast'],
  18: ['cur-atac'],
  19: ['mam-faina'],
  20: ['pix-platforma'],
  21: ['pix-buguri'],
  22: ['volt-contract'],
  23: ['cur-zapada']
};

// Stilurile de investitor (unul singur la final; regulile sunt în piata.js, funcția analiza)
var STILURI = {
  calm: { nume: 'Calmul', descriere: 'Puține tranzacții, ai ținut prin criză.' },
  trend: { nume: 'Vânătorul de trend', descriere: 'Ai cumpărat după știrile mari, mai ales ZVÂC.' },
  grabit: { nume: 'Grăbitul', descriere: 'Foarte multe tranzacții.' },
  prudent: { nume: 'Prudentul', descriere: 'Ai ținut mare parte din bani neinvestiți.' },
  echilibrat: { nume: 'Echilibratul', descriere: 'Ai împărțit banii între mai multe firme sau în fond.' }
};

// „Ce s-a întâmplat la tine”: {X}, {N}, {firma} se înlocuiesc cu cifrele jucătorului
var CE_S_A_INTAMPLAT = {
  panica: 'Ai vândut în panică: ai vândut după o scădere mare, iar acțiunile alea ar valora acum {X}.',
  zvcCastig: 'ZVÂC: ai câștigat {X} pe el.',
  zvcPierdere: 'ZVÂC: ai pierdut {X} pe el.',
  zvcNoroc: 'Ai avut noroc la timp. Cine a ținut până la final a pierdut {P}%.',
  zvon: 'Zvonul: ai cumpărat după zvon și ai pierdut {X} când a venit dezmințirea.',
  comisioane: 'Comisioane: ai făcut {N} și ai dat {X} pe comisioane.',
  cos: 'Toate ouăle într-un coș: ai ținut peste 60% într-o singură firmă ({firma}).',
  bani: 'Bani care au stat: o mare parte din bani au stat neinvestiți tot jocul.'
};

// Întrebarea de măsurare (la început și la final)
var INTREBARE_1000 = {
  text: 'Dacă ai avea 1.000 de lei reali, ce ai face cu ei?',
  variante: [
    { id: 'cheltui', text: 'I-aș cheltui.' },
    { id: 'deoparte', text: 'I-aș pune deoparte.' },
    { id: 'trend', text: 'I-aș investi în ceva care e în trend.' },
    { id: 'imparti', text: 'I-aș împărți în mai multe locuri și i-aș lăsa să stea.' }
  ]
};

var TEXTE = {
  pasi: ['Cumperi când crezi că urcă', 'Știrile mișcă prețurile', 'Ai 24 de luni'],
  munca: 'Muncește în weekend',
  muncaPlina: 'Ai muncit destul luna asta',
  comparatieTu: 'Tu',
  comparatieFond: 'Dacă puneai totul în Fondul E5 și nu atingeai nimic',
  comparatiePusculita: 'Dacă țineai banii în pușculiță',
  totaPiata: 'Toată piața',
  nota: 'Firmele și știrile sunt inventate. Jocul nu e sfat financiar. Ca să investești cu bani reali înainte de 18 ani ai nevoie de părinți.'
};
