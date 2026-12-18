// lei.js: cum scriem o sumă în lei într-o frază. Comun pentru Banking și The Breadwinner.
// Regula din limbă: „1 leu”, „19 lei”, „20 de lei”, „101 lei”, „120 de lei”, „1.000 de lei”.
// „de” apare când ultimele două cifre fac 0 sau cel puțin 20 (și suma nu e 0). Cu bani: „12,50 lei”, fără „de”.
// Doar text: nu schimbă nicio sumă. Rotunjirea (dacă e nevoie) o face jocul înainte să cheme funcția.
var Lei = (function () {
  // Separator de mii cu punct și zecimale cu virgulă, la fel în toate browserele
  var intregi = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 });
  var cuBani = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function leiText(n) {
    var semn = n < 0 ? '-' : '', a = Math.abs(n);
    if (Math.round(a * 100) % 100 !== 0) return semn + cuBani.format(a) + ' lei';
    var x = Math.round(a), r = x % 100;
    if (x === 1) return semn + '1 leu';
    return semn + intregi.format(x) + (x !== 0 && (r === 0 || r >= 20) ? ' de lei' : ' lei');
  }

  return { leiText: leiText };
})();

if (typeof module !== 'undefined') module.exports = Lei;
