// intro.js: intro-ul de ~3 secunde. Animațiile sunt în css/home.css;
// aici doar calculăm unde zboară logo-ul și închidem intro-ul la final sau când omul îl sare.
(function () {
  var html = document.documentElement;
  if (!html.classList.contains('cu-intro')) return; // scriptul din <head> a hotărât să nu ruleze

  var zbor = document.querySelector('.intro-logo');
  var tinta = document.querySelector('.marca img');
  var gata = false;

  // Cât trebuie să se mute și să se micșoreze logo-ul ca să ajungă exact peste logo-ul din colț
  function masoara() {
    var a = zbor.getBoundingClientRect();
    var b = tinta.getBoundingClientRect();
    if (!a.width) return;
    zbor.style.setProperty('--dx', (b.left - a.left) + 'px');
    zbor.style.setProperty('--dy', (b.top - a.top) + 'px');
    zbor.style.setProperty('--s', b.width / a.width);
  }

  function termina() {
    if (gata) return;
    gata = true;
    try { sessionStorage.setItem('equi5-intro', '1'); } catch (e) { /* nimic */ }
    html.classList.remove('cu-intro'); // overlay-ul dispare, panourile sunt deja dedesubt
    window.removeEventListener('pointerdown', termina);
    window.removeEventListener('keydown', termina);
  }

  masoara();
  setTimeout(termina, 3000);

  // Click, tap sau orice tastă: direct la final
  window.addEventListener('pointerdown', termina);
  window.addEventListener('keydown', termina);
})();
