// date.js: toate textele jocului, copiate exact din CONTINUT.md.
// Dacă schimbați ceva în CONTINUT.md, schimbați și aici (sau cereți-i lui Claude Code să o facă).

// Profilurile. „culoare” era culoarea medaliei; din sesiunea 2E nu se mai folosește pe ecran și nici pe card
// (medalia și harta drumului sunt în accentul jocului; profilul se recunoaște după literă și nume). Le păstrăm aici.
var PROFILURI = {
  E: {
    nume: 'Exploratorul',
    scurt: 'Explorator',
    culoare: '#4B6B1E', culoareNume: 'verde',
    peScurt: 'Pentru tine, banii sunt bilete spre locuri noi și amintiri cu oamenii tăi. Nu strângi „ca să ai”, strângi ca să trăiești ceva.',
    scopuri: ['Excursie de weekend cu prietenii', 'Bilet la un festival', 'Excursia cu clasa', 'Primul city-break'],
    sfat: 'Când îți vine să cumperi ceva din impuls, întreabă-te: mă apropie de excursie sau mă îndepărtează? Dacă nu știi, așteaptă 24 de ore.',
    colegii: '41 din 73 au simțit măcar o dată presiunea de a cheltui ca să nu se simtă excluși.'
  },
  U: {
    nume: 'Vânătorul de upgrade',
    scurt: 'Vânător de upgrade',
    culoare: '#1F4F8A', culoareNume: 'albastru',
    peScurt: 'Știi exact ce vrei și nu te mulțumești cu orice. Scopul tău e un lucru bun, ales cu cap, nu zece lucruri mici luate din impuls.',
    scopuri: ['Telefon sau laptop nou', 'Căști sau consolă', 'O haină de calitate', 'Bicicletă sau trotinetă'],
    sfat: 'Fiecare cumpărătură mică „din trend” îți amână lucrul mare. Pune-ți poza lui ca wallpaper: te ajută să zici „nu” mai ușor.',
    colegii: '23 din 73 au cumpărat ceva văzut pe TikTok sau Instagram și au regretat.'
  },
  I: {
    nume: 'Independentul',
    scurt: 'Independent',
    culoare: '#5E5A58', culoareNume: 'gri',
    peScurt: 'Pentru tine, banii înseamnă libertate: să nu ceri, să nu dai explicații, să fii pregătit când apare ceva neprevăzut.',
    scopuri: ['Fond pentru neprevăzute', 'Permisul auto', 'Primele luni de student în alt oraș', 'Să-mi plătesc singur abonamentele'],
    sfat: 'Începe cu un fond mic pentru neprevăzute. Când știi că ai o rezervă, ceri mai rar și alegi mai liniștit.',
    colegii: '38 din 73 vor să afle cât costă viața de student în alt oraș.'
  },
  C: {
    nume: 'Constructorul',
    scurt: 'Constructor',
    culoare: '#6E4528', culoareNume: 'maro',
    peScurt: 'Tu investești în tine. Banii sunt unelte: un curs, un echipament, primul pas spre ceva ce construiești tu.',
    scopuri: ['Un curs sau certificat', 'Echipament pentru hobby', 'Primul meu mic business', 'Un laptop pentru proiecte'],
    sfat: 'Scrie pe ce proiect vei folosi lucrul pe care îl cumperi. Dacă nu poți scrie, poate nu e încă momentul.',
    colegii: '30 din 73 vor să afle cum funcționează primul salariu, taxele și contractul de muncă.'
  },
  V: {
    nume: 'Investitorul',
    scurt: 'Investitor',
    culoare: '#8A6206', culoareNume: 'galben-ocru',
    peScurt: 'Te interesează ca banii să crească în timp. Ai răbdare și gândești pe termen lung, lucru rar la orice vârstă.',
    scopuri: ['Primii 1.000 de lei puși deoparte', 'Un cont de economii, cu ajutorul părinților', 'Fond pentru facultate', 'Să învăț cum funcționează bursa, cu sume mici'],
    sfat: 'Orice investiție are riscuri. Mai întâi pui deoparte constant, apoi înveți cum funcționează și vorbești cu un adult de încredere.',
    colegii: '19 din 73 vor să învețe despre investiții și riscurile lor.'
  },
  G: {
    nume: 'Generosul',
    scurt: 'Generos',
    culoare: '#A8302B', culoareNume: 'roșu',
    peScurt: 'Pe tine te bucură cel mai mult când îi vezi pe ceilalți bine. Scopul tău e legat de oamenii dragi.',
    scopuri: ['Cadouri de sărbători fără stres', 'O surpriză mare pentru cineva drag', 'Să contribui la o cheltuială a familiei', 'Donație pentru o cauză'],
    sfat: 'Planifică darurile din timp: banii puși puțin câte puțin nu se mai simt ca o gaură în buget în decembrie.',
    colegii: '25 din 73 vor să învețe cum să economisească pentru ceva important.'
  },
  P: {
    nume: 'Planificatorul',
    scurt: 'Planificator',
    culoare: '#0F6E76', culoareNume: 'turcoaz',
    peScurt: 'Îți place să știi unde se duce fiecare leu. Pentru tine, un plan nu e plictisitor: e motivul pentru care ajungi unde vrei.',
    scopuri: ['Un buget lunar care chiar ține', 'Fond pentru vacanța de vară', 'Banii pentru tot anul școlar', 'Fond pentru balul de absolvire'],
    sfat: 'Împarte banii din prima zi, nu din ce rămâne. Ce pui deoparte la început nu mai apucă să fie cheltuit din impuls.',
    colegii: '25 din 73 nu știu deloc cât au cheltuit luna trecută.'
  },
  S: {
    nume: 'Spontanul',
    scurt: 'Spontan',
    culoare: '#7B3A8F', culoareNume: 'violet',
    peScurt: 'Trăiești pe moment și de-asta e fain să ieși cu tine. Doar că banii tăi pleacă la fel de repede ca ideile.',
    scopuri: ['Primii 200 de lei pe care nu-i ating o lună', 'Un lucru mare, în loc de zece mici', 'O lună fără cumpărături din reclame', 'Banii de weekend, puși deoparte de luni'],
    sfat: 'Regula celor 24 de ore: orice vrei și costă peste 50 de lei, pui în coș și decizi mâine. Dacă mâine încă îl vrei, ia-l.',
    colegii: '19 din 73 spun că impulsivitatea e cel mai mare obstacol când vor să pună bani deoparte.'
  }
};

// Zonele, în ordine: numele și replica de la intrare
var ZONE = [
  { nume: 'Intrarea', replica: 'Prima ușă. Încă n-ai cheltuit nimic.' },
  { nume: 'Coridorul viitorului', replica: 'Pereții se lungesc. De aici se vede departe.' },
  { nume: 'Zidul nervilor', replica: 'Zona care te scoate din sărite.' },
  { nume: 'Tunelul reclamelor', replica: 'Totul strălucește. Nimic nu e gratis.' },
  { nume: 'Camera superputerilor', replica: 'Pentru o ușă, regulile nu mai contează.' },
  { nume: 'Grădina zilelor bune', replica: 'Ia-ți o pauză. Doar că tot alegi.' },
  { nume: 'Ziua cu bani', replica: 'Ai primit banii. Luna abia începe.' },
  { nume: 'Ultima răscruce', replica: 'Ieșirea se vede. Mai e o ușă.' }
];

// Întrebările: câte una pe zonă, cu 4 variante (A, B, C, D) și profilul fiecăreia
var INTREBARI = [
  { text: 'Ai primit 200 de lei de la bunici. Care e primul gând?', variante: [
    { profil: 'E', text: 'Ies cu prietenii undeva unde n-am mai fost.' },
    { profil: 'U', text: 'Mă uit ce mai aveam în coșul de cumpărături.' },
    { profil: 'S', text: 'Nu știu încă, dar până la weekend sigur nu mai sunt.' },
    { profil: 'I', text: 'Îi pun bine. Nu se știe niciodată.' }
  ] },
  { text: 'Peste 5 ani, ce te-ar face cel mai mândru?', variante: [
    { profil: 'C', text: 'Că am construit ceva al meu: un proiect, un canal, o mică afacere.' },
    { profil: 'E', text: 'Că am văzut locuri și am adunat amintiri.' },
    { profil: 'P', text: 'Că mi-am făcut un plan și am ajuns exact unde mi-am propus.' },
    { profil: 'I', text: 'Că mă descurc singur, fără să cer bani.' }
  ] },
  { text: 'Ce te enervează cel mai tare când vine vorba de bani?', variante: [
    { profil: 'I', text: 'Să cer bani acasă și să dau explicații.' },
    { profil: 'P', text: 'Să nu știu unde mi s-au dus banii luna asta.' },
    { profil: 'V', text: 'Să știu că banii stau în sertar și nu fac nimic.' },
    { profil: 'G', text: 'Să nu pot ajuta pe cineva când are nevoie.' }
  ] },
  { text: 'Pe TikTok apare ceva ce nu-ți trebuia acum cinci secunde. Acum parcă îți trebuie. Ce faci?', variante: [
    { profil: 'S', text: 'Îl iau. Dacă e și reducere, e clar un semn.' },
    { profil: 'V', text: 'Mă gândesc cât ar crește banii ăștia dacă i-aș lăsa în pace.' },
    { profil: 'P', text: 'Îl trec pe o listă și mă uit iar la el peste o săptămână.' },
    { profil: 'E', text: 'Calculez câte ieșiri cu prietenii fac din banii ăia.' }
  ] },
  { text: 'Alege o superputere.', variante: [
    { profil: 'G', text: 'Orice cadou pe care îl faci nimerește perfect.' },
    { profil: 'E', text: 'Bilete gratis oriunde, oricând.' },
    { profil: 'C', text: 'Echipamentul perfect pentru orice hobby.' },
    { profil: 'V', text: 'Orice leu pus deoparte se înmulțește singur.' }
  ] },
  { text: 'Cum arată o zi perfectă pentru tine?', variante: [
    { profil: 'U', text: 'Despachetez în sfârșit lucrul pe care l-am așteptat.' },
    { profil: 'S', text: 'Fără plan. Văd ce iese și zic da la orice.' },
    { profil: 'I', text: 'Liniște: știu că am totul sub control.' },
    { profil: 'C', text: 'Lucrez la proiectul meu și uit de timp.' }
  ] },
  { text: 'Primești banii de buzunar pe toată luna, dintr-odată. Ce faci în prima zi?', variante: [
    { profil: 'P', text: 'Îi împart: cât pentru ieșiri, cât pentru mâncare, cât pun deoparte.' },
    { profil: 'G', text: 'Mă uit cui îi e ziua luna asta.' },
    { profil: 'S', text: 'Îmi fac o zi bună. Pentru restul lunii, vedem.' },
    { profil: 'U', text: 'Pun o parte la lucrul pe care îl vânez de mult.' }
  ] },
  { text: 'Ai 1.000 de lei și trebuie să decizi azi. Ce faci?', variante: [
    { profil: 'U', text: 'Îmi iau lucrul pe care îl vreau de mult.' },
    { profil: 'V', text: 'Îi pun deoparte și mă uit cum cresc.' },
    { profil: 'C', text: 'Un curs sau echipament ca să învăț ceva nou.' },
    { profil: 'G', text: 'Fac o surpriză mare cuiva drag.' }
  ] }
];

// Celelalte texte din CONTINUT.md („Alte texte”)
var TEXTE = {
  titluStart: 'Pentru ce strângi, de fapt, bani?',
  propozitieStart: 'Opt răscruci, patru uși la fiecare. La ieșire afli ce fel de economisitor ești și în cât timp ajungi la ce-ți dorești.',
  faptStart: '30 din 73 de colegi din liceul nostru pun bani deoparte regulat, pentru ceva anume.',
  butonStart: 'Intră în labirint',
  scopulJocului: 'să-ți găsești scopul financiar: pentru ce strângi bani și în cât timp ajungi la el.',
  // Instrucțiunile de pe ecranul de start (scurte)
  instructiuni: [
    'La fiecare răscruce citești întrebarea și alegi una din cele 4 uși.',
    'Nu există răspuns greșit: alege ce ai face tu.',
    'La ieșire afli ce fel de economisitor ești și îți alegi un scop.'
  ],
  intrebareScop: 'Ți-ai ales un scop?',
  raspunsDa: 'Da',
  raspunsNu: 'Încă nu',
  notaDate: 'Datele vin din formularul Equi5, cu 73 de răspunsuri valide (noiembrie 2026). Jocul nu e sfat financiar.'
};

// Se verifică singur la încărcare: fiecare profil de exact 4 ori, fiecare întrebare cu 4 profiluri diferite
(function verificaDate() {
  var numar = {};
  Object.keys(PROFILURI).forEach(function (k) { numar[k] = 0; });
  if (ZONE.length !== INTREBARI.length) {
    console.warn('[Labirintul] Sunt ' + ZONE.length + ' zone, dar ' + INTREBARI.length + ' întrebări. Trebuie să fie la fel de multe.');
  }
  INTREBARI.forEach(function (q, i) {
    var vazute = {};
    if (q.variante.length !== 4) console.warn('[Labirintul] Întrebarea ' + (i + 1) + ' are ' + q.variante.length + ' variante în loc de 4.');
    q.variante.forEach(function (v) {
      if (!PROFILURI[v.profil]) { console.warn('[Labirintul] Întrebarea ' + (i + 1) + ': profil necunoscut „' + v.profil + '”.'); return; }
      if (vazute[v.profil]) console.warn('[Labirintul] Întrebarea ' + (i + 1) + ' are profilul ' + v.profil + ' de două ori. Fiecare ușă trebuie să aibă alt profil.');
      vazute[v.profil] = true;
      numar[v.profil]++;
    });
  });
  var asteptat = INTREBARI.length * 4 / Object.keys(PROFILURI).length;
  Object.keys(numar).forEach(function (k) {
    if (numar[k] !== asteptat) {
      console.warn('[Labirintul] Profilul ' + k + ' (' + PROFILURI[k].nume + ') apare de ' + numar[k] + ' ori, nu de ' + asteptat + '. Unele profiluri vor ieși mai des.');
    }
  });
})();
