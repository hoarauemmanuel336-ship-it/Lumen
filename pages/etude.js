/* ═══════════ ÉTUDE ═══════════
   La page s'ouvre directement sur le parcours, en plein écran, sans la
   barre du site : cadre isolé (commun/cadre.js), bandeau crème en bas à gauche (retour, Bible,
   question à l'IA), replié derrière trois points, mémoire de lecture.
   Le parcours vient du site (/parcours/), chaque cours du coffre R2
   (/parcours/cours/, voir netlify/edge-functions/fichiers.js). « Ouvrir le
   cours », sur chaque thème du parcours, ouvre le choix des cours du
   thème, et chaque cours s'ouvre de là sur sa première leçon ; le retour
   remonte du cours au choix, du choix au parcours, et du parcours à la
   page d'où l'on venait (l'accueil quand on est arrivé directement ici). Échap fait de
   même, sauf quand la Bible ou l'IA est ouverte. */
(function(){
  const PARCOURS='/parcours/la-foi-catholique.html';
  /* la copie qu'affiche Étude, sans le détail des sujets (voir la fabrication) */
  const PARCOURS_AFFICHE='/parcours/la-foi-catholique.etude.html';
  /* les polices du parcours (Cormorant Garamond, EB Garamond, voir « LE
     SOMMAIRE DE LIVRE ») se demandent dès l'arrivée sur la page, avant que
     le cadre ne se construise : il les trouve prêtes et n'affiche jamais une
     police de secours qui changerait sous les yeux (Emmanuel : « on voit les
     polices se mettre à jour ») */
  ['cormorant-garamond-latin-normal','eb-garamond-latin-normal'].forEach(f=>{const l=document.createElement('link');l.rel='preload';l.as='font';l.type='font/woff2';l.crossOrigin='anonymous';l.href='/polices-cours/site-'+f+'.woff2';document.head.appendChild(l);});
  const acts=document.getElementById('et-acts');
  if(!acts)return;
/*LV_MORCEAU etude/donnees.js*/
/*LV_MORCEAU etude/telephone.js*/
/*LV_MORCEAU etude/barre-du-cours.js*/
/*LV_MORCEAU etude/memoire-de-lecture.js*/
/*LV_MORCEAU etude/tailles.js*/
/*LV_MORCEAU etude/noir-et-creme.js*/
/*LV_MORCEAU etude/chevron-et-references.js*/
/*LV_MORCEAU etude/parcours.js*/
/*LV_MORCEAU etude/sommaire-du-cours.js*/
/*LV_MORCEAU etude/progression.js*/
/*LV_MORCEAU etude/chargement.js*/
/*LV_MORCEAU etude/contenu-ouvert.js*/
/*LV_MORCEAU etude/reprendre.js*/
/*LV_MORCEAU etude/etat-et-messages.js*/
/*LV_MORCEAU etude/choix-des-cours.js*/
/*LV_MORCEAU etude/vues-et-videos.js*/
/*LV_MORCEAU etude/audios.js*/
/*LV_MORCEAU etude/liens-et-retour.js*/
