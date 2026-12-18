// lei.test.js: sumele scrise în text, cu „de” după regula din limbă. Rulează cu: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const Lei = require('../lei.js');

test('leiText: 1 leu, „lei” sub 20, „de lei” de la 20 în sus (după ultimele două cifre)', () => {
  const cazuri = {
    1: '1 leu', 2: '2 lei', 19: '19 lei', 20: '20 de lei', 100: '100 de lei',
    101: '101 lei', 119: '119 lei', 120: '120 de lei', 1000: '1.000 de lei', 1250: '1.250 de lei'
  };
  Object.keys(cazuri).forEach((n) => assert.equal(Lei.leiText(Number(n)), cazuri[n], n));
});

test('leiText: 0, sume cu bani și sume negative', () => {
  assert.equal(Lei.leiText(0), '0 lei');
  assert.equal(Lei.leiText(12.5), '12,50 lei');
  assert.equal(Lei.leiText(1234.5), '1.234,50 lei');
  assert.equal(Lei.leiText(-120), '-120 de lei');
  assert.equal(Lei.leiText(-1), '-1 leu');
});

test('leiText: nu rotunjește singur; jocul trimite suma așa cum o arată', () => {
  assert.equal(Lei.leiText(Math.round(642.66)), '643 de lei');
  assert.equal(Lei.leiText(Math.round(306.36)), '306 lei');
});
