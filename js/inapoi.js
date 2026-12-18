// inapoi.js: butonul „Înapoi” din antetul celor 3 jocuri. Un singur fișier pentru toate.
// Butonul e un link real spre pagina principală (merge și fără JavaScript).
// La clic: întâi întrebăm jocul dacă poate face un pas înapoi (ecranul anterior). Dacă da, atât.
// Dacă nu mai e nimic de dat înapoi: cu progres întrebăm „Ieși din joc?”, altfel ieșim direct.
// Logo-ul Equi5 din antet ([data-acasa]) duce mereu acasă: cu progres întâi „Ieși din joc?”, fără, direct.
// Ieșirea încarcă altă pagină, deci starea jocului (memorie, DOM, timere) dispare toată.
// Răspunsurile anonime din localStorage (măsurătorile echipei) NU se ating.
(function (radacina) {
  var ACASA = '../../index.html';
  var IESIRE = { titlu: 'Ieși din joc?', text: 'Pierzi tot progresul.', da: 'Ieși', nu: 'Rămân' };

  function creeaza(doc, win) {
    var joc = {
      areProgres: function () { return false; },
      laIesire: function () {},
      inapoiPas: function () { return false; }
    };
    var dialog = null;
    var laDa = null;   // ce face „Ieși” (sau butonul de da al unei alte confirmări)
    var iesit = false;

    var api = {
      // fiecare joc spune: are progres acum? ce oprește la ieșire (timere)? poate da un pas înapoi?
      // inapoiPas() întoarce true dacă jocul a mers singur la ecranul anterior, false dacă nu mai are unde.
      porneste: function (optiuni) {
        if (optiuni && optiuni.areProgres) joc.areProgres = optiuni.areProgres;
        if (optiuni && optiuni.laIesire) joc.laIesire = optiuni.laIesire;
        if (optiuni && optiuni.inapoiPas) joc.inapoiPas = optiuni.inapoiPas;
      },
      // separat, ca testele să o poată înlocui
      // Cu mișcarea pornită (js/viu.js pune „viu-activ”), cortina jocului coboară întâi (css/viu.css, „viu-iese”),
      // ca pagina principală să înceapă din aceeași culoare (3D)
      navigheaza: function (adresa) {
        var h = doc.documentElement;
        var miscare = h && h.classList && h.classList.contains('viu-activ') &&
          !(win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches);
        if (!miscare) { win.location.href = adresa; return; }
        h.classList.add('viu-iese');
        win.setTimeout(function () { win.location.href = adresa; }, 220);
      },
      iesi: iesi,
      cere: cere,
      acasa: acasa,
      confirma: confirma,
      deschis: function () { return !!(dialog && dialog.open); }
    };

    // Adresa paginii principale, fără parametri (?…) sau #
    function adresaAcasa() {
      var a = doc.querySelector('[data-inapoi]');
      var h = (a && a.getAttribute('href')) || ACASA;
      return h.split(/[?#]/)[0];
    }

    // Ieșirea s-a făcut cu tastatura? (un click din Enter / Space are detail 0) Atunci pagina principală
    // pune focusul pe „Intră” al jocului, ca omul să nu o ia de la capăt cu Tab (3D, testul „elevului”)
    var cuTastatura = false;

    function iesi() {
      if (dialog && dialog.open) dialog.close();
      try { joc.laIesire(); } catch (e) { /* ieșim oricum */ }
      iesit = true;
      // Pagina principală deschide caruselul direct pe jocul ăsta, cu trecerea inversă (3D, js/intro-plan.js „revenire”)
      try {
        var forma = doc.documentElement && doc.documentElement.getAttribute('data-joc');
        if (forma && win.sessionStorage) {
          win.sessionStorage.setItem('equi5-revenire', forma);
          if (cuTastatura) win.sessionStorage.setItem('equi5-revenire-focus', '1');
          else win.sessionStorage.removeItem('equi5-revenire-focus');
        }
      } catch (e) { /* mod privat: pagina principală pornește obișnuit */ }
      api.navigheaza(adresaAcasa());
    }

    function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

    function construiesteDialog() {
      dialog = doc.createElement('dialog');
      dialog.className = 'inapoi-dialog';
      dialog.setAttribute('aria-labelledby', 'inapoi-titlu');
      dialog.setAttribute('aria-describedby', 'inapoi-text');
      dialog.addEventListener('click', function (e) {
        if (e.target.closest('[data-inapoi-iesi]')) {
          cuTastatura = e.detail === 0;
          var f = laDa;
          laDa = null;
          if (dialog.open) dialog.close();
          return f && f();
        }
        if (e.target.closest('[data-inapoi-raman]') || e.target === dialog) dialog.close(); // clic pe fundal = Rămân
      });
      // Escape închide doar confirmarea, nu și BREAKING-ul sau coșul de sub ea
      dialog.addEventListener('keydown', function (e) { if (e.key === 'Escape') e.stopPropagation(); });
      doc.body.appendChild(dialog);
    }

    // O confirmare cu două butoane. texte: { titlu, text, da, nu }; laConfirmare: ce facem la „da”.
    // Familia o folosește pentru „Pierzi coșul”; ieșirea din joc o folosește cu textele IESIRE.
    function confirma(texte, laConfirmare) {
      if (!dialog) construiesteDialog();
      if (dialog.open) return;
      texte = texte || {};
      dialog.innerHTML =
        '<p class="inapoi-titlu" id="inapoi-titlu">' + esc(texte.titlu || IESIRE.titlu) + '</p>' +
        '<p id="inapoi-text">' + esc(texte.text || IESIRE.text) + '</p>' +
        '<div class="inapoi-butoane">' +
          '<button type="button" class="buton buton-plin" data-inapoi-iesi>' + esc(texte.da || IESIRE.da) + '</button>' +
          '<button type="button" class="buton buton-linie" data-inapoi-raman>' + esc(texte.nu || IESIRE.nu) + '</button>' +
        '</div>';
      laDa = laConfirmare;
      dialog.showModal();
      dialog.querySelector('[data-inapoi-raman]').focus(); // varianta sigură primește focusul
    }

    function cere() {
      if (dialog && dialog.open) return;
      var facut = false;
      try { facut = joc.inapoiPas() === true; } catch (e) { facut = false; } // dacă pasul înapoi se strică, rămâne ieșirea
      if (facut) return;
      if (!joc.areProgres()) return iesi();
      confirma(IESIRE, iesi);
    }

    // Logo-ul: fără pas înapoi, direct ieșirea (cu confirmare dacă ai progres)
    function acasa() {
      if (dialog && dialog.open) return; // o singură confirmare deodată (logo + „Înapoi” apăsate repede)
      if (!joc.areProgres()) return iesi();
      confirma(IESIRE, iesi);
    }

    doc.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-inapoi], [data-acasa]');
      if (!a) return;
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button > 0) return; // tab nou: browserul se ocupă
      e.preventDefault();
      cuTastatura = e.detail === 0;
      if (a.hasAttribute('data-acasa')) acasa(); else cere();
    });

    // Dacă browserul readuce jocul din cache după ce am ieșit (back pe telefon), îl pornim de la zero
    win.addEventListener('pageshow', function (e) {
      if (doc.documentElement && doc.documentElement.classList) doc.documentElement.classList.remove('viu-iese');
      if (e.persisted && iesit) { iesit = false; win.location.reload(); }
    });

    return api;
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { creeaza: creeaza };
  if (typeof document !== 'undefined') radacina.Equi5Inapoi = creeaza(document, window);
})(typeof window !== 'undefined' ? window : globalThis);
