/* LE CADRE DU FILM : ses parties, son début et sa fin (vidéo 94, La prière). */
'use strict';
(function () {
  const F = window.FILM;
  F.DUREE = 1511.84;            /* la voix */
  F.FIN = 1524;                 /* la dernière parole demeure encore un moment, puis vient le titre de fin */
  F.AFFICHE = 1517;             /* l'image d'ouverture du lecteur : le titre du film, seul, avant les crédits */
  const P = [
    ['Introduction', 0], ['Une rencontre', 80.18], ['L’école d’Israël', 299.08], ['Jésus prie', 484.32],
    ['Ce que la prière dit à Dieu', 740.32], ['Les manières de prier', 863.64], ['Le Notre Père', 1116.56],
    ['Le combat de la prière', 1309.34], ['Synthèse', 1451.08],
  ];
  P.forEach(([nom, t]) => F.PARTIES.push({ nom, t }));
  /* chaque partie du développement s'ouvre sur son titre, et la synthèse aussi ; l'introduction n'en a pas */
  for (let i = 1; i <= 7; i++) C.titrePartie(F.PARTIES[i], i, 7);
  C.titrePartie({ nom: 'Synthèse', t: 1451.08 }, 0, 0);
  C.fin(1515, 'La prière', 'LUMEN VERITATIS · LA FOI CATHOLIQUE · THÈME 94', ['Cartes : côtes, fleuves et lacs de Natural Earth (domaine public)', 'Lieux antiques : Pleiades, pleiades.stoa.org (CC BY 3.0)']);
})();
