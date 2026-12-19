/* ============================================================
   LUMEN — l'accueil : la vie de l'Église au jour le jour
   Emmanuel a voulu sur l'accueil « tout ce qui rythme la vie de
   l'Église », d'après le calendrier de France, et la méditation du jour.

   D'où vient chaque chose :
   · le calendrier (temps, semaine, célébration, couleur, cycles,
     psautier, dates à venir) se lit dans /liturgie/AAAA.json, fabriqué
     d'avance par fabrication/calendrier-liturgique.mjs : rien ne dépend
     d'un service extérieur, et tout marche hors ligne ;
   · les lectures de la messe viennent de l'AELF par /api/liturgie, avec
     leur texte officiel : un toucher l'ouvre dans une fenêtre (Emmanuel
     veut « l'officiel » pour tout ce qui rythme la vie de l'Église) ;
   · l'obligation, le jeûne et l'abstinence suivent les règles de
     l'Église en France ; l'heure (office, Angélus) suit l'horloge de
     l'appareil.
   ============================================================ */
(function () {
  'use strict';
  var Z = document.getElementById('lit');
  if (!Z) return;

  var NB = ' ';
  var TEMPS = { AV: 'Avent', NO: 'Temps de Noël', TO: 'Temps ordinaire', CA: 'Carême', TR: 'Triduum pascal', PA: 'Temps pascal' };
  var RANG = { S: 'Solennité', F: 'Fête', M: 'Mémoire', D: 'Dimanche', W: 'Férie' };
  var COUL = { V: 'Vert', P: 'Violet', B: 'Blanc', R: 'Rouge', O: 'Rose', N: 'Noir' };
  /* Couleur de chaque temps, dans la fenêtre de l'année et le bloc « Vers … ». */
  /* le début de la part de chaque couleur dans l'explication de la couleur liturgique */
  var COUL_SENS = { V: 'le vert pour', P: 'le violet pour', B: 'le blanc pour', R: 'le rouge pour', O: 'le rose pour' };
  var COUL_TEMPS = { AV: 'P', NO: 'B', TO: 'V', CA: 'P', TR: 'R', PA: 'B' };
  var ANNEES = {};

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function deux(n) { return (n < 10 ? '0' : '') + n; }
  function cle(d) { return d.getFullYear() + '-' + deux(d.getMonth() + 1) + '-' + deux(d.getDate()); }
  function plus(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return x; }
  function jour(d) { var a = ANNEES[d.getFullYear()]; return a ? a[cle(d)] : null; }
  function ordinal(n) { return n === 1 ? '1re' : n + 'e'; }
  function ord(n) { return n === 1 ? '1<sup>re</sup>' : n + '<sup>e</sup>'; }
  function typo(s) { return String(s).replace(/ - /g, ', ').replace(/ ([:;!?»])/g, NB + '$1').replace(/« /g, '«' + NB); }
  var fmtLong = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  var fmtCourt = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function pastille(c) { return '<span class="lit-coul lit-c-' + c + '" aria-hidden="true"></span>'; }
  /* Ce qui se touche se reconnaît sans souligné (Emmanuel : « c'est
     moche, des choses soulignées ») : un chevron › au bout de ce qui
     ouvre un texte ou une page (lectures, psautier, offices), un petit
     « i » après ce qui ouvre une explication (rang, couleur, intention du
     pape, jeûne…). */
  var IC_CHEVD = '<svg class="ic-chev" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  var IC_INFO = '<svg class="ic-info" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>';

  /* L'accueil s'affiche dès que le calendrier de l'année est là (un fichier
     du site, rapide) ; les intentions du pape, qui passent par le serveur,
     arrivent à côté et prennent leur ligne quand elles sont là (metIntention).
     L'appareil les garde : à la visite suivante, la ligne est là d'emblée. */
  function charge(an) {
    if (ANNEES[an]) return Promise.resolve();
    /* une année sans liste d'intentions laisse seulement la ligne de côté */
    fetch('/api/intentions/' + an).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (d) {
      Object.keys(d.mois || {}).forEach(function (m) { INTENTIONS[an + '-' + m] = d.mois[m]; });
      try { localStorage.setItem('lv_intentions', JSON.stringify(INTENTIONS)); } catch (_) {}
      metIntention();
    }).catch(function () {});
    return fetch('/liturgie/' + an + '.json').then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (d) { ANNEES[an] = d; }).catch(function () { ANNEES[an] = null; });
  }
  /* la ligne de l'intention du pape, posée après coup dans « Aujourd'hui dans
     l'Église » quand les intentions arrivent après l'affichage */
  function metIntention() {
    var v = Z.querySelector('.lit-vie'), k = Z.getAttribute('data-vu');
    if (!v || !k || v.querySelector('.lit-intention')) return;
    var intent = INTENTIONS[k.slice(0, 7)];
    if (!intent) return;
    v.insertAdjacentHTML('beforeend', ligneIntention(intent, dateDeCle(k)));
  }
  function ligneIntention(intent, d) {
    return '<p class="lit-pt lit-intention">' + exBtn('Intention du pape', 'intention') + ' pour ' + esc(MOIS[d.getMonth()]) + NB + ': «' + NB + esc(typo(intent[0])) + NB + '»</p>';
  }
  function dateDeCle(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }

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
  /* sur téléphone, la frise de la journée défile de côté : elle s'ouvre sur
     l'office du moment */
  function centreJour() {
    var l = Z.querySelector('.jr-l'), o = l && l.querySelector('.jr-ici');
    if (l && o && l.scrollWidth > l.clientWidth) l.scrollLeft = Math.max(0, o.parentNode.offsetLeft - 20);
  }
  /* la frise de la journée : chaque office et chaque Angélus à son heure ;
     ce qui est passé s'éteint, l'office du moment est à l'accent, le point
     sur le trait marque où l'on en est. Les offices ouvrent leur texte, les
     Angélus leur prière. */
  function friseJour(j) {
    var pr = j && j.s === 'PA' ? 'Reine du ciel' : 'Angélus', o = officeDuMoment(), h = new Date().getHours();
    var L = [
      { n: 'Lectures', q: 'à toute heure', a: 'lectures' },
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
    var cur = { Laudes: 1, Tierce: 3, Sexte: 5, None: 5, 'Vêpres': 6, Complies: 7 }[o];
    var r = '<div class="jr-trait" aria-hidden="true"><span class="jr-fait" style="width:' + ((ici + .5) / L.length * 100) + '%"></span><span class="jr-pt" style="left:' + ((ici + .5) / L.length * 100) + '%"></span></div><ol class="jr-l">';
    /* l'Angélus (ou la Reine du ciel) s'ouvre d'un toucher et porte le
       chevron de ce qui ouvre un texte ; le soir, il partage sa case avec
       les Vêpres : chacun des deux noms y mène à son propre texte */
    L.forEach(function (x, i) {
      var cls = 'jr-o' + (i === cur ? ' jr-ici' : i < ici && i ? ' jr-passe' : '');
      var q = i === cur ? 'maintenant' : x.q;
      if (x.p2) {
        r += '<li><div class="' + cls + ' jr-deux"><span class="jr-n"><a href="/heures.html#' + x.a + '">' + esc(x.n) + '</a> · <button type="button" class="lit-priere">' + esc(x.p2) + IC_CHEVD + '</button></span><span class="jr-q">' + q + '</span></div></li>';
        return;
      }
      r += '<li>' + (x.p ? '<button type="button" class="' + cls + ' lit-priere">' : '<a class="' + cls + '" href="/heures.html#' + x.a + '">')
        + '<span class="jr-n">' + esc(x.n) + (x.p ? IC_CHEVD : '') + '</span><span class="jr-q">' + q + '</span>' + (x.p ? '</button>' : '</a>') + '</li>';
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

  /* ───────── Les lectures ───────── */
  var LIV = {
    Gn: 'Genèse', Ex: 'Exode', Lv: 'Lévitique', Nb: 'Nombres', Dt: 'Deutéronome', Jos: 'Josué', Jg: 'Juges', Rt: 'Ruth',
    '1S': '1 Samuel', '2S': '2 Samuel', '1R': '1 Rois', '2R': '2 Rois', '1Ch': '1 Chroniques', '2Ch': '2 Chroniques',
    Esd: 'Esdras', Ne: 'Néhémie', Tb: 'Tobie', Jdt: 'Judith', Est: 'Esther', '1M': '1 Maccabées', '2M': '2 Maccabées',
    Jb: 'Job', Ps: 'Psaumes', Pr: 'Proverbes', Qo: 'Ecclésiaste', Ct: 'Cantique des cantiques', Sg: 'Sagesse', Si: 'Siracide',
    Is: 'Isaïe', Jr: 'Jérémie', Lm: 'Lamentations', Ba: 'Baruch', Ez: 'Ézéchiel', Dn: 'Daniel', Os: 'Osée', Jl: 'Joël',
    Am: 'Amos', Ab: 'Abdias', Jon: 'Jonas', Mi: 'Michée', Na: 'Nahum', Ha: 'Habacuc', So: 'Sophonie', Ag: 'Aggée',
    Za: 'Zacharie', Ml: 'Malachie', Mt: 'Matthieu', Mc: 'Marc', Lc: 'Luc', Jn: 'Jean', Ac: 'Actes', Rm: 'Romains',
    '1Co': '1 Corinthiens', '2Co': '2 Corinthiens', Ga: 'Galates', Ep: 'Éphésiens', Ph: 'Philippiens', Col: 'Colossiens',
    '1Th': '1 Thessaloniciens', '2Th': '2 Thessaloniciens', '1Tm': '1 Timothée', '2Tm': '2 Timothée', Tt: 'Tite',
    Phm: 'Philémon', He: 'Hébreux', 'Hé': 'Hébreux', Jc: 'Jacques', '1P': '1 Pierre', '2P': '2 Pierre', '1Jn': '1 Jean',
    '2Jn': '2 Jean', '3Jn': '3 Jean', Jude: 'Jude', Jud: 'Jude', Ap: 'Apocalypse'
  };
  /* L'AELF écrit « Dn 12, 1-3 » ; le site écrit « Daniel 12:1-3 ». Les
     psaumes gardent la numérotation officielle de la liturgie, suivie de
     l'hébraïque entre parenthèses, « Psaume 15 (16) ». */
  function convRef(type, ref) {
    var s = String(ref || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
    if (/^psaume/.test(type) && /^\d/.test(s)) s = 'Ps ' + s;
    var m = s.match(/^([1-3]?\s?[A-Za-zÀ-ÿ]+)\.?\s+(\d.*)$/);
    if (!m) return null;
    var ab = m[1].replace(/\s/g, ''), nom = LIV[ab];
    if (!nom) return null;
    var reste = m[2];
    var aff = reste
      .replace(/;\s*(\d+)\s*,\s*/g, '; $1:')
      .replace(/(\s[–-]\s*)(\d+)\s*,\s*(\d+)/g, '$1$2:$3')
      .replace(/^(\d+(?:\s*\(\d+\))?)\s*,\s*/, '$1:')
      .replace(/\.(?=\d)/g, ', ')
      .replace(/ ;/g, NB + ';');
    return { aff: (ab === 'Ps' ? 'Psaume' : nom) + ' ' + aff };
  }
  function nomLecture(t) {
    var m = t.match(/^lecture_(\d+)/);
    if (m) return m[1] === '1' ? 'Première lecture' : m[1] === '2' ? 'Deuxième lecture' : ordinal(+m[1]) + ' lecture';
    if (/^psaume/.test(t)) return 'Psaume';
    if (/^cantique/.test(t)) return 'Cantique';
    if (/^evangile/.test(t)) return 'Évangile';
    if (/^epitre/.test(t)) return 'Épître';
    return '';
  }
  function lectures(d) {
    var z = Z.querySelector('.lit-lect');
    if (!z) return;
    var k = cle(d), memo = null;
    try { memo = JSON.parse(localStorage.getItem('lv_liturgie') || 'null'); } catch (_) {}
    if (memo && memo.date === k && memo.lectures && memo.lectures.length && 'texte' in memo.lectures[0]) { montreLectures(z, memo); return; }
    z.innerHTML = '<span class="lv-roue petite" role="status" aria-label="Chargement"></span>';
    fetch('/api/liturgie?date=' + k).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (dd) {
      if (!dd || !dd.lectures || !dd.lectures.length) throw new Error('vide');
      if (k === cle(new Date())) { try { localStorage.setItem('lv_liturgie', JSON.stringify(dd)); } catch (_) {} }
      montreLectures(z, dd);
    }).catch(function () {
      z.innerHTML = '<p class="lit-doux">Les lectures n’ont pas pu être chargées.</p>';
    });
  }
  var LECT = [];
  function montreLectures(z, dd) {
    var h = '';
    LECT = dd.lectures;
    dd.lectures.forEach(function (l, i) {
      var nom = nomLecture(l.type), r = convRef(l.type, l.ref);
      if (!nom) return;
      /* une lecture dont le texte est arrivé est une rangée entière à
         toucher, terminée par un chevron */
      h += l.texte ? '<button type="button" class="lit-rang lit-lu" data-i="' + i + '"><span class="lit-mot">' + nom + '</span><span class="lit-val">' + esc(r ? r.aff : l.ref) + '</span>' + IC_CHEVD + '</button>'
             : '<div class="lit-rang"><span class="lit-mot">' + nom + '</span><span class="lit-val">' + esc(r ? r.aff : l.ref) + '</span></div>';
    });
    z.innerHTML = h || '<p class="lit-doux">Les lectures n’ont pas pu être chargées.</p>';
  }

  /* ── le texte d'une lecture ──
     Un toucher sur une lecture ouvre son texte officiel, celui de l'AELF :
     pour tout ce qui rythme la vie de l'Église, Emmanuel veut « l'officiel »,
     et non la Bible du site. La lecture s'ouvre en pleine page et se lit
     comme un chapitre de la Bible du site (« fais ressembler ça à la bible
     du site ») : la référence en grand titre, la prose justifiée et serrée,
     les numéros de versets petits à l'accent, et les psaumes en vers, un
     bloc par verset, son numéro dans la marge. Le psaume garde son refrain,
     l'évangile son acclamation. Le texte a été nettoyé par le passage du
     site : seule la mise en forme de l'AELF y reste. */
  function typoTexte(racine) {
    var w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) n.nodeValue = n.nodeValue.replace(/[  ]+([:;!?»])/g, NB + '$1').replace(/«[  ]+/g, '«' + NB).replace(/'/g, '’');
  }
  /* Le texte de l'AELF remis en forme de la Bible du site. Les lectures et
     l'évangile sont de la prose : l'AELF les coupe en lignes courtes, faites
     pour être proclamées, qui se lisent mal à l'écran (Emmanuel : « mise en
     page désagréable à lire ») ; chaque paragraphe de l'AELF devient donc un
     paragraphe suivi, justifié, et la conclusion (« Parole du Seigneur »,
     « Acclamons la Parole de Dieu ») un paragraphe à part. Le psaume, le
     cantique, le refrain et l'acclamation (vers = vrai) gardent leurs vers :
     un paragraphe qui va à la ligne est en vers, chaque ligne qui commence
     par un numéro ouvre un nouveau verset. */
  function enBible(html, vers) {
    var t = document.createElement('template');
    t.innerHTML = html;
    var sortie = document.createElement('div');
    sortie.className = 'lb-texte' + (vers ? '' : ' lb-prose');
    [].slice.call(t.content.childNodes).forEach(function (p) {
      if (p.nodeType !== 1) return;
      var lignes = [[]];
      [].slice.call(p.childNodes).forEach(function (n) {
        if (n.nodeName === 'BR') lignes.push([]);
        else lignes[lignes.length - 1].push(n);
      });
      /* des vers : plusieurs lignes, toutes courtes ; sinon de la prose,
         une ligne de l'AELF par paragraphe */
      var longueurs = lignes.map(function (l) { return l.map(function (n) { return n.textContent; }).join('').trim().length; });
      if (!vers) {
        var par = null;
        lignes.forEach(function (l, i) {
          if (!longueurs[i]) return;
          var fin = /^[–—-]\s*(Parole du Seigneur|Acclamons la Parole)/.test(l.map(function (n) { return n.textContent; }).join('').trim());
          if (!par || fin) {
            par = document.createElement('div');
            par.className = 'lb-par' + (fin ? ' lb-fin' : '');
            sortie.appendChild(par);
          } else par.appendChild(document.createTextNode(' '));
          l.forEach(function (n) { par.appendChild(n); });
        });
        /* l'AELF met des espaces insécables en tête de ligne pour marquer
           les retraits, et des retours à la ligne jusque dans l'italique
           d'une citation : en prose, tout cela devient une simple espace */
        [].slice.call(sortie.querySelectorAll('.lb-par br')).forEach(function (b) { b.parentNode.replaceChild(document.createTextNode(' '), b); });
        [].slice.call(sortie.querySelectorAll('.lb-par')).forEach(function (q) {
          var w = document.createTreeWalker(q, NodeFilter.SHOW_TEXT), t, tous = [];
          while ((t = w.nextNode())) tous.push(t);
          tous.forEach(function (t) { t.nodeValue = t.nodeValue.replace(/[\s\u00a0\u202f]+/g, ' '); });
          if (tous.length) tous[0].nodeValue = tous[0].nodeValue.replace(/^ +/, '');
        });
        return;
      }
      if (lignes.length < 2 || Math.max.apply(null, longueurs) > 110) {
        lignes.forEach(function (l, i) {
          if (!longueurs[i]) return;
          var par = document.createElement('div');
          par.className = 'lb-par';
          l.forEach(function (n) { par.appendChild(n); });
          sortie.appendChild(par);
        });
        return;
      }
      var bloc = null, premier = true;
      lignes.forEach(function (l) {
        while (l.length && l[0].nodeType === 3 && !l[0].nodeValue.trim()) l.shift();
        if (!l.length) return;
        var num = l[0].nodeType === 1 && l[0].classList && l[0].classList.contains('vn');
        if (!bloc || num) {
          bloc = document.createElement('div');
          bloc.className = 'lb-po' + (premier ? ' lb-sent' : '');
          premier = false;
          sortie.appendChild(bloc);
        }
        var li = document.createElement('span');
        li.className = 'lb-li';
        l.forEach(function (n) { li.appendChild(n); });
        if (num && li.firstChild.nextSibling && li.firstChild.nextSibling.nodeType === 3) li.firstChild.nextSibling.nodeValue = li.firstChild.nextSibling.nodeValue.replace(/^\s+/, '');
        bloc.appendChild(li);
      });
    });
    numeros(sortie);
    return sortie;
  }
  function numeros(racine) {
    [].slice.call(racine.querySelectorAll('span.vn')).forEach(function (s) {
      var sup = document.createElement('sup');
      sup.className = 'lb-vn';
      sup.textContent = s.textContent.trim();
      s.parentNode.replaceChild(sup, s);
      var n = sup.nextSibling;
      if (n && n.nodeType === 3) n.nodeValue = n.nodeValue.replace(/^\s+/, '');
    });
  }
  function fenLecture() {
    var f = document.querySelector('.lect-vue');
    if (f) return f;
    f = document.createElement('div');
    f.className = 'lect-vue';
    f.setAttribute('role', 'dialog');
    f.setAttribute('aria-modal', 'true');
    f.setAttribute('aria-labelledby', 'lect-vue-t');
    f.innerHTML = '<button type="button" class="lect-x" aria-label="Fermer">' + IC_X + '</button>'
      + '<div class="lect-col"><p class="lect-sur"></p><h2 class="lect-titre" id="lect-vue-t"></h2><p class="lect-vv"></p><div class="lect-sep"></div>'
      + '<div class="lect-corps"></div>'
      + '<p class="lect-source">Traduction liturgique officielle (AELF).</p></div>';
    document.body.appendChild(f);
    f.querySelector('.lect-x').addEventListener('click', fermeLecture);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && f.classList.contains('on')) fermeLecture(); });
    return f;
  }
  function ouvreLecture(l) {
    var f = fenLecture(), r = convRef(l.type, l.ref), c = f.querySelector('.lect-corps');
    f.classList.remove('grand');
    f.querySelector('.lect-sur').textContent = nomLecture(l.type);
    /* en titre, le livre et le chapitre, comme dans la Bible du site ; les
       versets lus dessous, en petit */
    var ref = r ? r.aff : l.ref, m = ref.match(/^(.+?\d+(?: \(\d+\))?):([^:;]+)$/);
    f.querySelector('.lect-titre').textContent = m ? m[1] : ref;
    f.querySelector('.lect-vv').textContent = m ? 'versets ' + m[2] : '';
    c.innerHTML = (l.intro ? '<p class="lect-intro">' + esc(l.intro) + '</p>' : '')
      /* l'AELF met parfois déjà ses guillemets autour du titre : on les
         retire avant de poser les nôtres, pour ne pas les doubler */
      + (l.titre ? '<p class="lect-sous">« ' + esc(String(l.titre).replace(/^\s*[«"“]\s*|\s*[»"”]\s*$/g, '')) + ' »</p>' : '');
    [['Refrain', l.refrain, ''], ['Acclamation', l.verset, l.refVerset]].forEach(function (x) {
      if (!x[1]) return;
      var d = document.createElement('div');
      d.className = 'lect-refrain';
      d.innerHTML = '<p class="lect-mot">' + x[0] + (x[2] ? ' · ' + esc(x[2]) : '') + '</p>';
      d.appendChild(enBible(x[1], true));
      c.appendChild(d);
    });
    c.appendChild(enBible(l.texte, /^(psaume|cantique)/.test(l.type)));
    f.querySelector('.lect-source').textContent = 'Traduction liturgique officielle (AELF).';
    typoTexte(f);
    f.classList.add('on');
    f.scrollTop = 0;
    document.documentElement.style.overflow = 'hidden';
    f.querySelector('.lect-x').focus();
  }
  /* ── l'Angélus, ou la Reine du ciel au Temps pascal ──
     Un appui sur son nom, sur la frise de la journée, ouvre la prière en
     pleine page, comme une lecture : ce qu'elle est et quand on la dit,
     puis son texte entier, celui en usage dans l'Église de France, pour
     la dire sur place. */
  var AVE = 'Je vous salue, Marie, pleine de grâce ; le Seigneur est avec vous. Vous êtes bénie entre toutes les femmes, et Jésus, le fruit de vos entrailles, est béni. Sainte Marie, Mère de Dieu, priez pour nous, pauvres pécheurs, maintenant et à l’heure de notre mort. Amen.';
  var PRIERES = {
    angelus: {
      titre: 'L’Angélus',
      intro: 'L’Angélus fait mémoire de l’Incarnation : l’annonce de l’ange à Marie et le Fils de Dieu fait homme. On le dit trois fois par jour, le matin, à midi et le soir, traditionnellement au son des cloches. Son nom vient de son premier mot en latin, *Angelus*, « l’ange ». Les lignes marquées ℣, les versets, sont dites par celui qui mène la prière, et celles marquées ℟, les répons, par tous ; seul, on les dit à la suite.',
      texte: [['v', 'L’ange du Seigneur apporta l’annonce à Marie,'], ['r', 'Et elle conçut du Saint-Esprit.'], ['ave'],
        ['v', 'Voici la servante du Seigneur,'], ['r', 'Qu’il me soit fait selon ta parole.'], ['ave'],
        ['v', 'Et le Verbe s’est fait chair,'], ['r', 'Et il a habité parmi nous.'], ['ave'],
        ['v', 'Priez pour nous, sainte Mère de Dieu,'], ['r', 'Afin que nous soyons rendus dignes des promesses du Christ.'],
        ['or', 'Prions. Que ta grâce, Seigneur notre Père, se répande en nos cœurs : par le message de l’ange, tu nous as fait connaître l’incarnation de ton Fils bien-aimé ; conduis-nous, par sa passion et par sa croix, jusqu’à la gloire de la résurrection. Par Jésus, le Christ, notre Seigneur. Amen.']]
    },
    regina: {
      titre: 'Reine du ciel',
      intro: 'Au Temps pascal, de Pâques à la Pentecôte, cette prière de joie pour la Résurrection remplace l’Angélus, le matin, à midi et le soir. En latin, elle commence par *Regina caeli*, « Reine du ciel ». Les lignes marquées ℣, les versets, sont dites par celui qui mène la prière, et celles marquées ℟, les répons, par tous ; seul, on les dit à la suite.',
      texte: [['l', 'Reine du ciel, réjouis-toi, alléluia !'], ['l', 'Car celui que tu as mérité de porter, alléluia !'], ['l', 'Est ressuscité comme il l’avait dit, alléluia !'], ['l', 'Prie Dieu pour nous, alléluia !'],
        ['v', 'Sois heureuse et réjouis-toi, Vierge Marie, alléluia !'], ['r', 'Car le Seigneur est vraiment ressuscité, alléluia !'],
        ['or', 'Prions. Dieu qui as donné la joie au monde par la résurrection de ton Fils, notre Seigneur Jésus Christ, accorde-nous, par sa Mère, la Vierge Marie, de parvenir aux joies de la vie éternelle. Par le Christ, notre Seigneur. Amen.']]
    }
  };
  function ouvrePriere(pascal) {
    var p = PRIERES[pascal ? 'regina' : 'angelus'], f = fenLecture(), c = f.querySelector('.lect-corps');
    f.classList.remove('grand');
    f.querySelector('.lect-sur').textContent = 'Prière';
    f.querySelector('.lect-titre').textContent = p.titre;
    f.querySelector('.lect-vv').textContent = 'matin, midi et soir';
    var em = function (s) { return esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>'); };
    /* les signes ℣ et ℟, usuels dans les livres de prière, s'expliquent dans
       la présentation de la prière */
    var h = '<p class="pr-intro">' + em(p.intro) + '</p>';
    p.texte.forEach(function (x) {
      if (x[0] === 'ave') h += '<p class="pr-ave">' + esc(AVE) + '</p>';
      else if (x[0] === 'or') h += '<p class="pr-or">' + esc(x[1]) + '</p>';
      else h += '<p class="pr-l">' + (x[0] === 'l' ? '' : '<span class="pr-m">' + (x[0] === 'v' ? '℣' : '℟') + '</span>') + esc(x[1]) + '</p>';
    });
    c.innerHTML = h;
    f.querySelector('.lect-source').textContent = 'Texte en usage dans l’Église de France.';
    typoTexte(f);
    f.classList.add('on');
    f.scrollTop = 0;
    document.documentElement.style.overflow = 'hidden';
    f.querySelector('.lect-x').focus();
  }
  function fermeLecture() {
    var f = document.querySelector('.lect-vue');
    if (f) f.classList.remove('on');
    document.documentElement.style.overflow = '';
  }
  Z.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.lit-lu') : null;
    if (!b) return;
    var l = LECT[+b.getAttribute('data-i')];
    if (l && l.texte) ouvreLecture(l);
  });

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
  function medMetDeCote(m) {
    var j = m.date;
    if (MED_EN_COURS[j]) return MED_EN_COURS[j];
    var e = { p: 0, suivis: [] };
    e.promesse = fetch(voixDe(m), { cache: 'no-store' }).then(function (r) {
      if (!r.ok || !r.body) throw new Error('réseau');
      var tot = +r.headers.get('content-length') || 0, rd = r.body.getReader(), morceaux = [], n = 0;
      function lit() {
        return rd.read().then(function (x) {
          if (x.done) return new Blob(morceaux, { type: 'audio/mpeg' });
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
      e.promesse.then(function (b) { lect.classList.remove('charge'); utilise(b); fermeF(); },
        function () { lect.classList.remove('charge'); fermeF(); });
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
        else if (act === 'garde') { suit(medMetDeCote(m)); ouvreF(true); }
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

  /* ───────── L'affichage ───────── */
  function bloc(titre, corps, id) {
    return '<section class="lit-bloc"><h2 class="lit-titre">' + titre + '</h2><div class="lit-corps' + (id ? ' ' + id : '') + '">' + corps + '</div></section>';
  }

  /* ───────── Les mots à expliquer ─────────
     Ce que le lecteur qui découvre la liturgie ne connaît pas (le rang et
     la couleur du jour, les années A, B, C, paire et impaire, le
     psautier, le jeûne et l'abstinence, l'intention du pape) se souligne
     et s'explique d'un appui, en pleine page. */
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  /* L'intention que le pape confie chaque mois à l'Église : son intitulé,
     sur la ligne de l'accueil, et sa phrase entière, en tête de la page
     qu'ouvre « Intention du pape », l'un et l'autre entre guillemets, car ce
     sont les mots du pape. Les textes officiels en français de son
     Réseau mondial de prière arrivent par /api/intentions/AAAA, que le
     robot du coffre tient à jour seul, chaque année
     (.github/coffre/intentions.py) ; charge() les range ici, par mois. */
  var INTENTIONS = {};
  try { INTENTIONS = JSON.parse(localStorage.getItem('lv_intentions') || '{}') || {}; } catch (_) { INTENTIONS = {}; }
  /* ── l'année liturgique, d'Avent en Avent ──
     Elle commence au premier dimanche de l'Avent et porte le nom de
     l'année civile où elle s'achève : 2027 pour celle qui va de l'Avent
     2026 à l'Avent 2027. Son numéro donne le cycle des dimanches (le reste
     de la division par trois : 1 pour A, 2 pour B, 0 pour C) et celui des
     féries (impaire ou paire). */
  var CYCLE = ['C', 'A', 'B'];
  var EV_CYCLE = { A: 'saint Matthieu', B: 'saint Marc', C: 'saint Luc' };
  function avent(an) {
    var noel = new Date(an, 11, 25), d = noel.getDay() || 7;
    return plus(noel, -d - 21);
  }
  function anLit(d) { return d >= avent(d.getFullYear()) ? d.getFullYear() + 1 : d.getFullYear(); }
  var fmtDateLongue = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  function dateLongue(d) { return fmtDateLongue.format(d).replace(/^1 /, '1er '); }
  /* les années qui viennent, celle du jour affiché en tête */
  function cycleAnnees(k) {
    var n = anLit(VU), h = '<section class="ps-jour cy"><h3 class="ps-j">Les années qui viennent</h3>';
    for (var i = 0; i < 6; i++) {
      var a = n + i, nom = k === 'dimanches' ? 'Année ' + CYCLE[a % 3] + ', ' + EV_CYCLE[CYCLE[a % 3]] : 'Année ' + (a % 2 ? 'impaire' : 'paire');
      h += '<div class="ps-off cy-l' + (i ? '' : ' cy-ici') + '"><span class="ps-o">' + esc(typo(nom)) + (i ? '' : '<small>en cours</small>') + '</span><span class="ps-l cy-d">'
        + esc(dateLongue(avent(a - 1)) + ' – ' + dateLongue(plus(avent(a), -1))) + '</span></div>';
    }
    return h + '</section>';
  }
  /* les dimanches et solennités de l'année, avec leur Évangile, que le
     robot du coffre complète chaque semaine d'après l'AELF
     (.github/coffre/dimanches.py) ; un Évangile s'ouvre dans la Bible */
  var DIMANCHES = {};
  /* le mois est déjà dans l'en-tête : la date se réduit au jour (« Dim. 6 »),
     dans une colonne à gauche, pour que chaque jour tienne en deux lignes */
  var fmtJourCourt = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric' });
  var fmtMoisAn = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' });
  /* rangés par mois, repliés : seul le mois du jour affiché est ouvert,
     un appui sur un autre mois l'ouvre ; un filet sépare chaque jour */
  var IC_CHEV = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  function dimRend(z, d) {
    var ici = '', vu = cle(VU).slice(0, 7), h = '<section class="ps-jour"><h3 class="ps-j">' + esc('Les dimanches et les grandes fêtes de l’année ' + d.cycle) + '</h3>', mois = '';
    d.jours.forEach(function (x) { if (deCle(x.d) <= VU) ici = x.d; });
    d.jours.forEach(function (x) {
      var dd = deCle(x.d), m = x.d.slice(0, 7);
      if (m !== mois) {
        h += (mois ? '</div></div>' : '') + '<div class="dim-m' + (m === vu ? ' on' : '') + '"><button type="button" class="dim-mois" aria-expanded="' + (m === vu) + '">' + esc(cap(fmtMoisAn.format(dd))) + IC_CHEV + '</button><div class="dim-c">';
        mois = m;
      }
      var r = x.ev ? convRef('evangile', x.ev) : null, ouvre = r ? r.aff.replace(/\s*[;,–].*$/, '') : '';
      h += '<div class="ps-off dim-l' + (x.d === ici ? ' cy-ici' : '') + '"><span class="ps-o">' + esc(cap(fmtJourCourt.format(dd)).replace(/ 1$/, ' 1er')) + '</span><span class="ps-l"><span class="dim-n">' + esc(typo(x.n)) + '</span>'
        + (r ? '<button type="button" class="ps-ref" data-ref="' + esc(ouvre) + '">' + esc('Évangile : ' + r.aff) + '</button>' : '<span class="dim-av">Évangile pas encore publié</span>') + '</span></div>';
    });
    z.innerHTML = h + (mois ? '</div></div>' : '') + '</section>';
  }
  function chargeAnnee(n) {
    return DIMANCHES[n] ? Promise.resolve(DIMANCHES[n]) : fetch('/api/dimanches/' + n).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (d) { DIMANCHES[n] = d; return d; });
  }
  function dimanches(z) {
    chargeAnnee(anLit(VU)).then(function (d) {
      if (d.jours && d.jours.length) dimRend(z, d); else z.innerHTML = '';
    }).catch(function () { z.innerHTML = ''; });
  }
  /* le parcours de la première lecture en semaine : au Temps ordinaire,
     elle lit des livres entiers, l'un après l'autre, et ce ne sont pas les
     mêmes les années paires et impaires ; chaque livre s'ouvre dans la
     Bible, celui du jour affiché en crème */
  var fmtJourMoisCourt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });
  function jourMois(d) { return fmtJourMoisCourt.format(d).replace(/^1 /, '1er '); }
  function semRend(z, d) {
    var vu = cle(VU), h = '<section class="ps-jour"><h3 class="ps-j">' + esc('La première lecture à la messe en semaine, année ' + (d.annee % 2 ? 'impaire' : 'paire')) + '</h3>'
      + '<p class="ps-note">' + esc(typo('Pendant l’Avent, le temps de Noël, le Carême et le Temps pascal, les lectures des messes de semaine sont les mêmes chaque année. Au Temps ordinaire, le reste de l’année, la première lecture parcourt ces livres de la Bible, l’un après l’autre, un passage chaque jour.')) + '</p>';
    d.parcours.forEach(function (p, i) {
      if (i && deCle(p.du) - deCle(d.parcours[i - 1].au) > 10 * 864e5) h += '<p class="ps-note sem-coupe">' + esc('Carême et Temps pascal') + '</p>';
      var m = String(p.ref).replace(/\s+/g, ' ').match(/^([1-3]?\s?[A-Za-zÀ-ÿ]+)\.?\s+(\d+)/), nom = m && LIV[m[1].replace(/\s/g, '')];
      if (!nom) return;
      h += '<div class="ps-off dim-l' + (p.du <= vu && vu <= p.au ? ' cy-ici' : '') + '"><span class="ps-o sem-d">' + esc(jourMois(deCle(p.du)) + (p.au !== p.du ? ' – ' + jourMois(deCle(p.au)) : '')) + '</span><span class="ps-l">'
        + '<button type="button" class="ps-ref dim-n" data-ref="' + esc(nom + ' ' + m[2]) + '">' + esc(nom) + '</button></span></div>';
    });
    if (!d.complet) h += '<p class="ps-note sem-suite">' + esc(typo('La suite de l’année paraîtra au fil des semaines, quand l’AELF l’aura publiée.')) + '</p>';
    z.innerHTML = h + '</section>';
  }
  function semaines(z) {
    chargeAnnee(anLit(VU)).then(function (d) {
      if (d.parcours && d.parcours.length) semRend(z, d); else z.innerHTML = '';
    }).catch(function () { z.innerHTML = ''; });
  }


  var MOTS = {
    'rang:Solennité': 'Le plus haut rang des célébrations : les plus grandes fêtes de l’année, comme Noël, Pâques ou l’Assomption.',
    'rang:Fête': 'Le deuxième rang des célébrations, après les solennités : par exemple les apôtres, ou certaines fêtes du Christ et de la Vierge.',
    'rang:Mémoire': 'Un saint que toute l’Église fête ce jour-là, plus simplement qu’une fête.',
    'rang:Mémoire facultative': 'Un saint que chaque prêtre ou chaque communauté est libre de fêter ce jour-là.',
    'rang:Férie': 'Un jour de semaine sans fête particulière : la messe et les prières de la journée suivent simplement la période de l’année où l’on se trouve, comme l’Avent ou le Temps ordinaire.',
    'rang:Dimanche': 'Le jour de la Résurrection du Christ, la plus ancienne des fêtes chrétiennes, où les catholiques participent à la messe.',
    couleur: 'La couleur des vêtements du prêtre à la messe, qui dit le sens du jour : le vert pour le Temps ordinaire, le violet pour l’attente et la pénitence, le blanc pour les fêtes du Christ, de la Vierge et des saints, le rouge pour la Passion, l’Esprit Saint et les martyrs, et le rose pour deux dimanches de joie, en Avent et en Carême.',
    psautier: function (j, auj) { return 'Les psaumes sont les 150 prières, souvent chantées, du livre des Psaumes, dans la Bible. L’Église les prie chaque jour dans la Liturgie des Heures, ses moments de prière répartis sur la journée, du matin au soir. Pour les prier tous, elle les répartit sur quatre semaines, qui recommencent sans cesse : c’est le psautier. ' + (auj ? 'Cette semaine' : 'Cette semaine-là') + ', on prie les psaumes de la ' + ord(j.p) + ' semaine.'; },
    dimanches: function () {
      var n = anLit(VU);
      return 'À la messe du dimanche, on lit plusieurs passages de la Bible, dont un passage de l’un des quatre Évangiles. Ces lectures changent d’une année à l’autre et suivent un cycle de trois ans : A, B et C. L’année A lit surtout l’Évangile selon saint Matthieu, l’année B celui de saint Marc, l’année C celui de saint Luc ; celui de saint Jean revient chaque année, surtout en Carême et au Temps pascal. Chaque année du cycle commence, comme l’année liturgique, c’est-à-dire l’année de l’Église, au premier dimanche de l’Avent, quatre semaines avant Noël, et non au 1er janvier : l’année ' + CYCLE[n % 3] + ' va du ' + dateLongue(avent(n - 1)) + ' au ' + dateLongue(plus(avent(n), -1)) + '.';
    },
    semaine: function () {
      var n = anLit(VU);
      return 'À la messe des jours de semaine, on lit une première lecture, tirée de la Bible, puis un passage de l’Évangile. La première lecture suit un cycle de deux ans, les années paires et les années impaires ; l’Évangile, lui, est le même chaque année. Chaque année du cycle commence, comme l’année liturgique, c’est-à-dire l’année de l’Église, au premier dimanche de l’Avent, quatre semaines avant Noël, et son nom vient de l’année civile où elle s’achève : celle qui va du ' + dateLongue(avent(n - 1)) + ' au ' + dateLongue(plus(avent(n), -1)) + ' s’achève en ' + n + ', elle est donc ' + (n % 2 ? 'impaire' : 'paire') + '.';
    },
    obligation: 'Les catholiques sont tenus de participer à la messe ce jour-là ; la messe anticipée, la veille au soir, compte aussi. En France, en plus des dimanches, ce sont Noël, l’Ascension, l’Assomption et la Toussaint.',
    jeune: 'Le jeûne : un seul vrai repas dans la journée, avec au besoin un peu de nourriture le matin et le soir, de 18 à 59 ans. L’abstinence : pas de viande, dès 14 ans. Les malades en sont dispensés.',
    careme: 'Les vendredis de Carême, en mémoire de la mort du Christ, on s’abstient de viande, dès 14 ans.',
    penitence: 'Chaque vendredi, en mémoire de la mort du Christ, l’Église demande un acte de pénitence : s’abstenir de viande, ou un autre effort, comme une prière ou un partage.',
    office: 'La Liturgie des Heures est la prière de l’Église répartie sur la journée, faite surtout de psaumes. Chacun de ses moments de prière s’appelle un office : les laudes le matin, tierce, sexte et none au cours de la journée, les vêpres le soir et les complies avant le coucher, sans oublier l’office des lectures, qui se prie à toute heure. L’office du moment est celui qui correspond à l’heure qu’il est ; un appui sur son nom l’ouvre, pour le prier.',
    intention: 'Chaque mois, le pape confie à toute l’Église une intention de prière, que reprend son Réseau mondial de prière. Beaucoup de catholiques la portent dans leur prière du mois.'
  };
  /* ── la page de chaque rang ──
     Toucher le rang du jour (« Férie », « Solennité »…) ouvre la page de ce
     rang, et chaque rang a la sienne (Emmanuel : « chaque chose doit avoir
     sa page ») : sa phrase, ce qu'il change à la messe et à l'office, des
     exemples, ce qui se passe quand il tombe le même jour qu'une autre
     célébration, parfois l'origine du mot et un verset ; en bas, les six
     rangs dans l'ordre, celui de la page en crème, les autres menant à leur
     page. Le dimanche est placé entre la solennité et la fête, ce qui
     simplifie la table de préséance du calendrier romain : la partie
     « le même jour » de chaque page dit le reste. Les sections : [titre,
     texte], le texte pouvant porter *mot* pour un mot latin en italique. */
  var RANGS_ORDRE = ['Solennité', 'Dimanche', 'Fête', 'Mémoire', 'Mémoire facultative', 'Férie'];
  var RANGS_PAGE = {
    'Solennité': { s: [
      ['À la messe et à l’office', 'Elle commence dès la veille au soir, aux premières vêpres, comme un dimanche. À la messe, on chante le Gloria, on dit le Credo et on lit deux lectures avant l’Évangile. Plusieurs solennités ont même leur propre messe la veille au soir, comme Noël ou la Pentecôte.'],
      ['Des exemples', 'Les mystères du Christ : Noël, l’Épiphanie, l’Annonciation, Pâques, l’Ascension, la Pentecôte, la Sainte Trinité, le Saint-Sacrement, le Sacré-Cœur et le Christ Roi. La Vierge Marie : Marie, Mère de Dieu le 1er janvier, l’Assomption le 15 août, l’Immaculée Conception le 8 décembre. Les saints : saint Joseph, la Nativité de saint Jean-Baptiste, saints Pierre et Paul et la Toussaint.'],
      ['Quand elle tombe le même jour qu’une autre célébration', 'Elle l’emporte sur presque tout. Seuls passent avant elle le Triduum pascal, le mercredi des Cendres, la Semaine sainte, l’octave de Pâques et les dimanches de l’Avent, du Carême et du Temps pascal. Une solennité empêchée n’est pas perdue : elle est reportée au premier jour libre. Quand le 8 décembre tombe un dimanche de l’Avent, par exemple, l’Immaculée Conception se célèbre le lundi.'],
      ['Le jour d’obligation', 'En France, quatre solennités sont des jours d’obligation, où les catholiques participent à la messe comme le dimanche : Noël, l’Ascension, l’Assomption et la Toussaint.'],
      ['D’où vient le mot', '« Solennité » vient du latin *sollemnitas* : une célébration qui revient chaque année et que l’on marque avec éclat.']
    ], v: ['Parle aux fils d’Israël et dis-leur : Voici les fêtes du Seigneur, que vous proclamerez comme de saintes assemblées ; ce sont mes fêtes.', 'Lévitique 23:2'] },
    'Dimanche': { s: [
      ['À la messe et à l’office', 'Il commence dès la veille au soir, aux premières vêpres : c’est pourquoi la messe du samedi soir compte pour le dimanche. À la messe, on dit le Credo et on lit deux lectures avant l’Évangile. On chante le Gloria, sauf pendant l’Avent et le Carême, où on le garde pour la fête qui vient. Les catholiques sont tenus de participer à la messe ce jour-là.'],
      ['Quand il tombe le même jour qu’une autre célébration', 'Un dimanche du Temps ordinaire ou du temps de Noël ne cède qu’à une solennité ou à une fête du Seigneur, qui prend alors sa place : la Présentation du Seigneur, la Transfiguration, la Croix glorieuse ou la Dédicace de la basilique du Latran. Les dimanches de l’Avent, du Carême et du Temps pascal ne cèdent à rien : une solennité qui y tombe est reportée au lendemain ou au premier jour libre.'],
      ['D’où vient le mot', '« Dimanche » vient du latin *dies dominica*, « jour du Seigneur » : le jour où le Christ est ressuscité, le premier de la semaine.']
    ], v: ['Voici le jour que le Seigneur a fait : exultons, réjouissons-nous en ce jour !', 'Psaumes 118:24'] },
    'Fête': { s: [
      ['À la messe et à l’office', 'Elle se célèbre sur la seule journée, sans premières vêpres la veille au soir. À la messe, on chante le Gloria mais on ne dit pas le Credo, et on lit une seule lecture avant l’Évangile.'],
      ['Des exemples', 'Du Christ : la Présentation du Seigneur le 2 février, la Transfiguration le 6 août, la Croix glorieuse le 14 septembre. De la Vierge Marie : la Visitation le 31 mai, sa Nativité le 8 septembre. Les apôtres et les évangélistes, saint Étienne le 26 décembre, les saints Innocents le 28 décembre, les archanges le 29 septembre.'],
      ['Quand elle tombe le même jour qu’une autre célébration', 'Une fête du Seigneur qui tombe un dimanche du Temps ordinaire prend la place du dimanche et en reçoit tout : les premières vêpres, le Credo, les deux lectures. Les autres fêtes s’effacent devant le dimanche. Une fête empêchée n’est pas reportée : elle n’est pas célébrée cette année-là.']
    ] },
    'Mémoire': { s: [
      ['À la messe et à l’office', 'On fête le saint sur la journée : sa prière à la messe et à l’office, parfois des textes qui lui sont propres. Les lectures de la messe restent d’ordinaire celles du jour. On ne chante pas le Gloria et on ne dit pas le Credo.'],
      ['Des exemples', 'Sainte Thérèse de l’Enfant-Jésus le 1er octobre, saint François d’Assise le 4 octobre, saint Jean-Marie Vianney, le curé d’Ars, le 4 août.'],
      ['Quand elle tombe le même jour qu’une autre célébration', 'Elle s’efface devant un rang plus haut et n’est pas reportée. Du 17 au 24 décembre, dans l’octave de Noël et pendant le Carême, une mémoire qui tombe ces jours-là n’est rappelée que par sa prière : on parle alors de commémoration.'],
      ['D’où vient le mot', '« Mémoire » vient du latin *memoria*, « souvenir » : l’Église fait mémoire du saint, elle se souvient de lui devant Dieu.']
    ] },
    'Mémoire facultative': { s: [
      ['À la messe et à l’office', 'Chaque prêtre ou chaque communauté choisit de la célébrer ou non. Si on la célèbre, elle se fait comme une mémoire ; sinon, le jour reste une férie. Quand plusieurs tombent le même jour, on n’en choisit qu’une.'],
      ['Des exemples', 'Saint Pierre Canisius le 21 décembre, saint Jean de Kenty le 23 décembre. Le samedi, quand aucune autre célébration n’est prévue, on peut aussi faire mémoire de la Vierge Marie.'],
      ['Quand elle tombe le même jour qu’une autre célébration', 'Comme la mémoire, elle s’efface devant un rang plus haut et n’est pas reportée ; du 17 au 24 décembre, dans l’octave de Noël et pendant le Carême, elle n’est rappelée que par sa prière.']
    ] },
    'Férie': { s: [
      ['À la messe et à l’office', 'La messe et l’office suivent le temps de l’année : on prend les prières et les lectures prévues pour ce jour de l’Avent, du temps de Noël, du Carême, du Temps pascal ou du Temps ordinaire. On ne dit pas le Credo, et le Gloria ne se chante que dans l’octave de Noël.'],
      ['Des féries qui comptent plus', 'Certaines féries pèsent plus lourd que les autres. Du 17 au 24 décembre, dans l’octave de Noël et pendant le Carême, on suit toujours les textes du jour, et un saint qui tombe ces jours-là n’est rappelé que par sa prière. Le mercredi des Cendres et les jours de la Semaine sainte passent même avant toutes les solennités.'],
      ['D’où vient le mot', '« Férie » vient du latin *feria*, « jour de fête » : le latin de l’Église compte les jours de la semaine à partir du dimanche, et le lundi y est la « deuxième férie », comme si chaque jour prolongeait la fête du dimanche.']
    ] }
  };
  function rgTexte(x) {
    return esc(typo(x)).replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/\b1er\b/g, '1<sup>er</sup>');
  }
  function rangPage(rg) {
    var r = RANGS_PAGE[rg], h = '';
    if (!r) return '';
    r.s.forEach(function (x) { h += '<section class="ps-jour"><h3 class="ps-j">' + esc(typo(x[0])) + '</h3><p class="ps-note">' + rgTexte(x[1]) + '</p></section>'; });
    if (r.v) h += '<p class="ps-note rg-v"><em>' + esc(typo('« ' + r.v[0] + ' »')) + '</em> <strong>' + esc(r.v[1]) + '</strong></p>';
    h += '<section class="ps-jour rg-echelle"><h3 class="ps-j">' + esc('Les six rangs, du plus haut au plus simple') + '</h3>';
    RANGS_ORDRE.forEach(function (n) {
      h += n === rg ? '<p class="rg-l rg-ici">' + esc(n) + '</p>'
        : '<button type="button" class="rg-l rg-lien" data-ex="rang:' + esc(n) + '">' + esc(n) + IC_CHEVD + '</button>';
    });
    return h + '</section>';
  }
  function exBtn(label, k) { return '<button type="button" class="lit-mot-b" data-ex="' + esc(k) + '" aria-haspopup="dialog">' + label + IC_INFO + '</button>'; }
  /* une étiquette encadrée (le rang, la couleur, le psautier, sous la fête) :
     le « i » pour une explication, le chevron pour le psautier entier */
  function etiq(label, k, chev) { return '<button type="button" class="lit-etiq" data-ex="' + esc(k) + '" aria-haspopup="dialog">' + label + (chev ? IC_CHEVD : IC_INFO) + '</button>'; }
  function cleVie(x) {
    if (/obligation/.test(x) && !/^Ni /.test(x)) return 'obligation';
    if (/^Jeûne/.test(x)) return 'jeune';
    if (/Carême : abstinence/.test(x)) return 'careme';
    if (/pénitence/.test(x)) return 'penitence';
    return '';
  }
  /* une explication s'ouvre en pleine page, comme une lecture ou l'Angélus,
     sans cadre : l'accueil ne la montre pas directement (Emmanuel : « pas
     directement sur l'accueil », « arrête avec les cadres ») */
  var TITRES_MOTS = {
    couleur: 'La couleur liturgique', psautier: 'Le psautier', dimanches: 'Les années A, B et C',
    semaine: 'Les années paires et impaires', obligation: 'Le jour d’obligation',
    jeune: 'Le jeûne et l’abstinence', careme: 'L’abstinence de Carême',
    penitence: 'Le vendredi, jour de pénitence', intention: 'L’intention du pape', office: 'L’office du moment'
  };
  function montreExpl(b) {
    var k = b.getAttribute('data-ex'), e = MOTS[k], j = jour(VU);
    if (!e) return;
    var f = fenLecture(), c = f.querySelector('.lect-corps');
    /* la taille de la fenêtre suit ce qu'on ouvre (habillage/accueil.css) :
       grande depuis « Aujourd'hui dans l'Église » et pour le psautier ;
       normale ailleurs, l'office du moment compris (l'Angélus, lui, reste
       à 110 %) */
    f.classList.toggle('grand', !!b.closest('.lit-vie') || k === 'psautier');
    f.querySelector('.lect-sur').textContent = 'En quelques mots';
    f.querySelector('.lect-titre').textContent = typo(k.indexOf('rang:') === 0 ? k.slice(5) : (TITRES_MOTS[k] || b.textContent));
    f.querySelector('.lect-vv').textContent = '';
    var t = esc(typo(typeof e === 'function' ? e(j, cle(VU) === cle(new Date())) : e)).replace(/&lt;(\/?)sup&gt;/g, '<$1sup>');
    /* la couleur du jour se reconnaît dans l'explication : sa part de la
       phrase prend cette couleur liturgique (Emmanuel : « mets en évidence
       la couleur liturgique du moment », « mets la couleur liturgique ») */
    if (k === 'couleur' && j && COUL_SENS[j.c]) t = t.replace(new RegExp('(' + COUL_SENS[j.c] + '.*?)(?=, (?:et )?le (?:vert|violet|blanc|rouge|rose) pour|\\.$)'), '<span class="coul-ici coul-' + j.c + '">$1</span>');
    /* l'intention du mois affiché vient en tête, avant ce qu'est une intention */
    var it = k === 'intention' ? INTENTIONS[cle(VU).slice(0, 7)] : null;
    if (it) f.querySelector('.lect-vv').textContent = cap(MOIS[VU.getMonth()]) + ' ' + VU.getFullYear();
    c.innerHTML = (it ? '<p class="int-sujet">' + esc(typo(cap(it[0]))) + '</p><p class="int-texte">«' + NB + esc(typo(it[1])) + NB + '»</p>' : '') + '<p class="mot-texte">' + t + '</p>' + (k === 'psautier' ? '<div class="ps-zone"><span class="lv-roue petite" role="status" aria-label="Chargement"></span></div>' : '')
      + (k.indexOf('rang:') === 0 ? rangPage(k.slice(5)) : '')
      + (k === 'dimanches' || k === 'semaine' ? '<div class="ps-zone">' + cycleAnnees(k) + '<div class="dim-zone"><span class="lv-roue petite" role="status" aria-label="Chargement"></span></div></div>' : '');
    ecouteZones(f);
    if (k === 'dimanches') dimanches(c.querySelector('.dim-zone'));
    if (k === 'semaine') semaines(c.querySelector('.dim-zone'));
    if (k === 'psautier') psautier(f, c.querySelector('.ps-zone'), j && j.p ? j.p - 1 : 0);
    f.querySelector('.lect-source').textContent = it ? 'Texte officiel du Réseau mondial de prière du pape.' : k === 'dimanches' ? 'Les Évangiles sont ceux de la messe en France, d’après l’AELF.' : k === 'semaine' ? 'Les lectures sont celles de la messe en France, d’après l’AELF.' : '';
    f.classList.add('on');
    f.scrollTop = 0;
    document.documentElement.style.overflow = 'hidden';
    f.querySelector('.lect-x').focus();
  }

  /* ── le psautier entier, sous son explication ──
     Les quatre semaines, une par onglet, la semaine du jour affiché ouverte
     d'emblée ; pour chaque jour, les psaumes et cantiques de chaque office,
     et les complies à part, qui reviennent chaque semaine. La liste vient de
     l'AELF (contenu/liturgie/psautier.json). Les psaumes portent le numéro
     de la liturgie et, entre parenthèses, celui de la Bible du site quand il
     diffère ; un appui ouvre le psaume dans le tiroir de la Bible. */
  var PSAUTIER = null;
  var JOURS_PS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  var OFFICES_PS = [['v1', 'Premières vêpres, le samedi soir'], ['l', 'Office des lectures, à toute heure'], ['la', 'Laudes, le matin'], ['m', 'Milieu du jour : tierce, sexte ou none'], ['v', 'Vêpres, le soir']];
  var ROM_PS = ['I', 'II', 'III', 'IV'];
  function psItems(l) {
    return l.map(function (x) { return '<button type="button" class="ps-ref" data-ref="' + esc(x[1]) + '">' + esc(typo(x[0])) + '</button>'; }).join('');
  }
  function psSemaine(sem) {
    var h = '';
    PSAUTIER.s[sem].forEach(function (j, w) {
      h += '<section class="ps-jour"><h3 class="ps-j">' + JOURS_PS[w] + '</h3>';
      OFFICES_PS.forEach(function (o) {
        if (j[o[0]]) h += '<div class="ps-off"><span class="ps-o">' + esc(o[1]) + '</span><span class="ps-l">' + psItems(j[o[0]]) + '</span></div>';
      });
      h += '</section>';
    });
    h += '<section class="ps-jour"><h3 class="ps-j">Complies</h3><p class="ps-note">' + esc(typo('Les complies, prière du soir avant le coucher, suivent un cycle d’une semaine : les mêmes reviennent chaque semaine.')) + '</p>';
    PSAUTIER.c.forEach(function (l, w) {
      h += '<div class="ps-off"><span class="ps-o">' + JOURS_PS[w] + '</span><span class="ps-l">' + psItems(l) + '</span></div>';
    });
    return h + '</section>';
  }
  function psRend(z, sem) {
    var h = '<p class="ps-note">' + esc(typo('Voici, pour chaque jour, les psaumes de chaque office. La liturgie numérote les psaumes un peu autrement que la Bible du site : le premier numéro est celui de la liturgie, celui entre parenthèses celui de la Bible du site. Un cantique est une prière de la même sorte, tirée d’un autre livre de la Bible. Le dimanche commence dès le samedi soir, avec ses premières vêpres. Les fêtes et les solennités ont leurs propres psaumes.')) + '</p><div class="an-ongs ps-ongs" role="tablist">';
    ROM_PS.forEach(function (r, i) { h += '<button type="button" class="an-ong ps-ong' + (i === sem ? ' on' : '') + '" role="tab" aria-selected="' + (i === sem) + '" data-sem="' + i + '" aria-label="Semaine ' + r + '"><span class="ps-sm">Semaine </span>' + r + '</button>'; });
    z.innerHTML = h + '</div><div class="ps-sem">' + psSemaine(sem) + '</div>';
  }
  /* les onglets du psautier, les mois des dimanches et les références à
     ouvrir dans la Bible */
  function ecouteZones(f) {
    if (!f.getAttribute('data-ps')) {
      f.setAttribute('data-ps', '1');
      f.addEventListener('click', function (e) {
        var t = e.target.closest ? e.target : null;
        if (!t) return;
        var o = t.closest('.ps-ong');
        if (o) {
          var zz = o.closest('.ps-zone'), i = +o.getAttribute('data-sem');
          [].forEach.call(zz.querySelectorAll('.ps-ong'), function (b) { var on = b === o; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
          zz.querySelector('.ps-sem').innerHTML = psSemaine(i);
          return;
        }
        var rl = t.closest('.rg-lien');
        if (rl) { montreExpl(rl); return; }
        var dm = t.closest('.dim-mois');
        if (dm) {
          var ouvert = dm.parentNode.classList.toggle('on');
          dm.setAttribute('aria-expanded', ouvert);
          return;
        }
        var r = t.closest('.ps-ref');
        if (r && window.LVBible && window.LVBible.ouvre) window.LVBible.ouvre(r.getAttribute('data-ref'));
      });
    }
  }
  function psautier(f, z, sem) {
    (PSAUTIER ? Promise.resolve() : fetch('/liturgie/psautier.json').then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (d) { PSAUTIER = d; })).then(function () { psRend(z, sem); }).catch(function () {
      z.innerHTML = '<p class="lit-doux">Le psautier n’a pas pu être chargé.</p>';
    });
  }

  /* ───────── Le jour affiché ─────────
     L'accueil montre aujourd'hui, et seulement aujourd'hui (Emmanuel a
     retiré les flèches qui menaient aux autres jours) ; le calendrier de
     la fenêtre de l'année dit à quoi correspond chaque date, sans changer
     l'accueil. VU garde le jour affiché. La méditation reste celle du jour,
     sans s'interrompre si elle se fait entendre. */
  var VU = null, MEDSEC = null;
  var fmtAv = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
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
    h += '<h2 class="lit-fete">' + esc(typo(j.n)) + '</h2>';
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

    /* au milieu : la méditation, et à côté les lectures de la messe et la
       vie de l'Église */
    h += '<div class="lit-milieu">';
    h += MEDSEC ? '<div class="lit-med-place"></div>'
      : '<section class="lit-bloc lit-bloc-med"><h2 class="lit-titre med-quand">Méditation du jour</h2>'
      + '<div class="lit-corps lit-medit"></div></section>';
    var intent = INTENTIONS[cle(d).slice(0, 7)];
    h += '<div class="lit-cote">' + bloc('Lectures de la messe', '', 'lit-lect')
      + bloc(auj ? 'Aujourd’hui dans l’Église' : 'Ce jour-là dans l’Église', viePratique(d, j, auj).map(function (x) {
        var k = cleVie(x);
        return k ? '<p class="lit-pt">' + exBtn(esc(typo(x)), k) + '</p>' : '<p class="lit-pt">' + esc(typo(x)) + '</p>';
      }).join('') + (intent ? ligneIntention(intent, d) : ''), 'lit-vie') + '</div>';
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
    var eb = t.closest('[data-ex]');
    if (eb) { montreExpl(eb); return; }
    var so = t.closest('.saint-ong');
    if (so) { ongletSaint(so.closest('.lit-saint'), so.getAttribute('data-i')); return; }
    var sc = t.closest('.lit-saint-c');
    if (sc && !t.closest('a') && (t.closest('.saint-plus') || sc.classList.contains('replie'))) { basculeSaint(sc); return; }
  });
  function deCle(k) { var p = String(k || '').split('-'); return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]) : null; }

  /* ───────── La fenêtre de l'année ─────────
     « L'année liturgique », dans le bloc « Vers … », l'ouvre en pleine
     page, comme une lecture, en deux onglets comme Mémoriser, sans grand
     titre en tête (choix d'Emmanuel) : les onglets ouvrent la page. « Les temps » (choix d'Emmanuel : la
     liste et le texte côte à côte) : à gauche, les temps de l'année du
     jour affiché, dans l'ordre, avec leur couleur et leurs dates ; à
     droite, ce qu'est le temps touché, le temps présent à l'ouverture. Sur
     téléphone, les temps passent en rangée au-dessus du texte.
     « Calendrier » : la grille d'un mois,
     chaque jour de sa couleur liturgique, solennités et fêtes marquées et
     nommées sous la grille ; toucher un jour l'affiche sur l'accueil.
     Rien n'y est encadré (« arrête avec ces cadres ») : le temps touché a
     son nom en crème, le jour affiché un point au-dessus de son numéro. */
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
  var fmtJM = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  var fmtJMA = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  var fmtJMc = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' });
  var fmtJMAc = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  /* les dates courtes de la liste des temps, sans les jours de la semaine */
  function datesCourtes(t) {
    var deb = t.debSoir || t.deb, fin = t.finPaques || t.fin;
    return (deb.getFullYear() === fin.getFullYear() ? fmtJMc : fmtJMAc).format(deb) + ' – ' + fmtJMAc.format(fin);
  }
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
      var tb = t.closest('.an-tb');
      if (tb) { AN.tps = +tb.getAttribute('data-t'); f.querySelector('.an-corps').innerHTML = lesTemps(); montreTps(f); return; }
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
    c.innerHTML = AN.onglet === 'cal' ? calendrier(AN.mois) : lesTemps();
    f.scrollTop = 0;
    if (AN.onglet !== 'cal') montreTps(f);
  }
  /* les explications des temps sont courtes : elles s'affichent en entier,
     sans « Voir plus » */
  function lesTemps() {
    var l = tempsDeLAnnee(VU), vise = AN.vise, kv = cle(VU), choisi = AN.tps, liste = '';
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
    l.forEach(function (t, i) {
      liste += '<button type="button" class="an-tb' + (i === choisi ? ' on' : '') + '" data-t="' + i + '" role="tab" aria-selected="' + (i === choisi) + '">'
        + '<span class="an-tb-n"><span class="lit-coul lit-c-' + COUL_TEMPS[t.s] + '" aria-hidden="true"></span>' + esc(TEMPS[t.s]) + '</span>'
        + '<span class="an-tb-d">' + esc(datesCourtes(t)) + '</span></button>';
    });
    var t = l[choisi], dedans = cle(t.deb) <= kv && kv <= cle(t.fin);
    return '<div class="an-tps"><div class="an-tl" role="tablist">' + liste + '</div>'
      + '<section class="an-t" role="tabpanel">'
      + '<h3 class="an-t-n"><span class="lit-coul lit-c-' + COUL_TEMPS[t.s] + '" aria-hidden="true"></span>' + esc(TEMPS[t.s]) + (dedans ? '<span class="an-t-ici">' + (cle(VU) === cle(new Date()) ? 'en ce moment' : 'jour affiché') + '</span>' : '') + '</h3>'
      + '<p class="an-t-d">' + esc(datesDe(t)) + '</p>'
      + '<p class="an-t-x">' + esc(typo(EXPL[t.k] || EXPL[t.s] || '')) + '</p></section></div>';
  }
  var fmtMoisAn = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' });
  /* le calendrier montre sa grille ; le jour touché dit, sous la
     grille, à quoi il correspond : sa célébration, son rang, sa couleur,
     son temps et les autres saints du jour (Emmanuel : « juste le truc sur
     lequel on clique, ça dit c'est quoi ») */
  function jourChoisi(k) {
    var d = deCle(k), j = d && jour(d);
    if (!j) return '';
    var rg = rangDe(j.n, j.r, 0), h = '<p class="an-jour-d">' + esc(cap(fmtLong.format(d))) + '</p><p class="an-jour-n">' + esc(typo(j.n)) + '</p>'
      + '<p class="an-jour-m">' + (rg ? '<span>' + esc(rg) + '</span>' : '') + '<span>' + pastille(j.c) + esc(COUL[j.c]) + '</span><span>' + dansLeTemps(j) + '</span></p>';
    (j.x || []).forEach(function (x) {
      h += '<p class="lit-aussi">' + pastille(x[2]) + '<span class="lit-aussi-r">' + (rangDe(x[0], x[1], x[3]) || 'Aussi') + NB + ':</span> ' + esc(typo(x[0])) + '</p>';
    });
    return h;
  }
  /* à l'arrivée sur le calendrier, le jour affiché sur l'accueil est déjà
     touché, et ce qu'il est s'affiche sous la grille (choix d'Emmanuel) ;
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
