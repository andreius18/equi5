// scop-familie.test.js: scopul familiei și impulsul pus pe un an (redesign 2). Rulează cu: node --test
// Datele de aici sunt FICTIVE (prețuri rotunde), doar pentru teste.
const test = require('node:test');
const assert = require('node:assert/strict');
const Familia = require('./logica.js');
const Scop = require('./scop-familie.js');

function dateTest() {
  return {
    venit: 11000,
    fixe: [{ id: 'chirie', suma: 4000 }],
    pusDeoparte: 0,
    rezerve: [{ id: 'paine' }],
    produse: [
      { id: 'paine', pret: 5, nevoie: true, rezerva: 'paine', tine: 1 },
      { id: 'chipsuri', pret: 20, nevoie: false },
      { id: 'jucarie', pret: 150, nevoie: false }
    ],
    coltAdaos: 0.4,
    situatii: []
  };
}
function stare() { return Familia.stareNoua(dateTest(), { paine: 2 }); }
// Cumpără prin funcțiile jocului (coș → plată), ca banii să treacă prin același loc ca în joc
function cumpara(s, cos) { Object.keys(cos).forEach((id) => Familia.adaugaInCos(s, id, cos[id])); Familia.platesteCosul(s); }

test('scopurile: id unic, nume, sumă întreagă pozitivă', () => {
  assert.ok(Scop.SCOPURI.length >= 3);
  assert.equal(new Set(Scop.SCOPURI.map((x) => x.id)).size, Scop.SCOPURI.length);
  Scop.SCOPURI.forEach((x) => { assert.ok(x.nume.length > 5); assert.ok(Number.isInteger(x.suma) && x.suma > 0); });
});

test('economiile lunii = cont + pușculiță (banii liberi rămași nu sunt economii)', () => {
  const s = stare();
  Familia.puneInCont(s, 1000);
  Familia.punePusculita(s, 500);
  assert.equal(Scop.economii(s), 1500);
});

test('în afara listei: suma pe lună și pe an, din prețul produselor', () => {
  const s = stare();
  cumpara(s, { paine: 2, chipsuri: 3, jucarie: 1 });
  const i = Scop.impuls(s, {});
  assert.equal(i.luna, 3 * 20 + 150);
  assert.equal(i.an, (3 * 20 + 150) * 12);
  assert.equal(i.regretat, 0);
  assert.equal(i.luna, Familia.indicatorPlan(s).inAfara, 'aceeași cifră ca măsurătoarea 2');
});

test('regretat: doar produsele cu „Nu aș mai cumpăra”, cu toate bucățile lor', () => {
  const s = stare();
  cumpara(s, { chipsuri: 3, jucarie: 1 });
  assert.equal(Scop.impuls(s, { chipsuri: 'nu', jucarie: 'da' }).regretat, 60);
  assert.equal(Scop.impuls(s, { chipsuri: 'nu', jucarie: 'nu' }).regretat, 210);
  assert.equal(Scop.impuls(s, { necunoscut: 'nu' }).regretat, 0, 'un id care nu e în afara listei nu contează');
});

test('lunile până la scop: rotunjit în sus; fără economii = null', () => {
  assert.equal(Scop.luniPana(3000, 1000), 3);
  assert.equal(Scop.luniPana(3001, 1000), 4);
  assert.equal(Scop.luniPana(500, 1000), 1);
  assert.equal(Scop.luniPana(3000, 0), null);
  assert.equal(Scop.luniPana(3000, -5), null);
});

test('planul: luni cu economiile tale și luni fără cumpărăturile regretate (niciodată mai multe)', () => {
  const s = stare();
  cumpara(s, { chipsuri: 5, jucarie: 2 });
  Familia.puneInCont(s, 900);
  const scop = Scop.SCOPURI[0];
  const p = Scop.plan(s, scop.id, { chipsuri: 'nu', jucarie: 'nu' });
  assert.equal(p.scop.id, scop.id);
  assert.equal(p.economii, 900);
  assert.equal(p.luni, Math.ceil(scop.suma / 900));
  assert.equal(p.luniFaraRegret, Math.ceil(scop.suma / (900 + 400)));
  assert.ok(p.luniFaraRegret <= p.luni);
  assert.ok(p.text.length > 20);
});

test('planul nu schimbă starea jocului (banii nu apar și nu dispar)', () => {
  const s = stare();
  cumpara(s, { chipsuri: 2 });
  Familia.puneInCont(s, 700);
  const copie = JSON.stringify(s);
  Scop.SCOPURI.forEach((x) => Scop.plan(s, x.id, { chipsuri: 'nu' }));
  assert.equal(JSON.stringify(s), copie);
});

test('fără economii: mesaj clar, luni null', () => {
  const s = stare();
  const p = Scop.plan(s, Scop.SCOPURI[0].id, {});
  assert.equal(p.luni, null);
  assert.match(p.text, /n-ați pus nimic deoparte/);
});

test('scop necunoscut: null', () => {
  assert.equal(Scop.plan(stare(), 'nu-exista', {}), null);
});

test('cu datele adevărate ale jocului: scopurile cer între 1 și 24 de luni pentru economii de 2.000 de lei', () => {
  Scop.SCOPURI.forEach((x) => { const l = Scop.luniPana(x.suma, 2000); assert.ok(l >= 1 && l <= 24, x.id + ': ' + l); });
});

// ---------- Textele (recenzia etapei 3) ----------
test('după „la” numele scopului e fără articol: „la bicicletă”, „la laptop”', () => {
  const s = stare();
  Familia.puneInCont(s, 1000);
  assert.match(Scop.plan(s, 'bicicleta', {}).text, /ajungeți la bicicletă în /);
  assert.match(Scop.plan(s, 'laptop', {}).text, /ajungeți la laptop în /);
  Scop.SCOPURI.forEach((x) => assert.doesNotMatch(Scop.plan(s, x.id, {}).text, /la (bicicleta|laptopul) /));
});

test('sumele în frazele noi: „220 de lei”, „15 lei”, „1 leu”, „6.000 de lei”, „12,50 lei”', () => {
  assert.equal(Scop.leiText(220), '220 de lei');
  assert.equal(Scop.leiText(210), '210 lei');
  assert.equal(Scop.leiText(15), '15 lei');
  assert.equal(Scop.leiText(1), '1 leu');
  assert.equal(Scop.leiText(0), '0 lei');
  assert.equal(Scop.leiText(6000), '6.000 de lei');
  assert.equal(Scop.leiText(12.5), '12,50 lei');
});

// ---------- Limita de 5 ani (runda de închidere) ----------
// La economii foarte mici, jocul scria „12000 de luni”. Peste 60 de luni scrie „mai mult de 5 ani”.
test('luniText: până la 60 de luni cifra, peste 60 „mai mult de 5 ani”', () => {
  assert.equal(Scop.luniText(1), 'o lună');
  assert.equal(Scop.luniText(6), '6 luni');
  assert.equal(Scop.luniText(60), '60 de luni');
  assert.equal(Scop.luniText(61), 'mai mult de 5 ani');
  assert.equal(Scop.luniText(12000), 'mai mult de 5 ani');
});

test('planul cu economii 0, 1 leu, foarte mici și normale: niciodată sute de luni', () => {
  const cazuri = [0, 1, 50, 1000];
  cazuri.forEach((suma) => {
    const s = stare();
    if (suma > 0) Familia.puneInCont(s, suma);
    Scop.SCOPURI.forEach((x) => {
      const p = Scop.plan(s, x.id, {});
      assert.doesNotMatch(p.text, /\d{3,} (de )?luni/, suma + ' / ' + x.id + ': ' + p.text);
      if (suma === 0) assert.equal(p.luni, null);
    });
  });
  const unLeu = stare(); Familia.puneInCont(unLeu, 1);
  const p1 = Scop.plan(unLeu, 'mare', {});
  assert.equal(p1.luni, 6000); // cifra rămâne în date, doar textul se schimbă
  assert.match(p1.text, /în mai mult de 5 ani\./);
  const normal = stare(); Familia.puneInCont(normal, 1000);
  assert.match(Scop.plan(normal, 'mare', {}).text, /în 6 luni\./);
});

test('ambele peste 5 ani: fraza „Fără cumpărăturile…” nu repetă „mai mult de 5 ani”', () => {
  const s = stare();
  Familia.puneInCont(s, 1);
  cumpara(s, { chipsuri: 1 });
  const p = Scop.plan(s, 'mare', { chipsuri: 'nu' });
  assert.ok(p.luniFaraRegret < p.luni);
  assert.equal((p.text.match(/mai mult de 5 ani/g) || []).length, 1, p.text);
});
