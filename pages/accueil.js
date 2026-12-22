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

/*LV_MORCEAU accueil/temps.js*/
/*LV_MORCEAU accueil/lectures.js*/
/*LV_MORCEAU accueil/chapelet.js*/
/*LV_MORCEAU accueil/chapelet-dessine.js*/
/*LV_MORCEAU accueil/meditation.js*/
/*LV_MORCEAU accueil/meditation-gardee.js*/
/*LV_MORCEAU accueil/explications.js*/
/*LV_MORCEAU accueil/jour.js*/
/*LV_MORCEAU accueil/annee.js*/
