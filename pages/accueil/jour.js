  /* ───────── Le jour affiché ─────────
     L'accueil montre aujourd'hui, et seulement aujourd'hui (Emmanuel a
     retiré les flèches qui menaient aux autres jours) ; le calendrier de
     la fenêtre de l'année dit à quoi correspond chaque date, sans changer
     l'accueil. VU garde le jour affiché. La méditation reste celle du jour,
     sans s'interrompre si elle se fait entendre. */
  var VU = null, MEDSEC = null;
  var fmtAv = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
  /* LE TITRE DU JOUR NE RÉPÈTE PAS LA DATE : aux féries que le calendrier ne
     nomme que par leur date (« 22 décembre », « 3 janvier »), déjà écrite
     au-dessus, il dit leur place dans l'année liturgique. */
  function nomFete(j, d) {
    if (!/^\d+(er)? (décembre|janvier)$/.test(j.n)) return j.n;
    var s = cap(new Intl.DateTimeFormat('fr-FR', { weekday: 'long' }).format(d));
    return j.s === 'AV' && ORDF[j.w - 1] ? s + ' de la ' + ORDF[j.w - 1] + ' semaine de l’Avent' : j.s === 'NO' ? s + ' du Temps de Noël' : j.n;
  }
  function affiche(d) {
    var t = new Date(); t = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    d = d && jour(d) ? d : t;
    VU = d;
    var auj = cle(d) === cle(t);
    var j = jour(d);
    if (!j) { Z.innerHTML = ''; return; }
    /* en tête : la date et l'heure, la fête, ses étiquettes (rang, couleur,
       psautier) ; à côté, l'encadré de l'office du moment */
    var h = '<div class="lit-haut"><div class="lit-tete">';
    h += '<p class="lit-date">' + esc(cap(fmtLong.format(d))) + (auj ? '<span class="lit-heure-ici"> · ' + heureIci() + '</span>' : '') + '</p>';
    h += '<h2 class="lit-fete">' + esc(typo(nomFete(j, d))) + '</h2>';
    var rg = rangDe(j.n, j.r, 0);
    h += '<p class="lit-etiqs">' + (rg ? etiq(rg, 'rang:' + rg) : '') + etiq(pastille(j.c) + COUL[j.c], 'couleur') + (j.p ? etiq('<span>Psautier, ' + ord(j.p) + ' semaine</span>', 'psautier', 1) : '') + '</p>';
    (j.x || []).forEach(function (x) {
      h += '<p class="lit-aussi">' + pastille(x[2]) + '<span class="lit-aussi-r">' + (rangDe(x[0], x[1], x[3]) || 'Aussi') + NB + ':</span> ' + esc(typo(x[0])) + '</p>';
    });
    h += '</div>';
    if (auj) h += '<section class="lit-office" aria-label="L’office du moment">' + encadreOffice() + '</section>';
    h += '</div>';
    if (auj) h += '<nav class="lit-jour" aria-label="Les offices de la journée">' + friseJour(j) + '</nav>';
    h += '<section class="lit-bloc lit-saint" hidden></section>';

    /* au milieu : la méditation, et à côté les lectures de la messe, la
       vie de l'Église et le chapelet */
    h += '<div class="lit-milieu">';
    h += MEDSEC ? '<div class="lit-med-place"></div>'
      : '<section class="lit-bloc lit-bloc-med"><h2 class="lit-titre med-quand">Méditation du jour</h2>'
      + '<div class="lit-corps lit-medit"></div></section>';
    var intent = INTENTIONS[cle(d).slice(0, 7)];
    h += '<div class="lit-cote">' + bloc('Lectures de la messe', '', 'lit-lect')
      + bloc(auj ? 'Aujourd’hui dans l’Église' : 'Ce jour-là dans l’Église', viePratique(d, j, auj).map(function (x) {
        var k = cleVie(x);
        return k ? '<p class="lit-pt">' + exBtn(esc(typo(x)), k) + '</p>' : '<p class="lit-pt">' + esc(typo(x)) + '</p>';
      }).join('') + (intent ? ligneIntention(intent, d) : ''), 'lit-vie') + (auj ? bloc('Le chapelet<button type="button" class="chap-i" aria-haspopup="dialog" aria-label="Ce qu’est le chapelet et comment le prier">' + IC_INFO + '</button>', blocChapelet(), 'lit-chap') : '') + '</div>';
    h += '</div>';

    /* en bas : vers quoi marche le temps présent, et les trois grandes
       dates qui viennent */
    h += '<div class="lit-bas">' + versOu(d, j, auj) + bloc('À venir', aVenir(d).map(function (v) {
      return '<div class="lit-av"><span class="lit-av-n">' + esc(typo(v.j.n)) + '</span><span class="lit-av-d">' + esc(fmtAv.format(v.d)) + '</span></div>';
    }).join(''), 'lit-avenir') + '</div>';
    Z.innerHTML = h;
    Z.setAttribute('data-jour', cle(t));
    Z.setAttribute('data-vu', cle(d));
    centreJour();
    placeTrait();
    lectures(d);
    saint(d, auj);
    if (MEDSEC) { var pl = Z.querySelector('.lit-med-place'); if (pl) pl.parentNode.replaceChild(MEDSEC, pl); }
    else { MEDSEC = Z.querySelector('.lit-bloc-med'); meditation(); }
  }
  /* ── le saint ou la fête du jour ──
     Une notice courte, écrite chaque soir pour le lendemain par la tâche
     de Claude, avec une image choisie sur Wikimedia Commons et créditée
     dessous (documentation/saints.md). Un jour sans saint ni fête n'a pas
     de notice : le bloc reste caché. Il s'ouvre replié, pour ne pas
     prendre trop de place : une vignette de l'image, le nom, les trois
     premières lignes et « … Voir plus » ; déplié, l'image en grand avec
     son crédit et la notice entière, finie par « Voir moins ». Quand
     plusieurs saints sont fêtés, leurs noms se touchent en tête du bloc
     pour passer de l'un à l'autre, chacun avec sa notice et son image. */
  function enLigne(t) {
    return esc(typo(t)).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>');
  }
  /* le nom d'un saint, raccourci pour son onglet (« Saint François-Xavier,
     prêtre… » devient « Saint François-Xavier ») */
  function nomCourt(n) { return String(n).replace(/\s*\(†[^)]*\)\s*$/, '').split(',')[0].trim(); }
  function panneauSaint(x, i) {
    var im = x.image && x.image.fichier;
    var h = '<div class="lit-saint-c replie' + (im ? ' avec-img' : '') + '" data-i="' + i + '"' + (i ? ' hidden' : '') + '>';
    if (im) {
      var cr = [x.image.auteur, x.image.licence].filter(Boolean).map(esc).join(' · ');
      h += '<figure class="saint-img"><img src="/api/saint/' + esc(x.image.fichier) + '" alt="' + esc(x.nom) + '" loading="lazy">'
        + '<figcaption>' + cr + (x.image.source ? ' · <a href="' + esc(x.image.source) + '" target="_blank" rel="noopener">Wikimedia Commons</a>' : '') + '</figcaption></figure>';
    }
    h += '<div class="saint-txt"><h3 class="saint-nom">' + esc(typo(x.nom)) + '</h3>'
      + String(x.texte).split(/\n\s*\n/).map(function (p, k) {
        return '<p class="saint-t">' + enLigne(p.trim()) + (k ? '' : '<button type="button" class="an-plus saint-plus" aria-expanded="false"><span class="an-pts">…</span> <u>Voir plus</u></button>') + '</p>';
      }).join('') + '</div></div>';
    return h;
  }
  function saint(d, auj) {
    var z = Z.querySelector('.lit-saint'), k = cle(d);
    if (!z) return;
    fetch('/api/saint/' + k).then(function (r) { return r.ok ? r.json() : null; }).then(function (n) {
      if (!n || !n.notices || !n.notices.length || Z.getAttribute('data-vu') !== k) return;
      var fete = n.genre === 'fete', plusieurs = n.notices.length > 1;
      var h = '<h2 class="lit-titre">' + (fete ? (auj ? 'La fête du jour' : 'La fête de ce jour') : plusieurs ? (auj ? 'Les saints du jour' : 'Les saints de ce jour') : (auj ? 'Le saint du jour' : 'Le saint de ce jour')) + '</h2><div class="lit-corps">';
      /* plusieurs saints : leurs noms en tête, à toucher pour passer de l'un
         à l'autre ; chacun a sa notice et son image */
      if (plusieurs) {
        h += '<div class="saint-ongs" role="tablist">' + n.notices.map(function (x, i) {
          return '<button type="button" class="saint-ong' + (i ? '' : ' on') + '" data-i="' + i + '" role="tab" aria-selected="' + (i ? 'false' : 'true') + '">' + esc(typo(nomCourt(x.nom))) + '</button>';
        }).join('') + '</div>';
      }
      h += n.notices.map(panneauSaint).join('') + '</div>';
      z.innerHTML = h;
      z.classList.remove('ouvert');
      z.hidden = false;
    }).catch(function () {});
  }
  function ongletSaint(z, i) {
    [].forEach.call(z.querySelectorAll('.saint-ong'), function (o) { var on = o.getAttribute('data-i') === i; o.classList.toggle('on', on); o.setAttribute('aria-selected', on ? 'true' : 'false'); });
    [].forEach.call(z.querySelectorAll('.lit-saint-c'), function (c) { c.hidden = c.getAttribute('data-i') !== i; if (!c.hidden) z.classList.toggle('ouvert', !c.classList.contains('replie')); });
  }
  function basculeSaint(c) {
    var b = c.querySelector('.saint-plus');
    if (!b) return;
    /* sur ordinateur, déplier referme la colonne du titre : la notice
       s'élargit vers la gauche et descend sous le titre pendant que le bloc
       grandit ; replier fait le chemin inverse. Rien ne s'efface ni ne
       glisse : seules les largeurs et la hauteur changent. */
    var z = c.closest('.lit-saint'), corps = z && z.querySelector('.lit-corps');
    var anime = z && corps && z.animate && window.matchMedia('(min-width:721px)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var avant;
    var im = c.querySelector('.saint-img img'), fig = c.querySelector('.saint-img'), nom = c.querySelector('.saint-nom');
    function etat() {
      var cz = getComputedStyle(z), ri = im && im.getBoundingClientRect(), cf = fig && getComputedStyle(fig);
      return { h: z.offsetHeight + 'px', col: cz.gridTemplateColumns, gap: cz.columnGap, mt: getComputedStyle(corps).marginTop, iw: ri && ri.width + 'px', ih: ri && ri.height + 'px', fm: cf && cf.marginTop + ' ' + (cf.float === 'left' ? cf.marginRight : getComputedStyle(c).columnGap) + ' ' + cf.marginBottom + ' 0px', fs: getComputedStyle(nom).fontSize };
    }
    if (anime) avant = etat();
    var o = c.classList.toggle('replie') === false, ps = c.querySelectorAll('.saint-t');
    if (z) z.classList.toggle('ouvert', o);
    b.innerHTML = o ? '<u>Voir moins</u>' : '<span class="an-pts">…</span> <u>Voir plus</u>';
    b.setAttribute('aria-expanded', o ? 'true' : 'false');
    (o ? ps[ps.length - 1] : ps[0]).appendChild(b);
    if (anime) {
      var apres = etat(), mvt = { duration: 480, easing: 'cubic-bezier(.4,0,.2,1)' };
      z.style.overflow = 'hidden';
      /* au repli, la notice garde tout son texte et l'image reste habillée
         par le texte pendant que le bloc se referme : c'est le dépliage à
         l'envers, les lignes se recomposent sous les yeux ; elle ne se
         réduit à ses trois lignes qu'à la fin */
      if (!o) c.classList.add('se-replie');
      z.animate([{ height: avant.h, gridTemplateColumns: avant.col, columnGap: avant.gap }, { height: apres.h, gridTemplateColumns: apres.col, columnGap: apres.gap }], mvt).onfinish = function () { z.style.overflow = ''; c.classList.remove('se-replie'); };
      corps.animate([{ marginTop: avant.mt }, { marginTop: apres.mt }], mvt);
      /* l'image passe de la vignette à sa taille, ou l'inverse, recadrée
         pendant le trajet ; le nom change de taille avec elle */
      if (im) im.animate([{ width: avant.iw, height: avant.ih, objectFit: 'cover' }, { width: apres.iw, height: apres.ih, objectFit: 'cover' }], mvt);
      if (fig && !o) fig.animate([{ margin: avant.fm }, { margin: apres.fm }], mvt);
      nom.animate([{ fontSize: avant.fs }, { fontSize: apres.fs }], mvt);
    }
    if (!o) { var r = c.getBoundingClientRect(); if (r.top < 0) window.scrollTo({ top: window.pageYOffset + r.top - 140, behavior: anime ? 'smooth' : 'auto' }); }
  }
  Z.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null;
    if (!t) return;
    if (t.closest('.lit-an')) { ouvreAn('temps', 'ici'); return; }
    if (t.closest('.lit-priere')) { ouvrePriere(jour(VU) && jour(VU).s === 'PA'); return; }
    if (t.closest('.chap-i')) { ouvreChapelet(true); return; }
    if (t.closest('.lit-chapelet')) { ouvreChapelet(); return; }
    var eb = t.closest('[data-ex]');
    if (eb) { montreExpl(eb); return; }
    var so = t.closest('.saint-ong');
    if (so) { ongletSaint(so.closest('.lit-saint'), so.getAttribute('data-i')); return; }
    var sc = t.closest('.lit-saint-c');
    if (sc && !t.closest('a') && (t.closest('.saint-plus') || sc.classList.contains('replie'))) { basculeSaint(sc); return; }
  });
  function deCle(k) { var p = String(k || '').split('-'); return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]) : null; }

