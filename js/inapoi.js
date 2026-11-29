// inapoi.js: butonul „Înapoi” din antetul celor 3 jocuri. Un singur fișier pentru toate.
// Butonul e un link real spre pagina principală (merge și fără JavaScript).
// Dacă jocul are progres, întâi întrebăm „Ieși din joc?”; pe primul ecran ieșim direct.
// Ieșirea încarcă altă pagină, deci starea jocului (memorie, DOM, timere) dispare toată.
// Răspunsurile anonime din localStorage (măsurătorile echipei) NU se ating.
(function (radacina) {
  var ACASA = '../../index.html';

  function creeaza(doc, win) {
    var joc = { areProgres: function () { return false; }, laIesire: function () {} };
    var dialog = null;
    var iesit = false;

    var api = {
      // fiecare joc spune: are progres acum? ce oprește la ieșire (timere)?
      porneste: function (optiuni) {
        if (optiuni && optiuni.areProgres) joc.areProgres = optiuni.areProgres;
        if (optiuni && optiuni.laIesire) joc.laIesire = optiuni.laIesire;
      },
      // separat, ca testele să o poată înlocui
      navigheaza: function (adresa) { win.location.href = adresa; },
      iesi: iesi,
      cere: cere,
      deschis: function () { return !!(dialog && dialog.open); }
    };

    // Adresa paginii principale, fără ?prezentare, ?echipa sau #
    function adresaAcasa() {
      var a = doc.querySelector('[data-inapoi]');
      var h = (a && a.getAttribute('href')) || ACASA;
      return h.split(/[?#]/)[0];
    }

    function iesi() {
      if (dialog && dialog.open) dialog.close();
      try { joc.laIesire(); } catch (e) { /* ieșim oricum */ }
      iesit = true;
      api.navigheaza(adresaAcasa());
    }

    function construiesteDialog() {
      dialog = doc.createElement('dialog');
      dialog.className = 'inapoi-dialog';
      dialog.setAttribute('aria-labelledby', 'inapoi-titlu');
      dialog.setAttribute('aria-describedby', 'inapoi-text');
      dialog.innerHTML =
        '<p class="inapoi-titlu" id="inapoi-titlu">Ieși din joc?</p>' +
        '<p id="inapoi-text">Pierzi tot progresul.</p>' +
        '<div class="inapoi-butoane">' +
          '<button type="button" class="buton buton-plin" data-inapoi-iesi>Ieși</button>' +
          '<button type="button" class="buton buton-linie" data-inapoi-raman>Rămân</button>' +
        '</div>';
      dialog.addEventListener('click', function (e) {
        if (e.target.closest('[data-inapoi-iesi]')) return iesi();
        if (e.target.closest('[data-inapoi-raman]') || e.target === dialog) dialog.close(); // clic pe fundal = Rămân
      });
      // Escape închide doar confirmarea, nu și BREAKING-ul sau coșul de sub ea
      dialog.addEventListener('keydown', function (e) { if (e.key === 'Escape') e.stopPropagation(); });
      doc.body.appendChild(dialog);
    }

    function cere() {
      if (!joc.areProgres()) return iesi();
      if (!dialog) construiesteDialog();
      if (dialog.open) return;
      dialog.showModal();
      dialog.querySelector('[data-inapoi-raman]').focus(); // varianta sigură primește focusul
    }

    doc.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-inapoi]');
      if (!a) return;
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button > 0) return; // tab nou: browserul se ocupă
      e.preventDefault();
      cere();
    });

    // Dacă browserul readuce jocul din cache după ce am ieșit (back pe telefon), îl pornim de la zero
    win.addEventListener('pageshow', function (e) {
      if (e.persisted && iesit) { iesit = false; win.location.reload(); }
    });

    return api;
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { creeaza: creeaza };
  if (typeof document !== 'undefined') radacina.Equi5Inapoi = creeaza(document, window);
})(typeof window !== 'undefined' ? window : globalThis);
