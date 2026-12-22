  /* ───────── La méditation du jour ─────────
     Écrite chaque nuit par Claude et lue par une voix d'ElevenLabs
     (netlify/functions/), servie par /api/meditation ; elle paraît à
     minuit, toujours avec sa voix. L'accueil montre celle du jour : son
     titre, sa voix (écouter, avancer, télécharger) et son texte, qui
     suit la voix. Quand elle manque (pause, crédits
     épuisés), une phrase le dit à tous ; Emmanuel seul voit en plus
     pourquoi, et quoi faire, d'après ce que le serveur lui répond
     (lumen-app.js, « lv-med-proprio »). « Les méditations précédentes »
     ouvre la liste de la dernière année, rangée par mois ; un toucher sur l'une la
     pose ici à la place de celle du jour, l'icône à sa droite la
     télécharge. */
  var MED = { liste: [], aujourdhui: '', jour: '', pause: false, enAvance: false };
  var IC_JOUER = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>';
  var IC_PAUSE = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M7 4.5h3.6v15H7zM13.4 4.5H17v15h-3.6z" fill="currentColor"/></svg>';
  var IC_TELE = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/></svg>';
  var IC_HIST = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.3"/><path d="M3.5 3.8v4.5H8"/><path d="M12 7.5V12l3 2"/></svg>';
  var IC_OK = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var IC_GARDE = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.5" y="2.8" width="11" height="18.4" rx="2"/><path d="M12 7v7M9 11.2l3 3 3-3M10.5 18h3"/></svg>';
  var IC_RETIRE = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 7h15M9.5 7V4.8h5V7M6.8 7l.9 12.6h8.6l.9-12.6"/></svg>';
  var IC_X = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var fmtJour = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  function dateDe(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function minutes(s) { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + deux(s % 60); }
  /* ── le texte qui suit la voix ──
     Le texte arrive en paragraphes, avec *italique* et **gras**, et, pour
     chaque mot, le moment où la voix le dit (netlify/functions/
     meditation-fabrique.mjs, qui découpe paragraphes et mots exactement
     comme ici : les mots aux espaces ordinaires, jamais aux insécables).
     Pendant l'écoute, le texte défile de lui-même d'un mouvement continu,
     ligne après ligne, à la vitesse de la voix, sans à-coups : sa place
     est calculée à chaque image entre le début d'une ligne et celui de la
     suivante. Les mots déjà dits s'allument en fondu. Un toucher sur un
     mot y fait aller la voix ; à l'arrêt, le texte se fait défiler à la
     main. */
  function paragraphesMed(t) {
    var out = [], re = /[^\n]+(?:\n(?![ \t]*\n)[^\n]*)*/g, m;
    while ((m = re.exec(String(t || '')))) { var p = m[0].trim(); if (p) out.push(p); }
    return out;
  }
  function texteSuivi(m) {
    var ps = paragraphesMed(m.texte), temps = m.temps && m.temps.length === ps.length ? m.temps : null;
    var total = 0, avant = 0, it = false, gr = false, h = '';
    ps.forEach(function (p) { total += p.length + 1; });
    ps.forEach(function (p, k) {
      var re = /[^ \t\r\n]+/g, w, i = 0, mots = [];
      while ((w = re.exec(p))) {
        var s = w[0], tm = temps && temps[k] && temps[k][i] != null ? temps[k][i] : (m.duree || 0) * (avant + w.index) / (total || 1);
        /* un mot prend le style en cours à sa première lettre ; ** et *
           ouvrent ou ferment le gras et l'italique là où ils sont */
        var cls = null, mot = '';
        for (var j = 0; j < s.length;) {
          if (s.substr(j, 2) === '**') { gr = !gr; j += 2; continue; }
          if (s.charAt(j) === '*') { it = !it; j++; continue; }
          if (cls === null) cls = 'mw' + (it ? ' it' : '') + (gr ? ' gr' : '');
          mot += s.charAt(j++);
        }
        if (!mot) { i++; continue; }
        mots.push('<span class="' + cls + '" data-t="' + (Math.round(tm * 100) / 100) + '">' + esc(mot) + '</span>');
        i++;
      }
      avant += p.length + 1;
      h += '<p>' + mots.join(' ') + '</p>';
    });
    return h;
  }
  function suivi(z, a) {
    var boite = z.querySelector('.med-texte'), defil = boite.querySelector('.med-defil');
    var mots = [].slice.call(boite.querySelectorAll('.mw'));
    var T = mots.map(function (w) { return +w.getAttribute('data-t') || 0; });
    var lignes = [], dits = 0, image = 0, mesuree = false, y = 0;
    /* les lignes du texte, avec le moment où la voix commence chacune */
    function mesure() {
      lignes = [];
      var der = null;
      for (var i = 0; i < mots.length; i++) {
        var h = mots[i].offsetTop;
        if (der === null || Math.abs(h - der) > 4) { lignes.push({ t: T[i], y: h }); der = h; }
      }
      mesuree = true;
    }
    function hauteur(t) {
      if (!lignes.length) return 0;
      if (t <= lignes[0].t) return lignes[0].y;
      for (var i = 0; i < lignes.length - 1; i++) {
        var l = lignes[i], s = lignes[i + 1];
        if (t < s.t) return l.y + (s.y - l.y) * Math.max(0, Math.min(1, (t - l.t) / Math.max(0.05, s.t - l.t)));
      }
      return lignes[lignes.length - 1].y;
    }
    function allume(t) {
      while (dits < mots.length && T[dits] <= t) mots[dits++].classList.add('dit');
      while (dits > 0 && T[dits - 1] > t) mots[--dits].classList.remove('dit');
    }
    /* pendant l'écoute, le texte glisse d'un mouvement continu (au
       sous-pixel près) ; à l'arrêt, il reste à l'endroit où la voix s'est
       arrêtée. Il ne se fait jamais défiler à la main (Emmanuel : « ça
       doit se faire tout seul quand on appuie sur play »), si bien que le
       doigt ou la molette posés dessus font défiler l'accueil. */
    function cible() {
      if (!mesuree) mesure();
      var max = Math.max(0, boite.scrollHeight - boite.clientHeight);
      return Math.max(0, Math.min(max, hauteur(a.currentTime || 0) - boite.clientHeight * 0.36));
    }
    function image1() {
      var c = cible();
      y = Math.abs(c - y) > 30 ? y + (c - y) * 0.12 : c;
      defil.style.transform = 'translate3d(0,' + (-y).toFixed(2) + 'px,0)';
      allume(a.currentTime || 0);
      image = requestAnimationFrame(image1);
    }
    function joue() {
      cancelAnimationFrame(image);
      y = boite.scrollTop;
      boite.scrollTop = 0;
      boite.classList.add('suit', 'joue');
      defil.style.transform = 'translate3d(0,' + (-y) + 'px,0)';
      image = requestAnimationFrame(image1);
    }
    function arrete() {
      cancelAnimationFrame(image);
      if (!boite.classList.contains('joue')) return;
      boite.classList.remove('joue');
      defil.style.transform = '';
      boite.scrollTop = Math.round(y);
    }
    a.addEventListener('play', joue);
    a.addEventListener('pause', arrete);
    a.addEventListener('ended', arrete);
    /* revenue au début et à l'arrêt, la méditation n'a aucun mot allumé,
       comme avant sa première écoute */
    a.addEventListener('seeked', function () { allume(a.paused && !a.currentTime ? -1 : a.currentTime || 0); if (a.paused && boite.classList.contains('suit')) { y = cible(); boite.scrollTop = Math.round(y); } });
    boite.addEventListener('click', function (e) {
      var w = e.target.closest ? e.target.closest('.mw') : null;
      if (!w) return;
      try { a.currentTime = +w.getAttribute('data-t') || 0; } catch (_) {}
      if (a.paused) a.play().catch(function () {});
    });
    /* une fenêtre qui change de largeur, ou la taille du texte réglée dans
       « Mon compte », déplace les lignes : elles se remesurent */
    window.addEventListener('resize', function () { mesuree = false; });
    if (window.ResizeObserver) new ResizeObserver(function () { mesuree = false; }).observe(defil);
  }

  function zoneMed() { return Z.querySelector('.lit-medit'); }
  /* le bloc dit de quel jour est la méditation affichée : « Méditation du
     jour », ou, quand on en a choisi une plus ancienne dans la liste,
     « Méditation du mardi 15 décembre » ; le bouton des méditations
     précédentes, dans le lecteur, n'est là que s'il y en a */
  function quand(k) {
    var t = Z.querySelector('.med-quand');
    if (t) t.textContent = !k || k === MED.aujourdhui ? 'Méditation du jour' : 'Méditation du ' + fmtJour.format(dateDe(k));
  }
  function lienAvant(montre) {
    var b = Z.querySelector('.med-hist');
    if (b) b.hidden = !montre;
  }

  function meditation() {
    var z = zoneMed();
    if (!z) return;
    z.innerHTML = '<span class="lv-roue petite" role="status" aria-label="Chargement"></span>';
    fetch('/api/meditation', { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (d) {
      /* La méditation paraît à minuit de La Réunion, mais chacun la garde de
         son minuit à son minuit (Emmanuel : « il faut quand même que la
         personne garde la méditation pendant 24 h »). En retard sur La
         Réunion (la France le soir), on voit celle de son propre jour, et
         celle du lendemain n'existe pas encore pour soi. En avance (l'Asie),
         on garde la dernière parue jusqu'à ce que la suivante sorte : la page
         la redemande alors toutes les quinze minutes. */
      var ici = cle(new Date()), ren = d.aujourdhui || ici, tout = d.liste || [];
      MED.pause = !!d.pause;
      MED.reprise = !!d.reprise;
      MED.enAvance = ici > ren;
      if (ici < ren) {
        MED.liste = tout.filter(function (x) { return x.date <= ici; });
        MED.aujourdhui = ici;
        if (MED.liste[0] && MED.liste[0].date === ici) {
          fetch('/api/meditation/' + ici, { cache: 'no-cache' }).then(function (r) {
            if (!r.ok) throw new Error(r.status);
            return r.json();
          }).then(function (m) { montreMed(m); }).catch(function () {
            z.innerHTML = '<p class="lit-doux">La méditation n’a pas pu être chargée.</p>';
          });
          return;
        }
      } else {
        MED.liste = tout;
        MED.aujourdhui = ren;
      }
      /* un jour prolongé, la méditation de la veille reste celle du jour */
      if (d.derniere && (d.derniere.date === MED.aujourdhui || (d.prolonge && ici >= ren))) { montreMed(d.derniere); return; }
      var h = '<p class="lit-doux">' + (MED.pause ? 'Les méditations sont en pause.'
        : MED.reprise ? 'Les méditations reprennent : la prochaine paraîtra à minuit.'
        : MED.liste.length ? 'La méditation du jour n’a pas encore paru.' : 'La première méditation paraîtra à minuit.') + '</p>';
      MED.jour = '';
      if (MED.liste.length) h += '<button type="button" class="med-lien med-avant">Les méditations précédentes</button>';
      z.innerHTML = h;
      quand('');
      proprio();
    }).catch(function () {
      /* sans connexion, les méditations gardées sur l'appareil restent */
      medPretes.then(function (l) {
        if (!l.length) { z.innerHTML = '<p class="lit-doux">La méditation n’a pas pu être chargée.</p>'; return; }
        MED.liste = l;
        MED.aujourdhui = cle(new Date());
        montreMed(l[0]);
      });
    });
  }

  function voixDe(m) { return '/api/meditation/' + m.date + '.mp3?v=' + (m.duree || 0) + '-' + String(m.titre || '').length; }
  /* « garde » est la voix déjà lancée depuis « Les méditations
     précédentes » : elle prend la place du lecteur vide, et la page se
     met à l'état de l'écoute en cours */
  function montreMed(m, garde) {
    var z = zoneMed();
    if (!z) return;
    MED.jour = m.date;
    var duJour = m.date === MED.aujourdhui;
    var h = '<h3 class="med-titre">' + esc(m.titre) + '</h3>';
    /* le navigateur garde la voix trente jours : sa durée et son titre
       font partie de l'adresse, si bien qu'une méditation refaite le même
       jour se fait entendre avec sa propre voix */
    var src = voixDe(m);
    /* le lecteur : le rond crème qui lance et arrête la voix, la piste et
       les minutes, puis deux icônes, télécharger (ou garder sur l'appareil)
       et les méditations précédentes (Emmanuel a choisi qu'elles se
       tiennent dans le lecteur) */
    h += '<div class="med-lecteur">'
      + '<button type="button" class="med-jouer" aria-label="Écouter">' + IC_JOUER + '</button>'
      + '<div class="med-piste"><input type="range" class="med-barre" min="0" max="' + (m.duree || 0) + '" step="1" value="0" aria-label="Avancer dans la méditation">'
      + '<span class="med-temps"><span class="med-t med-ici">0:00</span><span class="med-t med-tout">' + minutes(m.duree) + '</span></span></div>'
      + '<button type="button" class="med-ic med-tele" aria-label="Télécharger ou garder la méditation" title="Télécharger" aria-haspopup="dialog">' + IC_TELE + '<span class="med-coche" aria-hidden="true">' + IC_OK + '</span></button>'
      + '<button type="button" class="med-ic med-hist" aria-label="Les méditations précédentes" title="Les méditations précédentes" hidden>' + IC_HIST + '</button>'
      + '<audio class="med-audio" preload="none" src="' + src + '"></audio>'
      + '</div>';
    h += '<div class="med-texte"><div class="med-defil">' + texteSuivi(m) + '</div></div>';
    z.innerHTML = h;
    if (garde) { var vide = z.querySelector('.med-audio'); vide.parentNode.replaceChild(garde, vide); }
    branche(z, m);
    gardeMed(z, m);
    suivi(z, z.querySelector('.med-audio'));
    if (garde && !garde.paused) garde.dispatchEvent(new Event('play'));
    lienAvant(MED.liste.length > 1 || !duJour);
    quand(m.date);
    proprio();
  }

  /* ── ce que voit Emmanuel seul ──
     Sous la méditation, une note dit pourquoi elle manque et quoi faire,
     ou prévient quand les crédits ElevenLabs deviennent justes. */
  var fmtNb = new Intl.NumberFormat('fr-FR');
  function proprio() {
    var z = zoneMed(), d = window.LV_MED_PROPRIO;
    if (!z) return;
    var vieille = z.querySelector('.med-proprio');
    if (vieille) vieille.parentNode.removeChild(vieille);
    if (!d || !d.proprio) return;
    var e = d.etat || {}, c = e.credits || null, auj = d.aujourdhui || MED.aujourdhui, t = '';
    var dateRen = c && c.renouvellement ? fmtJour.format(dateDe(c.renouvellement)) : '';
    var demain = e.jour && e.jour > auj ? 'Méditation de demain' + NB + ': ' : '';
    if (d.pause) t = 'Vous les remettez en route dans «' + NB + 'Mon compte' + NB + '», à la ligne «' + NB + 'Méditation du jour' + NB + '».';
    else if (e.jour && e.jour >= auj && e.raison && e.raison !== 'ok' && e.raison !== 'reprise') {
      if (e.raison === 'credits-eleven') t = 'Crédits ElevenLabs épuisés' + (c ? NB + ': il en reste ' + fmtNb.format(c.reste) : '') + '. La méditation paraîtra dans l’heure qui suit l’ajout de crédits' + (dateRen ? ', ou au renouvellement du ' + dateRen : '') + '.';
      else if (e.raison === 'credits-claude') t = 'Crédits de l’API Claude épuisés. La méditation paraîtra dans l’heure qui suit leur recharge, sur platform.claude.com.';
      else if (e.raison === 'cle-eleven') t = e.detail ? 'ElevenLabs refuse la clé réglée dans Netlify.' : 'La clé ElevenLabs n’est pas encore réglée dans Netlify (variable ELEVENLABS_API_KEY).';
      else if (e.raison === 'voix') t = 'La voix «' + NB + 'Victoria' + NB + '» est introuvable dans le compte ElevenLabs.';
      else if (e.raison === 'erreur') t = 'La méditation n’a pas pu se faire' + (e.detail ? NB + ': ' + e.detail : '') + '. Elle se retente chaque heure, trois fois par jour au plus.';
      t = demain + t;
    }
    else if (c && c.parJour < 3000) t = 'Crédits ElevenLabs justes' + NB + ': il en reste ' + fmtNb.format(c.reste) + (dateRen ? ' jusqu’au renouvellement du ' + dateRen : '') + '. Les méditations raccourcissent un peu d’ici là.';
    if (!t) return;
    var n = document.createElement('div');
    n.className = 'med-proprio';
    n.innerHTML = '<span class="med-proprio-l">Visible par vous seul</span><p>' + esc(t) + '</p>';
    z.appendChild(n);
  }
  window.addEventListener('lv-med-proprio', function (ev) {
    var d = ev.detail;
    /* la pause vient d'être changée : la phrase que voient tous suit */
    if (d && d.proprio && (!!d.pause !== !!MED.pause || !!d.reprise !== !!MED.reprise) && !(Z.querySelector('.med-audio') && !Z.querySelector('.med-audio').paused)) { meditation(); return; }
    proprio();
  });

  function branche(z, m) {
    var a = z.querySelector('.med-audio'), b = z.querySelector('.med-jouer'), barre = z.querySelector('.med-barre');
    var ici = z.querySelector('.med-ici'), tout = z.querySelector('.med-tout'), glisse = false;
    function etat() {
      var joue = !a.paused && !a.ended;
      b.innerHTML = joue ? IC_PAUSE : IC_JOUER;
      b.setAttribute('aria-label', joue ? 'Pause' : 'Écouter');
    }
    function remplit() { barre.style.setProperty('--med-p', (barre.max > 0 ? barre.value / barre.max * 100 : 0) + '%'); }
    b.addEventListener('click', function () {
      if (a.paused || a.ended) {
        if ('mediaSession' in navigator && window.MediaMetadata) {
          try { navigator.mediaSession.metadata = new MediaMetadata({ title: m.titre, artist: 'Méditation du jour', album: 'Lumen' }); } catch (_) {}
        }
        a.play().catch(function () {});
      } else a.pause();
    });
    a.addEventListener('play', etat);
    a.addEventListener('pause', etat);
    a.addEventListener('ended', etat);
    /* l'écoute finie, la méditation revient au début, à l'arrêt : barre,
       texte et mots allumés repartent de zéro, prêts pour une réécoute */
    a.addEventListener('ended', function () {
      try { a.currentTime = 0; } catch (_) {}
      barre.value = 0;
      ici.textContent = minutes(0);
      remplit();
    });
    a.addEventListener('loadedmetadata', function () {
      if (isFinite(a.duration) && a.duration > 0) { barre.max = Math.round(a.duration); tout.textContent = minutes(a.duration); remplit(); }
    });
    a.addEventListener('timeupdate', function () {
      if (glisse) return;
      barre.value = Math.round(a.currentTime);
      ici.textContent = minutes(a.currentTime);
      remplit();
    });
    barre.addEventListener('input', function () { glisse = true; ici.textContent = minutes(barre.value); remplit(); });
    barre.addEventListener('change', function () {
      glisse = false;
      try { a.currentTime = +barre.value; } catch (_) {}
      if (a.paused && a.preload === 'none') a.preload = 'metadata';
    });
    remplit();
  }

