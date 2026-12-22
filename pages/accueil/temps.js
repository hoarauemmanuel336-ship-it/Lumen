  /* ───────── Ce que dit le temps ───────── */
  function dansLeTemps(j) {
    if (j.s === 'TR') return 'Triduum pascal';
    if (j.sa) return 'Carême, semaine sainte';
    if (j.oc && j.s === 'PA') return 'Temps pascal, octave de Pâques';
    if (j.oc && j.s === 'NO') return 'Temps de Noël, octave de la Nativité';
    if (j.s === 'NO') return 'Temps de Noël';
    if (j.s === 'CA' && !j.w) return 'Carême, jours après les Cendres';
    return TEMPS[j.s] + (j.w ? ', ' + ord(j.w) + ' semaine' : '');
  }
  function rangDe(nom, r, fac) {
    if (/^Commémoration/.test(nom)) return '';
    if (fac) return 'Mémoire facultative';
    return RANG[r] || '';
  }

  /* ───────── Règles de l'Église en France ─────────
     Fêtes d'obligation en France : les dimanches, l'Ascension,
     l'Assomption, la Toussaint et Noël. Jeûne et abstinence le mercredi
     des Cendres et le Vendredi saint ; abstinence les vendredis de
     Carême ; les autres vendredis sont jours de pénitence, sauf quand une
     solennité tombe ce jour-là. */
  function obligation(d, j) {
    if (!j) return false;
    if (d.getDay() === 0) return true;
    return /^Ascension|^Assomption|^Tous les Saints|^Nativité du Seigneur/.test(j.n);
  }
  function viePratique(d, j, auj) {
    var l = [];
    if (obligation(d, j)) l.push(d.getDay() === 0 && !/^Nativité|^Assomption|^Tous les Saints/.test(j.n)
      ? 'Messe dominicale, jour d’obligation'
      : 'Fête d’obligation : participation à la messe');
    if (/^Mercredi des Cendres/.test(j.n) || /^Vendredi Saint/.test(j.n)) l.push('Jeûne et abstinence');
    else if (d.getDay() === 5 && j.r !== 'S') l.push(j.s === 'CA' ? 'Vendredi de Carême : abstinence' : 'Vendredi : jour de pénitence');
    var dem = plus(d, 1), jd = jour(dem);
    if (jd && obligation(dem, jd) && dem.getDay() !== 0) l.push(auj ? 'Demain, fête d’obligation : ' + jd.n + ' (messe possible dès ce soir)' : 'Le lendemain, fête d’obligation : ' + jd.n + ' (messe possible dès le soir)');
    if (!l.length) l.push('Ni obligation, ni jeûne, ni abstinence');
    return l;
  }

  /* ───────── L'heure ─────────
     L'office du moment suit l'horloge de l'appareil. Il tient l'encadré en
     tête de l'accueil (son nom, ce qu'il est, « Prier … », tous les offices
     du jour) et s'allume sur la frise de la journée, qui met en ordre les
     offices et les trois Angélus ; au temps pascal, la Reine du ciel
     (Regina Caeli) remplace l'Angélus. */
  function officeDuMoment() {
    var h = new Date().getHours();
    if (h >= 5 && h < 9) return 'Laudes';
    if (h >= 9 && h < 12) return 'Tierce';
    if (h >= 12 && h < 15) return 'Sexte';
    if (h >= 15 && h < 17) return 'None';
    if (h >= 17 && h < 20) return 'Vêpres';
    return 'Complies';
  }
  var ANCRE = { 'Laudes': 'laudes', 'Tierce': 'tierce', 'Sexte': 'sexte', 'None': 'none', 'Vêpres': 'vepres', 'Complies': 'complies' };
  var OFFICE_DIT = {
    'Laudes': 'La prière du matin, pour offrir à Dieu la journée qui commence.',
    'Tierce': 'L’office du milieu de la matinée, environ dix minutes.',
    'Sexte': 'L’office de midi, environ dix minutes.',
    'None': 'L’office du milieu de l’après-midi, environ dix minutes.',
    'Vêpres': 'La prière du soir, pour rendre grâce de la journée.',
    'Complies': 'La dernière prière du jour, avant de dormir.'
  };
  var fmtHeure = new Intl.DateTimeFormat('fr-FR', { hour: 'numeric', minute: '2-digit' });
  function heureIci() { return fmtHeure.format(new Date()).replace(':', NB + 'h' + NB); }
  /* l'encadré de l'office du moment : son nom, ce qu'il est, le bouton qui
     l'ouvre dans la page « Liturgie des Heures », et tous les offices du jour */
  function encadreOffice() {
    var o = officeDuMoment();
    return '<h2 class="off-nom">' + o + '<button type="button" class="off-i" data-ex="office" aria-haspopup="dialog" aria-label="Ce qu’est l’office du moment">' + IC_INFO + '</button></h2><p class="off-dit">' + esc(typo(OFFICE_DIT[o])) + '</p>'
      + '<a class="off-prier" href="/heures.html#' + ANCRE[o] + '">Prier ' + (o === 'Vêpres' || o === 'Laudes' || o === 'Complies' ? 'les ' + o.toLowerCase() : o) + '</a>'
      + '<a class="off-tous" href="/heures.html">Tous les offices du jour' + IC_CHEVD + '</a>';
  }
  /* les colonnes de la frise prennent la largeur de leur texte (« Vêpres ·
     Angélus » ne passe pas à la ligne) : le point et la part écoulée du trait
     se posent donc au milieu de la colonne où l'on en est, mesurée une fois
     la frise dessinée, puis quand la fenêtre change de taille ou que les
     polices arrivent */
  function placeTrait() {
    var l = Z.querySelector('.jr-l'), fait = Z.querySelector('.jr-fait'), pt = Z.querySelector('.jr-pt');
    if (!l || !fait || !pt || !l.clientWidth) return;
    var li = l.children[+l.getAttribute('data-ici')];
    if (!li) return;
    var x = (li.offsetLeft + li.offsetWidth / 2) / l.clientWidth * 100;
    fait.style.width = x + '%';
    pt.style.left = x + '%';
  }
  window.addEventListener('resize', placeTrait);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeTrait);
  /* sur téléphone, la frise de la journée défile de côté : elle s'ouvre sur
     l'office du moment */
  function centreJour() {
    var l = Z.querySelector('.jr-l'), o = l && l.querySelector('.jr-ici');
    if (l && o && l.scrollWidth > l.clientWidth) l.scrollLeft = Math.max(0, o.parentNode.offsetLeft - 20);
  }
  /* la frise de la journée : chaque office et chaque Angélus à son heure ;
     ce qui est passé s'éteint, l'office du moment est à l'accent, le point
     sur le trait marque où l'on en est. Les offices ouvrent leur texte, les
     Angélus leur prière. Le chapelet, qui se dit à toute heure, suit l'office
     des lectures et donne sous son nom les mystères du jour ; il ne s'éteint
     jamais, pas plus que les lectures. */
  function friseJour(j) {
    var pr = j && j.s === 'PA' ? 'Reine du ciel' : 'Angélus', o = officeDuMoment(), h = new Date().getHours();
    var L = [
      { n: 'Lectures', q: 'à toute heure', a: 'lectures' },
      { n: 'Chapelet', q: 'mystères ' + serieDuJour(), c: 1 },
      { n: 'Laudes', q: '5' + NB + 'h', a: 'laudes', h: 5 },
      { n: pr, q: '6' + NB + 'h', p: 1, h: 6 },
      { n: 'Tierce', q: '9' + NB + 'h', a: 'tierce', h: 9 },
      { n: pr, q: 'midi', p: 1, h: 12 },
      { n: 'Sexte · None', q: '12' + NB + 'h · 15' + NB + 'h', a: o === 'None' ? 'none' : 'sexte', h: 12, o2: 'None' },
      { n: 'Vêpres', q: '17' + NB + 'h · 18' + NB + 'h', a: 'vepres', h: 17, p2: pr },
      { n: 'Complies', q: 'avant de dormir', a: 'complies', h: 20 }
    ];
    var ici = 0;
    L.forEach(function (x, i) { if (x.h != null && h >= x.h) ici = i; });
    if (h < 5) ici = L.length - 1;
    var cur = { Laudes: 2, Tierce: 4, Sexte: 6, None: 6, 'Vêpres': 7, Complies: 8 }[o];
    var r = '<div class="jr-trait" aria-hidden="true"><span class="jr-fait" style="width:' + ((ici + .5) / L.length * 100) + '%"></span><span class="jr-pt" style="left:' + ((ici + .5) / L.length * 100) + '%"></span></div><ol class="jr-l" data-ici="' + ici + '">';
    /* l'Angélus (ou la Reine du ciel) s'ouvre d'un toucher et porte le
       chevron de ce qui ouvre un texte ; le soir, il partage sa case avec
       les Vêpres : chacun des deux noms y mène à son propre texte */
    L.forEach(function (x, i) {
      var cls = 'jr-o' + (i === cur ? ' jr-ici' : i < ici && x.h != null ? ' jr-passe' : '');
      var q = i === cur ? 'maintenant' : x.q;
      if (x.p2) {
        r += '<li><div class="' + cls + ' jr-deux"><span class="jr-n"><a href="/heures.html#' + x.a + '">' + esc(x.n) + '</a> · <button type="button" class="lit-priere">' + esc(x.p2) + IC_CHEVD + '</button></span><span class="jr-q">' + q + '</span></div></li>';
        return;
      }
      var bouton = x.p || x.c;
      r += '<li>' + (bouton ? '<button type="button" class="' + cls + (x.c ? ' lit-chapelet' : ' lit-priere') + '">' : '<a class="' + cls + '" href="/heures.html#' + x.a + '">')
        + '<span class="jr-n">' + esc(x.n) + (bouton ? IC_CHEVD : '') + '</span><span class="jr-q">' + q + '</span>' + (bouton ? '</button>' : '</a>') + '</li>';
    });
    return r + '</ol>';
  }

  /* ───────── Où l'on en est de l'année ─────────
     Un bloc dit vers quoi marche le temps présent, d'après le calendrier :
     « Vers Noël » pendant l'Avent, « Vers Pâques » en Carême et au
     Triduum, « Vers la Pentecôte » au Temps pascal, « Vers le Carême » ou
     « Vers l'Avent » au Temps ordinaire, le temps de Noël jusqu'au Baptême
     du Seigneur. Une case par semaine du temps, celle du jour à l'accent,
     les semaines passées dans la couleur du temps, et dessous la semaine,
     le compte des jours et les années de lecture. « L'année liturgique »,
     seul lien du bloc (choix d'Emmanuel), ouvre la fenêtre de l'année sur
     le temps présent (voir « La fenêtre de l'année »). */
  function estAvent1(j) { return j && j.s === 'AV' && j.w === 1 && j.r === 'D'; }
  /* les bornes de l'année liturgique du jour, d'un premier dimanche de
     l'Avent au suivant (la fenêtre de l'année en a besoin) */
  function bornesAnnee(d) {
    var deb = d, i;
    for (i = 0; i < 400 && !estAvent1(jour(deb)); i++) deb = plus(deb, -1);
    var fin = plus(d, 1);
    for (i = 0; i < 400 && !estAvent1(jour(fin)); i++) fin = plus(fin, 1);
    if (!jour(deb) || !jour(fin)) return null;
    return { deb: deb, fin: fin };
  }
  function finDuTemps(d) {
    var s = jour(d).s, x = d, i;
    for (i = 0; i < 400; i++) { var n = jour(plus(x, 1)); if (!n || n.s !== s) break; x = plus(x, 1); }
    return x;
  }
  function debutDuTemps(d) {
    var s = jour(d).s, x = d, i;
    for (i = 0; i < 400; i++) { var p = jour(plus(x, -1)); if (!p || p.s !== s) break; x = plus(x, -1); }
    return x;
  }
  function dans(n) { return n <= 0 ? 'aujourd’hui' : n === 1 ? 'demain' : 'dans ' + n + ' jours'; }
  function versOu(d, j, auj) {
    var deb = debutDuTemps(d), fin = finDuTemps(d), apres = plus(fin, 1), ja = jour(apres);
    var reste = Math.round((apres - d) / 864e5), titre, cible, n;
    if (j.s === 'AV') { titre = 'Vers Noël'; cible = 'Noël ' + dans(reste); }
    else if (j.s === 'CA' || j.s === 'TR') { titre = 'Vers Pâques'; var p = plus(j.s === 'TR' ? fin : finDuTemps(apres), 1); n = Math.round((p - d) / 864e5); cible = 'Pâques ' + dans(n); }
    else if (j.s === 'PA') { titre = 'Vers la Pentecôte'; n = Math.round((fin - d) / 864e5); cible = 'Pentecôte ' + dans(n); }
    else if (j.s === 'NO') { titre = 'Le temps de Noël'; cible = 'jusqu’au ' + esc(jour(fin).n) + ', le ' + esc(dateLongue(fin).replace(/ \d{4}$/, '')); }
    else if (ja && ja.s === 'CA') { titre = 'Vers le Carême'; cible = 'Mercredi des Cendres ' + dans(reste); }
    else { titre = 'Vers l’Avent'; cible = 'Premier dimanche de l’Avent ' + dans(reste); }
    /* une case par semaine du temps, d'après le numéro de semaine du
       calendrier (les jours après les Cendres comptent avec la première) */
    var sem = [], x = deb, w = null;
    /* la Pentecôte, dernier jour du Temps pascal, ne fait pas une semaine à elle seule */
    var der = j.s === 'PA' ? plus(fin, -1) : fin;
    for (var i = 0; i < 400 && x <= der; i++, x = plus(x, 1)) {
      var jx = jour(x), k = jx.sa ? 'sa' : (jx.w || 0);
      if (j.s === 'CA' && k === 0) k = 1;
      if (sem.indexOf(k) < 0) sem.push(k);
      if (cle(x) === cle(d)) w = k;
    }
    if (w === null) w = sem[sem.length - 1];
    var cases = '';
    if (j.s !== 'NO' && j.s !== 'TR' && sem.length > 1) {
      cases = '<div class="vers-cases' + (sem.length > 12 ? ' fines' : '') + '" aria-hidden="true">' + sem.map(function (k) {
        var pos = sem.indexOf(k), ici = sem.indexOf(w);
        return '<span class="' + (pos < ici ? 'vers-passe lit-c-' + j.c : pos === ici ? 'vers-ici' : '') + '"></span>';
      }).join('') + '</div>';
    }
    var ligneSem = j.w && j.s !== 'NO' && j.s !== 'TR' ? (j.sa ? 'Semaine sainte' : ord(j.w) + ' semaine ' + ({ AV: 'de l’Avent', CA: 'de Carême', PA: 'du Temps pascal', TO: 'du Temps ordinaire' })[j.s] + (sem.length > 1 && j.s !== 'TO' ? ' sur ' + sem.length : '')) : '';
    var annees = exBtn('dimanches année ' + esc(j.a), 'dimanches') + ' · ' + exBtn('semaine année ' + (j.b === 2 ? 'paire' : 'impaire'), 'semaine');
    return '<section class="lit-bloc lit-vers"><div class="vers-tete"><h2 class="lit-titre">' + titre + '</h2>'
      + '<span class="vers-liens"><button type="button" class="med-lien lit-an">L’année liturgique</button></span></div>' + cases
      + '<p class="vers-dit">' + [ligneSem, cible].filter(Boolean).join(' · ') + '</p><p class="vers-dit">' + annees + '</p></section>';
  }

  /* ───────── Les grandes dates à venir ─────────
     Les trois prochaines seulement (Emmanuel : plus, « ça en affiche trop
     d'un coup ») ; les autres sont dans le calendrier de l'année. */
  function marquant(j) {
    if (!j) return false;
    if (j.r === 'S') return true;
    if (estAvent1(j)) return true;
    if (/^Mercredi des Cendres|Rameaux|^Jeudi Saint|^Vendredi Saint/.test(j.n)) return true;
    return j.r === 'F' && /Seigneur|Christ|Croix|Sainte Famille|Latran/.test(j.n);
  }
  function aVenir(d) {
    var l = [], x = plus(d, 1);
    for (var i = 1; i <= 400 && l.length < 3; i++, x = plus(x, 1)) {
      var j = jour(x);
      if (marquant(j)) l.push({ d: x, j: j, n: i });
    }
    return l;
  }

