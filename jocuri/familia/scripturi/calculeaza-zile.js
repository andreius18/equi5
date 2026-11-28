// Recalculează zilele („tine”) din prețurile din js/date.js și consumul din DE-COMPLETAT-CANTITATI.md; rulează: node jocuri/familia/scripturi/calculeaza-zile.js [--scrie]
// Formula („după bani”): zile pe unitate = 7 × preț ÷ cât dă familia pe săptămână pe rezervă (Σ consum × preț), rotunjit în sus la sutimi.
// Ofertele 2+1 la o rezervă țin de 3 ori cât produsul de bază. Fără --scrie doar afișează; cu --scrie actualizează date.js și tabelele din .md.
'use strict';
const fs = require('fs');
const path = require('path');

const dirJoc = path.join(__dirname, '..');
const fisDate = path.join(dirJoc, 'js', 'date.js');
const fisCant = path.join(dirJoc, 'DE-COMPLETAT-CANTITATI.md');
const scrie = process.argv.includes('--scrie');

delete require.cache[require.resolve(fisDate)];
const D = require(fisDate);
let md = fs.readFileSync(fisCant, 'utf8');

// Consumul pe săptămână, din tabelele .md (coloana 3), după numele produsului.
const consum = {};
md.split('\n').forEach(function (linie) {
  const c = linie.split('|').map(function (s) { return s.trim(); });
  if (c.length < 6) return;
  const q = parseFloat(c[3].replace(',', '.'));
  if (!isNaN(q)) consum[c[1]] = q;
});

// Ofertele 2+1 la o rezervă: id ofertă → id produs de bază (același nume, fără „, ofertă 2+1”).
function bazaOfertei(p) {
  if (!/2\+1/.test(p.nume)) return null;
  const baza = D.produse.find(function (b) { return b !== p && b.rezerva === p.rezerva && p.id.indexOf(b.id) === 0; });
  return baza || null;
}

function sus(x) { return Math.ceil(x * 100 - 1e-9) / 100; }

const rezultat = {};   // id → tine nou
const peSapt = {};     // rezervă → lei pe săptămână
let cosLuna = 0;
const zileLuna = {};   // rezervă → zile acoperite de coșul normal pe o lună
const lipsa = [];

D.rezerve.forEach(function (r) {
  const prod = D.produse.filter(function (p) { return p.rezerva === r.id && !bazaOfertei(p); });
  let w = 0;
  prod.forEach(function (p) {
    if (!(p.nume in consum)) { lipsa.push(p.nume); return; }
    w += consum[p.nume] * p.pret;
  });
  peSapt[r.id] = w;
  zileLuna[r.id] = 0;
  prod.forEach(function (p) {
    if (!(p.nume in consum)) return;
    rezultat[p.id] = sus(7 * p.pret / w);
    const bucati = Math.ceil(consum[p.nume] * 4 - 1e-9);
    cosLuna += bucati * p.pret;
    zileLuna[r.id] += bucati * rezultat[p.id];
  });
});
D.produse.forEach(function (p) {
  const b = bazaOfertei(p);
  if (b && rezultat[b.id] !== undefined) rezultat[p.id] = Math.round(3 * rezultat[b.id] * 100) / 100;
});

if (lipsa.length) { console.error('Lipsesc din DE-COMPLETAT-CANTITATI.md:', lipsa.join(', ')); process.exit(1); }

console.log('Produs | preț | zile vechi | zile noi');
D.produse.forEach(function (p) {
  if (rezultat[p.id] === undefined) return;
  const semn = rezultat[p.id] !== p.tine ? '  ← schimbat' : '';
  console.log(p.nume + ' | ' + p.pret + ' | ' + p.tine + ' | ' + rezultat[p.id] + semn);
});
console.log('\nLei pe săptămână, pe rezervă:');
D.rezerve.forEach(function (r) { console.log('  ' + r.nume + ': ' + Math.round(peSapt[r.id])); });
console.log('\nCoșul normal pe o lună (consum × 4, bucăți întregi): ' + cosLuna + ' lei');
let ok = true;
console.log('Zile acoperite de coșul normal pe o lună (minim 28):');
D.rezerve.forEach(function (r) {
  const z = Math.round(zileLuna[r.id] * 100) / 100;
  if (z < 28) ok = false;
  console.log('  ' + r.nume + ': ' + z + (z < 28 ? '  ← SUB 28' : ''));
});
console.log(ok ? 'Toate cele 8 rezerve au cel puțin 28 de zile.' : 'ATENȚIE: unele rezerve au sub 28 de zile.');

if (!scrie) return;

// date.js: înlocuiește doar valoarea „tine” pe rândul fiecărui produs.
let js = fs.readFileSync(fisDate, 'utf8');
Object.keys(rezultat).forEach(function (id) {
  const re = new RegExp("(\\{ id: '" + id.replace(/[-+]/g, '\\$&') + "',[^\\n]*?tine: )[0-9.]+");
  if (!re.test(js)) { console.error('Nu găsesc rândul pentru ' + id + ' în date.js'); process.exit(1); }
  js = js.replace(re, '$1' + rezultat[id]);
});
fs.writeFileSync(fisDate, js);

// .md: coloana „Zile pe unitate”, titlurile „familia dă ~X lei pe săptămână” și coșul normal.
const numeId = {};
D.produse.forEach(function (p) { numeId[p.nume] = p.id; });
md = md.split('\n').map(function (linie) {
  const c = linie.split('|');
  if (c.length >= 7 && numeId[c[1].trim()] && rezultat[numeId[c[1].trim()]] !== undefined) {
    c[4] = ' ' + String(rezultat[numeId[c[1].trim()]]).replace('.', ',') + ' ';
    return c.join('|');
  }
  return linie;
}).join('\n');
D.rezerve.forEach(function (r) {
  const titlu = new RegExp('(## ' + r.nume.charAt(0).toUpperCase() + r.nume.slice(1) + ' \\(familia dă ~)[0-9]+', 'i');
  md = md.replace(titlu, '$1' + Math.round(peSapt[r.id]));
});
md = md.replace(/(\*\*Coșul normal pe o lună\*\* \([^)]*\): \*\*)[0-9.]+( de lei\*\*)/, '$1' + cosLuna.toLocaleString('de-DE') + '$2');
fs.writeFileSync(fisCant, md);
console.log('\nScris în js/date.js și DE-COMPLETAT-CANTITATI.md.');
