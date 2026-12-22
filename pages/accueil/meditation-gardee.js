  /* ── garder une méditation sur l'appareil ──
     Le bouton du téléchargement propose deux choix, comme celui des audios
     d'Étude (Emmanuel : « la même fenêtre et la même possibilité de lire
     hors ligne ») : télécharger le fichier, ou garder la méditation dans le
     site, sur l'appareil (le cache « lv-meditations » : sa voix et son
     texte). Une méditation gardée se lit toujours depuis l'appareil, avec
     ou sans connexion ; la voix change de source seulement à l'arrêt, sans
     perdre sa place. Sans connexion, l'accueil montre la plus récente des
     méditations gardées, et « Les méditations précédentes » les autres. */
  var MED_CACHE = 'lv-meditations', MED_EN_COURS = {}, MED_TAILLE = {};
  MED.gardees = {};
  function medVoix(j) { return '/api/meditation/' + j + '.mp3'; }
  function medTexte(j) { return '/api/meditation/' + j; }
  function medMo(n) { return n > 0 ? Math.max(1, Math.round(n / 1048576)) + ' Mo' : ''; }
  /* les méditations gardées, lues une fois au chargement : leur voix est
     alors prête sans attente, ce qui permet de la lancer dans le geste même
     depuis « Les méditations précédentes » */
  var medPretes = (function () {
    if (!('caches' in window)) return Promise.resolve([]);
    return caches.open(MED_CACHE).then(function (c) {
      return c.keys().then(function (ks) {
        var l = ks.map(function (r) { return new URL(r.url).pathname; }).filter(function (p) { return /^\/api\/meditation\/\d{4}-\d\d-\d\d$/.test(p); });
        return Promise.all(l.map(function (p) {
          var j = p.slice(-10);
          return Promise.all([c.match(p).then(function (r) { return r && r.json(); }), c.match(medVoix(j)).then(function (r) { return r && r.blob(); })])
            .then(function (x) { if (x[0] && x[1]) { MED.gardees[j] = { m: x[0], b: x[1] }; MED_TAILLE[j] = x[1].size; return x[0]; } return null; })
            .catch(function () { return null; });
        }));
      });
    }).then(function (l) { return l.filter(Boolean).sort(function (a, b) { return a.date < b.date ? 1 : -1; }); })
      .catch(function () { return []; });
  })();
  /* Garder une méditation : la voix entière, rangée dans le cache du site.
     Au premier « Garder », le site demande que ce qu'il garde ne soit pas
     effacé par le navigateur quand la place vient à manquer ; la place se
     vérifie avant de lire la voix (erreur « QuotaExceededError », que la
     feuille dit), et une voix arrivée incomplète ne se range pas. */
  var medPersiste = false;
  function medDemandePersistance() {
    if (medPersiste) return; medPersiste = true;
    try { var s = navigator.storage; if (s && s.persist) s.persisted().then(function (p) { return p || s.persist(); }).catch(function () {}); } catch (_) {}
  }
  function medPlace() {
    try { if (navigator.storage && navigator.storage.estimate) return navigator.storage.estimate().then(function (s) { return s.quota ? s.quota - (s.usage || 0) : Infinity; }, function () { return Infinity; }); } catch (_) {}
    return Promise.resolve(Infinity);
  }
  function medMetDeCote(m) {
    var j = m.date;
    if (MED_EN_COURS[j]) return MED_EN_COURS[j];
    var e = { p: 0, suivis: [] };
    e.promesse = fetch(voixDe(m), { cache: 'no-store' }).then(function (r) {
      if (!r.ok || !r.body) throw new Error('réseau');
      var code = (r.headers.get('content-encoding') || 'identity').toLowerCase();
      var tot = code === 'identity' ? +r.headers.get('content-length') || 0 : 0;
      return medPlace().then(function (libre) {
        if (tot && libre < tot * 1.05) { try { r.body.cancel(); } catch (_) {} var er = new Error('place'); er.name = 'QuotaExceededError'; throw er; }
        return [r, tot];
      });
    }).then(function (x) {
      var r = x[0], tot = x[1], rd = r.body.getReader(), morceaux = [], n = 0;
      function lit() {
        return rd.read().then(function (x) {
          if (x.done) {
            if (tot && n !== tot) throw new Error('incomplet');
            return new Blob(morceaux, { type: 'audio/mpeg' });
          }
          morceaux.push(x.value); n += x.value.length; e.p = tot ? n / tot : 0;
          e.suivis.forEach(function (s) { s(e.p); });
          return lit();
        });
      }
      return lit();
    }).then(function (b) {
      return caches.open(MED_CACHE).then(function (c) {
        return c.put(medVoix(j), new Response(b, { headers: { 'content-type': 'audio/mpeg', 'content-length': String(b.size) } }))
          .then(function () { return c.put(medTexte(j), new Response(JSON.stringify(m), { headers: { 'content-type': 'application/json' } })); })
          .then(function () { MED.gardees[j] = { m: m, b: b }; MED_TAILLE[j] = b.size; return b; });
      });
    });
    e.promesse.then(function () { delete MED_EN_COURS[j]; }, function () { delete MED_EN_COURS[j]; });
    MED_EN_COURS[j] = e;
    return e;
  }
  function gardeMed(z, m) {
    var j = m.date, a = z.querySelector('.med-audio'), bT = z.querySelector('.med-tele'), lect = z.querySelector('.med-lecteur');
    var local = '', fen = null;
    function vivant() { return z.isConnected && MED.jour === j && z.querySelector('.med-tele') === bT; }
    function source(url) {
      if (!a.paused) return false;
      var s = a.currentTime || 0;
      a.src = url;
      if (s > 0) a.addEventListener('loadedmetadata', function f() { a.removeEventListener('loadedmetadata', f); try { a.currentTime = s; } catch (_) {} });
      return true;
    }
    function utilise(b) {
      if (!vivant()) return;
      var u = URL.createObjectURL(b);
      if (source(u)) { if (local) URL.revokeObjectURL(local); local = u; } else URL.revokeObjectURL(u);
      lect.classList.add('garde');
      bT.setAttribute('aria-label', 'Télécharger la méditation, ou la retirer de cet appareil');
    }
    if (MED.gardees[j]) utilise(MED.gardees[j].b);
    else medPretes.then(function () { if (MED.gardees[j]) utilise(MED.gardees[j].b); });
    function suit(e) {
      function s(p) {
        if (!vivant()) return;
        lect.classList.add('charge'); bT.style.setProperty('--med-g', Math.round(p * 100) + '%');
        var l = document.querySelector('.med-garde-fen .med-av'); if (l) l.textContent = p ? Math.round(p * 100) + ' %' : '…';
      }
      e.suivis.push(s); s(e.p);
      /* la place qui manque se dit dans la feuille encore ouverte */
      e.promesse.then(function (b) { lect.classList.remove('charge'); utilise(b); fermeF(); },
        function (er) {
          lect.classList.remove('charge');
          if (er && er.name === 'QuotaExceededError' && fen && vivant()) {
            ouvreF(true);
            var i = fen.querySelector('.choix[data-act="garde"] i'); if (i) i.textContent = 'Il n’y a plus assez de place sur cet appareil.';
            return;
          }
          fermeF();
        });
    }
    if (MED_EN_COURS[j]) suit(MED_EN_COURS[j]);
    function retire() {
      caches.open(MED_CACHE).then(function (c) { return Promise.all([c.delete(medVoix(j)), c.delete(medTexte(j))]); }).catch(function () {});
      delete MED.gardees[j];
      lect.classList.remove('garde');
      bT.setAttribute('aria-label', 'Télécharger ou garder la méditation');
      if (local && source(voixDe(m))) { URL.revokeObjectURL(local); local = ''; }
    }
    function telecharge() {
      var l = document.createElement('a');
      l.href = local || voixDe(m) + '&telecharger';
      l.download = 'Méditation du ' + j + '.mp3'; l.rel = 'noopener';
      document.body.appendChild(l); l.click(); l.parentNode.removeChild(l);
    }
    function fermeF() { if (fen) { fen.parentNode.removeChild(fen); fen = null; document.documentElement.style.overflow = ''; } document.removeEventListener('keydown', echap); }
    function echap(ev) { if (ev.key === 'Escape') fermeF(); }
    /* la feuille des deux choix, la même que celle des audios d'Étude */
    function ouvreF(maj) {
      var enCours = MED_EN_COURS[j], taille = medMo(MED_TAILLE[j]), gardee = !!MED.gardees[j];
      function rang(cls, ic, lib, pr, act) {
        return '<button type="button" class="choix' + cls + '"' + (act ? ' data-act="' + act + '"' : '') + '><span class="cx-ic">' + ic + '</span><span>' + lib + '</span>' + (pr ? '<i' + (act === null ? ' class="med-av"' : '') + '>' + pr + '</i>' : '') + '</button>';
      }
      var liste = rang('', IC_TELE, 'Télécharger le fichier', 'MP3' + (taille ? ' · ' + taille : ''), 'tele')
        + (gardee ? rang(' off', IC_OK, 'Gardée sur cet appareil', 'se lit sans connexion', '') + rang(' del', IC_RETIRE, 'Retirer de cet appareil', taille, 'retire')
          : enCours ? rang(' off', IC_GARDE, 'Mise de côté en cours', Math.round(enCours.p * 100) + ' %', null)
          : rang('', IC_GARDE, 'Garder pour écouter hors ligne', taille || 'dans le site', 'garde'));
      /* une feuille déjà ouverte change seulement ses choix : refaite, elle
         rejouerait son apparition sous les yeux */
      if (maj && fen) { var l = fen.querySelector('#choix-liste'); if (l) { l.innerHTML = liste; return; } }
      fermeF();
      fen = document.createElement('div');
      fen.className = 'overlay feuille med-garde-fen on';
      fen.setAttribute('role', 'dialog'); fen.setAttribute('aria-modal', 'true'); fen.setAttribute('aria-labelledby', 'med-garde-t');
      fen.innerHTML = '<div class="modal"><h2 class="modal-titre" id="med-garde-t">' + esc(m.titre) + '</h2>'
        + '<button type="button" class="feuille-x" aria-label="Fermer">' + IC_X + '</button>'
        + '<div id="choix-liste">' + liste + '</div></div>';
      document.body.appendChild(fen);
      document.documentElement.style.overflow = 'hidden';
      fen.addEventListener('click', function (ev) {
        if (ev.target === fen || (ev.target.closest && ev.target.closest('.feuille-x'))) { fermeF(); return; }
        var r = ev.target.closest ? ev.target.closest('.choix[data-act]') : null;
        if (!r) return;
        var act = r.getAttribute('data-act');
        if (act === 'tele') { telecharge(); fermeF(); }
        else if (act === 'garde') { medDemandePersistance(); suit(medMetDeCote(m)); ouvreF(true); }
        else if (act === 'retire') { retire(); fermeF(); }
      });
      document.addEventListener('keydown', echap);
      var x = fen.querySelector('.feuille-x'); if (x) x.focus();
      /* la taille du fichier, demandée la première fois, s'écrit dans la feuille ouverte */
      if (!MED_TAILLE[j] && !gardee) fetch(voixDe(m), { method: 'HEAD' }).then(function (r) { var n = +r.headers.get('content-length') || 0; if (n) { MED_TAILLE[j] = n; if (fen) ouvreF(true); } }).catch(function () {});
    }
    bT.addEventListener('click', function () { ouvreF(); });
  }

  /* ── la fenêtre des méditations précédentes ── */
  function fenetre() {
    var f = document.querySelector('.med-fen');
    if (f) return f;
    f = document.createElement('div');
    f.className = 'overlay feuille med-fen';
    f.setAttribute('role', 'dialog');
    f.setAttribute('aria-modal', 'true');
    f.setAttribute('aria-labelledby', 'med-fen-t');
    f.innerHTML = '<div class="modal"><h2 class="modal-titre" id="med-fen-t">Les méditations précédentes</h2>'
      + '<button type="button" class="feuille-x" aria-label="Fermer">' + IC_X + '</button>'
      + '<div id="choix-liste" class="med-liste"></div></div>';
    document.body.appendChild(f);
    f.addEventListener('click', function (e) {
      if (e.target === f || (e.target.closest && e.target.closest('.feuille-x'))) { ferme(); return; }
      var mb = e.target.closest ? e.target.closest('.med-m-b') : null;
      if (mb) {
        if (mb.disabled) return;
        var tous = moisDe(), i = tous.indexOf(MED.moisVu) + (mb.classList.contains('med-m-prec') ? 1 : -1);
        if (tous[i]) { MED.moisVu = tous[i]; rendListe(); }
        return;
      }
      var r = e.target.closest ? e.target.closest('.choix') : null;
      if (!r) return;
      ferme();
      choisit(r.getAttribute('data-jour'));
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && f.classList.contains('on')) ferme(); });
    return f;
  }
  /* la liste se parcourt un mois à la fois, du plus récent au plus ancien
     (Emmanuel : « classe-les par mois avec leur date ») : le nom du mois
     entre deux flèches, ‹ pour le mois d'avant, › pour celui d'après,
     éteinte sur le plus récent ; la fenêtre s'ouvre sur le mois de la
     méditation affichée. Chaque méditation porte sa date entière. */
  var fmtJourEntier = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  var fmtMois = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' });
  var IC_MPREC = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  var IC_MSUIV = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  function moisDe() {
    var l = [];
    MED.liste.forEach(function (x) { var m = x.date.slice(0, 7); if (l.indexOf(m) < 0) l.push(m); });
    return l;
  }
  function rendListe() {
    var f = fenetre(), tous = moisDe(), i = tous.indexOf(MED.moisVu), h = '';
    if (i < 0) { i = 0; MED.moisVu = tous[0]; }
    var nom = MED.moisVu ? fmtMois.format(dateDe(MED.moisVu + '-01')) : '';
    h += '<div class="med-nav"><button type="button" class="med-m-b med-m-prec" aria-label="Mois précédent"' + (i >= tous.length - 1 ? ' disabled' : '') + '>' + IC_MPREC + '</button>'
      + '<h3 class="med-mois">' + esc(nom.charAt(0).toUpperCase() + nom.slice(1)) + '</h3>'
      + '<button type="button" class="med-m-b med-m-suiv" aria-label="Mois suivant"' + (i <= 0 ? ' disabled' : '') + '>' + IC_MSUIV + '</button></div>';
    MED.liste.forEach(function (x) {
      if (x.date.slice(0, 7) !== MED.moisVu) return;
      var jourEntier = fmtJourEntier.format(dateDe(x.date));
      var quand = x.date === MED.aujourdhui ? 'aujourd’hui, ' + jourEntier : jourEntier;
      h += '<div class="med-rang"><button type="button" class="choix' + (x.date === MED.jour ? ' med-ici-l' : '') + '" data-jour="' + esc(x.date) + '">'
        + '<span class="cx-ic">' + IC_JOUER + '</span>'
        + '<span class="med-l">' + esc(x.titre)
        + '<small>' + esc(quand) + (x.duree ? ' · ' + minutes(x.duree) : '') + '</small></span></button></div>';
    });
    f.querySelector('.med-liste').innerHTML = h;
  }
  function ouvre() {
    var f = fenetre();
    MED.moisVu = (MED.jour || (MED.liste[0] && MED.liste[0].date) || '').slice(0, 7);
    rendListe();
    f.classList.add('on');
    document.documentElement.style.overflow = 'hidden';
    var x = f.querySelector('.feuille-x');
    if (x) x.focus();
  }
  function ferme() {
    var f = document.querySelector('.med-fen');
    if (f) f.classList.remove('on');
    document.documentElement.style.overflow = '';
  }
  /* toucher une méditation de la liste la fait entendre aussitôt : la
     voix part dans le geste même (le téléphone n'autorise le son qu'à ce
     moment-là), pendant que son texte se charge */
  function choisit(jour) {
    var z = zoneMed();
    if (!jour || !z) return;
    var a = z.querySelector('.med-audio');
    if (jour === MED.jour) { var bj = z.querySelector('.med-jouer'); if (a && a.paused && bj) bj.click(); return; }
    if (a) a.pause();
    var x = MED.liste.filter(function (y) { return y.date === jour; })[0];
    var voix = null;
    if (x) {
      voix = new Audio();
      voix.className = 'med-audio';
      voix.preload = 'auto';
      voix.src = MED.gardees[jour] ? URL.createObjectURL(MED.gardees[jour].b) : voixDe(x);
      if ('mediaSession' in navigator && window.MediaMetadata) {
        try { navigator.mediaSession.metadata = new MediaMetadata({ title: x.titre, artist: 'Méditation du jour', album: 'Lumen' }); } catch (_) {}
      }
      voix.play().catch(function () {});
    }
    z.innerHTML = '<span class="lv-roue petite" role="status" aria-label="Chargement"></span>';
    (MED.gardees[jour] ? Promise.resolve(MED.gardees[jour].m) : fetch('/api/meditation/' + jour, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    })).then(function (m) { montreMed(m, voix); }).catch(function () {
      if (voix) voix.pause();
      z.innerHTML = '<p class="lit-doux">Cette méditation n’a pas pu être chargée.</p>';
    });
  }
  Z.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.med-hist, .med-avant') : null;
    if (b) ouvre();
  });

