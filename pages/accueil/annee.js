  /* ───────── La fenêtre de l'année ─────────
     « L'année liturgique », dans le bloc « Vers … », l'ouvre en pleine
     page, comme une lecture, en deux onglets, sans grand titre en tête
     (choix d'Emmanuel) : les onglets ouvrent la page. « Les temps » :
     l'année est un cercle, où chaque temps occupe sa vraie longueur dans sa
     couleur, un point clair sur le jour affiché ; toucher un temps, ou son
     nom autour du cercle, dit à côté ce qu'il est (choix d'Emmanuel parmi
     trois maquettes). Sur téléphone, les noms passent en rangée sous le
     cercle. « Calendrier » : la grille d'un mois, chaque jour de sa couleur
     liturgique, solennités et fêtes marquées ; toucher un jour dit à quoi il
     correspond, à droite de la grille sur ordinateur, où tout tient dans
     l'écran sans défiler (Emmanuel), dessous sur téléphone.
     Rien n'y est encadré (« arrête avec ces cadres »). */
  var EXPL = {
    AV: 'L’Avent ouvre l’année liturgique. Pendant quatre semaines, l’Église se prépare à fêter la naissance du Christ et tourne aussi son regard vers son retour à la fin des temps. Le violet dit l’attente et la conversion ; le troisième dimanche peut se célébrer en rose, pour la joie de la fête toute proche.',
    NO: 'Le temps de Noël célèbre la venue du Fils de Dieu parmi les hommes : sa naissance, puis sa manifestation aux mages, à l’Épiphanie. Il s’achève avec le Baptême du Seigneur, qui ouvre sa vie publique. Le blanc est la couleur des fêtes du Christ.',
    TO1: 'Le Temps ordinaire tient son nom de ses semaines, comptées dans l’ordre : il n’a rien de banal. Dimanche après dimanche, l’Église y suit la vie publique du Christ, ce qu’il a dit et ce qu’il a fait. Le vert est la couleur de l’espérance et de la vie qui grandit.',
    CA: 'Le Carême prépare à Pâques pendant quarante jours, à l’image des quarante jours du Christ au désert, par la prière, le jeûne et le partage. Il commence le mercredi des Cendres. Le violet dit la pénitence ; le quatrième dimanche peut se célébrer en rose. La dernière semaine, la semaine sainte, s’ouvre avec les Rameaux.',
    TR: 'Le Triduum pascal est le sommet de toute l’année. Il va du Jeudi saint au soir, avec la messe en mémoire de la Cène, au soir du dimanche de Pâques, en passant par le Vendredi saint, jour de la Passion, et la Vigile pascale. L’Église y célèbre un seul mystère, la mort et la résurrection du Christ. À la messe, le Vendredi saint se célèbre en rouge, le Jeudi saint et la Vigile en blanc.',
    PA: 'Le Temps pascal dure cinquante jours, de Pâques à la Pentecôte, fêtés comme un seul jour de fête. L’Église y vit de la joie de la Résurrection. Quarante jours après Pâques, elle célèbre l’Ascension ; la Pentecôte, le don de l’Esprit Saint, achève ce temps. Le blanc en est la couleur.',
    TO2: 'Le Temps ordinaire reprend après la Pentecôte, jusqu’à la fin de l’année. L’Église continue d’y méditer la vie et l’enseignement du Christ, et le dernier dimanche, celui du Christ Roi de l’univers, couronne toute l’année. Le vert revient jusqu’à l’Avent suivant.'
  };
  function tempsDeLAnnee(d) {
    var b = bornesAnnee(d);
    if (!b) return [];
    var l = [], cur = null, x = b.deb, nTO = 0;
    while (x < b.fin) {
      var j = jour(x), s = j ? j.s : 'TO';
      if (!cur || cur.s !== s) {
        cur = { s: s, deb: x, fin: x };
        cur.k = s === 'TO' ? 'TO' + (++nTO) : s;
        l.push(cur);
      }
      cur.fin = x;
      x = plus(x, 1);
    }
    /* le Triduum s'ouvre le Jeudi saint au soir et se referme le soir de
       Pâques : ses dates le disent */
    l.forEach(function (t, i) {
      if (t.s !== 'TR') return;
      var jv = jour(plus(t.deb, -1));
      if (jv && /^Jeudi Saint/.test(jv.n)) t.debSoir = plus(t.deb, -1);
      if (l[i + 1]) t.finPaques = l[i + 1].deb;
    });
    return l;
  }
  var fmtJourSem = new Intl.DateTimeFormat('fr-FR', { weekday: 'long' });
  var fmtJM = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  var fmtJMA = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  function datesDe(t) {
    var deb = t.debSoir || t.deb, fin = t.finPaques || t.fin, f = deb.getFullYear() === fin.getFullYear() ? fmtJM : fmtJMA;
    /* les deux dates, séparées d'un tiret (le Triduum va du Jeudi saint au
       dimanche de Pâques, comme le dit son explication) */
    return cap(f.format(deb)) + ' – ' + fmtJMA.format(fin);
  }
  var IC_X2 = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var IC_PREC = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  var IC_SUIV = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  var AN = { onglet: 'temps', mois: null };
  function fenAn() {
    var f = document.querySelector('.an-vue');
    if (f) return f;
    f = document.createElement('div');
    f.className = 'an-vue';
    f.setAttribute('role', 'dialog');
    f.setAttribute('aria-modal', 'true');
    f.setAttribute('aria-label', 'L’année liturgique');
    f.innerHTML = '<button type="button" class="lect-x an-x" aria-label="Fermer">' + IC_X2 + '</button>'
      + '<div class="an-col">'
      + '<div class="an-ongs" role="tablist"><button type="button" class="an-ong" data-o="temps" role="tab">Les temps</button><button type="button" class="an-ong" data-o="cal" role="tab">Calendrier</button></div>'
      + '<div class="an-corps"></div></div>';
    document.body.appendChild(f);
    f.addEventListener('click', function (e) {
      var t = e.target;
      if (!t.closest) return;
      if (t.closest('.an-x')) { fermeAn(); return; }
      var tb = t.closest('.an-tb,.an-arc');
      if (tb) { AN.tps = +tb.getAttribute('data-t'); f.querySelector('.an-corps').innerHTML = lesTemps(); montreTps(f); var nb = f.querySelector('.an-tb.on'); if (nb) nb.focus({ preventScroll: true }); return; }
      var o = t.closest('.an-ong');
      if (o) { AN.onglet = o.getAttribute('data-o'); rendAn(); return; }
      var m = t.closest('.an-mois-fl');
      if (m && !m.disabled) { AN.mois = new Date(AN.mois.getFullYear(), AN.mois.getMonth() + (+m.getAttribute('data-va')), 1); AN.choisi = choisiDuMois(AN.mois); rendAn(); return; }
      var c = t.closest('[data-jour]');
      if (c) { choisitJour(f, c.getAttribute('data-jour')); return; }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && f.classList.contains('on')) fermeAn(); });
    return f;
  }
  function ouvreAn(onglet, vise) {
    var f = fenAn();
    AN.onglet = onglet || 'temps';
    AN.vise = vise || '';
    AN.tps = null;
    AN.mois = new Date(VU.getFullYear(), VU.getMonth(), 1);
    AN.choisi = choisiDuMois(AN.mois);
    rendAn();
    f.classList.add('on');
    document.documentElement.style.overflow = 'hidden';
  }
  /* sur téléphone, la rangée des temps glisse jusqu'au temps touché */
  function montreTps(f) {
    var r = f.querySelector('.an-tl'), b = f.querySelector('.an-tb.on');
    if (r && b && r.scrollWidth > r.clientWidth) r.scrollLeft = b.offsetLeft - (r.clientWidth - b.offsetWidth) / 2;
  }
  function fermeAn() {
    var f = document.querySelector('.an-vue');
    if (f) f.classList.remove('on');
    document.documentElement.style.overflow = '';
  }
  function rendAn() {
    var f = fenAn(), c = f.querySelector('.an-corps');
    [].forEach.call(f.querySelectorAll('.an-ong'), function (o) {
      var on = o.getAttribute('data-o') === AN.onglet;
      o.classList.toggle('on', on); o.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    f.classList.toggle('cal', AN.onglet === 'cal');
    c.innerHTML = AN.onglet === 'cal' ? calendrier(AN.mois) : lesTemps();
    f.scrollTop = 0;
    if (AN.onglet !== 'cal') montreTps(f);
  }
  /* le cercle de l'année : 500 × 440, le centre à (250, 220). Les noms, à
     droite, gardent entre eux de quoi se lire même quand un temps ne dure
     que trois jours. */
  function cercle(l, choisi) {
    var X = 250, Y = 220, R = 150, tot = 0, a = 0, s = '', noms = '';
    var duree = l.map(function (t) { var n = Math.round((t.fin - t.deb) / 864e5) + 1; tot += n; return n; });
    function pt(t, q) { return [X + q * Math.sin(t), Y - q * Math.cos(t)]; }
    function n1(v) { return v.toFixed(1); }
    var etiq = [];
    l.forEach(function (t, i) {
      /* l'écart entre deux arcs se resserre pour les trois jours du Triduum */
      var e0 = duree[i] < 8 ? .005 : .014, t0 = a / tot * 2 * Math.PI + e0, t1 = (a + duree[i]) / tot * 2 * Math.PI - e0, m = (t0 + t1) / 2, p0 = pt(t0, R), p1 = pt(t1, R);
      var tr = 'd="M' + n1(p0[0]) + ' ' + n1(p0[1]) + 'A' + R + ' ' + R + ' 0 ' + (t1 - t0 > Math.PI ? 1 : 0) + ' 1 ' + n1(p1[0]) + ' ' + n1(p1[1]) + '"';
      s += '<g class="an-arc' + (i === choisi ? ' on' : '') + '" data-t="' + i + '"><path class="an-prise" ' + tr + '/><path class="an-trait" ' + tr + ' style="stroke:var(--lit-' + COUL_TEMPS[t.s] + ')"/></g>';
      var e = pt(m, R + 24);
      etiq.push({ i: i, x: m > Math.PI ? Math.min(e[0], X - R - 24) : e[0], y: e[1], g: m > Math.PI });
      a += duree[i];
    });
    [false, true].forEach(function (g) {
      var c = etiq.filter(function (e) { return e.g === g; }).sort(function (u, v) { return u.y - v.y; });
      for (var i = 1; i < c.length; i++) if (c[i].y - c[i - 1].y < 27) c[i].y = c[i - 1].y + 27;
    });
    etiq.forEach(function (e) {
      var t = l[e.i];
      noms += '<button type="button" class="an-tb' + (e.i === choisi ? ' on' : '') + (e.g ? ' an-g' : '') + '" data-t="' + e.i + '" aria-pressed="' + (e.i === choisi) + '" style="top:' + n1(e.y / 4.4) + '%;' + (e.g ? 'right:' + n1((500 - e.x) / 5) : 'left:' + n1(e.x / 5)) + '%"><span class="lit-coul lit-c-' + COUL_TEMPS[t.s] + '" aria-hidden="true"></span>' + esc(TEMPS[t.s]) + '</button>';
    });
    var j = pt((Math.round((VU - l[0].deb) / 864e5) + .5) / tot * 2 * Math.PI, R), n = anLit(VU);
    return '<div class="an-roue"><svg viewBox="0 0 500 440" aria-hidden="true">' + s + '<circle class="an-point" cx="' + n1(j[0]) + '" cy="' + n1(j[1]) + '" r="9"/></svg>'
      + '<p class="an-centre"><span>' + (n - 1) + '-' + n + '</span>année ' + CYCLE[n % 3] + ', ' + (n % 2 ? 'impaire' : 'paire') + '</p><div class="an-tl">' + noms + '</div></div>';
  }
  function lesTemps() {
    var l = tempsDeLAnnee(VU), vise = AN.vise, kv = cle(VU), choisi = AN.tps;
    if (!l.length) return '<p class="lit-doux">Le calendrier de cette année n’a pas pu être chargé.</p>';
    if (choisi == null || !l[choisi]) {
      choisi = 0;
      l.forEach(function (t, i) {
        var dedans = cle(t.deb) <= kv && kv <= cle(t.fin);
        var v = vise === 'ici' ? dedans
          : /^jour:/.test(vise) ? cle(t.deb) <= vise.slice(5) && vise.slice(5) <= cle(t.fin)
          : vise ? COUL_TEMPS[t.s] === vise && l.filter(function (u) { return COUL_TEMPS[u.s] === vise; })[0] === t
          : dedans;
        if (v) choisi = i;
      });
      AN.tps = choisi;
    }
    var t = l[choisi], quandT = cle(t.deb) <= kv && kv <= cle(t.fin) ? 'en ce moment' : t.deb > VU ? dans(Math.round((t.deb - VU) / 864e5)) : 'achevé';
    return '<div class="an-tps">' + cercle(l, choisi)
      + '<section class="an-t" aria-live="polite"><p class="an-quand">' + quandT + '</p><h3 class="an-t-n">' + esc(TEMPS[t.s]) + '</h3>'
      + '<p class="an-t-d">' + rgTexte(datesDe(t)) + '</p>'
      + '<p class="pg-p">' + esc(typo(EXPL[t.k] || EXPL[t.s] || '')) + '</p></section></div>';
  }
  var fmtMoisAn = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' });
  /* le calendrier montre sa grille ; le jour touché dit, à côté
     de la grille ou dessous, à quoi il correspond : sa célébration, son rang, sa couleur,
     son temps et les autres saints du jour (Emmanuel : « juste le truc sur
     lequel on clique, ça dit c'est quoi ») */
  function jourChoisi(k) {
    var d = deCle(k), j = d && jour(d);
    if (!j) return '';
    /* une férie n'a que sa date pour nom : elle devient le titre, et le jour
       de la semaine passe au-dessus */
    var rg = rangDe(j.n, j.r, 0), nu = /^\d+(?:er)? [a-zéû]+$/.test(j.n);
    var h = '<p class="an-quand">' + rgTexte(nu ? fmtJourSem.format(d) : fmtJM.format(d)) + '</p><p class="an-jour-n' + (j.n.length > 46 ? ' long' : '') + '">' + rgTexte(j.n) + '</p>'
      + '<dl class="an-jour-m">' + (rg ? '<div><dt>Rang</dt><dd>' + esc(rg) + '</dd></div>' : '') + '<div><dt>Couleur</dt><dd>' + pastille(j.c) + esc(COUL[j.c]) + '</dd></div><div><dt>Temps</dt><dd>' + dansLeTemps(j) + '</dd></div></dl>';
    (j.x || []).forEach(function (x) {
      h += '<p class="lit-aussi">' + pastille(x[2]) + '<span class="lit-aussi-r">' + (rangDe(x[0], x[1], x[3]) || 'Aussi') + NB + ':</span> ' + esc(typo(x[0])) + '</p>';
    });
    return h;
  }
  /* à l'arrivée sur le calendrier, le jour affiché sur l'accueil est déjà
     touché, et ce qu'il est s'affiche (choix d'Emmanuel) ;
     revenir à son mois avec les flèches le touche de nouveau, les autres
     mois s'ouvrent sans jour touché */
  function choisiDuMois(m) {
    return VU.getFullYear() === m.getFullYear() && VU.getMonth() === m.getMonth() ? cle(VU) : '';
  }
  function choisitJour(f, k) {
    AN.choisi = k;
    [].forEach.call(f.querySelectorAll('.an-j'), function (b) { b.classList.toggle('an-choisi', b.getAttribute('data-jour') === k); });
    var z = f.querySelector('.an-jour');
    if (!z) return;
    z.innerHTML = jourChoisi(k);
    var r = z.getBoundingClientRect();
    if (r.bottom > window.innerHeight && f.scrollBy) f.scrollBy({ top: r.bottom - window.innerHeight + 24, behavior: 'smooth' });
  }
  function calendrier(m) {
    var an = m.getFullYear(), mo = m.getMonth();
    var prec = jour(new Date(an, mo, 0)), suiv = jour(new Date(an, mo + 1, 1));
    var h = '<div class="an-cal"><div class="an-mois">'
      + '<button type="button" class="an-mois-fl" data-va="-1" aria-label="Mois précédent"' + (prec ? '' : ' disabled') + '>' + IC_PREC + '</button>'
      + '<span class="an-mois-n">' + esc(cap(fmtMoisAn.format(m))) + '</span>'
      + '<button type="button" class="an-mois-fl" data-va="1" aria-label="Mois suivant"' + (suiv ? '' : ' disabled') + '>' + IC_SUIV + '</button></div>';
    h += '<div class="an-grille" role="grid">';
    ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'].forEach(function (n) { h += '<span class="an-sem">' + n + '</span>'; });
    var premier = (new Date(an, mo, 1).getDay() + 6) % 7, nb = new Date(an, mo + 1, 0).getDate(), i;
    for (i = 0; i < premier; i++) h += '<span class="an-vide"></span>';
    var kVu = cle(VU);
    for (i = 1; i <= nb; i++) {
      var d = new Date(an, mo, i), j = jour(d), k = cle(d);
      if (!j) { h += '<span class="an-vide">' + i + '</span>'; continue; }
      var cl = 'an-j' + (j.r === 'S' || j.r === 'F' ? ' an-f' : '') + (k === kVu ? ' an-vu' : '') + (k === AN.choisi ? ' an-choisi' : '');
      h += '<button type="button" class="' + cl + '" data-jour="' + k + '" aria-label="' + esc(cap(fmtJM.format(d)) + ' : ' + j.n) + '"><span>' + i + '</span><i class="lit-c-' + j.c + '"></i></button>';
    }
    h += '</div><div class="an-jour" aria-live="polite">' + jourChoisi(AN.choisi) + '</div>';
    return h + '</div>';
  }

  function demarre() {
    var an = new Date().getFullYear();
    Promise.all([charge(an - 1), charge(an), charge(an + 1)]).then(function () { affiche(); });
  }
  demarre();
  /* L'heure se tient à jour chaque minute ; à minuit, tout l'accueil passe au jour
     suivant, sauf pendant qu'une méditation se fait entendre : il attend
     qu'elle s'arrête. */
  setInterval(function () {
    var son = Z.querySelector('.med-audio');
    /* au changement de jour, tout repart sur le nouveau jour, méditation
       comprise */
    if (Z.getAttribute('data-jour') !== cle(new Date()) && !(son && !son.paused)) { MEDSEC = null; demarre(); return; }
    if (Z.getAttribute('data-vu') !== cle(new Date())) return;
    /* en avance sur La Réunion, la page guette la méditation suivante et ne
       redessine le lecteur que quand elle est sortie */
    if (MED.enAvance && new Date().getMinutes() % 15 === 0 && !(son && !son.paused) && (!MED.jour || MED.jour === MED.aujourdhui)) {
      fetch('/api/meditation', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
        if (d && d.aujourdhui && d.aujourdhui !== MED.aujourdhui) meditation();
      }).catch(function () {});
    }
    /* l'heure en tête, l'encadré de l'office et la frise de la journée
       suivent l'horloge */
    var j = jour(new Date()), hi = Z.querySelector('.lit-heure-ici'), off = Z.querySelector('.lit-office'), fr = Z.querySelector('.lit-jour');
    if (hi) hi.textContent = ' · ' + heureIci();
    if (off && j && !off.contains(document.activeElement)) off.innerHTML = encadreOffice();
    if (fr && j && !fr.contains(document.activeElement)) { fr.innerHTML = friseJour(j); centreJour(); }
  }, 60000);
})();
