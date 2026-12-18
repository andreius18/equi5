// acasa.js: prima pagină nouă (Promptul 3). În sesiunea 3A face un singur lucru: ora din colțul de sus.
// Ora e cea din România (Europe/Bucharest), oricare ar fi fusul jucătorului: e ora echipei, din Pitești.
// Fără JavaScript, elementul <time> rămâne ascuns (are „hidden” în HTML) și pagina merge la fel.
// Logo-ul de sticlă e în js/intro-sticla.js (3B), caruselul în js/carusel.js (3C); jocul selectat la întoarcere vine în 3D.
(function () {
  'use strict';
  var ora = document.querySelector('[data-ora]');
  if (!ora || !window.Intl) return;

  var format;
  try {
    format = new Intl.DateTimeFormat('ro-RO', { timeZone: 'Europe/Bucharest', hour: '2-digit', minute: '2-digit', hour12: false });
  } catch (e) { return; } // browser fără fusuri orare: ora rămâne ascunsă

  function scrie() {
    var acum = new Date();
    ora.textContent = format.format(acum);
    ora.setAttribute('datetime', acum.toISOString());
  }

  scrie();
  ora.hidden = false;
  // Se reîmprospătează la fiecare minut întreg; cât tab-ul e ascuns, nu face nimic (timerul îl încetinește browserul oricum)
  setTimeout(function pas() {
    scrie();
    setTimeout(pas, 60000 - (Date.now() % 60000) + 50);
  }, 60000 - (Date.now() % 60000) + 50);
})();
