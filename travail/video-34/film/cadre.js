/* LE CADRE DU FILM : ses parties, son début et sa fin (vidéo 34, Le Dieu unique). */
'use strict';
(function () {
  const F = window.FILM;
  F.DUREE = 1153.88;            /* la voix */
  F.FIN = 1165;                 /* la dernière citation se lit encore un moment, puis viennent le titre de fin et les crédits */
  const P = [
    ['Introduction', 0], ['Un seul Dieu', 70.02], ['Un Nom donné', 234.32], ['Celui qui est', 456.60],
    ['Ce que Dieu est', 556.61], ['Dieu est amour', 787.95], ['Au-delà de tout, au plus intime de tout', 969.13], ['Synthèse', 1082.15],
  ];
  P.forEach(([nom, t]) => F.PARTIES.push({ nom, t }));
  /* chaque partie du développement s'ouvre sur son titre ; l'introduction et la synthèse n'en ont pas */
  for (let i = 1; i <= 6; i++) C.titrePartie(F.PARTIES[i], i, 6);
  C.fin(1156, ['Cartes : côtes, fleuves et lacs de Natural Earth (domaine public)', 'Lieux antiques : Pleiades, pleiades.stoa.org (CC BY 3.0)']);
})();
